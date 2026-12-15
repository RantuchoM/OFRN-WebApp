-- Materializa ensayos de ensamble (tipo 13) 2027 desde la proyección de proyección.
-- Fuente: ensamble_proyeccion_ensayos × tramos de ensamble_proyeccion_config (2027).
-- Excluye ES y CPAT (ya cargados a mano). Idempotente por (ensamble, fecha, horas).

DO $$
DECLARE
  v_anio int := 2027;
  v_tramos jsonb;
  v_inserted int := 0;
  v_skipped int := 0;
  r record;
  t jsonb;
  v_desde date;
  v_hasta date;
  v_monday date;
  v_day date;
  v_evento_id bigint;
BEGIN
  SELECT c.tramos
  INTO v_tramos
  FROM public.ensamble_proyeccion_config c
  WHERE c.anio = v_anio;

  IF v_tramos IS NULL OR jsonb_typeof(v_tramos) <> 'array' OR jsonb_array_length(v_tramos) = 0 THEN
    RAISE EXCEPTION 'No hay tramos en ensamble_proyeccion_config para %', v_anio;
  END IF;

  FOR t IN SELECT * FROM jsonb_array_elements(v_tramos)
  LOOP
    v_desde := (t->>'desde')::date;
    v_hasta := COALESCE((t->>'hasta')::date, v_desde);
    IF v_desde IS NULL OR v_hasta IS NULL THEN
      CONTINUE;
    END IF;
    IF v_desde > v_hasta THEN
      -- swap
      SELECT v_hasta, v_desde INTO v_desde, v_hasta;
    END IF;

    -- Lunes inclusivos del tramo (misma regla que listMondays / normalizeTramo).
    v_monday := v_desde + ((8 - EXTRACT(ISODOW FROM v_desde)::int) % 7);
    IF v_monday < v_desde THEN
      v_monday := v_monday + 7;
    END IF;

    WHILE v_monday <= v_hasta LOOP
      FOR r IN
        SELECT
          pe.id_ensamble,
          pe.iso_dow,
          pe.hora_inicio,
          pe.hora_fin,
          pe.id_locacion,
          COALESCE(NULLIF(BTRIM(pe.titulo), ''), 'Ensayo Regular') AS titulo,
          en.ensamble
        FROM public.ensamble_proyeccion_ensayos pe
        JOIN public.ensambles en ON en.id = pe.id_ensamble
        WHERE pe.activo = true
          AND COALESCE(en.es_ensamble_local, false) = true
          AND en.ensamble NOT IN ('ES', 'CPAT')
      LOOP
        v_day := v_monday + (r.iso_dow - 1);

        IF EXISTS (
          SELECT 1
          FROM public.eventos e
          JOIN public.eventos_ensambles ee ON ee.id_evento = e.id
          WHERE ee.id_ensamble = r.id_ensamble
            AND e.id_tipo_evento = 13
            AND COALESCE(e.is_deleted, false) = false
            AND e.fecha = v_day
            AND e.hora_inicio = r.hora_inicio
            AND e.hora_fin = r.hora_fin
        ) THEN
          v_skipped := v_skipped + 1;
          CONTINUE;
        END IF;

        INSERT INTO public.eventos (
          id_tipo_evento,
          id_locacion,
          fecha,
          hora_inicio,
          hora_fin,
          descripcion,
          visible_agenda,
          tecnica,
          es_didactico,
          is_deleted,
          creation_source
        ) VALUES (
          13,
          r.id_locacion,
          v_day,
          r.hora_inicio,
          r.hora_fin,
          r.titulo,
          true,
          false,
          false,
          false,
          'script'
        )
        RETURNING id INTO v_evento_id;

        INSERT INTO public.eventos_ensambles (id_evento, id_ensamble)
        VALUES (v_evento_id, r.id_ensamble);

        v_inserted := v_inserted + 1;
      END LOOP;

      v_monday := v_monday + 7;
    END LOOP;
  END LOOP;

  RAISE NOTICE 'seed_ensayos_ensambles_proyeccion_2027: inserted=%, skipped_existing=%',
    v_inserted, v_skipped;
END $$;

-- Verificación rápida
SELECT en.ensamble, count(*)::int AS n_2027,
  min(e.fecha) AS desde, max(e.fecha) AS hasta
FROM public.eventos e
JOIN public.eventos_ensambles ee ON ee.id_evento = e.id
JOIN public.ensambles en ON en.id = ee.id_ensamble
WHERE e.id_tipo_evento = 13
  AND COALESCE(e.is_deleted, false) = false
  AND e.fecha >= DATE '2027-01-01'
  AND e.fecha <= DATE '2027-12-31'
  AND COALESCE(en.es_ensamble_local, false) = true
GROUP BY en.ensamble
ORDER BY en.ensamble;
