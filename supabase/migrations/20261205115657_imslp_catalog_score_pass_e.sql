-- Pasada E: link directo al PDF del Full Score (abrir en pestaña; sin embed).

ALTER TABLE public.imslp_catalog
  ADD COLUMN IF NOT EXISTS score_url text,
  ADD COLUMN IF NOT EXISTS score_file_name text,
  ADD COLUMN IF NOT EXISTS score_enriched_at timestamptz;

COMMENT ON COLUMN public.imslp_catalog.score_url IS
  'Pasada E: URL directa https://imslp.org/images/…pdf del Full Score preferido. Abrir en pestaña nueva.';

COMMENT ON COLUMN public.imslp_catalog.score_file_name IS
  'Pasada E: File Name IMSLP del score resuelto (p.ej. PMLP….pdf).';

COMMENT ON COLUMN public.imslp_catalog.score_enriched_at IS
  'Marca de Pasada E (reanudable: score_enriched_at IS NULL).';

CREATE INDEX IF NOT EXISTS imslp_catalog_score_enriched_at_idx
  ON public.imslp_catalog (score_enriched_at);

CREATE INDEX IF NOT EXISTS imslp_catalog_has_score_url_idx
  ON public.imslp_catalog (id)
  WHERE score_url IS NOT NULL;
