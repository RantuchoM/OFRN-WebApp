-- Asignar compositores a obras que no tenían obras_compositores.rol = compositor
-- Idempotente. Generado 2026-12-01.

BEGIN;

-- Compositores nuevos (si faltan)
INSERT INTO compositores (apellido, nombre)
SELECT 'Jobim', 'Antônio Carlos'
WHERE NOT EXISTS (
  SELECT 1 FROM compositores WHERE apellido = 'Jobim' AND COALESCE(nombre, '') = 'Antônio Carlos'
);

INSERT INTO compositores (apellido, nombre)
SELECT 'de Moraes', 'Vinicius'
WHERE NOT EXISTS (
  SELECT 1 FROM compositores WHERE apellido ILIKE 'de Moraes' AND nombre ILIKE 'Vinicius'
);

INSERT INTO compositores (apellido, nombre)
SELECT 'Redding', 'Otis'
WHERE NOT EXISTS (
  SELECT 1 FROM compositores WHERE apellido = 'Redding' AND COALESCE(nombre, '') = 'Otis'
);

INSERT INTO compositores (apellido, nombre)
SELECT 'Monkeypuzzle', NULL
WHERE NOT EXISTS (
  SELECT 1 FROM compositores WHERE apellido = 'Monkeypuzzle'
);

-- Helper: insert link if missing
-- 1032 Gloria / Angels We Have Heard on High → Tradicional Francés
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1032, id, 'compositor' FROM compositores WHERE id = 339
AND NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1032 AND id_compositor = 339);

-- 1047 Adornemos / Deck the Halls → Tradicional
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1047, id, 'compositor' FROM compositores WHERE id = 338
AND NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1047 AND id_compositor = 338);

-- 3925 Deck the Halls → Tradicional
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 3925, id, 'compositor' FROM compositores WHERE id = 338
AND NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 3925 AND id_compositor = 338);

-- Disney medleys → Varios
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT x.id_obra, 740, 'compositor'
FROM (VALUES (1163), (1307)) AS x(id_obra)
WHERE NOT EXISTS (
  SELECT 1 FROM obras_compositores oc WHERE oc.id_obra = x.id_obra AND oc.id_compositor = 740
);

-- 1172 Hysteria → Muse
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1172, 237, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1172 AND id_compositor = 237);

-- 1178 Sweet Child → Gun's and Roses
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1178, 155, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1178 AND id_compositor = 155);

-- 1179 Californication → RHCP
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1179, 281, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1179 AND id_compositor = 281);

-- 1200 Chacarera Santiagueña → Tradicional
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1200, 338, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1200 AND id_compositor = 338);

-- Himnos Río Negro → Entraigas-Gallo
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT x.id_obra, 100, 'compositor'
FROM (VALUES (1201), (1405), (1410), (2082), (2084)) AS x(id_obra)
WHERE NOT EXISTS (
  SELECT 1 FROM obras_compositores oc WHERE oc.id_obra = x.id_obra AND oc.id_compositor = 100
);

-- 1266 Eu sei que vou te amar → Jobim + Vinicius
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1266, c.id, 'compositor'
FROM compositores c
WHERE c.apellido = 'Jobim' AND c.nombre = 'Antônio Carlos'
AND NOT EXISTS (SELECT 1 FROM obras_compositores oc WHERE oc.id_obra = 1266 AND oc.id_compositor = c.id);

INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1266, c.id, 'compositor'
FROM compositores c
WHERE c.apellido ILIKE 'de Moraes' AND c.nombre ILIKE 'Vinicius'
AND NOT EXISTS (SELECT 1 FROM obras_compositores oc WHERE oc.id_obra = 1266 AND oc.id_compositor = c.id);

-- 1267 Aquarela → Toquinho
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1267, 336, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1267 AND id_compositor = 336);

-- 1269 O Bem Amado → Toquinho
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1269, 336, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1269 AND id_compositor = 336);

-- 1270 Tarde em Itapuã → Toquinho + Vinicius
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1270, 336, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1270 AND id_compositor = 336);

INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1270, c.id, 'compositor'
FROM compositores c
WHERE c.apellido ILIKE 'de Moraes' AND c.nombre ILIKE 'Vinicius'
AND NOT EXISTS (SELECT 1 FROM obras_compositores oc WHERE oc.id_obra = 1270 AND oc.id_compositor = c.id);

-- 1271 Samba de Orly-Regra Três → Toquinho + Vinicius
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1271, 336, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1271 AND id_compositor = 336);

INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1271, c.id, 'compositor'
FROM compositores c
WHERE c.apellido ILIKE 'de Moraes' AND c.nombre ILIKE 'Vinicius'
AND NOT EXISTS (SELECT 1 FROM obras_compositores oc WHERE oc.id_obra = 1271 AND oc.id_compositor = c.id);

