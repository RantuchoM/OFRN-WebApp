-- Quita subtítulos de importación 2027 (directores, solistas, ciudades, notas de planilla)
-- que ya quedan duplicados en roster / localías / tipo.

UPDATE public.programas
SET subtitulo = NULL
WHERE fecha_desde >= DATE '2027-01-01'
  AND fecha_desde <= DATE '2027-12-31'
  AND NULLIF(btrim(subtitulo), '') IS NOT NULL;
