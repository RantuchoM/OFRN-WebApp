-- Jazz Band febrero 2027 como Borrador + locaciones «A definir» (o venue
-- nombrado en el PDF) en la localidad correcta del calendario 2027.
-- Playas Doradas / El Manso / Allen: asegura localidad + «A definir» si faltan.

-- ---------------------------------------------------------------------------
-- 1) Localidades / locaciones faltantes
-- ---------------------------------------------------------------------------

INSERT INTO localidades (localidad, id_provincia, id_region, hub)
SELECT 'Playas Doradas', 15, 3, NULL
WHERE NOT EXISTS (
  SELECT 1 FROM localidades WHERE lower(trim(localidad)) = 'playas doradas'
);

INSERT INTO localidades (localidad, id_provincia, id_region, hub)
SELECT 'El Manso', 15, 1, NULL
WHERE NOT EXISTS (
  SELECT 1 FROM localidades WHERE lower(trim(localidad)) = 'el manso'
);

INSERT INTO locaciones (nombre, id_localidad)
SELECT 'A definir', loc.id
FROM localidades loc
WHERE loc.localidad IN ('Playas Doradas', 'El Manso', 'Allen')
  AND NOT EXISTS (
    SELECT 1 FROM locaciones l
    WHERE l.id_localidad = loc.id
      AND lower(trim(l.nombre)) = 'a definir'
  );

-- ---------------------------------------------------------------------------
-- 2) Jazz Band febrero — Borrador (PDF: 3–6 feb; presentaciones jue–dom)
-- ---------------------------------------------------------------------------

INSERT INTO programas (
  nombre_gira, subtitulo, nomenclador, fecha_desde, fecha_hasta,
  tipo, zona, mes_letra, estado
)
SELECT
  'Filarmónica Jazz Band — Verano Cultural',
  'Verano Cultural · Eclipse · Dir. Aníbal Lagos · cantante invitado/a a determinar · Atlántica',
  'Jazz 01/27',
  DATE '2027-02-03',
  DATE '2027-02-07',
  'Jazz Band'::tipo_programa,
  'Atlántica',
  '02j',
  'Borrador'::estado_gira
WHERE NOT EXISTS (
  SELECT 1 FROM programas
  WHERE nombre_gira = 'Filarmónica Jazz Band — Verano Cultural'
    AND fecha_desde = DATE '2027-02-03'
);

-- Fuente ensamble Jazz Band
INSERT INTO giras_fuentes (id_gira, tipo, valor_id, valor_texto)
SELECT p.id, 'ENSAMBLE', 525765, NULL
FROM programas p
WHERE p.nombre_gira = 'Filarmónica Jazz Band — Verano Cultural'
  AND p.fecha_desde = DATE '2027-02-03'
  AND NOT EXISTS (
    SELECT 1 FROM giras_fuentes gf
    WHERE gf.id_gira = p.id AND gf.tipo = 'ENSAMBLE' AND gf.valor_id = 525765
  );

-- Localidades de gira
INSERT INTO giras_localidades (id_gira, id_localidad)
SELECT p.id, loc.id
FROM programas p
CROSS JOIN localidades loc
WHERE p.nombre_gira = 'Filarmónica Jazz Band — Verano Cultural'
  AND p.fecha_desde = DATE '2027-02-03'
  AND loc.localidad IN ('Viedma', 'Las Grutas', 'Sierra Grande', 'Playas Doradas')
  AND NOT EXISTS (
    SELECT 1 FROM giras_localidades gl
    WHERE gl.id_gira = p.id AND gl.id_localidad = loc.id
  );

