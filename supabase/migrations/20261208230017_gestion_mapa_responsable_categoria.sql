-- Responsable opcional por categoría (default global) + override por gira (instancia).

ALTER TABLE public.gestion_cuestionario_categorias
  ADD COLUMN IF NOT EXISTS id_responsable bigint
    REFERENCES public.integrantes (id) ON DELETE SET NULL;

COMMENT ON COLUMN public.gestion_cuestionario_categorias.id_responsable IS
  'Responsable por defecto de la categoría (plantilla global). Opcional.';

CREATE INDEX IF NOT EXISTS gestion_cuestionario_categorias_responsable_idx
  ON public.gestion_cuestionario_categorias (id_responsable)
  WHERE id_responsable IS NOT NULL;

ALTER TABLE public.gestion_cuestionario_instancias
  ADD COLUMN IF NOT EXISTS id_responsable bigint
    REFERENCES public.integrantes (id) ON DELETE SET NULL;

COMMENT ON COLUMN public.gestion_cuestionario_instancias.id_responsable IS
  'Override de responsable para esta instancia (gira+categoría). NULL = usar el de la categoría.';

CREATE INDEX IF NOT EXISTS gestion_cuestionario_instancias_responsable_idx
  ON public.gestion_cuestionario_instancias (id_responsable)
  WHERE id_responsable IS NOT NULL;
