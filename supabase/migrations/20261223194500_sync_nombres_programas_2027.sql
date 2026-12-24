-- Nombres artísticos 2027 que quedaron pendientes tras el sync de repertorio.
-- Fuente: planilla Sinfónico + PDFs 1 a 19 (23/12/2026).
-- Idempotente.

BEGIN;

-- Gira 15: sacar espacio final del nombre
UPDATE programas
SET nombre_gira = trim(nombre_gira)
WHERE id = 212
  AND nombre_gira <> trim(nombre_gira);

-- P1: la planilla marca apertura de temporada
UPDATE programas
SET subtitulo = 'Apertura de temporada'
WHERE id = 201
  AND (subtitulo IS NULL OR btrim(subtitulo) = '');

-- P17: título provisional, igual que P10
UPDATE programas
SET subtitulo = 'Título provisional · 17b De boca en boca'
WHERE id = 312;

-- P18: el nombre viejo no debe quedar como subtítulo
UPDATE programas
SET subtitulo = NULL
WHERE id = 215
  AND subtitulo = 'Beethoven — Novena Sinfonía';

-- Bloques de giras con más de un programa: número + título del PDF
UPDATE programas_repertorios SET nombre = 'Programa 4 · El viento tiene su propia voz' WHERE id = 194;
UPDATE programas_repertorios SET nombre = 'Programa 5 · Todo lo que vuelve' WHERE id = 204;
UPDATE programas_repertorios SET nombre = 'Programa 6 · El río de las cuerdas' WHERE id = 205;
UPDATE programas_repertorios SET nombre = 'Programa 13 · Beethoven, dos siglos después' WHERE id = 183;
UPDATE programas_repertorios SET nombre = 'Programa 14 · El otoño de los adioses' WHERE id = 206;
UPDATE programas_repertorios SET nombre = 'Programa 17 · La tierra que suena' WHERE id = 192;
UPDATE programas_repertorios SET nombre = 'Programa 17b · De boca en boca' WHERE id = 240;

COMMIT;
