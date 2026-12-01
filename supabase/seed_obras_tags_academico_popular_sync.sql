-- Sync palabras clave repertorio: Académico / Popular + específicos
-- Generado por scripts/classify-obras-tags.mjs
-- Idempotente: INSERT ... WHERE NOT EXISTS
BEGIN;

INSERT INTO palabras_clave (tag)
SELECT 'Académico' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Académico');

INSERT INTO palabras_clave (tag) SELECT 'Aria' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Aria');
INSERT INTO palabras_clave (tag) SELECT 'Balada' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Balada');
INSERT INTO palabras_clave (tag) SELECT 'Ballet' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Ballet');
INSERT INTO palabras_clave (tag) SELECT 'Beatles' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Beatles');
INSERT INTO palabras_clave (tag) SELECT 'Bolero' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Bolero');
INSERT INTO palabras_clave (tag) SELECT 'Concierto' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Concierto');
INSERT INTO palabras_clave (tag) SELECT 'Cámara' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Cámara');
INSERT INTO palabras_clave (tag) SELECT 'Folclore' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Folclore');
INSERT INTO palabras_clave (tag) SELECT 'Hard Rock' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Hard Rock');
INSERT INTO palabras_clave (tag) SELECT 'Himno' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Himno');
INSERT INTO palabras_clave (tag) SELECT 'Infantil' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Infantil');
INSERT INTO palabras_clave (tag) SELECT 'Jazz' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Jazz');
INSERT INTO palabras_clave (tag) SELECT 'Marcha' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Marcha');
INSERT INTO palabras_clave (tag) SELECT 'Musical' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Musical');
INSERT INTO palabras_clave (tag) SELECT 'Navidad' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Navidad');
INSERT INTO palabras_clave (tag) SELECT 'Obertura' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Obertura');
INSERT INTO palabras_clave (tag) SELECT 'Oratorio' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Oratorio');
INSERT INTO palabras_clave (tag) SELECT 'Película' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Película');
INSERT INTO palabras_clave (tag) SELECT 'Poema Sinfónico' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Poema Sinfónico');
INSERT INTO palabras_clave (tag) SELECT 'Pop Latino' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Pop Latino');
INSERT INTO palabras_clave (tag) SELECT 'Popular' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Popular');
INSERT INTO palabras_clave (tag) SELECT 'Rock Clásico' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Rock Clásico');
INSERT INTO palabras_clave (tag) SELECT 'Rock Nacional' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Rock Nacional');
INSERT INTO palabras_clave (tag) SELECT 'Rock Progresivo' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Rock Progresivo');
INSERT INTO palabras_clave (tag) SELECT 'Romanza' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Romanza');
INSERT INTO palabras_clave (tag) SELECT 'Sinfonía' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Sinfonía');
INSERT INTO palabras_clave (tag) SELECT 'Suite' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Suite');
INSERT INTO palabras_clave (tag) SELECT 'Tango' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Tango');
INSERT INTO palabras_clave (tag) SELECT 'Vals' WHERE NOT EXISTS (SELECT 1 FROM palabras_clave WHERE tag = 'Vals');

INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 970, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 970 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 973, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 973 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 973, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 973 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 975, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 975 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 977, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 977 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 977, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 977 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 978, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 978 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 990, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 990 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 993, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 993 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 994, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 994 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 997, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 997 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 997, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Marcha'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 997 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 998, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 998 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 998, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 998 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1001, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1001 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1002, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1002 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1005, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1005 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1007, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1007 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1007, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1007 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1010, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1010 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1013, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1013 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1013, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1013 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1014, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1014 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1014, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1014 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1015, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1015 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1018, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1018 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1018, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1018 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1019, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1019 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1020, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1020 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1023, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1023 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1029, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Navidad'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1029 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1033, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1033 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1037, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1037 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1037, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1037 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1037, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1037 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1043, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1043 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1046, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1046 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1051, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1051 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1052, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1052 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1053, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1053 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1053, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1053 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1054, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1054 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1055, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1055 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1056, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1056 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1057, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1057 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1059, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1059 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1061, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1061 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1062, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1062 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1067, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1067 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1067, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1067 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1068, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1068 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1069, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1069 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1070, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1070 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1074, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1074 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1075, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1075 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1076, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1076 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1105, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1105 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1106, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1106 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1107, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1107 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1107, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1107 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1108, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1108 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1109, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1109 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1110, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1110 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1112, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1112 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1112, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Rock Progresivo'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1112 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1114, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1114 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1114, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Rock Progresivo'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1114 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1115, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1115 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1120, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1120 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1133, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1133 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1134, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1134 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1134, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Ballet'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1134 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1136, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1136 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1139, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1139 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1140, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1140 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1143, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1143 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1156, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1156 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1164, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1164 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1165, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1165 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1169, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1169 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1173, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1173 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1174, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1174 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1175, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1175 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1176, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1176 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1177, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1177 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1182, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1182 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1183, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1183 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1184, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1184 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1184, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1184 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1186, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1186 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1186, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1186 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1190, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1190 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1192, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1192 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1196, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1196 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1196, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1196 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1200, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1200 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1203, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1203 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1204, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1204 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1255, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Rock Clásico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1255 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1256, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1256 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1257, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1257 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1258, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1258 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1264, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1264 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1265, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1265 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1272, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1272 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1273, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1273 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1274, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1274 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1277, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1277 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1281, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1281 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1281, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1281 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1281, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Vals'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1281 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1287, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1287 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1291, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1291 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1295, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1295 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1295, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1295 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1296, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1296 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1297, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1297 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1298, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1298 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1300, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1300 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1300, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Rock Progresivo'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1300 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1304, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1304 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1304, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1304 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1305, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1305 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1305, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1305 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1306, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1306 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1309, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1309 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1309, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1309 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1323, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1323 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1325, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1325 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1332, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1332 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1334, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1334 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1341, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1341 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1342, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1342 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1343, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1343 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1344, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1344 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1355, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1355 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1356, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1356 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1357, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1357 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1358, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1358 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1371, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1371 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1372, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1372 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1377, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1377 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1383, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1383 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1386, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1386 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1388, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1388 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1389, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1389 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1396, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1396 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1397, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1397 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1400, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1400 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1414, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1414 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1414, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1414 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1415, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1415 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1415, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1415 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1416, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1416 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1416, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1416 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1423, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1423 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1424, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1424 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1429, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1429 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1431, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1431 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1432, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1432 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1447, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1447 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1448, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1448 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1452, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1452 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1456, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1456 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1457, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1457 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1458, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1458 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1467, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Beatles'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1467 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1467, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1467 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1474, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1474 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1474, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1474 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1480, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1480 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1481, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1481 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1482, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1482 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1483, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1483 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1484, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1484 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1485, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1485 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1487, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1487 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1488, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1488 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1495, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1495 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1496, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1496 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1497, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1497 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1503, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1503 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1503, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1503 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1512, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1512 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1512, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1512 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1515, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1515 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1517, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1517 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1518, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1518 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1519, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1519 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1520, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1520 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1521, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1521 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1522, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1522 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1523, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1523 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1524, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1524 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1525, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1525 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1526, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1526 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1527, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Rock Nacional'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1527 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1534, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1534 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1538, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1538 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1540, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Pop Latino'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1540 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1541, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Pop Latino'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1541 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1545, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Pop Latino'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1545 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1545, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1545 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1546, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Pop Latino'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1546 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1546, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1546 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1559, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1559 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1560, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1560 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1561, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1561 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1563, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1563 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1571, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1571 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1572, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1572 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1573, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1573 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1574, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1574 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1576, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1576 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1578, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1578 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1579, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1579 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1582, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1582 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1583, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1583 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1584, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1584 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1585, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1585 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1591, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1591 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1592, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1592 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1600, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1600 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1615, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1615 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1622, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1622 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1623, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1623 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1624, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1624 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1625, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1625 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1638, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1638 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1639, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1639 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1961, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1961 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1961, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1961 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1962, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1962 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1966, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1966 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1966, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1966 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1966, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1966 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1967, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1967 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1970, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1970 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1971, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1971 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1972, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1972 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1973, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1973 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1974, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1974 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1977, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1977 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1981, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1981 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1984, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1984 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1985, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1985 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1988, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1988 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1989, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1989 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1989, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Marcha'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1989 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1990, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1990 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1993, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1993 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1994, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1994 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1999, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1999 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2002, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2002 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2005, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2005 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2014, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2014 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2020, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2020 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2020, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2020 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2020, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2020 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2021, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2021 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2024, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2024 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2024, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2024 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2029, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2029 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2030, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2030 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2031, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2031 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2032, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2032 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2035, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2035 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2036, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2036 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2038, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2038 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2041, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2041 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2045, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2045 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2046, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2046 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2047, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2047 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2048, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2048 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2053, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2053 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2056, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2056 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2059, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2059 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2060, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2060 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2061, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2061 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2064, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2064 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2064, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2064 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2066, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2066 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2088, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2088 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2088, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2088 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2091, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2091 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2095, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Navidad'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2095 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2100, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2100 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2102, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2102 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2105, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2105 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2108, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2108 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2112, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2112 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2112, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2112 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2112, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2112 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2116, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2116 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2117, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2117 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2124, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2124 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2127, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2127 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2133, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2133 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2133, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2133 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2135, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2135 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2135, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2135 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2136, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2136 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2136, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2136 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2137, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2137 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2137, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2137 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2138, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2138 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2138, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2138 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2139, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2139 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2140, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2140 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2161, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2161 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2161, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2161 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2164, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2164 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2168, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2168 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2169, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2169 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2173, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2173 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2174, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2174 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2175, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2175 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2175, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2175 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2179, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2179 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2179, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2179 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2180, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2180 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2180, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2180 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2182, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2182 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2184, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2184 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2184, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2184 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2186, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2186 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2186, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2186 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2187, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2187 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2187, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2187 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2189, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2189 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2189, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2189 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2190, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2190 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2191, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2191 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2192, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2192 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2193, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2193 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2194, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2194 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2195, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2195 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2195, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2195 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2196, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2196 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2197, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2197 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2197, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2197 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2198, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2198 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2200, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2200 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2200, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2200 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2201, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2201 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2202, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2202 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2203, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2203 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2204, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2204 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2204, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2204 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2205, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2205 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2205, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2205 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2206, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2206 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2207, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2207 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2209, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Bolero'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2209 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2209, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2209 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2210, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2210 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2211, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2211 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2213, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2213 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2214, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2214 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2215, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2215 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2215, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2215 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2218, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2218 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2218, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2218 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2223, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2223 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2224, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2224 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2225, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2225 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2226, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2226 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2227, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2227 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2227, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2227 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2229, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2229 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2232, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2232 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2232, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2232 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2233, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2233 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2234, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2234 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2235, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2235 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2236, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2236 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2236, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2236 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2237, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2237 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2248, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Balada'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2248 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2259, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Romanza'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2259 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2260, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2260 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2260, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2260 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2261, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2261 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2262, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2262 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2263, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2263 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2263, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2263 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2264, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2264 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2265, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2265 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2266, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2266 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2266, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2266 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2267, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2267 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2267, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2267 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2268, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2268 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2268, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Romanza'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2268 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2269, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2269 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2270, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2270 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2271, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2271 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2271, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2271 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2272, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2272 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2272, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Romanza'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2272 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2273, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2273 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2274, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2274 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2275, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2275 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2277, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2277 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2279, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2279 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2279, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2279 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2281, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2281 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2281, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2281 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2282, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2282 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2283, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2283 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2284, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2284 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2285, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2285 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2286, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2286 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2286, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Romanza'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2286 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2286, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2286 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2287, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2287 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2288, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2288 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2289, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2289 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2290, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2290 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2290, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2290 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2296, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2296 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2296, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2296 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2297, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2297 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2298, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2298 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2299, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2299 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2300, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2300 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2301, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2301 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2302, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2302 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2303, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2303 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2303, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2303 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2304, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2304 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2304, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2304 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2305, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2305 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2306, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2306 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2306, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2306 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2311, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2311 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2312, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2312 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2313, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2313 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2314, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2314 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2314, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2314 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2315, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2315 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2316, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2316 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2317, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2317 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2317, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Marcha'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2317 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2318, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2318 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2318, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Marcha'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2318 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2319, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2319 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2320, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2320 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2320, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Aria'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2320 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2321, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2321 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2322, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2322 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2325, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2325 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2325, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2325 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2325, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2325 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2326, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2326 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2326, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2326 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2327, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2327 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2327, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2327 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2328, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2328 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2329, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2329 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2330, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2330 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2331, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2331 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2332, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2332 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2333, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2333 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2333, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2333 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2334, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2334 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2334, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2334 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2335, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2335 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2336, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2336 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2336, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2336 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2337, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2337 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2339, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2339 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2340, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2340 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2340, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2340 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2341, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2341 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2341, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2341 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2342, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2342 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2342, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2342 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2342, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2342 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2344, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2344 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2345, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2345 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2346, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2346 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2347, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2347 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2347, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Marcha'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2347 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2348, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2348 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2348, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Marcha'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2348 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2349, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2349 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2349, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2349 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2350, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2350 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2351, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2351 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2352, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2352 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2352, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2352 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2353, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2353 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2353, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2353 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2354, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2354 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2361, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2361 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2361, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2361 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2418, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2418 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2418, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2418 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2418, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2418 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2421, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2421 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2424, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2424 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2424, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2424 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2427, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2427 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2428, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2428 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2430, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2430 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2430, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2430 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2431, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2431 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2431, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2431 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2439, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2439 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2445, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2445 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2446, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2446 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2446, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2446 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2447, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2447 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2457, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2457 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2458, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2458 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2458, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2458 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2459, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2459 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2459, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2459 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2460, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2460 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2461, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2461 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2461, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2461 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2462, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2462 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2463, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2463 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2463, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2463 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2464, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2464 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2465, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2465 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2466, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2466 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2466, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Romanza'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2466 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2467, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2467 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2468, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2468 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2469, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2469 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2470, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2470 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2470, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Marcha'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2470 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2471, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2471 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2471, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2471 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2473, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2473 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2473, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2473 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2474, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2474 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2474, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2474 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2508, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2508 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2509, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2509 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2514, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2514 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2514, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2514 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2515, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2515 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2515, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2515 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2520, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2520 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2523, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2523 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2526, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2526 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2529, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2529 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2535, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2535 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2536, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2536 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2536, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2536 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2537, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2537 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2545, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2545 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2545, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2545 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2550, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2550 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2551, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2551 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2552, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2552 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2552, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2552 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2559, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2559 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2559, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Marcha'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2559 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2560, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2560 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2583, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2583 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2583, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2583 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2583, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Infantil'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2583 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2583, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2583 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2585, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2585 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2585, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2585 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2585, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Oratorio'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2585 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2612, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2612 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2612, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2612 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2620, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2620 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2620, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2620 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2634, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2634 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2637, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2637 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2638, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2638 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2638, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2638 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2640, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2640 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2640, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2640 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2646, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2646 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2646, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2646 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2647, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2647 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2647, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Vals'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2647 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2658, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2658 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2658, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2658 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2679, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2679 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2682, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Bolero'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2682 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2682, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2682 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2685, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2685 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2685, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2685 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2694, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2694 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2700, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2700 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2701, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2701 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2703, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2703 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2709, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2709 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2709, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2709 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2715, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2715 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2718, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2718 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2718, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2718 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2724, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2724 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2727, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2727 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2727, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2727 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2728, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2728 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2729, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2729 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2730, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2730 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2730, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2730 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2731, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2731 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2732, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2732 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2733, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2733 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2748, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2748 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2751, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2751 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2752, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2752 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2766, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2766 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2766, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2766 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2766, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2766 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2767, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2767 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2767, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2767 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2768, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2768 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2768, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2768 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2768, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2768 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2769, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2769 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2769, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2769 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2770, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2770 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2770, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2770 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2799, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2799 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2802, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2802 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2802, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2802 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2805, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2805 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2806, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2806 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2811, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2811 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2812, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2812 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2813, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2813 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2813, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2813 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2820, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2820 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2820, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2820 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2829, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2829 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2830, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2830 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2830, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2830 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2835, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2835 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2835, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2835 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2838, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2838 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2839, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2839 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2840, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2840 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2842, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2842 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2856, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2856 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2856, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Rock Progresivo'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2856 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2857, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2857 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2857, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Rock Progresivo'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2857 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2862, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2862 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2862, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2862 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2863, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2863 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2863, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2863 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2863, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2863 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2868, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2868 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2871, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2871 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2874, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2874 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2874, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2874 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2877, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2877 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2877, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2877 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2877, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2877 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2878, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2878 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2878, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2878 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2884, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2884 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2884, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2884 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2884, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2884 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2891, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2891 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2891, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2891 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2891, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Infantil'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2891 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2891, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2891 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2898, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2898 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2904, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2904 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2905, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2905 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2906, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2906 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2916, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2916 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2918, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2918 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2918, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2918 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2922, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2922 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2934, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2934 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2935, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2935 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2940, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2940 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2943, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2943 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2943, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Romanza'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2943 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2946, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2946 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2946, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2946 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2949, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2949 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2951, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2951 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2958, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2958 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2958, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Aria'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2958 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2959, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2959 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2959, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2959 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2961, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2961 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2967, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2967 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2968, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2968 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2970, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2970 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2979, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2979 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2982, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2982 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2982, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2982 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2994, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2994 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2996, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2996 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3003, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3003 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3009, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3009 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3009, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3009 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3024, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3024 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3027, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3027 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3033, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3033 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3033, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3033 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3064, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3064 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3065, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3065 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3066, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3066 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3067, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3067 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3069, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3069 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3070, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3070 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3075, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3075 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3075, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3075 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3076, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3076 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3076, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3076 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3077, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3077 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3079, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3079 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3080, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3080 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3083, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3083 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3085, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3085 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3086, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3086 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3086, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3086 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3087, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3087 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3087, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3087 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3088, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3088 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3088, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3088 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3089, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3089 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3089, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3089 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3090, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3090 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3093, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3093 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3093, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3093 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3097, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3097 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3097, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3097 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3098, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3098 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3098, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3098 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3101, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3101 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3102, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3102 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3102, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3102 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3103, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3103 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3103, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3103 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3104, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3104 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3105, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3105 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3106, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3106 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3107, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3107 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3108, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3108 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3109, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3109 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3110, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3110 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3111, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3111 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3111, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3111 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3112, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3112 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3113, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3113 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3113, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3113 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3114, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3114 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3114, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3114 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3115, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3115 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3116, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3116 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3117, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3117 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3118, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3118 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3121, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3121 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3121, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3121 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3123, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3123 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3123, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3123 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3130, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3130 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3130, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3130 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3131, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3131 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3131, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3131 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3132, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3132 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3133, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3133 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3133, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3133 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3135, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3135 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3135, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3135 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3138, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3138 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3138, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3138 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3143, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3143 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3145, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3145 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3145, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3145 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3148, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3148 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3150, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3150 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3150, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3150 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3151, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3151 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3151, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3151 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3152, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3152 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3152, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3152 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3153, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3153 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3153, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3153 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3170, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3170 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3170, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3170 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3171, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3171 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3171, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3171 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3173, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3173 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3173, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3173 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3173, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3173 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3174, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3174 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3174, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3174 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3175, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3175 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3179, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3179 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3181, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3181 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3181, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3181 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3182, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3182 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3182, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3182 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3184, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3184 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3185, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3185 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3185, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3185 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3188, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3188 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3188, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3188 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3189, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3189 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3189, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3189 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3190, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3190 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3190, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3190 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3192, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3192 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3194, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3194 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3194, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3194 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3196, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3196 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3196, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3196 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3198, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3198 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3199, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3199 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3205, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3205 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3205, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3205 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3206, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3206 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3215, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3215 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3215, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3215 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3216, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3216 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3216, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3216 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3217, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3217 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3219, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3219 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3220, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3220 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3222, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3222 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3222, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3222 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3224, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3224 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3225, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3225 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3226, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3226 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3228, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3228 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3229, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3229 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3231, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3231 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3231, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3231 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3233, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3233 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3233, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3233 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3234, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3234 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3234, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3234 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3244, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3244 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3247, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3247 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3248, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3248 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3248, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3248 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3249, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3249 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3250, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3250 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3250, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3250 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3254, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3254 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3256, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3256 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3256, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3256 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3258, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3258 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3259, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3259 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3260, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3260 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3261, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3261 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3261, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Navidad'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3261 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3262, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3262 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3263, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3263 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3263, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Marcha'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3263 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3264, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3264 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3265, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3265 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3266, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3266 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3267, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3267 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3268, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3268 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3268, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3268 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3271, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3271 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3273, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3273 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3273, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Vals'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3273 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3278, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3278 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3278, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Himno'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3278 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3278, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Marcha'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3278 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3288, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3288 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3288, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Rock Nacional'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3288 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3289, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3289 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3289, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Himno'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3289 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3289, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Marcha'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3289 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3292, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3292 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3292, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Himno'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3292 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3292, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Marcha'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3292 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3293, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3293 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3293, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3293 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3295, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3295 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3295, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3295 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3296, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3296 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3296, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3296 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3299, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3299 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3299, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Poema Sinfónico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3299 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3300, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3300 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3302, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3302 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3302, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3302 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3303, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Musical'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3303 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3303, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3303 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3307, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3307 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3314, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3314 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3316, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3316 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3318, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3318 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3319, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3319 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3320, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3320 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3322, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3322 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3322, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3322 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3323, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3323 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3323, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3323 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3323, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3323 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3324, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3324 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3324, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3324 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3324, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3324 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3335, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3335 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3335, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3335 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3337, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3337 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3339, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3339 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3341, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3341 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3341, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3341 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3347, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3347 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3348, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3348 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3348, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Navidad'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3348 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3349, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3349 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3350, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3350 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3351, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3351 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3352, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3352 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3353, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3353 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3354, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3354 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3354, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3354 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3355, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3355 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3355, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3355 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3356, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3356 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3356, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Romanza'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3356 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3357, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3357 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3360, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3360 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3361, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3361 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3361, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3361 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3365, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3365 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3365, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3365 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3367, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3367 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3367, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3367 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3368, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3368 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3369, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3369 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3369, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3369 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3369, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3369 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3373, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3373 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3376, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3376 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3376, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3376 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3378, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3378 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3379, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3379 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3380, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3380 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3380, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3380 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3381, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3381 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3384, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3384 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3384, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3384 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3385, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3385 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3385, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3385 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3386, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3386 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3387, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3387 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3388, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3388 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3388, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3388 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3392, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3392 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3392, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Poema Sinfónico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3392 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3394, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3394 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3395, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3395 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3395, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3395 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3397, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3397 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3397, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3397 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3398, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3398 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3398, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3398 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3399, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3399 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3400, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3400 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3400, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3400 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3401, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3401 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3401, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3401 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3403, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3403 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3403, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3403 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3403, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3403 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3404, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3404 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3404, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3404 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3406, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3406 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3407, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3407 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3407, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3407 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3408, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3408 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3426, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3426 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3426, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3426 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3428, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3428 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3428, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3428 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3431, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3431 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3431, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3431 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3437, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3437 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3437, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3437 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3438, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3438 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3438, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3438 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3445, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3445 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3446, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3446 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3447, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3447 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3448, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3448 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3449, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3449 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3450, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3450 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3451, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3451 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3453, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3453 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3454, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3454 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3460, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3460 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3461, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3461 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3462, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3462 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3463, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3463 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3464, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3464 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3465, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3465 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3466, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3466 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3466, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Marcha'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3466 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3467, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3467 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3468, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3468 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3469, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3469 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3470, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3470 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3471, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3471 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3472, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3472 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3473, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3473 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3478, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3478 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3481, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3481 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3483, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3483 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3484, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3484 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3485, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3485 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3486, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3486 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3486, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Marcha'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3486 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3487, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3487 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3488, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3488 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3489, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3489 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3492, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3492 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3493, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3493 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3494, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3494 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3494, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3494 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3495, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3495 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3495, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Vals'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3495 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3496, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3496 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3497, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3497 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3497, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3497 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3498, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3498 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3498, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3498 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3506, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3506 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3507, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3507 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3508, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3508 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3509, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3509 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3510, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3510 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3511, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3511 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3512, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3512 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3513, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3513 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3514, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3514 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3515, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3515 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3517, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3517 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3517, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3517 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3518, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3518 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3518, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3518 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3519, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3519 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3519, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3519 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3521, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3521 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3521, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Rock Nacional'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3521 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3523, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3523 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3523, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Rock Nacional'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3523 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3527, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3527 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3528, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3528 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3529, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3529 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3532, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3532 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3535, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3535 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3535, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3535 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3536, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3536 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3536, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3536 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3544, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3544 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3545, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3545 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3546, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3546 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3546, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Navidad'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3546 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3547, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3547 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3548, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3548 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3549, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3549 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3549, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3549 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3550, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3550 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3550, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3550 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3551, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3551 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3551, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3551 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3553, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3553 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3554, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3554 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3556, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3556 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3558, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3558 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3559, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3559 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3563, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3563 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3566, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3566 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3566, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3566 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3567, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3567 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3567, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3567 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3568, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3568 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3568, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3568 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3569, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3569 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3569, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3569 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3571, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3571 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3571, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Rock Progresivo'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3571 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3573, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3573 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3573, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3573 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3573, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3573 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3575, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3575 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3575, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3575 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3575, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3575 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3577, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3577 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3577, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3577 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3579, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3579 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3579, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3579 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3579, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3579 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3581, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3581 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3581, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3581 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3581, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3581 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3583, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3583 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3583, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3583 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3583, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3583 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3585, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3585 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3585, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3585 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3585, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3585 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3587, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3587 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3587, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3587 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3587, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3587 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3589, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3589 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3589, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3589 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3589, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3589 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3591, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3591 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3592, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3592 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3592, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3592 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3593, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3593 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3593, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3593 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3593, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3593 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3594, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3594 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3594, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Marcha'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3594 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3596, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3596 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3597, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3597 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3599, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3599 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3600, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3600 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3601, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3601 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3604, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3604 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3606, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3606 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3607, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3607 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3608, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3608 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3609, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3609 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3610, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3610 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3611, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3611 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3612, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3612 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3613, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3613 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3614, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3614 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3615, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3615 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3616, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3616 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3617, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3617 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3618, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3618 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3619, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3619 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3620, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3620 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3621, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3621 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3625, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3625 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3625, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Aria'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3625 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3626, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3626 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3626, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3626 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3627, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3627 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3627, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3627 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3628, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3628 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3628, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3628 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3630, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Película'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3630 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3632, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3632 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3632, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3632 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3634, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3634 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3634, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3634 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3635, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3635 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3635, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3635 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3636, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3636 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3636, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3636 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3640, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3640 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3640, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Navidad'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3640 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3641, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3641 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3642, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3642 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3643, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3643 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3644, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3644 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3644, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3644 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3645, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3645 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3645, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3645 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3645, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Romanza'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3645 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3646, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3646 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3646, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3646 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3647, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3647 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3647, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3647 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3648, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3648 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3648, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3648 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3649, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3649 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3649, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3649 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3650, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3650 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3650, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3650 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3651, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3651 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3652, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3652 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3652, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3652 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3654, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3654 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3655, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3655 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3655, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3655 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3656, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3656 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3656, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3656 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3657, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3657 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3657, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3657 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3658, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3658 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3659, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3659 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3660, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3660 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3660, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Navidad'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3660 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3661, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3661 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3662, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3662 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3663, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3663 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3663, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3663 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3664, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3664 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3664, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3664 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3665, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3665 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3665, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3665 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3666, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3666 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3666, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3666 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3667, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3667 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3667, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3667 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3673, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3673 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3673, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3673 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3674, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3674 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3674, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3674 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3676, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3676 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3676, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3676 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3677, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3677 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3677, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3677 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3678, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3678 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3678, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3678 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3680, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3680 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3681, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3681 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3682, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3682 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3682, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3682 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3683, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3683 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3683, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3683 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3684, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3684 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3684, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3684 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3686, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3686 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3686, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3686 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3687, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3687 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3689, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3689 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3689, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3689 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3691, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3691 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3692, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3692 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3693, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3693 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3693, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3693 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3694, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3694 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3694, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3694 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3695, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3695 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3695, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3695 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3696, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3696 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3696, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3696 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3697, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3697 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3698, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3698 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3698, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3698 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3701, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3701 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3701, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3701 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3702, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3702 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3702, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3702 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3703, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3703 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3703, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Poema Sinfónico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3703 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3704, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Balada'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3704 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3704, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3704 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3704, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3704 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3707, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3707 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3707, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Rock Clásico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3707 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3708, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3708 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3708, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Película'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3708 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3709, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3709 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3709, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Película'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3709 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3710, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3710 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3710, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Película'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3710 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3713, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3713 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3713, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3713 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3714, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3714 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3714, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3714 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3714, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3714 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3714, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3714 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3715, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3715 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3715, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3715 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3715, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3715 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3716, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3716 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3716, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3716 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3717, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3717 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3717, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3717 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3718, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3718 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3718, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3718 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3719, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3719 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3719, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3719 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3720, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3720 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3720, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Película'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3720 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3720, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3720 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3722, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3722 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3723, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3723 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3724, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3724 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3724, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3724 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3725, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3725 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3725, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3725 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3726, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3726 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3726, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3726 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3727, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3727 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3727, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3727 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3732, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3732 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3732, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3732 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3733, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3733 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3733, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3733 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3743, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3743 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3743, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3743 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3744, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3744 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3744, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3744 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3747, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3747 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3747, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3747 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3752, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Pop Latino'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3752 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3752, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3752 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3754, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Navidad'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3754 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3759, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3759 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3759, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3759 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3760, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3760 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3760, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3760 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3762, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3762 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3762, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Rock Nacional'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3762 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3763, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3763 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3763, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Aria'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3763 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3765, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3765 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3765, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Aria'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3765 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3774, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3774 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3774, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Rock Nacional'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3774 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3776, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Pop Latino'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3776 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3776, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3776 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3777, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Pop Latino'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3777 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3777, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3777 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3781, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3781 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3781, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3781 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3785, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3785 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3785, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Vals'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3785 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3786, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3786 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3787, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3787 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3788, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3788 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3789, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3789 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3790, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3790 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3791, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3791 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3792, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3792 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3795, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3795 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3795, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3795 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3802, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3802 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3802, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3802 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3803, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3803 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3803, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3803 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3804, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3804 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3804, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3804 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3805, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3805 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3805, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3805 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3806, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3806 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3806, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3806 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3811, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3811 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3811, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3811 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3815, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3815 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3815, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3815 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3818, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3818 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3818, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3818 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3820, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3820 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3820, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3820 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3822, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3822 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3822, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3822 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3823, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3823 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3823, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3823 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3824, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3824 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3824, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3824 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3825, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3825 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3825, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3825 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3826, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3826 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3826, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3826 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3827, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3827 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3827, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Romanza'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3827 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3827, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3827 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3828, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3828 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3828, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3828 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3836, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Pop Latino'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3836 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3836, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3836 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3838, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Musical'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3838 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3838, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3838 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3838, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3838 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3839, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3839 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3841, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3841 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3841, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3841 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3845, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3845 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3845, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3845 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3845, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3845 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3846, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3846 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3846, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3846 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3846, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3846 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3847, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3847 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3847, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3847 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3847, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3847 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3848, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3848 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3848, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3848 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3849, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3849 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3849, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3849 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3849, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3849 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3849, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3849 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3850, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3850 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3850, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3850 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3850, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3850 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3851, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3851 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3851, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3851 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3856, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3856 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3856, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3856 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3857, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3857 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3857, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3857 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3858, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3858 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3858, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3858 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3859, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3859 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3859, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3859 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3860, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3860 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3861, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Himno'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3861 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3862, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3862 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3862, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3862 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3863, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3863 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3864, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3864 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3865, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3865 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3866, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3866 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3866, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3866 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3866, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Infantil'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3866 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3866, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3866 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3867, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3867 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3867, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3867 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3867, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Infantil'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3867 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3867, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3867 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3868, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3868 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3868, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3868 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3868, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Infantil'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3868 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3868, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3868 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3869, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3869 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3869, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3869 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3869, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Infantil'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3869 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3869, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3869 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3870, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3870 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3870, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3870 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3870, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Infantil'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3870 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3870, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3870 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3871, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3871 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3871, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3871 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3872, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3872 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3872, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Obertura'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3872 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3873, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3873 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3875, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3875 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3876, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3876 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3876, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3876 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3878, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3878 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3880, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3880 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3880, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3880 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3881, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3881 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3881, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3881 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3882, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3882 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3882, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3882 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3883, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3883 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3883, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3883 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3886, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3886 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3887, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3887 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3887, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Rock Nacional'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3887 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3889, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3889 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3889, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Rock Nacional'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3889 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3890, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3890 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3891, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3891 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3891, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3891 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3893, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3893 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3894, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3894 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3894, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3894 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3894, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3894 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3895, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3895 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3895, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3895 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3896, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3896 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3896, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3896 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3897, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3897 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3898, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3898 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3898, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3898 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3899, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3899 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3899, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3899 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3901, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3901 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3901, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3901 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3902, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3902 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3903, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3903 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3903, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3903 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3904, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3904 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3905, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3905 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3906, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3906 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3906, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Sinfonía'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3906 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3907, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3907 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3909, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3909 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3909, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Aria'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3909 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3910, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3910 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3910, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3910 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3911, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3911 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3911, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3911 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3912, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3912 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3913, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3913 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3916, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3916 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3916, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3916 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3917, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3917 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3917, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3917 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3918, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3918 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3918, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Suite'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3918 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3919, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3919 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3919, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3919 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3923, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3923 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3923, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Concierto'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3923 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3924, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3924 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3924, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3924 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3926, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3926 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3926, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Poema Sinfónico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3926 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3927, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3927 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3929, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3929 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3929, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Navidad'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3929 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 967, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 967 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 981, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 981 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 981, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 981 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1034, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1034 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1034, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1034 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1040, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1040 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1048, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1048 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1071, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1071 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1071, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1071 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1111, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1111 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1130, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1130 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1157, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1157 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1157, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1157 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1160, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1160 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1168, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1168 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1172, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1172 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1178, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1178 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1179, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1179 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1259, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1259 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1259, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Musical'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1259 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1262, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1262 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1263, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1263 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1288, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1288 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1308, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Musical'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1308 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1322, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1322 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1329, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1329 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1329, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1329 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1338, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1338 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1339, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1339 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1346, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1346 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1368, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1368 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1368, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1368 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1462, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1462 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1489, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1489 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1490, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1490 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1501, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1501 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1504, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1504 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1504, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Romanza'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1504 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1506, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1506 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1507, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1507 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1508, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1508 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1509, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1509 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1510, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1510 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1514, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1514 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1531, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1531 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1544, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1544 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1608, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Musical'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1608 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1608, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1608 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1611, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Musical'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1611 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1611, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1611 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1614, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1614 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1963, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Musical'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1963 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 1963, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 1963 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2113, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2113 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2114, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2114 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2115, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2115 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2130, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2130 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2167, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2167 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2177, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Vals'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2177 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2217, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2217 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2220, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2220 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2221, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2221 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2231, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Infantil'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2231 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2239, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2239 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2240, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2240 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2241, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2241 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2242, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2242 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2276, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Marcha'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2276 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2308, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Infantil'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2308 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2343, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2343 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2364, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2364 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2365, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2365 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2368, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2368 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2369, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2369 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2370, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2370 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2371, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2371 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2372, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2372 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2412, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2412 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2412, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Navidad'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2412 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2413, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2413 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2532, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2532 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2532, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2532 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2577, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2577 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2580, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2580 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2586, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2586 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2586, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2586 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2587, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2587 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2587, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2587 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2590, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2590 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2590, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2590 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2604, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2604 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2606, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2606 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2607, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2607 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2607, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Romanza'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2607 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2608, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2608 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2610, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2610 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2610, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Romanza'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2610 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2616, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2616 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2616, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Romanza'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2616 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2661, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2661 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2662, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2662 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2663, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2663 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2757, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2757 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2757, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2757 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2758, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2758 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2761, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2761 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2823, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2823 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2823, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2823 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2826, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2826 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2826, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2826 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2883, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2883 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2883, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2883 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2889, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2889 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2889, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2889 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2892, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2892 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2925, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2925 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2925, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2925 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2928, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2928 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2928, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2928 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2931, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2931 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 2931, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 2931 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3006, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3006 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3006, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3006 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3036, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3036 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3036, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3036 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3039, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3039 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3040, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3040 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3041, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3041 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3042, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3042 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3043, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3043 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3044, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3044 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3045, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3045 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3046, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3046 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3047, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3047 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3048, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3048 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3049, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3049 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3050, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3050 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3095, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3095 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3095, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3095 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3096, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3096 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3099, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3099 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3099, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3099 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3100, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3100 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3100, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3100 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3119, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3119 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3146, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3146 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3146, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3146 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3180, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3180 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3186, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3186 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3186, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3186 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3195, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3195 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3195, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3195 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3201, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3201 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3204, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3204 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3204, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Aria'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3204 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3212, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3212 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3230, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Vals'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3230 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3232, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3232 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3287, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3287 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3294, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3294 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3294, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3294 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3304, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3304 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3304, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3304 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3305, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3305 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3305, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3305 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3306, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3306 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3306, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3306 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3309, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3309 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3311, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3311 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3312, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3312 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3325, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3325 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3325, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3325 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3329, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3329 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3330, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3330 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3333, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3333 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3346, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3346 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3358, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3358 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3374, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3374 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3377, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3377 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3377, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3377 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3382, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3382 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3382, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3382 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3389, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Vals'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3389 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3427, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3427 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3427, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3427 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3432, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3432 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3432, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3432 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3439, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3439 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3439, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3439 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3440, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3440 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3440, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3440 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3455, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3455 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3456, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3456 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3457, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3457 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3458, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3458 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3475, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3475 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3476, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3476 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3482, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3482 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3491, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3491 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3520, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3520 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3520, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3520 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3525, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3525 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3525, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3525 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3533, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3533 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3533, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3533 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3537, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Marcha'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3537 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3561, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3561 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3561, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3561 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3562, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3562 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3562, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3562 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3595, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3595 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3602, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3602 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3623, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3623 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3624, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3624 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3631, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3631 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3637, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3637 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3638, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3638 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3639, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3639 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3668, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3668 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3671, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3671 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3671, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3671 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3675, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3675 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3675, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3675 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3712, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3712 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3728, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3728 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3728, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3728 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3729, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3729 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3729, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3729 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3730, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3730 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3730, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3730 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3731, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3731 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3731, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3731 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3734, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3734 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3734, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3734 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3735, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3735 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3735, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3735 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3736, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3736 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3736, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3736 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3737, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3737 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3738, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3738 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3739, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3739 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3770, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Hard Rock'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3770 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3770, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3770 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3807, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3807 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3808, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3808 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3809, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3809 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3812, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3812 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3813, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3813 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3813, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3813 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3814, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3814 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3814, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3814 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3816, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3816 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3816, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3816 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3817, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3817 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3817, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3817 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3819, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3819 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3819, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3819 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3821, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Jazz'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3821 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3821, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3821 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3829, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3829 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3829, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3829 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3830, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3830 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3830, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3830 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3831, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3831 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3831, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3831 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3832, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3832 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3832, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3832 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3833, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3833 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3833, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3833 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3834, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3834 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3834, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3834 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3835, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3835 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3835, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Tango'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3835 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3837, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Infantil'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3837 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3844, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3844 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3844, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3844 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3877, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Folclore'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3877 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3877, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3877 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3885, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3885 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3915, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3915 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3921, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Académico'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3921 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3921, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Cámara'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3921 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3928, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Navidad'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3928 AND opc.id_palabra_clave = pc.id
  );
INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
SELECT 3928, pc.id FROM palabras_clave pc
WHERE pc.tag = 'Popular'
  AND NOT EXISTS (
    SELECT 1 FROM obras_palabras_clave opc
    WHERE opc.id_obra = 3928 AND opc.id_palabra_clave = pc.id
  );

COMMIT;