-- Review pass 2 palabras clave
BEGIN;

INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2355, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2355 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2357, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2357 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2357, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2357 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2406, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2406 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2442, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2442 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2454, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2454 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2544, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2544 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2565, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2565 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2568, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2568 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2571, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2571 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2574, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2574 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2601, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2601 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2601, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2601 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2628, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2628 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2631, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2631 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2631, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2631 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2652, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2652 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2688, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2688 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2712, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2712 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2955, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2955 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3072, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3072 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3073, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3073 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3125, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3125 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3141, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3141 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3154, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3154 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3172, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3172 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3218, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3218 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3227, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3227 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3301, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3301 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3321, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3321 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3326, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3326 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3327, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3327 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3332, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3332 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3344, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3344 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3393, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3393 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3405, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3405 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3452, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3452 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3474, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3474 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3477, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3477 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3479, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3479 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3480, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3480 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3526, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3526 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3679, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3679 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3699, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3699 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3767, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3767 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3854, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3854 AND opc.id_palabra_clave = pc.id
  );

COMMIT;