-- Conciertos jue–dom en orden PDF
WITH jb AS (
  SELECT id FROM programas
  WHERE nombre_gira = 'Filarmónica Jazz Band — Verano Cultural'
    AND fecha_desde = DATE '2027-02-03'
),
plan AS (
  SELECT * FROM (VALUES
    (DATE '2027-02-04', TIME '21:00', TIME '22:30', 'Viedma', 'Concierto · Viedma'),
    (DATE '2027-02-05', TIME '21:00', TIME '22:30', 'Las Grutas', 'Concierto · Las Grutas'),
    (DATE '2027-02-06', TIME '21:00', TIME '22:30', 'Sierra Grande', 'Concierto · Sierra Grande'),
    (DATE '2027-02-07', TIME '21:00', TIME '22:30', 'Playas Doradas', 'Concierto · Playas Doradas')
  ) AS t(fecha, hora_inicio, hora_fin, localidad, descripcion)
),
resolved AS (
  SELECT
    jb.id AS id_gira,
    plan.fecha,
    plan.hora_inicio,
    plan.hora_fin,
    plan.descripcion,
    (
      SELECT l.id FROM locaciones l
      JOIN localidades loc ON loc.id = l.id_localidad
      WHERE loc.localidad = plan.localidad
        AND lower(trim(l.nombre)) = 'a definir'
      ORDER BY length(l.nombre), l.id
      LIMIT 1
    ) AS id_locacion
  FROM jb
  CROSS JOIN plan
)
INSERT INTO eventos (
  id_gira, id_tipo_evento, fecha, hora_inicio, hora_fin, descripcion,
  id_locacion, observaciones_internas, is_deleted, visible_agenda, tecnica
)
SELECT
  r.id_gira, 1, r.fecha, r.hora_inicio, r.hora_fin, r.descripcion,
  r.id_locacion,
  'Calendario 2027 · Verano Cultural / Eclipse · venue a definir',
  false, true, false
FROM resolved r
WHERE NOT EXISTS (
  SELECT 1 FROM eventos e
  WHERE e.id_gira = r.id_gira
    AND e.id_tipo_evento = 1
    AND e.is_deleted IS NOT TRUE
    AND e.fecha = r.fecha
);

-- ---------------------------------------------------------------------------
-- Helper: id «A definir» por nombre de localidad
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION tmp_a_definir_locacion(p_localidad text)
RETURNS bigint
LANGUAGE sql
STABLE
AS $$
  SELECT l.id
  FROM locaciones l
  JOIN localidades loc ON loc.id = l.id_localidad
  WHERE loc.localidad = p_localidad
    AND lower(trim(l.nombre)) = 'a definir'
  ORDER BY length(l.nombre), l.id
  LIMIT 1;
$$;

-- ---------------------------------------------------------------------------
-- 3) Sinfónicos / Camerata — locación por PDF
-- ---------------------------------------------------------------------------

-- Horizontes: Bariloche ×2
UPDATE eventos e SET id_locacion = tmp_a_definir_locacion('San Carlos de Bariloche'), updated_at = now()
FROM programas p
WHERE e.id_gira = p.id AND p.nombre_gira = 'Horizontes del romanticismo ruso'
  AND e.id_tipo_evento = 1 AND e.is_deleted IS NOT TRUE AND e.id_locacion IS NULL;

-- Voces: Viedma ×2
UPDATE eventos e SET id_locacion = tmp_a_definir_locacion('Viedma'), updated_at = now()
FROM programas p
WHERE e.id_gira = p.id AND p.nombre_gira = 'Voces en la inmensidad'
  AND e.id_tipo_evento = 1 AND e.is_deleted IS NOT TRUE AND e.id_locacion IS NULL;

-- Coincidencias: 1º Villa Regina, 2º General Roca
UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('Villa Regina')
      ELSE tmp_a_definir_locacion('General Roca')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Coincidencias románticas'
  AND e.id_locacion IS NULL;

-- FIMBA: PDF nombra Catedral (jue/sáb) y La Baita (dom)
UPDATE eventos e SET id_locacion = 276, updated_at = now()
FROM programas p
WHERE e.id_gira = p.id
  AND p.nombre_gira = 'Festival Internacional de Música Bariloche'
  AND e.id_tipo_evento = 1 AND e.is_deleted IS NOT TRUE
  AND e.fecha IN (DATE '2027-04-15', DATE '2027-04-17')
  AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = 252, updated_at = now()
