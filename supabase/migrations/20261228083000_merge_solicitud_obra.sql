-- Fusiona una solicitud de obra en una obra ya existente del archivo.
-- Remapea repertorio y demás FKs, elimina la solicitud. Una sola transacción.
-- SECURITY INVOKER: mismos permisos que el cliente (anon; la app no usa JWT de Auth).

CREATE OR REPLACE FUNCTION public.merge_solicitud_obra(
  p_source_id bigint,
  p_target_id bigint
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_source_titulo text;
  v_source_estado text;
  v_target_titulo text;
  v_target_estado text;
  v_n int;
  v_repertorio_moved int := 0;
  v_repertorio_dropped int := 0;
  v_src_parts int := 0;
  v_tgt_parts int := 0;
  v_src_pedido boolean := false;
  v_tgt_pedido boolean := false;
  v_plain_source text;
  v_plain_target text;
BEGIN
  IF p_source_id IS NULL OR p_target_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'IDs de obra inválidos.');
  END IF;

  IF p_source_id = p_target_id THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', 'No podés fusionar una obra consigo misma.'
    );
  END IF;

  SELECT titulo, estado::text
    INTO v_source_titulo, v_source_estado
  FROM public.obras
  WHERE id = p_source_id;

  SELECT titulo, estado::text
    INTO v_target_titulo, v_target_estado
  FROM public.obras
  WHERE id = p_target_id;

  IF v_source_titulo IS NULL OR v_target_titulo IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Una de las obras ya no existe.');
  END IF;

  IF v_source_estado IS DISTINCT FROM 'Solicitud' THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', 'Solo se puede fusionar una obra en estado Solicitud.'
    );
  END IF;

  IF v_target_estado = 'Solicitud' THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', 'Elegí una obra que ya esté en el archivo, no otra solicitud.'
    );
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.gestion_pedidos_partitura WHERE id_obra = p_source_id
  ) INTO v_src_pedido;
  SELECT EXISTS (
    SELECT 1 FROM public.gestion_pedidos_partitura WHERE id_obra = p_target_id
  ) INTO v_tgt_pedido;

  IF v_src_pedido AND v_tgt_pedido THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', 'Las dos obras tienen pedido de partitura. Resolvé uno antes de fusionar.'
    );
  END IF;

  v_plain_source := btrim(regexp_replace(coalesce(v_source_titulo, ''), '<[^>]*>', '', 'g'));
  v_plain_target := btrim(regexp_replace(coalesce(v_target_titulo, ''), '<[^>]*>', '', 'g'));

  -- Completar huecos del archivo con datos de la solicitud (sin pisar lo ya cargado).
  UPDATE public.obras t
  SET
    link_drive = COALESCE(NULLIF(btrim(t.link_drive), ''), NULLIF(btrim(s.link_drive), '')),
    link_youtube = COALESCE(NULLIF(btrim(t.link_youtube), ''), NULLIF(btrim(s.link_youtube), '')),
    link_imslp = COALESCE(NULLIF(btrim(t.link_imslp), ''), NULLIF(btrim(s.link_imslp), '')),
    instrumentacion = COALESCE(NULLIF(btrim(t.instrumentacion), ''), NULLIF(btrim(s.instrumentacion), '')),
    duracion_segundos = COALESCE(t.duracion_segundos, s.duracion_segundos),
    anio_composicion = COALESCE(t.anio_composicion, s.anio_composicion),
    id_folder_arcos = COALESCE(NULLIF(btrim(t.id_folder_arcos), ''), NULLIF(btrim(s.id_folder_arcos), '')),
    partitura_imslp = COALESCE(t.partitura_imslp, s.partitura_imslp),
    audios = CASE
      WHEN t.audios IS NULL OR t.audios = '[]'::jsonb THEN COALESCE(s.audios, t.audios)
      ELSE t.audios
    END
  FROM public.obras s
  WHERE t.id = p_target_id
    AND s.id = p_source_id;

  SELECT count(*)::int INTO v_src_parts
  FROM public.obras_particellas WHERE id_obra = p_source_id;
  SELECT count(*)::int INTO v_tgt_parts
  FROM public.obras_particellas WHERE id_obra = p_target_id;

  IF v_src_parts > 0 AND v_tgt_parts = 0 THEN
    UPDATE public.obras_particellas
    SET id_obra = p_target_id
    WHERE id_obra = p_source_id;

    UPDATE public.obras_arcos
    SET id_obra = p_target_id
    WHERE id_obra = p_source_id;
  END IF;

  -- Repertorio: si el destino ya está en el mismo bloque, se descarta la fila de la solicitud.
  DELETE FROM public.repertorio_obras src
  WHERE src.id_obra = p_source_id
    AND EXISTS (
      SELECT 1
      FROM public.repertorio_obras tgt
      WHERE tgt.id_repertorio = src.id_repertorio
        AND tgt.id_obra = p_target_id
    );
  GET DIAGNOSTICS v_repertorio_dropped = ROW_COUNT;

  UPDATE public.repertorio_obras
  SET
    id_obra = p_target_id,
    id_arco_seleccionado = CASE
      WHEN v_src_parts > 0 AND v_tgt_parts = 0 THEN id_arco_seleccionado
      ELSE NULL
    END
  WHERE id_obra = p_source_id;
  GET DIAGNOSTICS v_repertorio_moved = ROW_COUNT;

  DELETE FROM public.repertorio_obras_placeholder_opciones src
  WHERE src.id_obra = p_source_id
    AND EXISTS (
      SELECT 1
      FROM public.repertorio_obras_placeholder_opciones tgt
      WHERE tgt.id_repertorio_obra = src.id_repertorio_obra
        AND tgt.id_obra = p_target_id
    );

  UPDATE public.repertorio_obras_placeholder_opciones
  SET id_obra = p_target_id
  WHERE id_obra = p_source_id;

  UPDATE public.obras_repertorios_legacy
  SET id_obra = p_target_id
  WHERE id_obra = p_source_id;

  -- Seating: soltar colisiones y pasar el resto al destino.
  DELETE FROM public.seating_asignaciones s
  WHERE s.id_obra = p_source_id
    AND EXISTS (
      SELECT 1
      FROM public.seating_asignaciones t
      WHERE t.id_obra = p_target_id
        AND t.id_programa = s.id_programa
        AND (
          (
            s.id_contenedor IS NOT NULL
            AND t.id_contenedor IS NOT NULL
            AND t.id_contenedor = s.id_contenedor
          )
          OR (
            s.id_contenedor IS NULL
            AND t.id_contenedor IS NULL
            AND t.id_particella IS NOT DISTINCT FROM s.id_particella
          )
        )
    );

  UPDATE public.seating_asignaciones
  SET id_obra = p_target_id
  WHERE id_obra = p_source_id;

  UPDATE public.seating_particellas_omitidas
  SET id_obra = p_target_id
  WHERE id_obra = p_source_id;

  UPDATE public.arreglos_referencias
  SET id_obra = p_target_id
  WHERE id_obra = p_source_id;

  UPDATE public.arreglos_referencias
  SET id_obra_referencia = p_target_id
  WHERE id_obra_referencia = p_source_id;

  DELETE FROM public.arreglos_referencias
  WHERE id_obra = p_target_id
    AND id_obra_referencia = p_target_id
    AND (link IS NULL OR btrim(link) = '');

  UPDATE public.obras_ajustes
  SET id_obra = p_target_id
  WHERE id_obra = p_source_id;

  UPDATE public.obras_produccion_log
  SET id_obra = p_target_id
  WHERE id_obra = p_source_id;

  UPDATE public.concerto_participantes
  SET id_obra = p_target_id
  WHERE id_obra = p_source_id;

  DELETE FROM public.ciclo_camara_nma_obras src
  WHERE src.id_obra = p_source_id
    AND EXISTS (
      SELECT 1
      FROM public.ciclo_camara_nma_obras tgt
      WHERE tgt.id_obra = p_target_id
        AND tgt.organico IS NOT DISTINCT FROM src.organico
    );

  UPDATE public.ciclo_camara_nma_obras
  SET id_obra = p_target_id
  WHERE id_obra = p_source_id;

  IF v_src_pedido AND NOT v_tgt_pedido THEN
    UPDATE public.gestion_pedidos_partitura
    SET id_obra = p_target_id
    WHERE id_obra = p_source_id;
  END IF;

  UPDATE public.imslp_catalog
  SET
    id_obra_ofrn = CASE
      WHEN id_obra_ofrn = p_source_id THEN p_target_id
      WHEN id_obra_solicitada = p_source_id
        AND id_obra_ofrn IS NULL
        AND v_target_estado = 'Oficial'
        THEN p_target_id
      ELSE id_obra_ofrn
    END,
    id_obra_solicitada = CASE
      WHEN id_obra_solicitada = p_source_id THEN NULL
      ELSE id_obra_solicitada
    END
  WHERE id_obra_solicitada = p_source_id
     OR id_obra_ofrn = p_source_id;

  -- Tags: unir al destino sin duplicar.
  INSERT INTO public.obras_palabras_clave (id_obra, id_palabra_clave)
  SELECT p_target_id, src.id_palabra_clave
  FROM public.obras_palabras_clave src
  WHERE src.id_obra = p_source_id
    AND NOT EXISTS (
      SELECT 1
      FROM public.obras_palabras_clave tgt
      WHERE tgt.id_obra = p_target_id
        AND tgt.id_palabra_clave = src.id_palabra_clave
    );

  DELETE FROM public.obras WHERE id = p_source_id;
  GET DIAGNOSTICS v_n = ROW_COUNT;

  IF v_n <> 1 THEN
    RAISE EXCEPTION 'No se pudo eliminar la solicitud #% .', p_source_id;
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'source_id', p_source_id,
    'target_id', p_target_id,
    'repertorio_moved', v_repertorio_moved,
    'repertorio_dropped', v_repertorio_dropped,
    'summary',
      format(
        'Solicitud «%s» (#%s) eliminada. Queda «%s» (#%s) en %s bloque(s) de repertorio.',
        coalesce(nullif(v_plain_source, ''), '#' || p_source_id::text),
        p_source_id,
        coalesce(nullif(v_plain_target, ''), '#' || p_target_id::text),
        p_target_id,
        v_repertorio_moved
      )
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN jsonb_build_object('ok', false, 'error', SQLERRM);
END;
$$;

COMMENT ON FUNCTION public.merge_solicitud_obra(bigint, bigint) IS
  'Fusiona una solicitud (source) en una obra existente del archivo (target): remapea repertorio y FKs, elimina la solicitud.';

REVOKE ALL ON FUNCTION public.merge_solicitud_obra(bigint, bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.merge_solicitud_obra(bigint, bigint) TO anon, authenticated;
