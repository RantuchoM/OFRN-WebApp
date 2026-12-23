-- La misma persona puede ser compositor y arreglador de una obra.
-- El unique anterior (id_obra, id_compositor) rechazaba la segunda fila
-- aunque el rol fuera distinto (p. ej. Lema compositor y Lema arreglador).

ALTER TABLE public.obras_compositores
  DROP CONSTRAINT IF EXISTS obras_compositores_id_obra_id_compositor_key;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'obras_compositores_id_obra_id_compositor_rol_key'
      AND conrelid = 'public.obras_compositores'::regclass
  ) THEN
    ALTER TABLE public.obras_compositores
      ADD CONSTRAINT obras_compositores_id_obra_id_compositor_rol_key
      UNIQUE (id_obra, id_compositor, rol);
  END IF;
END $$;

-- Reponer el crédito de arreglador cuando id_arreglador está cargado
-- y no hay ninguna fila rol = arreglador (incluye el caso compositor = arreglador).
INSERT INTO public.obras_compositores (id_obra, id_compositor, rol)
SELECT o.id, o.id_arreglador, 'arreglador'
FROM public.obras o
WHERE o.id_arreglador IS NOT NULL
  AND NOT EXISTS (
    SELECT 1
    FROM public.obras_compositores oc
    WHERE oc.id_obra = o.id
      AND oc.rol = 'arreglador'
  );
