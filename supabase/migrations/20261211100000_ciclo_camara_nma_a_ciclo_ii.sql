-- Nueva Música Argentina (NMA): el ciclo correcto es Ciclo de Cámara II (no I).
-- 1) RPCs / trigger identifican los programas "Ciclo de Cámara II — <ENSAMBLE>" (antes "... I — ...").
-- 2) Catálogo: ciclo = 'camara_ii' (default incluido).
-- 3) fecha_hasta: se revierte lo que 20261210140000 hizo a los programas REALES del Ciclo I
--    (ABRON, BRAT, PV, TREPUN, VS: 2027-05-02) y se aplica la misma regla de ventana unificada al Ciclo II
--    (todas las ventanas terminan el último día de la última ventana: 2027-09-05).
-- No se mueven programas, eventos ni repertorio: los programas de Ciclo II ya existían y las
-- elecciones NMA en repertorio_obras eran 0 en los programas del Ciclo I.
-- Spec: docs/specs/ciclo-camara-nueva-musica-argentina.md
-- Programa "Ciclo de Cámara II — <ENSAMBLE>" del ensamble (año del ciclo).
CREATE OR REPLACE FUNCTION public.ciclo_camara_nma_programa_ensamble(
  p_id_ensamble bigint,
  p_anio integer DEFAULT 2027
)
RETURNS bigint
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id
  FROM public.programas p
  JOIN public.giras_fuentes gf
    ON gf.id_gira = p.id AND gf.tipo = 'ENSAMBLE' AND gf.valor_id = p_id_ensamble
  WHERE p.nombre_gira LIKE 'Ciclo de Cámara II — %'
    AND extract(year FROM p.fecha_desde)::integer = p_anio
  ORDER BY p.fecha_desde, p.id
  LIMIT 1;
$$;