-- 1284 La Primera Navidad → Tradicional
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1284, 338, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1284 AND id_compositor = 338);

-- 1287 Muskrat Ramble → Kid Ory
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1287, 186, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1287 AND id_compositor = 186);

-- 1288 Amazing Grace → Tradicional
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1288, 338, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1288 AND id_compositor = 338);

-- 1294 Veni Emmanuel → Tradicional
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1294, 338, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1294 AND id_compositor = 338);

-- Moanin' → Bobby Timmons
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT x.id_obra, 34, 'compositor'
FROM (VALUES (1423), (1424)) AS x(id_obra)
WHERE NOT EXISTS (
  SELECT 1 FROM obras_compositores oc WHERE oc.id_obra = x.id_obra AND oc.id_compositor = 34
);

-- Come Together → Lennon-McCartney
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT x.id_obra, 199, 'compositor'
FROM (VALUES (1453), (1454)) AS x(id_obra)
WHERE NOT EXISTS (
  SELECT 1 FROM obras_compositores oc WHERE oc.id_obra = x.id_obra AND oc.id_compositor = 199
);

-- Lambada / Llorando se fue → Los Kjarkas
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1459, 209, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1459 AND id_compositor = 209);

-- Come and Get Your Love → Redbone
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1537, 282, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1537 AND id_compositor = 282);

-- Medley Soda Stereo
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1578, 370, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1578 AND id_compositor = 370);

-- Superstition → Stevie Wonder
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT x.id_obra, 320, 'compositor'
FROM (VALUES (1586), (1587), (1588)) AS x(id_obra)
WHERE NOT EXISTS (
  SELECT 1 FROM obras_compositores oc WHERE oc.id_obra = x.id_obra AND oc.id_compositor = 320
);

-- Soul Finger Funky Broadway (medley) → Varios
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT x.id_obra, 740, 'compositor'
FROM (VALUES (1608), (1611)) AS x(id_obra)
WHERE NOT EXISTS (
  SELECT 1 FROM obras_compositores oc WHERE oc.id_obra = x.id_obra AND oc.id_compositor = 740
);

-- I can't turn you loose → Otis Redding
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT x.id_obra, c.id, 'compositor'
FROM (VALUES (1609), (1610)) AS x(id_obra)
CROSS JOIN compositores c
WHERE c.apellido = 'Redding' AND c.nombre = 'Otis'
AND NOT EXISTS (
  SELECT 1 FROM obras_compositores oc WHERE oc.id_obra = x.id_obra AND oc.id_compositor = c.id
);

-- I Want You Back → Jackson Five
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1612, 333, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1612 AND id_compositor = 333);

-- Feliz Cumpleaños → Tradicional
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1613, 338, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1613 AND id_compositor = 338);

-- Hoy → Gloria Estefan
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT x.id_obra, 102, 'compositor'
FROM (VALUES (1626), (1629)) AS x(id_obra)
WHERE NOT EXISTS (
  SELECT 1 FROM obras_compositores oc WHERE oc.id_obra = x.id_obra AND oc.id_compositor = 102
);

-- Vida de Rico → Camilo
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 1974, 1, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 1974 AND id_compositor = 1);

-- Rock It → Herbie Hancock (Rockit)
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 2167, 752, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 2167 AND id_compositor = 752);

-- Smells like Teen Spirit → Nirvana
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 2176, 245, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 2176 AND id_compositor = 245);

-- Africa → Toto
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 2307, 337, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 2307 AND id_compositor = 337);

-- Qué niño / Greensleeves → Tradicional Inglés
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 2308, 340, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 2308 AND id_compositor = 340);

-- Canciones de Hinchada → Varios
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 2310, 740, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 2310 AND id_compositor = 740);

-- Song of Storms → Koji Kondo
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 2356, 187, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 2356 AND id_compositor = 187);

-- Treasures of Stone → Monkeypuzzle (autor MuseScore del .mscz)
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 2688, c.id, 'compositor'
FROM compositores c
WHERE c.apellido = 'Monkeypuzzle'
AND NOT EXISTS (SELECT 1 FROM obras_compositores oc WHERE oc.id_obra = 2688 AND oc.id_compositor = c.id);

-- Seis Bagatelas → Ligeti (título traía «Ligety»)
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 2955, 158, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 2955 AND id_compositor = 158);

-- Gris y Verde → Llamazares
INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT 3068, 626, 'compositor'
WHERE NOT EXISTS (SELECT 1 FROM obras_compositores WHERE id_obra = 3068 AND id_compositor = 626);

COMMIT;
