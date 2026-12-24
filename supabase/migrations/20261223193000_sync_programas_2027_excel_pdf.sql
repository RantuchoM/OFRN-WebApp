-- Sync temporada 2027 con Excel/PDF del 23/12/2026.
-- Repertorio, títulos, horarios, artistas y reactivación de Programa 19.
-- Idempotente: se puede reejecutar sin duplicar obras, roles ni conciertos.

BEGIN;

-- ---------------------------------------------------------------------------
-- 1) Artistas faltantes
-- ---------------------------------------------------------------------------
INSERT INTO integrantes (nombre, apellido, condicion, es_simulacion, id_instr, nota_interna)
SELECT 'Lucía', 'Luque', 'Invitado', false, '01', 'Alta sync planilla/PDF 2027 (violín solista FIMBA P5)'
WHERE NOT EXISTS (
  SELECT 1 FROM integrantes
  WHERE lower(trim(apellido)) = 'luque' AND lower(trim(nombre)) = 'lucía'
);

INSERT INTO integrantes (nombre, apellido, condicion, es_simulacion, id_instr, nota_interna)
SELECT 'Yamandú', 'Costa', 'Invitado', false, '21', 'Alta sync planilla/PDF 2027 (guitarra solista FIMBA P6)'
WHERE NOT EXISTS (
  SELECT 1 FROM integrantes
  WHERE lower(trim(apellido)) = 'costa' AND lower(trim(nombre)) = 'yamandú'
);

-- ---------------------------------------------------------------------------
-- 2) Catálogo: Vasks / Skalkottas (P10)
-- ---------------------------------------------------------------------------
INSERT INTO compositores (apellido, nombre)
SELECT 'Vasks', 'Pēteris'
WHERE NOT EXISTS (
  SELECT 1 FROM compositores WHERE lower(apellido) = 'vasks'
);

INSERT INTO obras (titulo, duracion_segundos, estado, instrumentacion, observaciones)
SELECT 'Musica serena', 600, 'Solicitud', 'Str',
       'Temporada 2027 P10 · La música por venir. Duración de catálogo del compositor (10 min). Materiales por confirmar.'
WHERE NOT EXISTS (
  SELECT 1
  FROM obras o
  JOIN obras_compositores oc ON oc.id_obra = o.id
  JOIN compositores c ON c.id = oc.id_compositor
  WHERE lower(c.apellido) = 'vasks'
    AND o.titulo ILIKE '%musica serena%'
);

INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT o.id, c.id, 'compositor'
FROM obras o
JOIN compositores c ON lower(c.apellido) = 'vasks'
WHERE o.titulo = 'Musica serena'
  AND NOT EXISTS (
    SELECT 1 FROM obras_compositores oc
    WHERE oc.id_obra = o.id AND oc.id_compositor = c.id AND oc.rol = 'compositor'
  );

INSERT INTO obras (titulo, duracion_segundos, estado, instrumentacion, observaciones)
SELECT 'Cinco danzas griegas', 660, 'Solicitud', 'Str',
       'Temporada 2027 P10 · La música por venir. Duración estimada 10–12 min. Confirmar edición y derechos de la versión para cuerdas.'
WHERE NOT EXISTS (
  SELECT 1
  FROM obras o
  JOIN obras_compositores oc ON oc.id_obra = o.id
  JOIN compositores c ON c.id = oc.id_compositor
  WHERE c.apellido = 'Skalkottas'
    AND (o.titulo ILIKE '%cinco danzas griegas%' OR o.titulo ILIKE '%greek dance%')
);

INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT o.id, c.id, 'compositor'
FROM obras o
JOIN compositores c ON c.apellido = 'Skalkottas' AND c.nombre = 'Nikos'
WHERE o.titulo = 'Cinco danzas griegas'
  AND NOT EXISTS (
    SELECT 1 FROM obras_compositores oc
    WHERE oc.id_obra = o.id AND oc.id_compositor = c.id AND oc.rol = 'compositor'
  );

