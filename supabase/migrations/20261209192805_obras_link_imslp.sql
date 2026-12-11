-- Link de ficha IMSLP asociado a la obra (solicitud desde catálogo / acomodado).
ALTER TABLE public.obras
  ADD COLUMN IF NOT EXISTS link_imslp text;

COMMENT ON COLUMN public.obras.link_imslp IS
  'URL de la página wiki IMSLP (imslp.org/wiki/…). Se setea al Solicitar desde catálogo y se conserva al acomodar.';

-- Backfill desde observaciones "IMSLP: https://…"
UPDATE public.obras o
SET link_imslp = m.url
FROM (
  SELECT
    id,
    (regexp_match(
      observaciones,
      '(?i)(?:^|\n)\s*IMSLP:\s*(https?://(?:www\.)?imslp\.org/wiki/[^\s<>\r\n]+)'
    ))[1] AS url
  FROM public.obras
  WHERE link_imslp IS NULL
    AND observaciones ~* '(?i)(?:^|\n)\s*IMSLP:\s*https?://(?:www\.)?imslp\.org/wiki/'
) m
WHERE o.id = m.id
  AND m.url IS NOT NULL
  AND o.link_imslp IS NULL;

-- Backfill desde imslp_catalog para obras ya vinculadas
UPDATE public.obras o
SET link_imslp = c.imslp_url
FROM public.imslp_catalog c
WHERE o.link_imslp IS NULL
  AND c.imslp_url IS NOT NULL
  AND c.imslp_url <> ''
  AND (c.id_obra_ofrn = o.id OR c.id_obra_solicitada = o.id);
