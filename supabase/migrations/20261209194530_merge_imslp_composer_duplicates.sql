-- Fusiona compositores duplicados generados por syncs IMSLP (carreras find-then-insert)
-- y nombres cortos IMSLP hacia el canónico más largo (ej. Pyotr → Pyotr Ilyich).
-- Remapea obras_compositores, obras.id_arreglador e imslp_catalog.id_compositor.

DO $$
DECLARE
  n_exact integer := 0;
  n_prefix integer := 0;
BEGIN
  CREATE TEMP TABLE _composer_merge_map (
    drop_id bigint PRIMARY KEY,
    keep_id bigint NOT NULL,
    CHECK (drop_id <> keep_id)
  ) ON COMMIT DROP;

  -- Fase 1: mismo apellido+nombre (fold unaccent)
  WITH norm AS (
    SELECT
      id,
      id_pais,
      lower(unaccent(coalesce(apellido, ''))) AS ap,
      lower(unaccent(coalesce(nombre, ''))) AS no,
      (SELECT count(*) FROM obras_compositores oc WHERE oc.id_compositor = c.id) AS obras,
      (SELECT count(*) FROM obras o WHERE o.id_arreglador = c.id) AS arr,
      (SELECT count(*) FROM imslp_catalog i WHERE i.id_compositor = c.id) AS imslp
    FROM compositores c
  ),
  ranked AS (
    SELECT
      id,
      ap,
      no,
      row_number() OVER (
        PARTITION BY ap, no
        ORDER BY obras DESC, arr DESC, (id_pais IS NOT NULL) DESC, imslp DESC, id ASC
      ) AS rn,
      count(*) OVER (PARTITION BY ap, no) AS grp
    FROM norm
  )
  INSERT INTO _composer_merge_map (drop_id, keep_id)
  SELECT r.id, k.id
  FROM ranked r
  JOIN ranked k
    ON r.ap = k.ap
   AND r.no = k.no
   AND k.rn = 1
   AND r.rn > 1
   AND r.grp > 1;

  DELETE FROM obras_compositores oc
  USING _composer_merge_map m, obras_compositores keep
  WHERE oc.id_compositor = m.drop_id
    AND keep.id_obra = oc.id_obra
    AND keep.id_compositor = m.keep_id;

  UPDATE obras_compositores oc
  SET id_compositor = m.keep_id
  FROM _composer_merge_map m
  WHERE oc.id_compositor = m.drop_id;

  UPDATE obras o
  SET id_arreglador = m.keep_id
  FROM _composer_merge_map m
  WHERE o.id_arreglador = m.drop_id;

  UPDATE imslp_catalog i
  SET id_compositor = m.keep_id
  FROM _composer_merge_map m
  WHERE i.id_compositor = m.drop_id;

  DELETE FROM compositores c
  USING _composer_merge_map m
  WHERE c.id = m.drop_id;
  GET DIAGNOSTICS n_exact = ROW_COUNT;

  TRUNCATE _composer_merge_map;

  -- Fase 2: nombre corto (sin obras, con filas IMSLP) → canónico más largo
  WITH norm AS (
    SELECT
      id,
      nombre,
      id_pais,
      lower(unaccent(regexp_replace(coalesce(apellido, ''), '\s+', ' ', 'g'))) AS ap,
      lower(unaccent(regexp_replace(trim(coalesce(nombre, '')), '\s+', ' ', 'g'))) AS no,
      (SELECT count(*) FROM obras_compositores oc WHERE oc.id_compositor = c.id) AS obras,
      (SELECT count(*) FROM obras o WHERE o.id_arreglador = c.id) AS arr,
      (SELECT count(*) FROM imslp_catalog i WHERE i.id_compositor = c.id) AS imslp
    FROM compositores c
  ),
  pairs AS (
    SELECT DISTINCT ON (s.id)
      s.id AS drop_id,
      k.id AS keep_id
    FROM norm s
    JOIN norm k
      ON s.ap = k.ap
     AND s.id <> k.id
     AND length(k.no) > length(s.no)
     AND k.no LIKE s.no || ' %'
     AND s.no <> ''
     AND s.obras = 0
     AND s.arr = 0
     AND s.imslp > 0
     AND coalesce(k.nombre, '') !~* '(^|\s)(jr\.?|sr\.?|i{1,3}|iv)(\s|$)'
     AND coalesce(s.nombre, '') !~* '(^|\s)(jr\.?|sr\.?|i{1,3}|iv)(\s|$)'
    ORDER BY
      s.id,
      k.obras DESC,
      (k.id_pais IS NOT NULL) DESC,
      length(k.no) DESC,
      k.id ASC
  )
  INSERT INTO _composer_merge_map (drop_id, keep_id)
  SELECT drop_id, keep_id FROM pairs;

  DELETE FROM obras_compositores oc
  USING _composer_merge_map m, obras_compositores keep
  WHERE oc.id_compositor = m.drop_id
    AND keep.id_obra = oc.id_obra
    AND keep.id_compositor = m.keep_id;

  UPDATE obras_compositores oc
  SET id_compositor = m.keep_id
  FROM _composer_merge_map m
  WHERE oc.id_compositor = m.drop_id;

  UPDATE obras o
  SET id_arreglador = m.keep_id
  FROM _composer_merge_map m
  WHERE o.id_arreglador = m.drop_id;

  UPDATE imslp_catalog i
  SET id_compositor = m.keep_id
  FROM _composer_merge_map m
  WHERE i.id_compositor = m.drop_id;

  DELETE FROM compositores c
  USING _composer_merge_map m
  WHERE c.id = m.drop_id;
  GET DIAGNOSTICS n_prefix = ROW_COUNT;

  RAISE NOTICE 'composer merge: exact_dropped=%, prefix_dropped=%', n_exact, n_prefix;
END $$;