-- ---------------------------------------------------------------------------
-- 3) Títulos de gira / bloques
-- ---------------------------------------------------------------------------
UPDATE programas SET nombre_gira = 'El viento tiene su propia voz' WHERE id = 202;
UPDATE programas SET nombre_gira = 'La música por venir', subtitulo = 'Título provisional' WHERE id = 208;
UPDATE programas SET nombre_gira = 'Beethoven, dos siglos después', subtitulo = '14 · El otoño de los adioses · Bariloche Clásica' WHERE id = 211;
UPDATE programas SET nombre_gira = 'La alegría de estar juntos', subtitulo = 'Beethoven — Novena Sinfonía' WHERE id = 215;
UPDATE programas SET nombre_gira = 'La fiesta de las voces', estado = 'Vigente' WHERE id = 216;
UPDATE programas SET nombre_gira = 'La tierra que suena', subtitulo = '17b · De boca en boca' WHERE id = 312;
UPDATE programas SET subtitulo = 'Arbolito' WHERE id = 308;
UPDATE programas SET subtitulo = '4 El viento tiene su propia voz · 5 Todo lo que vuelve · 6 El río de las cuerdas' WHERE id = 204;

UPDATE programas_repertorios SET nombre = 'Programa 4' WHERE id = 194;
UPDATE programas_repertorios SET nombre = 'Programa 7' WHERE id = 179;
UPDATE programas_repertorios SET nombre = 'Programa 10' WHERE id = 181;
UPDATE programas_repertorios SET nombre = 'Programa 17' WHERE id = 192;

INSERT INTO programas_repertorios (id_programa, nombre, orden)
SELECT 312, 'Programa 17b', 1
WHERE NOT EXISTS (
  SELECT 1 FROM programas_repertorios WHERE id_programa = 312 AND nombre = 'Programa 17b'
);

-- ---------------------------------------------------------------------------
-- 4) Repertorio
-- ---------------------------------------------------------------------------

-- P1: Liszt · Glière · Borodin
UPDATE repertorio_obras SET orden = 2 WHERE id = 754;
UPDATE repertorio_obras SET orden = 3 WHERE id = 753;

-- P3: Farrenc 2 · Beethoven violín op. 61
UPDATE repertorio_obras
SET id_obra = 3940, orden = 1, id_arco_seleccionado = NULL, ids_solistas = '{}'::bigint[]
WHERE id = 827;
UPDATE repertorio_obras
SET id_obra = 2474, orden = 2, id_arco_seleccionado = NULL, ids_solistas = ARRAY[3511823]::bigint[]
WHERE id = 841;

-- P4: Octeto · Weill (sale Brotons)
DELETE FROM repertorio_obras WHERE id = 866;
UPDATE repertorio_obras SET orden = 1 WHERE id = 865;
UPDATE repertorio_obras SET orden = 2, ids_solistas = ARRAY[48028093]::bigint[] WHERE id = 867;

-- P5: Beethoven violín · In memoriam · Farrenc Ob. 2
UPDATE repertorio_obras
SET id_obra = 2474, orden = 1, id_arco_seleccionado = NULL
WHERE id = 832;
INSERT INTO repertorio_obras (id_repertorio, id_obra, orden, ids_solistas)
SELECT 204, 3884, 2, '{}'::bigint[]
WHERE NOT EXISTS (
  SELECT 1 FROM repertorio_obras WHERE id_repertorio = 204 AND id_obra = 3884
);
UPDATE repertorio_obras SET orden = 3 WHERE id = 879;

-- P10: Holst · Loudet · Vasks · Skalkottas
INSERT INTO repertorio_obras (id_repertorio, id_obra, orden, titulo_concierto)
SELECT 181, 3171, 1, NULL
WHERE NOT EXISTS (SELECT 1 FROM repertorio_obras WHERE id_repertorio = 181 AND id_obra = 3171);

