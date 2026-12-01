-- Review pass palabras clave (cola incierta)
-- Generado por scripts/classify-obras-tags-review-pass.mjs
BEGIN;

INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1365, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1365 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1453, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1453 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1454, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1454 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1459, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1459 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1492, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1492 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1505, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1505 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1511, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1511 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1537, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1537 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1580, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Rock Nacional'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1580 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1580, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1580 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1586, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1586 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1587, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1587 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1588, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1588 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1589, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1589 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1609, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1609 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1610, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1610 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1612, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1612 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1613, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1613 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2134, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2134 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2134, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2134 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2141, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2141 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2141, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2141 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2144, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2144 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2170, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2170 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2171, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2171 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2176, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2176 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2181, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2181 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2183, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2183 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2185, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2185 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2188, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2188 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2208, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2208 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2219, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2219 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2222, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2222 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2222, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2222 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2228, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2228 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2238, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2238 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2247, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2247 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2247, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2247 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2278, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2278 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2280, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2280 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2280, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2280 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2291, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2291 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2307, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2307 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2309, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2309 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2323, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2323 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2323, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2323 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2338, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2338 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2598, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2598 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3552, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3552 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3772, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3772 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3772, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3772 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3843, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3843 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3843, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3843 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3892, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3892 AND opc.id_palabra_clave = pc.id
  );

COMMIT;