FROM programas p
WHERE e.id_gira = p.id
  AND p.nombre_gira = 'Festival Internacional de Música Bariloche'
  AND e.id_tipo_evento = 1 AND e.is_deleted IS NOT TRUE
  AND e.fecha = DATE '2027-04-18'
  AND e.id_locacion IS NULL;

-- Donde habita la nostalgia: Bariloche + El Bolsón
UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('San Carlos de Bariloche')
      ELSE tmp_a_definir_locacion('El Bolsón')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Donde habita la nostalgia'
  AND e.id_locacion IS NULL;

-- Ecos del alma: Viedma ×2
UPDATE eventos e SET id_locacion = tmp_a_definir_locacion('Viedma'), updated_at = now()
FROM programas p
WHERE e.id_gira = p.id AND p.nombre_gira = 'Ecos del alma'
  AND e.id_tipo_evento = 1 AND e.is_deleted IS NOT TRUE AND e.id_locacion IS NULL;

-- El fuego del romanticismo: Cipolletti + Villa Regina (PDF)
UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('Cipolletti')
      ELSE tmp_a_definir_locacion('Villa Regina')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'El fuego del romanticismo'
  AND e.id_locacion IS NULL;

-- Lhez: Choele Choel + SAO
UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('Choele Choel')
      ELSE tmp_a_definir_locacion('San Antonio Oeste')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Lhez — Choele Choel y SAO'
  AND e.id_locacion IS NULL;

-- Donde habita el sonido: Viedma ×2
UPDATE eventos e SET id_locacion = tmp_a_definir_locacion('Viedma'), updated_at = now()
FROM programas p
WHERE e.id_gira = p.id AND p.nombre_gira = 'Donde habita el sonido'
  AND e.id_tipo_evento = 1 AND e.is_deleted IS NOT TRUE AND e.id_locacion IS NULL;

-- Sueño y la luz: Cipolletti ×2
UPDATE eventos e SET id_locacion = tmp_a_definir_locacion('Cipolletti'), updated_at = now()
FROM programas p
WHERE e.id_gira = p.id AND p.nombre_gira = 'Sueño y la luz'
  AND e.id_tipo_evento = 1 AND e.is_deleted IS NOT TRUE AND e.id_locacion IS NULL;

-- Beethoven 200: Bariloche ×2
UPDATE eventos e SET id_locacion = tmp_a_definir_locacion('San Carlos de Bariloche'), updated_at = now()
FROM programas p
WHERE e.id_gira = p.id AND p.nombre_gira = 'Beethoven 200 años'
  AND e.id_tipo_evento = 1 AND e.is_deleted IS NOT TRUE AND e.id_locacion IS NULL;

-- Feria del Libro: General Roca + Cipolletti
UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('General Roca')
      ELSE tmp_a_definir_locacion('Cipolletti')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Feria del Libro Cipolletti 2027'
  AND e.id_locacion IS NULL;

-- Euforia y Pasión: Viedma ×2
UPDATE eventos e SET id_locacion = tmp_a_definir_locacion('Viedma'), updated_at = now()
FROM programas p
WHERE e.id_gira = p.id AND p.nombre_gira = 'Euforia y Pasión'
  AND e.id_tipo_evento = 1 AND e.is_deleted IS NOT TRUE AND e.id_locacion IS NULL;

-- Beethoven Novena: Bariloche ×2
UPDATE eventos e SET id_locacion = tmp_a_definir_locacion('San Carlos de Bariloche'), updated_at = now()
FROM programas p
WHERE e.id_gira = p.id AND p.nombre_gira = 'Beethoven — Novena Sinfonía'
  AND e.id_tipo_evento = 1 AND e.is_deleted IS NOT TRUE AND e.id_locacion IS NULL;