INSERT INTO repertorio_obras (id_repertorio, id_obra, orden, titulo_concierto)
SELECT 181, 4006, 2, 'Introducción y danza en estilo grotesco'
WHERE NOT EXISTS (SELECT 1 FROM repertorio_obras WHERE id_repertorio = 181 AND id_obra = 4006);

INSERT INTO repertorio_obras (id_repertorio, id_obra, orden)
SELECT 181, o.id, 3
FROM obras o
JOIN obras_compositores oc ON oc.id_obra = o.id
JOIN compositores c ON c.id = oc.id_compositor
WHERE lower(c.apellido) = 'vasks' AND o.titulo = 'Musica serena'
  AND NOT EXISTS (SELECT 1 FROM repertorio_obras WHERE id_repertorio = 181 AND id_obra = o.id);

INSERT INTO repertorio_obras (id_repertorio, id_obra, orden)
SELECT 181, o.id, 4
FROM obras o
JOIN obras_compositores oc ON oc.id_obra = o.id
JOIN compositores c ON c.id = oc.id_compositor
WHERE c.apellido = 'Skalkottas' AND o.titulo = 'Cinco danzas griegas'
  AND NOT EXISTS (SELECT 1 FROM repertorio_obras WHERE id_repertorio = 181 AND id_obra = o.id);

-- P13: Triple · Beethoven 4 (sale Mozart 40)
UPDATE repertorio_obras
SET id_obra = 2463, orden = 2, id_arco_seleccionado = NULL
WHERE id = 839;

-- P15: Stravinsky · Wagner · Coppola · Schönberg
UPDATE repertorio_obras SET orden = 1 WHERE id = 775;
UPDATE repertorio_obras SET orden = 2 WHERE id = 776;
UPDATE repertorio_obras SET orden = 3 WHERE id = 777;
UPDATE repertorio_obras SET orden = 4 WHERE id = 851;

-- P16: Paganini · Suite checa
UPDATE repertorio_obras SET orden = 1 WHERE id = 795;
UPDATE repertorio_obras SET orden = 2 WHERE id = 834;

-- P19: Haydn · Beethoven 1 · bloque coral
UPDATE repertorio_obras SET orden = 1, ids_solistas = ARRAY[2325804]::bigint[] WHERE id = 785;
UPDATE repertorio_obras SET orden = 2 WHERE id = 858;
UPDATE repertorio_obras SET orden = 3 WHERE id = 786;
UPDATE repertorio_obras SET orden = 4 WHERE id = 787;
UPDATE repertorio_obras SET orden = 5 WHERE id = 788;
UPDATE repertorio_obras SET orden = 6 WHERE id = 789;
UPDATE repertorio_obras SET orden = 7 WHERE id = 790;
UPDATE repertorio_obras SET orden = 8 WHERE id = 791;
UPDATE repertorio_obras SET orden = 9 WHERE id = 792;
UPDATE repertorio_obras SET orden = 10 WHERE id = 793;
UPDATE repertorio_obras SET orden = 11 WHERE id = 794;

-- Solistas P5 en el concierto de Beethoven
UPDATE repertorio_obras ro
SET ids_solistas = ARRAY[i.id]::bigint[]
FROM integrantes i
WHERE ro.id = 832
  AND lower(trim(i.apellido)) = 'luque'
  AND lower(trim(i.nombre)) = 'lucía';

-- ---------------------------------------------------------------------------
-- 5) Directores / solistas
-- ---------------------------------------------------------------------------
INSERT INTO giras_integrantes (id_gira, id_integrante, rol, estado)
SELECT 204, 1767967586872, 'director', 'confirmado'
WHERE NOT EXISTS (
  SELECT 1 FROM giras_integrantes WHERE id_gira = 204 AND id_integrante = 1767967586872
);

DELETE FROM giras_integrantes
WHERE id_gira = 204 AND id_integrante = 1767967587024 AND rol = 'solista';

