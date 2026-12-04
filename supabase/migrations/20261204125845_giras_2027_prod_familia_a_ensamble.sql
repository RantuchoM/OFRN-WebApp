-- Convocatoria 2027: Prod. deja de ser familia de instrumento y pasa a ensamble Prod.
UPDATE public.giras_fuentes gf
SET
  tipo = 'ENSAMBLE',
  valor_id = (SELECT e.id FROM public.ensambles e WHERE e.ensamble = 'Prod.' LIMIT 1),
  valor_texto = NULL
FROM public.programas p
WHERE p.id = gf.id_gira
  AND EXTRACT(YEAR FROM p.fecha_desde) = 2027
  AND gf.tipo = 'FAMILIA'
  AND gf.valor_texto = 'Prod.';

-- Defensa: no dejar duplicados ENSAMBLE Prod. en la misma gira
DELETE FROM public.giras_fuentes gf
USING public.programas p
WHERE p.id = gf.id_gira
  AND EXTRACT(YEAR FROM p.fecha_desde) = 2027
  AND gf.tipo = 'ENSAMBLE'
  AND gf.valor_id = (SELECT e.id FROM public.ensambles e WHERE e.ensamble = 'Prod.' LIMIT 1)
  AND gf.id NOT IN (
    SELECT MIN(gf2.id)
    FROM public.giras_fuentes gf2
    JOIN public.programas p2 ON p2.id = gf2.id_gira
    WHERE EXTRACT(YEAR FROM p2.fecha_desde) = 2027
      AND gf2.tipo = 'ENSAMBLE'
      AND gf2.valor_id = (SELECT e.id FROM public.ensambles e WHERE e.ensamble = 'Prod.' LIMIT 1)
    GROUP BY gf2.id_gira
  );
