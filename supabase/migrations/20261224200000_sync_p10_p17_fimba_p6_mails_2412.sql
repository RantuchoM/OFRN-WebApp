-- Deuda de los mails de Martín Fraile Milstein (24/12/2026) y PDFs del mismo día.
-- P10: Schreker · Carreño · Loudet · Vasks · Skalkottas (sale Holst).
-- P17: un solo programa, «De boca en boca»: Schreker · Vasks · Nielsen · Warlock · Skalkottas.
-- FIMBA P6: guitarra solista Guinga; el repertorio sigue por definir.
-- Idempotente.

BEGIN;

-- ---------------------------------------------------------------------------
-- 1) Catálogo: Teresa Carreño
-- ---------------------------------------------------------------------------
INSERT INTO compositores (apellido, nombre, id_pais)
SELECT 'Carreño', 'Teresa', 40
WHERE NOT EXISTS (
  SELECT 1 FROM compositores
  WHERE lower(apellido) = 'carreño' AND lower(nombre) = 'teresa'
);

INSERT INTO obras (titulo, anio_composicion, duracion_segundos, estado, instrumentacion, observaciones)
SELECT
  'Serenata para cuerdas',
  1895,
  1260,
  'Solicitud',
  'Str',
  'Temporada 2027 P10 · La música por venir. Duración 21 min (Cayambis Music Press). Materiales por confirmar.'
WHERE NOT EXISTS (
  SELECT 1
  FROM obras o
  JOIN obras_compositores oc ON oc.id_obra = o.id
  JOIN compositores c ON c.id = oc.id_compositor
  WHERE lower(c.apellido) = 'carreño'
    AND lower(c.nombre) = 'teresa'
    AND o.titulo ILIKE '%serenata%'
);

INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT o.id, c.id, 'compositor'
FROM obras o
JOIN compositores c ON lower(c.apellido) = 'carreño' AND lower(c.nombre) = 'teresa'
WHERE o.titulo = 'Serenata para cuerdas'
  AND o.anio_composicion = 1895
  AND NOT EXISTS (
    SELECT 1 FROM obras_compositores oc
    WHERE oc.id_obra = o.id AND oc.id_compositor = c.id AND oc.rol = 'compositor'
  );

-- ---------------------------------------------------------------------------
-- 2) P10 (repertorio 181): sacar Holst y reordenar
-- ---------------------------------------------------------------------------
DELETE FROM repertorio_obras
WHERE id_repertorio = 181
  AND id_obra = 3171;

INSERT INTO repertorio_obras (id_repertorio, id_obra, orden)
SELECT 181, 4077, 1
WHERE NOT EXISTS (
  SELECT 1 FROM repertorio_obras WHERE id_repertorio = 181 AND id_obra = 4077
);

INSERT INTO repertorio_obras (id_repertorio, id_obra, orden, titulo_concierto)
SELECT 181, o.id, 2, 'Serenata para cuerdas'
FROM obras o
JOIN obras_compositores oc ON oc.id_obra = o.id
JOIN compositores c ON c.id = oc.id_compositor
WHERE lower(c.apellido) = 'carreño'
  AND lower(c.nombre) = 'teresa'
  AND o.titulo = 'Serenata para cuerdas'
  AND NOT EXISTS (
    SELECT 1 FROM repertorio_obras ro WHERE ro.id_repertorio = 181 AND ro.id_obra = o.id
  );

UPDATE repertorio_obras SET orden = 1 WHERE id_repertorio = 181 AND id_obra = 4077;
UPDATE repertorio_obras ro
SET orden = 2, titulo_concierto = 'Serenata para cuerdas'
FROM obras o
JOIN obras_compositores oc ON oc.id_obra = o.id
JOIN compositores c ON c.id = oc.id_compositor
WHERE ro.id_obra = o.id
  AND ro.id_repertorio = 181
  AND lower(c.apellido) = 'carreño'
  AND o.titulo = 'Serenata para cuerdas';
UPDATE repertorio_obras
SET orden = 3, duracion_segundos_concierto = 600
WHERE id_repertorio = 181 AND id_obra = 4006;
UPDATE repertorio_obras SET orden = 4 WHERE id_repertorio = 181 AND id_obra = 4074;
UPDATE repertorio_obras SET orden = 5 WHERE id_repertorio = 181 AND id_obra = 4075;

