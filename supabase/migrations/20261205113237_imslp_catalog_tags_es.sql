-- Tags ES para buckets IMSLP (Coral, Percusión, Quinteto de maderas, Bronces)
-- y backfill de suggested_tag_ids.

INSERT INTO public.palabras_clave (tag)
SELECT v.tag
FROM (VALUES
  ('Coral'),
  ('Percusión'),
  ('Quinteto de maderas'),
  ('Bronces')
) AS v(tag)
WHERE NOT EXISTS (
  SELECT 1 FROM public.palabras_clave pc WHERE pc.tag = v.tag
);

-- Vocal/Choral → Coral + IMSLP
WITH tags AS (
  SELECT tag, id FROM public.palabras_clave
  WHERE tag IN ('Coral', 'IMSLP')
),
vocal AS (
  SELECT
    c.id,
    coalesce(c.suggested_tag_ids, '{}'::bigint[]) AS tids,
    (SELECT id FROM tags WHERE tag = 'Coral') AS coral_id,
    (SELECT id FROM tags WHERE tag = 'IMSLP') AS imslp_id
  FROM public.imslp_catalog c
  WHERE c.genre_bucket = 'Vocal/Choral'
)
UPDATE public.imslp_catalog c
SET
  suggested_tag_ids = (
    SELECT array_agg(DISTINCT x ORDER BY x)
    FROM unnest(v.tids || ARRAY[v.coral_id, v.imslp_id]) AS x
    WHERE x IS NOT NULL
  ),
  updated_at = now()
FROM vocal v
WHERE c.id = v.id
  AND v.coral_id IS NOT NULL
  AND NOT (v.coral_id = ANY (v.tids));

-- Percussion / Wind Quintet / Brass → tags ES específicos
WITH tags AS (
  SELECT tag, id FROM public.palabras_clave
  WHERE tag IN ('Percusión', 'Quinteto de maderas', 'Bronces', 'IMSLP')
),
rows AS (
  SELECT
    c.id,
    c.genre_bucket,
    coalesce(c.suggested_tag_ids, '{}'::bigint[]) AS tids,
    CASE c.genre_bucket
      WHEN 'Percussion' THEN (SELECT id FROM tags WHERE tag = 'Percusión')
      WHEN 'Wind Quintet' THEN (SELECT id FROM tags WHERE tag = 'Quinteto de maderas')
      WHEN 'Brass 1.2.1.1' THEN (SELECT id FROM tags WHERE tag = 'Bronces')
    END AS extra_id,
    (SELECT id FROM tags WHERE tag = 'IMSLP') AS imslp_id
  FROM public.imslp_catalog c
  WHERE c.genre_bucket IN ('Percussion', 'Wind Quintet', 'Brass 1.2.1.1')
)
UPDATE public.imslp_catalog c
SET
  suggested_tag_ids = (
    SELECT array_agg(DISTINCT x ORDER BY x)
    FROM unnest(r.tids || ARRAY[r.extra_id, r.imslp_id]) AS x
    WHERE x IS NOT NULL
  ),
  updated_at = now()
FROM rows r
WHERE c.id = r.id
  AND r.extra_id IS NOT NULL
  AND NOT (r.extra_id = ANY (r.tids));
