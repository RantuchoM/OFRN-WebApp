-- Pasada D: audio de referencia (IMSLP imslpaudio + YouTube fallback).

ALTER TABLE public.imslp_catalog
  ADD COLUMN IF NOT EXISTS audio_refs jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS link_youtube text,
  ADD COLUMN IF NOT EXISTS audio_enriched_at timestamptz;

COMMENT ON COLUMN public.imslp_catalog.audio_refs IS
  'Pasada D: audios de referencia [{url, label, mime, source: imslp|youtube}]. Preferir imslp (ogg/mp3).';

COMMENT ON COLUMN public.imslp_catalog.link_youtube IS
  'Pasada D: primer YouTube seguro si no hay / además de audio IMSLP; al Solicitar → obras.link_youtube.';

COMMENT ON COLUMN public.imslp_catalog.audio_enriched_at IS
  'Marca de Pasada D (reanudable: audio_enriched_at IS NULL).';

CREATE INDEX IF NOT EXISTS imslp_catalog_audio_enriched_at_idx
  ON public.imslp_catalog (audio_enriched_at);

CREATE INDEX IF NOT EXISTS imslp_catalog_has_audio_refs_idx
  ON public.imslp_catalog ((jsonb_array_length(audio_refs)))
  WHERE jsonb_array_length(audio_refs) > 0;
