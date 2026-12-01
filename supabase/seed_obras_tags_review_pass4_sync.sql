-- Review pass 4 final
BEGIN;

INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3078, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3078 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3082, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3082 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3082, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3082 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3094, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3094 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3094, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3094 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3142, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3142 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3147, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3147 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3207, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3207 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3209, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3209 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3210, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3210 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3211, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3211 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3213, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3213 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3214, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3214 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3236, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3236 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3237, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3237 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3239, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3239 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3240, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3240 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3241, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3241 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3242, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3242 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3243, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3243 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3245, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3245 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3246, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3246 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3255, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3255 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3277, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3277 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3277, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3277 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3297, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3297 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3298, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3298 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3317, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3317 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3317, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3317 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3328, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3328 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3345, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3345 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3359, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3359 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3375, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3375 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3375, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3375 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3390, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3390 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3390, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3390 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3391, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3391 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3402, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3402 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3429, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3429 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3429, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3429 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3430, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3430 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3430, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3430 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3433, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3433 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3433, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3433 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3434, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3434 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3434, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3434 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3435, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3435 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3435, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3435 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3436, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3436 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3436, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3436 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3441, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3441 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3441, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3441 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3442, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3442 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3442, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3442 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3443, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3443 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3443, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3443 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3490, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3490 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3516, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3516 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3522, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3522 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3555, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3555 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3560, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Musical'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3560 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3560, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3560 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3629, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3629 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3633, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3633 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3633, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3633 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3669, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3669 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3670, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3670 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3672, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3672 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3685, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3685 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3705, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3705 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3705, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3705 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3706, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3706 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3706, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3706 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3711, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Película'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3711 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3711, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3711 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3721, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Película'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3721 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3721, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3721 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3740, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3740 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3741, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3741 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3742, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3742 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3745, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3745 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3746, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3746 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3748, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3748 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3749, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3749 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3750, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3750 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3751, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3751 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3751, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3751 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3753, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3753 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3755, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3755 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3756, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3756 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3757, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3757 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3758, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3758 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3761, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3761 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3764, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3764 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3766, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3766 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3768, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3768 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3769, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3769 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3771, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3771 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3773, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3773 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3775, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3775 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3778, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3778 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3779, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3779 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3780, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3780 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3782, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3782 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3783, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3783 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3784, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3784 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3793, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3793 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3794, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3794 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3798, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3798 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3800, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3800 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3810, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3810 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3840, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Musical'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3840 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3840, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3840 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3842, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3842 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3852, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3852 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3852, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3852 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3853, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3853 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3874, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3874 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3884, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3884 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3888, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3888 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3908, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3908 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3914, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3914 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3920, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3920 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3920, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3920 AND opc.id_palabra_clave = pc.id
  );

COMMIT;-- Manual leftovers from pass4
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3308, pc.id FROM palabras_clave pc WHERE pc.tag IN ('Jazz','Popular')
  AND NOT EXISTS (SELECT 1 FROM obras_palabras_clave opc WHERE opc.id_obra=3308 AND opc.id_palabra_clave=pc.id);
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3524, pc.id FROM palabras_clave pc WHERE pc.tag = 'Académico'
  AND NOT EXISTS (SELECT 1 FROM obras_palabras_clave opc WHERE opc.id_obra=3524 AND opc.id_palabra_clave=pc.id);
