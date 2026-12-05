-- Pasada E: varios Scores (una URL por edición / Complete Score).

ALTER TABLE public.imslp_catalog
  ADD COLUMN IF NOT EXISTS score_refs jsonb NOT NULL DEFAULT '[]'::jsonb;

COMMENT ON COLUMN public.imslp_catalog.score_refs IS
  'Pasada E: lista de Scores PDF [{url, fileName, label, editionIndex?}]. score_url = preferido (primero).';

COMMENT ON COLUMN public.imslp_catalog.score_url IS
  'Pasada E: URL directa del Score preferido (primer ítem de score_refs). Abrir en pestaña nueva.';