INSERT INTO giras_integrantes (id_gira, id_integrante, rol, estado)
SELECT 204, i.id, 'solista', 'confirmado'
FROM integrantes i
WHERE lower(trim(i.apellido)) = 'luque' AND lower(trim(i.nombre)) = 'lucía'
  AND NOT EXISTS (
    SELECT 1 FROM giras_integrantes gi WHERE gi.id_gira = 204 AND gi.id_integrante = i.id
  );

INSERT INTO giras_integrantes (id_gira, id_integrante, rol, estado)
SELECT 204, i.id, 'solista', 'confirmado'
FROM integrantes i
WHERE lower(trim(i.apellido)) = 'costa' AND lower(trim(i.nombre)) = 'yamandú'
  AND NOT EXISTS (
    SELECT 1 FROM giras_integrantes gi WHERE gi.id_gira = 204 AND gi.id_integrante = i.id
  );

INSERT INTO giras_integrantes (id_gira, id_integrante, rol, estado)
SELECT 273, 48028061, 'solista', 'confirmado'
WHERE NOT EXISTS (
  SELECT 1 FROM giras_integrantes WHERE id_gira = 273 AND id_integrante = 48028061
);

INSERT INTO giras_integrantes (id_gira, id_integrante, rol, estado)
SELECT 273, 4574063, 'director', 'confirmado'
WHERE NOT EXISTS (
  SELECT 1 FROM giras_integrantes WHERE id_gira = 273 AND id_integrante = 4574063
);

-- ---------------------------------------------------------------------------
-- 6) Horarios y sedes de concierto
-- ---------------------------------------------------------------------------
UPDATE eventos SET hora_inicio = '20:00' WHERE id = 5336; -- P3 Villa Regina
UPDATE eventos SET hora_inicio = '20:00' WHERE id = 5340; -- P9 Cipolletti
UPDATE eventos SET hora_inicio = '21:00' WHERE id = 5361; -- P18 viernes
UPDATE eventos SET hora_inicio = '12:00' WHERE id = 5362; -- P18 sábado

UPDATE eventos SET hora_inicio = '21:00', id_locacion = 94 WHERE id = 5992; -- P17 Bariloche
UPDATE eventos SET hora_inicio = '20:00', id_locacion = 134 WHERE id = 5993; -- Ñorquinco
UPDATE eventos SET hora_inicio = '20:00', id_locacion = 111 WHERE id = 5994; -- Bolsón sábado
UPDATE eventos SET hora_inicio = '12:00', id_locacion = 111 WHERE id = 5995; -- Bolsón domingo

-- P19: segundo concierto. Día tentativo 11/12 (sábado de la franja); el PDF deja los días a confirmar.
INSERT INTO eventos (id_gira, id_tipo_evento, id_locacion, fecha, hora_inicio, descripcion)
SELECT 216, 1, 309, '2027-12-11', '21:00', 'Concierto Principal'
WHERE NOT EXISTS (
  SELECT 1 FROM eventos
  WHERE id_gira = 216 AND is_deleted IS NOT TRUE AND id_tipo_evento = 1 AND fecha = '2027-12-11'
);

-- ECAS minigira Falú: faltaban Sierra Grande 8/5 y Viedma 9/5
INSERT INTO eventos (id_gira, id_tipo_evento, id_locacion, fecha, hora_inicio, descripcion)
SELECT 273, 1, 309, '2027-05-08', '20:00', 'Concierto Principal'
WHERE NOT EXISTS (
  SELECT 1 FROM eventos
  WHERE id_gira = 273 AND is_deleted IS NOT TRUE AND id_tipo_evento = 1 AND fecha = '2027-05-08'
);

INSERT INTO eventos (id_gira, id_tipo_evento, id_locacion, fecha, hora_inicio, descripcion)
SELECT 273, 1, 145, '2027-05-09', '20:00', 'Concierto Principal'
WHERE NOT EXISTS (
  SELECT 1 FROM eventos
  WHERE id_gira = 273 AND is_deleted IS NOT TRUE AND id_tipo_evento = 1 AND fecha = '2027-05-09'
);

UPDATE programas
SET subtitulo = 'La Música de Juan Falú'
WHERE id = 273;

COMMIT;