-- Música para el Encuentro: Viedma
UPDATE eventos e SET id_locacion = tmp_a_definir_locacion('Viedma'), updated_at = now()
FROM programas p
WHERE e.id_gira = p.id AND p.nombre_gira = 'Música para el Encuentro'
  AND e.id_tipo_evento = 1 AND e.is_deleted IS NOT TRUE AND e.id_locacion IS NULL;

-- ---------------------------------------------------------------------------
-- 4) Ciclo Cámara I — vientos (solapa PDF)
-- ---------------------------------------------------------------------------

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('Cipolletti')
      ELSE tmp_a_definir_locacion('Cinco Saltos')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara I — ABRON' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('Viedma')
      ELSE tmp_a_definir_locacion('Sierra Grande')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara I — BRAT' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('Villa Regina')
      ELSE tmp_a_definir_locacion('Ing. L. Huergo')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara I — PV' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('General Roca')
      ELSE tmp_a_definir_locacion('Cipolletti')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara I — TREPUN' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('Viedma')
      ELSE tmp_a_definir_locacion('General Conesa')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara I — VS' AND e.id_locacion IS NULL;

-- ---------------------------------------------------------------------------
-- 5) Ciclo Cámara I — cuerdas
-- ---------------------------------------------------------------------------

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('Cipolletti')
      ELSE tmp_a_definir_locacion('General Fernández Oro')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara I — CAV' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('Villa Regina')
      ELSE tmp_a_definir_locacion('Mainqué')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara I — CEB' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('General Roca')
      ELSE tmp_a_definir_locacion('Allen')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara I — CPAT' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('Viedma')
      ELSE tmp_a_definir_locacion('San Antonio Oeste')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara I — ECAS' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('San Carlos de Bariloche')
      ELSE tmp_a_definir_locacion('Comallo')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara I — ES' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('El Bolsón')
      ELSE tmp_a_definir_locacion('El Manso')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara I — PILTRI' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('San Carlos de Bariloche')
      ELSE tmp_a_definir_locacion('Dina Huapi')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara I — VN' AND e.id_locacion IS NULL;

-- ---------------------------------------------------------------------------
-- 6) Ciclo Cámara II — mismas localidades que I (solapa PDF)
-- ---------------------------------------------------------------------------

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('Cipolletti')
      ELSE tmp_a_definir_locacion('Catriel')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara II — ABRON' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('Viedma')
      ELSE tmp_a_definir_locacion('Las Grutas')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara II — BRAT' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('Villa Regina')
      ELSE tmp_a_definir_locacion('Chichinales')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara II — PV' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('General Roca')
      ELSE tmp_a_definir_locacion('Allen')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara II — TREPUN' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('Viedma')
      ELSE tmp_a_definir_locacion('San Antonio Oeste')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara II — VS' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('Cipolletti')
      ELSE tmp_a_definir_locacion('Cinco Saltos')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara II — CAV' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('Villa Regina')
      ELSE tmp_a_definir_locacion('Ing. L. Huergo')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara II — CEB' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('General Roca')
      ELSE tmp_a_definir_locacion('Choele Choel')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara II — CPAT' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('Viedma')
      ELSE tmp_a_definir_locacion('San Antonio Oeste')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara II — ECAS' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('San Carlos de Bariloche')
      ELSE tmp_a_definir_locacion('Dina Huapi')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara II — ES' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('El Bolsón')
      ELSE tmp_a_definir_locacion('Ñorquinco')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara II — PILTRI' AND e.id_locacion IS NULL;

UPDATE eventos e SET id_locacion = v.id_locacion, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN tmp_a_definir_locacion('San Carlos de Bariloche')
      ELSE tmp_a_definir_locacion('Pilcaniyeu')
    END AS id_locacion
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE
) v
WHERE e.id_gira = p.id AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara II — VN' AND e.id_locacion IS NULL;

DROP FUNCTION IF EXISTS tmp_a_definir_locacion(text);