-- Ensambles (distintos programas Ciclo II) que ya tienen la obra, excluyendo un programa.
CREATE OR REPLACE FUNCTION public.ciclo_camara_nma_ocupantes(
  p_id_obra bigint,
  p_excluir_programa bigint DEFAULT NULL,
  p_anio integer DEFAULT 2027,
  p_excluir_fila bigint DEFAULT NULL
)
RETURNS TABLE (id_programa bigint, id_ensamble bigint, ensamble text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT DISTINCT p.id, e.id, e.ensamble
  FROM public.repertorio_obras ro
  JOIN public.programas_repertorios pr ON pr.id = ro.id_repertorio
  JOIN public.programas p ON p.id = pr.id_programa
  LEFT JOIN public.giras_fuentes gf
    ON gf.id_gira = p.id AND gf.tipo = 'ENSAMBLE'
  LEFT JOIN public.ensambles e ON e.id = gf.valor_id
  WHERE ro.id_obra = p_id_obra
    AND p.nombre_gira LIKE 'Ciclo de Cámara II — %'
    AND extract(year FROM p.fecha_desde)::integer = p_anio
    AND (p_excluir_programa IS NULL OR p.id <> p_excluir_programa)
    AND (p_excluir_fila IS NULL OR ro.id <> p_excluir_fila);
$$;

-- ---------------------------------------------------------------------------
-- 3. RPC ocupación (todas las elecciones, sin importar a qué ensamble pertenece quien consulta)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.ciclo_camara_nma_ocupacion(p_anio integer DEFAULT 2027)
RETURNS TABLE (id_obra bigint, id_ensamble bigint, ensamble text, id_programa bigint)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT DISTINCT ro.id_obra, e.id, e.ensamble, p.id
  FROM public.repertorio_obras ro
  JOIN public.programas_repertorios pr ON pr.id = ro.id_repertorio
  JOIN public.programas p ON p.id = pr.id_programa
  JOIN public.giras_fuentes gf ON gf.id_gira = p.id AND gf.tipo = 'ENSAMBLE'
  JOIN public.ensambles e ON e.id = gf.valor_id
  WHERE ro.id_obra IN (SELECT c.id_obra FROM public.ciclo_camara_nma_obras c)
    AND p.nombre_gira LIKE 'Ciclo de Cámara II — %'
    AND extract(year FROM p.fecha_desde)::integer = p_anio;
$$;

-- ---------------------------------------------------------------------------
-- 4. RPC toggle
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.ciclo_camara_nma_toggle(
  p_id_obra bigint,
  p_id_ensamble bigint,
  p_seleccionar boolean,
  p_id_integrante bigint DEFAULT NULL,
  p_forzar boolean DEFAULT false,
  p_anio integer DEFAULT 2027
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor bigint;
  v_curador boolean;
  v_programa bigint;
  v_bloque bigint;
  v_en_def boolean;
  v_titulo text;
  v_otros integer;
  v_nombres text;
  v_orden integer;
  v_nueva bigint;
  v_borradas integer;
BEGIN
  v_actor := public.ciclo_camara_nma_actor(p_id_integrante);
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'No se pudo identificar al usuario que realiza la elección.';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.ciclo_camara_nma_obras c WHERE c.id_obra = p_id_obra) THEN
    RAISE EXCEPTION 'La obra no pertenece al catálogo Nueva Música Argentina del Ciclo de Cámara II.';
  END IF;

  v_curador := public.ciclo_camara_nma_es_curador(v_actor);
  IF NOT public.ciclo_camara_nma_puede_gestionar(v_actor, p_id_ensamble) THEN
    RAISE EXCEPTION 'No coordinás este ensamble: solo podés elegir o quitar obras de tu propio ensamble.';
  END IF;

  v_programa := public.ciclo_camara_nma_programa_ensamble(p_id_ensamble, p_anio);
  IF v_programa IS NULL THEN
    RAISE EXCEPTION 'El ensamble no tiene un programa "Ciclo de Cámara II" para % en la base.', p_anio;
  END IF;

  -- Serializa elecciones concurrentes sobre la misma obra (evita pasar de 2 ensambles por carrera).
  PERFORM pg_advisory_xact_lock(hashtextextended('ciclo_camara_nma_obra:' || p_id_obra::text, 0));

  IF p_seleccionar THEN
    IF EXISTS (
      SELECT 1
      FROM public.repertorio_obras ro
      JOIN public.programas_repertorios pr ON pr.id = ro.id_repertorio
      WHERE pr.id_programa = v_programa AND ro.id_obra = p_id_obra
    ) THEN
      RETURN jsonb_build_object('ok', true, 'accion', 'sin_cambios', 'id_programa', v_programa);
    END IF;

    SELECT count(*), string_agg(DISTINCT coalesce(o.ensamble, 'programa ' || o.id_programa), ', ')
      INTO v_otros, v_nombres
    FROM public.ciclo_camara_nma_ocupantes(p_id_obra, v_programa, p_anio) o;

    IF v_otros >= 2 THEN
      IF v_curador AND p_forzar THEN
        NULL; -- curador/admin pueden forzar un 3er ensamble (el trigger no bloquea inserts definer)
      ELSE
        SELECT regexp_replace(ob.titulo, '<[^>]*>', '', 'g') INTO v_titulo
        FROM public.obras ob WHERE ob.id = p_id_obra;
        RAISE EXCEPTION 'La obra «%» ya fue elegida por 2 ensambles (%). Cada obra admite como máximo 2 ensambles.',
          coalesce(btrim(v_titulo), p_id_obra::text), v_nombres;
      END IF;
    END IF;

    SELECT pr.id, pr.en_definicion INTO v_bloque, v_en_def
    FROM public.programas_repertorios pr
    WHERE pr.id_programa = v_programa
    ORDER BY pr.orden NULLS LAST, pr.id
    LIMIT 1;

    IF v_bloque IS NULL THEN
      INSERT INTO public.programas_repertorios (id_programa, nombre, orden)
      VALUES (v_programa, 'Repertorio', 1)
      RETURNING id, en_definicion INTO v_bloque, v_en_def;
    END IF;

    SELECT coalesce(max(ro.orden), 0) + 1 INTO v_orden
    FROM public.repertorio_obras ro WHERE ro.id_repertorio = v_bloque;

    INSERT INTO public.repertorio_obras (id_repertorio, id_obra, orden, estado_curaduria, en_definicion)
    VALUES (v_bloque, p_id_obra, v_orden, 'Propuesto', coalesce(v_en_def, false))
    RETURNING id INTO v_nueva;

    RETURN jsonb_build_object(
      'ok', true,
      'accion', 'seleccionada',
      'id_programa', v_programa,
      'id_repertorio', v_bloque,
      'id_repertorio_obra', v_nueva,
      'forzada', v_otros >= 2
    );
  END IF;

  DELETE FROM public.repertorio_obras ro
  USING public.programas_repertorios pr
  WHERE pr.id = ro.id_repertorio
    AND pr.id_programa = v_programa
    AND ro.id_obra = p_id_obra;
  GET DIAGNOSTICS v_borradas = ROW_COUNT;

  RETURN jsonb_build_object(
    'ok', true,
    'accion', CASE WHEN v_borradas > 0 THEN 'quitada' ELSE 'sin_cambios' END,
    'id_programa', v_programa,
    'borradas', v_borradas
  );
END;
$$;


-- SECURITY INVOKER a propósito: solo se aplica a clientes API (anon/authenticated).
-- Las inserciones hechas por ciclo_camara_nma_toggle (SECURITY DEFINER), seeds y service_role no se bloquean aquí
-- (el toggle valida permisos y cupo por su cuenta).
CREATE OR REPLACE FUNCTION public.ciclo_camara_nma_trg_limite_ensambles()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_programa bigint;
  v_nombre text;
  v_fecha date;
  v_otros integer;
  v_nombres text;
  v_titulo text;
BEGIN
  IF NEW.id_obra IS NULL THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE'
     AND NEW.id_obra IS NOT DISTINCT FROM OLD.id_obra
     AND NEW.id_repertorio IS NOT DISTINCT FROM OLD.id_repertorio THEN
    RETURN NEW;
  END IF;

  -- Seeds / SQL directo / service_role / toggle (definer) no se bloquean.
  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  SELECT i.id_programa, i.nombre_gira, i.fecha_desde
    INTO v_programa, v_nombre, v_fecha
  FROM public.ciclo_camara_nma_programa_info(NEW.id_repertorio) i;

  IF v_programa IS NULL OR v_nombre NOT LIKE 'Ciclo de Cámara II — %' THEN
    RETURN NEW;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.ciclo_camara_nma_obras c WHERE c.id_obra = NEW.id_obra) THEN
    RETURN NEW;
  END IF;

  -- Mismo lock que usa el toggle, para serializar contra elecciones concurrentes.
  PERFORM pg_advisory_xact_lock(hashtextextended('ciclo_camara_nma_obra:' || NEW.id_obra::text, 0));

  SELECT count(*), string_agg(DISTINCT coalesce(o.ensamble, 'programa ' || o.id_programa), ', ')
    INTO v_otros, v_nombres
  FROM public.ciclo_camara_nma_ocupantes(
    NEW.id_obra,
    v_programa,
    extract(year FROM v_fecha)::integer,
    CASE WHEN TG_OP = 'UPDATE' THEN NEW.id ELSE NULL END
  ) o;

  IF v_otros >= 2 THEN
    SELECT regexp_replace(ob.titulo, '<[^>]*>', '', 'g') INTO v_titulo
    FROM public.obras ob WHERE ob.id = NEW.id_obra;
    RAISE EXCEPTION 'La obra «%» ya fue elegida por 2 ensambles del Ciclo de Cámara II (%). Cada obra admite como máximo 2 ensambles.',
      coalesce(btrim(v_titulo), NEW.id_obra::text), v_nombres;
  END IF;

  RETURN NEW;
