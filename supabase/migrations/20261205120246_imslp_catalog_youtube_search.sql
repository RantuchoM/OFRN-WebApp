-- Búsqueda YouTube (fallback si no hay audio IMSLP). Reanudable.

ALTER TABLE public.imslp_catalog
  ADD COLUMN IF NOT EXISTS youtube_searched_at timestamptz;

COMMENT ON COLUMN public.imslp_catalog.youtube_searched_at IS
  'Marca de búsqueda YouTube Data API (reanudable). Solo filas sin audio IMSLP; llena link_youtube si hay buen candidato (preferir Score, si no versión válida).';

CREATE INDEX IF NOT EXISTS imslp_catalog_youtube_searched_at_idx
  ON public.imslp_catalog (youtube_searched_at);
