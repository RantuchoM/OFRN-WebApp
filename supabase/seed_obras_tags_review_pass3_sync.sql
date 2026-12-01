-- Review pass 3
BEGIN;

INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2691, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2691 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2691, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2691 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2697, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2697 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2716, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2716 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2796, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2796 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2850, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2850 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2853, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2853 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2901, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2901 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2913, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2913 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2976, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2976 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2984, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2984 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2988, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2988 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2991, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2991 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3000, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3000 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3015, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3015 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3015, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3015 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3018, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3018 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3018, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3018 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3030, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3030 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3063, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3063 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3068, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3068 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3071, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3071 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3074, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3074 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3149, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3149 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3269, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3269 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3331, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3331 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3855, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3855 AND opc.id_palabra_clave = pc.id
  );

COMMIT;