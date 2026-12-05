-- Cache diario / sync delta de repertorio: obras necesita updated_at.
-- Reutiliza entrada_touch_updated_at (BEFORE UPDATE → now()).

ALTER TABLE public.obras
  ADD COLUMN IF NOT EXISTS updated_at timestamptz;

UPDATE public.obras
SET updated_at = COALESCE(created_at, timezone('utc'::text, now()))
WHERE updated_at IS NULL;

ALTER TABLE public.obras
  ALTER COLUMN updated_at SET DEFAULT timezone('utc'::text, now()),
  ALTER COLUMN updated_at SET NOT NULL;

CREATE INDEX IF NOT EXISTS obras_updated_at_idx
  ON public.obras (updated_at DESC);

DROP TRIGGER IF EXISTS obras_touch_updated_at ON public.obras;
CREATE TRIGGER obras_touch_updated_at
  BEFORE UPDATE ON public.obras
  FOR EACH ROW
  EXECUTE FUNCTION public.entrada_touch_updated_at();

COMMENT ON COLUMN public.obras.updated_at IS
  'Última edición de la fila. Alimenta cache local diario + sync delta (updated_at > last_sync).';

-- imslp_catalog ya tiene updated_at; asegurar trigger para enrich/updates sin set manual.
DROP TRIGGER IF EXISTS imslp_catalog_touch_updated_at ON public.imslp_catalog;
CREATE TRIGGER imslp_catalog_touch_updated_at
  BEFORE UPDATE ON public.imslp_catalog
  FOR EACH ROW
  EXECUTE FUNCTION public.entrada_touch_updated_at();

CREATE INDEX IF NOT EXISTS imslp_catalog_updated_at_idx
  ON public.imslp_catalog (updated_at DESC);