END;
$$;


-- ---------------------------------------------------------------------------
-- Datos
-- ---------------------------------------------------------------------------
ALTER TABLE public.ciclo_camara_nma_obras ALTER COLUMN ciclo SET DEFAULT 'camara_ii';
UPDATE public.ciclo_camara_nma_obras SET ciclo = 'camara_ii' WHERE ciclo = 'camara_i';
COMMENT ON TABLE public.ciclo_camara_nma_obras IS
  'Catálogo "Nueva Música Argentina" del Ciclo de Cámara II (AAC/FAC/UNTREF). instituciones = códigos AAC|FAC|UNTREF.';
COMMENT ON COLUMN public.ciclo_camara_nma_obras.ciclo IS
  'Identificador de ciclo para reuso (por defecto camara_ii).';

-- Ciclo I (real): vuelve a cerrar el 2/5 los 5 programas que 20261210140000 había llevado al 9/5.
UPDATE public.programas
SET fecha_hasta = DATE '2027-05-02'
WHERE nombre_gira IN (
  'Ciclo de Cámara I — ABRON', 'Ciclo de Cámara I — BRAT', 'Ciclo de Cámara I — PV',
  'Ciclo de Cámara I — TREPUN', 'Ciclo de Cámara I — VS'
)
  AND fecha_desde >= DATE '2027-01-01' AND fecha_desde < DATE '2028-01-01'
  AND fecha_hasta = DATE '2027-05-09';

-- Ciclo II: ventana unificada hasta 2027-09-05.
UPDATE public.programas
SET fecha_hasta = DATE '2027-09-05'
WHERE nombre_gira LIKE 'Ciclo de Cámara II — %'
  AND fecha_desde >= DATE '2027-01-01' AND fecha_desde < DATE '2028-01-01'
  AND fecha_hasta IS DISTINCT FROM DATE '2027-09-05';