-- ---------------------------------------------------------------------------
-- 3) P17: un solo programa, «De boca en boca»
-- ---------------------------------------------------------------------------
UPDATE programas
SET nombre_gira = 'De boca en boca',
    subtitulo = NULL
WHERE id = 312;

UPDATE programas_repertorios
SET nombre = 'Programa 17'
WHERE id = 192;

DELETE FROM programas_repertorios pr
WHERE pr.id = 240
  AND NOT EXISTS (SELECT 1 FROM repertorio_obras ro WHERE ro.id_repertorio = pr.id)
  AND NOT EXISTS (SELECT 1 FROM eventos e WHERE e.id_repertorio = pr.id)
  AND NOT EXISTS (SELECT 1 FROM programas_repertorios_grupos g WHERE g.id_repertorio = pr.id);

INSERT INTO repertorio_obras (id_repertorio, id_obra, orden)
SELECT 192, 4077, 1
WHERE NOT EXISTS (SELECT 1 FROM repertorio_obras WHERE id_repertorio = 192 AND id_obra = 4077);

INSERT INTO repertorio_obras (id_repertorio, id_obra, orden)
SELECT 192, 4074, 2
WHERE NOT EXISTS (SELECT 1 FROM repertorio_obras WHERE id_repertorio = 192 AND id_obra = 4074);

INSERT INTO repertorio_obras (id_repertorio, id_obra, orden, titulo_concierto)
SELECT 192, 2175, 3, 'Pequeña suite para cuerdas, op. 1'
WHERE NOT EXISTS (SELECT 1 FROM repertorio_obras WHERE id_repertorio = 192 AND id_obra = 2175);

INSERT INTO repertorio_obras (id_repertorio, id_obra, orden, titulo_concierto)
SELECT 192, 2334, 4, 'Suite Capriol'
WHERE NOT EXISTS (SELECT 1 FROM repertorio_obras WHERE id_repertorio = 192 AND id_obra = 2334);

INSERT INTO repertorio_obras (id_repertorio, id_obra, orden)
SELECT 192, 4075, 5
WHERE NOT EXISTS (SELECT 1 FROM repertorio_obras WHERE id_repertorio = 192 AND id_obra = 4075);

UPDATE repertorio_obras SET orden = 1 WHERE id_repertorio = 192 AND id_obra = 4077;
UPDATE repertorio_obras SET orden = 2 WHERE id_repertorio = 192 AND id_obra = 4074;
UPDATE repertorio_obras
SET orden = 3, titulo_concierto = 'Pequeña suite para cuerdas, op. 1'
WHERE id_repertorio = 192 AND id_obra = 2175;
UPDATE repertorio_obras
SET orden = 4, titulo_concierto = 'Suite Capriol'
WHERE id_repertorio = 192 AND id_obra = 2334;
UPDATE repertorio_obras SET orden = 5 WHERE id_repertorio = 192 AND id_obra = 4075;

-- ---------------------------------------------------------------------------
-- 4) FIMBA P6: Guinga reemplaza a Yamandú Costa. Repertorio por definir.
-- ---------------------------------------------------------------------------
INSERT INTO integrantes (nombre, apellido, condicion, es_simulacion, id_instr, nota_interna)
SELECT 'Guinga', NULL, 'Invitado', false, '21',
       'Alta mail/PDF 24/12/2026 (guitarra solista FIMBA P6). Repertorio por definir.'
WHERE NOT EXISTS (
  SELECT 1 FROM integrantes
  WHERE lower(trim(nombre)) = 'guinga'
    AND (apellido IS NULL OR btrim(apellido) = '')
);

DELETE FROM giras_integrantes
WHERE id_gira = 204
  AND id_integrante = 1767967587047
  AND rol = 'solista';

INSERT INTO giras_integrantes (id_gira, id_integrante, rol, estado)
SELECT 204, i.id, 'solista', 'confirmado'
FROM integrantes i
WHERE lower(trim(i.nombre)) = 'guinga'
  AND (i.apellido IS NULL OR btrim(i.apellido) = '')
  AND NOT EXISTS (
    SELECT 1 FROM giras_integrantes gi
    WHERE gi.id_gira = 204 AND gi.id_integrante = i.id
  );

UPDATE programas_repertorios
SET en_definicion = true
WHERE id = 205
  AND NOT EXISTS (SELECT 1 FROM repertorio_obras WHERE id_repertorio = 205);

COMMIT;
