-- Días antes en blanco en todo el mapa (sin valor por defecto).
ALTER TABLE public.gestion_cuestionario_preguntas
  ALTER COLUMN dias_antes DROP DEFAULT;

ALTER TABLE public.gestion_cuestionario_preguntas
  ALTER COLUMN dias_antes DROP NOT NULL;

ALTER TABLE public.gestion_cuestionario_preguntas
  DROP CONSTRAINT IF EXISTS gestion_cuestionario_preguntas_dias_antes_check;

ALTER TABLE public.gestion_cuestionario_preguntas
  ADD CONSTRAINT gestion_cuestionario_preguntas_dias_antes_check
  CHECK (dias_antes IS NULL OR dias_antes >= 0);

COMMENT ON COLUMN public.gestion_cuestionario_preguntas.dias_antes IS
  'Días antes de la fecha de referencia (inicio de gira). NULL = sin plazo cargado todavía.';

UPDATE public.gestion_cuestionario_preguntas
SET dias_antes = NULL,
    updated_at = now();

CREATE OR REPLACE FUNCTION public.gestion_cuestionario_public_get(p_token uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inst public.gestion_cuestionario_instancias%ROWTYPE;
  v_artista text;
  v_gira text;
  v_result jsonb;
BEGIN
  IF p_token IS NULL THEN
    RAISE EXCEPTION 'token requerido';
  END IF;

  SELECT * INTO v_inst
  FROM public.gestion_cuestionario_instancias
  WHERE token = p_token;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_found');
  END IF;

  IF v_inst.categoria IS DISTINCT FROM 'artista' OR v_inst.id_contratacion IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_artist_form');
  END IF;

  SELECT trim(both FROM concat_ws(' ',
      nullif(i.apellido, ''),
      nullif(i.nombre, '')
    ))
    INTO v_artista
  FROM public.gestion_contrataciones c
  JOIN public.giras_integrantes gi ON gi.id = c.id_giras_integrantes
  JOIN public.integrantes i ON i.id = gi.id_integrante
  WHERE c.id = v_inst.id_contratacion;

  SELECT coalesce(nullif(trim(p.nomenclador), ''), nullif(trim(p.nombre_gira), ''), 'Gira')
    INTO v_gira
  FROM public.gestion_contrataciones c
  JOIN public.giras_integrantes gi ON gi.id = c.id_giras_integrantes
  JOIN public.programas p ON p.id = gi.id_gira
  WHERE c.id = v_inst.id_contratacion;

  SELECT jsonb_build_object(
    'ok', true,
    'instancia', jsonb_build_object(
      'id', v_inst.id,
      'token', v_inst.token,
      'estado', v_inst.estado,
      'fecha_referencia', v_inst.fecha_referencia,
      'respondido_at', v_inst.respondido_at,
      'artista', v_artista,
      'gira', v_gira,
      'categoria', v_inst.categoria
    ),
    'preguntas', coalesce((
      SELECT jsonb_agg(
        jsonb_build_object(
          'id', q.id,
          'codigo', q.codigo,
          'titulo', q.titulo,
          'enunciado', q.enunciado,
          'orden', q.orden,
          'dias_antes', q.dias_antes,
          'fecha_limite', CASE
            WHEN q.dias_antes IS NULL THEN NULL
            ELSE (v_inst.fecha_referencia - q.dias_antes)
          END,
          'permite_texto', q.permite_texto,
          'categoria', q.categoria,
          'tipo', q.tipo,
          'opciones', coalesce((
            SELECT jsonb_agg(
              jsonb_build_object(
                'id', o.id,
                'etiqueta', o.etiqueta,
                'orden', o.orden
              )
              ORDER BY o.orden, o.id
            )
            FROM public.gestion_cuestionario_opciones o
            WHERE o.id_pregunta = q.id AND o.activa
          ), '[]'::jsonb),
          'respuesta', (
            SELECT jsonb_build_object(
              'id_opcion', r.id_opcion,
              'texto', r.texto,
              'hecho', r.hecho,
              'fecha', r.fecha,
              'nota', r.nota,
              'respondido_at', r.respondido_at
            )
            FROM public.gestion_cuestionario_respuestas r
            WHERE r.id_instancia = v_inst.id AND r.id_pregunta = q.id
          )
        )
        ORDER BY q.orden, q.id
      )
      FROM public.gestion_cuestionario_preguntas q
      WHERE q.activa AND q.categoria = 'artista'
    ), '[]'::jsonb)
  ) INTO v_result;

  RETURN v_result;
END;
$$;
