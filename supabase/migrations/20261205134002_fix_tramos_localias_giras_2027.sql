-- Alinea tramos 2027 con localías del PDF.
-- Patrón Valle Cipolletti→Regina: 2 tramos, último día en Regina.
-- Limpia tramos Cipo/Regina que quedaron en giras que ahora son solo Viedma.

CREATE OR REPLACE FUNCTION pg_temp.reset_single_tramo(
  p_gira bigint,
  p_loc_ids bigint[]
) RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  v_desde date;
  v_hasta date;
  v_seg bigint;
  v_id bigint;
BEGIN
  SELECT fecha_desde, fecha_hasta INTO v_desde, v_hasta
  FROM public.programas WHERE id = p_gira;
  IF v_desde IS NULL OR v_hasta IS NULL THEN
    RAISE EXCEPTION 'Gira % sin fechas', p_gira;
  END IF;

  DELETE FROM public.giras_tramo_cortes WHERE id_gira = p_gira;
  DELETE FROM public.giras_tramo_segmentos WHERE id_gira = p_gira;

  INSERT INTO public.giras_tramo_segmentos (id_gira, indice, fecha_desde, fecha_hasta)
  VALUES (p_gira, 0, v_desde, v_hasta)
  RETURNING id INTO v_seg;

  FOREACH v_id IN ARRAY p_loc_ids LOOP
    INSERT INTO public.giras_tramo_localidades (id_segmento, id_localidad)
    VALUES (v_seg, v_id);
  END LOOP;

  UPDATE public.programas_hospedajes
  SET id_segmento = v_seg
  WHERE id_programa = p_gira;

  DELETE FROM public.giras_localidades WHERE id_gira = p_gira;
  FOREACH v_id IN ARRAY p_loc_ids LOOP
    INSERT INTO public.giras_localidades (id_gira, id_localidad)
    VALUES (p_gira, v_id);
  END LOOP;
END;
$$;

-- Dos tramos: loc1 hasta el corte, loc2 desde el corte (último día = loc2).
CREATE OR REPLACE FUNCTION pg_temp.set_two_tramos(
  p_gira bigint,
  p_loc1 bigint,
  p_loc2 bigint,
  p_corte date,
  p_hora time DEFAULT '10:00'::time
) RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  v_desde date;
  v_hasta date;
  v_seg0 bigint;
  v_seg1 bigint;
BEGIN
  SELECT fecha_desde, fecha_hasta INTO v_desde, v_hasta
  FROM public.programas WHERE id = p_gira;
  IF v_desde IS NULL OR v_hasta IS NULL THEN
    RAISE EXCEPTION 'Gira % sin fechas', p_gira;
  END IF;
  IF p_corte IS NULL OR p_corte < v_desde OR p_corte > v_hasta THEN
    RAISE EXCEPTION 'Corte % fuera de rango %–% (gira %)', p_corte, v_desde, v_hasta, p_gira;
  END IF;

  DELETE FROM public.giras_tramo_cortes WHERE id_gira = p_gira;
  DELETE FROM public.giras_tramo_segmentos WHERE id_gira = p_gira;

  INSERT INTO public.giras_tramo_cortes (
    id_gira, orden, fecha, hora,
    fecha_checkout, hora_checkout, fecha_checkin, hora_checkin
  ) VALUES (
    p_gira, 1, p_corte, p_hora,
    p_corte, '10:00'::time, p_corte, '14:00'::time
  );

  INSERT INTO public.giras_tramo_segmentos (id_gira, indice, fecha_desde, fecha_hasta)
  VALUES (p_gira, 0, v_desde, p_corte)
  RETURNING id INTO v_seg0;

  INSERT INTO public.giras_tramo_segmentos (id_gira, indice, fecha_desde, fecha_hasta)
  VALUES (p_gira, 1, p_corte, v_hasta)
  RETURNING id INTO v_seg1;

  INSERT INTO public.giras_tramo_localidades (id_segmento, id_localidad)
  VALUES (v_seg0, p_loc1), (v_seg1, p_loc2);

  -- Hospedajes legacy: asignar al tramo 0 (staff puede reubicar).
  UPDATE public.programas_hospedajes
  SET id_segmento = v_seg0
  WHERE id_programa = p_gira;

  DELETE FROM public.giras_localidades WHERE id_gira = p_gira;
  INSERT INTO public.giras_localidades (id_gira, id_localidad) VALUES (p_gira, p_loc1);
  INSERT INTO public.giras_localidades (id_gira, id_localidad) VALUES (p_gira, p_loc2);
END;
$$;

-- Corte = fecha_hasta del programa (último día = segunda localía).
DO $$
DECLARE
  r record;
BEGIN
  -- P2 #202 Voces → un solo tramo Viedma
  IF EXISTS (SELECT 1 FROM programas WHERE id = 202 AND nomenclador = 'Sinf 02/27') THEN
    PERFORM pg_temp.reset_single_tramo(202, ARRAY[57]::bigint[]);
  END IF;

  -- P3 #203 → Regina luego Roca (último día Roca)
  SELECT * INTO r FROM programas WHERE id = 203 AND nomenclador = 'Sinf 03/27';
  IF FOUND THEN
    PERFORM pg_temp.set_two_tramos(203, 60, 30, r.fecha_hasta, '10:00'::time);
  END IF;

  -- P5 #206 → Bariloche luego El Bolsón (último día Bolson)
  SELECT * INTO r FROM programas WHERE id = 206 AND nomenclador = 'Sinf 05/27';
  IF FOUND THEN
    PERFORM pg_temp.set_two_tramos(206, 5, 23, r.fecha_hasta, '10:00'::time);
  END IF;

  -- P6 #207 Ecos → un solo tramo Viedma (quita Cipo/Regina heredados)
  IF EXISTS (SELECT 1 FROM programas WHERE id = 207 AND nomenclador = 'Sinf 06/27') THEN
    PERFORM pg_temp.reset_single_tramo(207, ARRAY[57]::bigint[]);
  END IF;

  -- P7 #205 Fuego → Cipolletti luego Regina (último día Regina)
  SELECT * INTO r FROM programas WHERE id = 205 AND nomenclador = 'Sinf 07/27';
  IF FOUND THEN
    PERFORM pg_temp.set_two_tramos(205, 16, 60, r.fecha_hasta, '10:00'::time);
  END IF;

  -- P12 #212 Feria → Roca luego Cipolletti (último día Cipolletti)
  SELECT * INTO r FROM programas WHERE id = 212 AND nomenclador = 'CF 05/27';
  IF FOUND THEN
    PERFORM pg_temp.set_two_tramos(212, 30, 16, r.fecha_hasta, '10:00'::time);
  END IF;

  -- P13 #213 Euforia → un solo tramo Viedma
  IF EXISTS (SELECT 1 FROM programas WHERE id = 213 AND nomenclador = 'Sinf 13/27') THEN
    PERFORM pg_temp.reset_single_tramo(213, ARRAY[57]::bigint[]);
  END IF;
END $$;
