-- Aclaraciones de ensayos de ensamble 2027 → «Ensayo Regular».
-- Excluye ES y CPAT (cargados a mano con títulos propios).
-- Idempotente.

WITH target AS (
  SELECT DISTINCT ev.id
  FROM public.eventos ev
  JOIN public.eventos_ensambles ee ON ee.id_evento = ev.id
  JOIN public.ensambles e ON e.id = ee.id_ensamble
  WHERE ev.id_tipo_evento = 13
    AND COALESCE(ev.tecnica, false) = false
    AND COALESCE(ev.is_deleted, false) = false
    AND ev.fecha >= '2027-01-01'
    AND ev.fecha <= '2027-12-31'
    AND e.ensamble NOT IN ('ES', 'CPAT')
    AND COALESCE(ev.descripcion, '') IS DISTINCT FROM 'Ensayo Regular'
)
UPDATE public.eventos ev
SET descripcion = 'Ensayo Regular'
FROM target t
WHERE ev.id = t.id;

-- Fuente de proyección: evita re-sembrar títulos con obras embebidas.
UPDATE public.ensamble_proyeccion_ensayos pe
SET titulo = 'Ensayo Regular'
FROM public.ensambles en
WHERE en.id = pe.id_ensamble
  AND en.ensamble NOT IN ('ES', 'CPAT')
  AND COALESCE(NULLIF(BTRIM(pe.titulo), ''), 'Ensayo Regular')
      IS DISTINCT FROM 'Ensayo Regular';
