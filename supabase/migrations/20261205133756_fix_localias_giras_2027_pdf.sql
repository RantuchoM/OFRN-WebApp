-- Corrige giras_localidades de programas Sinf/CF 2027 según PDF
-- «OFRN Temporada 2027 · Programas 1 a 16» (4 dic 2026).
-- Las zonas (Andina / Atlántica / Valle) ya estaban bien; solo localías cruzadas.

-- Helper: reemplaza el set de localías de una gira (orden = orden de inserción).
CREATE OR REPLACE FUNCTION pg_temp.replace_gira_localidades(p_gira bigint, p_ids bigint[])
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  v_id bigint;
BEGIN
  DELETE FROM public.giras_localidades WHERE id_gira = p_gira;
  FOREACH v_id IN ARRAY p_ids LOOP
    INSERT INTO public.giras_localidades (id_gira, id_localidad)
    VALUES (p_gira, v_id);
  END LOOP;
END;
$$;

-- P2 #202 Voces en la inmensidad → solo Viedma (57)
SELECT pg_temp.replace_gira_localidades(202, ARRAY[57]::bigint[])
WHERE EXISTS (
  SELECT 1 FROM public.programas
  WHERE id = 202 AND nomenclador = 'Sinf 02/27'
);

-- P3 #203 A confirmar → Villa Regina (60), General Roca (30)
SELECT pg_temp.replace_gira_localidades(203, ARRAY[60, 30]::bigint[])
WHERE EXISTS (
  SELECT 1 FROM public.programas
  WHERE id = 203 AND nomenclador = 'Sinf 03/27'
);

-- P5 #206 Donde habita la nostalgia → Bariloche (5), El Bolsón (23)
SELECT pg_temp.replace_gira_localidades(206, ARRAY[5, 23]::bigint[])
WHERE EXISTS (
  SELECT 1 FROM public.programas
  WHERE id = 206 AND nomenclador = 'Sinf 05/27'
);

-- P6 #207 Ecos del alma → Viedma (57)
SELECT pg_temp.replace_gira_localidades(207, ARRAY[57]::bigint[])
WHERE EXISTS (
  SELECT 1 FROM public.programas
  WHERE id = 207 AND nomenclador = 'Sinf 06/27'
);

-- P7 #205 El fuego del romanticismo → Cipolletti (16), Villa Regina (60)
SELECT pg_temp.replace_gira_localidades(205, ARRAY[16, 60]::bigint[])
WHERE EXISTS (
  SELECT 1 FROM public.programas
  WHERE id = 205 AND nomenclador = 'Sinf 07/27'
);

-- P12 #212 Feria del Libro → General Roca (30), Cipolletti (16)
SELECT pg_temp.replace_gira_localidades(212, ARRAY[30, 16]::bigint[])
WHERE EXISTS (
  SELECT 1 FROM public.programas
  WHERE id = 212 AND nomenclador = 'CF 05/27'
);

-- P13 #213 Euforia y Pasión → Viedma (57)
SELECT pg_temp.replace_gira_localidades(213, ARRAY[57]::bigint[])
WHERE EXISTS (
  SELECT 1 FROM public.programas
  WHERE id = 213 AND nomenclador = 'Sinf 13/27'
);

-- Observaciones de concierto que nombraban la localía equivocada
UPDATE public.eventos e
SET observaciones_internas = 'Viedma (PDF temporada 2027 P2)'
FROM public.programas p
WHERE e.id_gira = p.id
  AND p.id = 202
  AND p.nomenclador = 'Sinf 02/27'
  AND COALESCE(e.is_deleted, false) = false
  AND e.id_tipo_evento = 1
  AND e.observaciones_internas IS NOT NULL;

UPDATE public.eventos e
SET observaciones_internas = CASE
  WHEN e.fecha = '2027-04-09' THEN 'Villa Regina 21:00 (PDF P3; fecha tentativa legacy)'
  WHEN e.fecha = '2027-04-10' THEN 'General Roca 12:00 (PDF P3; fecha tentativa legacy)'
  ELSE e.observaciones_internas
END
FROM public.programas p
WHERE e.id_gira = p.id
  AND p.id = 203
  AND p.nomenclador = 'Sinf 03/27'
  AND COALESCE(e.is_deleted, false) = false
  AND e.id_tipo_evento = 1;

UPDATE public.eventos e
SET observaciones_internas = CASE
  WHEN e.fecha = '2027-05-21' THEN 'Bariloche 21:00 (PDF P5)'
  WHEN e.fecha = '2027-05-22' THEN 'El Bolsón 12:00 (PDF P5)'
  ELSE e.observaciones_internas
END
FROM public.programas p
WHERE e.id_gira = p.id
  AND p.id = 206
  AND p.nomenclador = 'Sinf 05/27'
  AND COALESCE(e.is_deleted, false) = false
  AND e.id_tipo_evento = 1;

UPDATE public.eventos e
SET observaciones_internas = CASE
  WHEN e.fecha = '2027-06-18' THEN 'Cipolletti 20:00 (PDF P7)'
  WHEN e.fecha = '2027-06-19' THEN 'Villa Regina 19:00 (PDF P7)'
  ELSE e.observaciones_internas
END
FROM public.programas p
WHERE e.id_gira = p.id
  AND p.id = 205
  AND p.nomenclador = 'Sinf 07/27'
  AND COALESCE(e.is_deleted, false) = false
  AND e.id_tipo_evento = 1;

UPDATE public.eventos e
SET observaciones_internas = CASE
  WHEN e.fecha = '2027-10-09' THEN 'General Roca 20:00 (PDF P12)'
  WHEN e.fecha = '2027-10-10' THEN 'Cipolletti 20:00 (PDF P12)'
  ELSE e.observaciones_internas
END
FROM public.programas p
WHERE e.id_gira = p.id
  AND p.id = 212
  AND p.nomenclador = 'CF 05/27'
  AND COALESCE(e.is_deleted, false) = false
  AND e.id_tipo_evento = 1;
