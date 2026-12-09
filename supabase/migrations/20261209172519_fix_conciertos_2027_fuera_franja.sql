-- Alinea conciertos 2027 con las franjas fecha_desde/hasta (y el calendario
-- Programas Sinfónicos y de Cámara 2027). Las franjas ya se movieron en
-- 20261123192550 / 20261123193500; los eventos id_tipo_evento=1 quedaron en
-- fechas viejas del seed y desordenaban el listado (ordena por próximo concierto).
-- Jazz Band feb: fuera de alcance (aún no cargada).

-- ---------------------------------------------------------------------------
-- Sinfónicos / Camerata
-- ---------------------------------------------------------------------------

-- Voces en la inmensidad: vie 5 mar 21h + sáb 6 mar 12h (PDF).
UPDATE eventos e SET
  fecha = DATE '2027-03-06',
  hora_inicio = TIME '12:00',
  hora_fin = TIME '13:30',
  updated_at = now()
FROM programas p
WHERE e.id_gira = p.id
  AND p.nombre_gira = 'Voces en la inmensidad'
  AND p.fecha_desde = DATE '2027-03-03'
  AND e.id_tipo_evento = 1
  AND e.is_deleted IS NOT TRUE
  AND e.fecha = DATE '2027-03-07';

UPDATE eventos e SET
  hora_inicio = TIME '21:00',
  hora_fin = TIME '22:30',
  updated_at = now()
FROM programas p
WHERE e.id_gira = p.id
  AND p.nombre_gira = 'Voces en la inmensidad'
  AND p.fecha_desde = DATE '2027-03-03'
  AND e.id_tipo_evento = 1
  AND e.is_deleted IS NOT TRUE
  AND e.fecha = DATE '2027-03-05';

-- Coincidencias románticas: vie 19 mar 21h + sáb 20 mar 12h.
UPDATE eventos e SET
  fecha = v.new_fecha,
  hora_inicio = v.new_hora,
  hora_fin = v.new_fin,
  updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN DATE '2027-03-19'
      ELSE DATE '2027-03-20'
    END AS new_fecha,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN TIME '21:00'
      ELSE TIME '12:00'
    END AS new_hora,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN TIME '22:30'
      ELSE TIME '13:30'
    END AS new_fin
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE

) v
WHERE e.id_gira = p.id
  AND e.id = v.id
  AND p.nombre_gira = 'Coincidencias románticas'
  AND p.fecha_desde = DATE '2027-03-17';

-- FIMBA: jue 15 abr 21h + sáb 17 abr 21h + dom 18 abr 17:30.
UPDATE eventos e SET
  fecha = v.new_fecha,
  hora_inicio = TIME '21:00',
  hora_fin = TIME '22:30',
  updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id,
    CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
      WHEN 1 THEN DATE '2027-04-15'
      ELSE DATE '2027-04-17'
    END AS new_fecha
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE

) v
WHERE e.id_gira = p.id
  AND e.id = v.id
  AND p.nombre_gira = 'Festival Internacional de Música Bariloche'
  AND p.fecha_desde = DATE '2027-04-14';

INSERT INTO eventos (
  id_gira, id_tipo_evento, fecha, hora_inicio, hora_fin, descripcion,
  observaciones_internas, is_deleted, visible_agenda, tecnica
)
SELECT
  p.id, 1, DATE '2027-04-18', TIME '17:30', TIME '19:00',
  'Concierto Principal',
  'FIMBA · Domingo 17:30 (calendario 2027). Insertado al alinear conciertos a franja.',
  false, true, false
FROM programas p
WHERE p.nombre_gira = 'Festival Internacional de Música Bariloche'
  AND p.fecha_desde = DATE '2027-04-14'
  AND NOT EXISTS (
    SELECT 1 FROM eventos e
    WHERE e.id_gira = p.id
      AND e.id_tipo_evento = 1
      AND e.is_deleted IS NOT TRUE
      AND e.fecha = DATE '2027-04-18'
  );

-- Beethoven 200 años: jue 16 sep 21h + sáb 18 sep 12h; soft-delete dom 19.
UPDATE eventos e SET
  hora_inicio = TIME '21:00',
  hora_fin = TIME '22:30',
  updated_at = now()
FROM programas p
WHERE e.id_gira = p.id
  AND p.nombre_gira = 'Beethoven 200 años'
  AND p.fecha_desde = DATE '2027-09-15'
  AND e.id_tipo_evento = 1
  AND e.is_deleted IS NOT TRUE
  AND e.fecha = DATE '2027-09-16';

UPDATE eventos e SET
  hora_inicio = TIME '12:00',
  hora_fin = TIME '13:30',
  updated_at = now()
FROM programas p
WHERE e.id_gira = p.id
  AND p.nombre_gira = 'Beethoven 200 años'
  AND p.fecha_desde = DATE '2027-09-15'
  AND e.id_tipo_evento = 1
  AND e.is_deleted IS NOT TRUE
  AND e.fecha = DATE '2027-09-18';

UPDATE eventos e SET
  is_deleted = true,
  deleted_at = now(),
  updated_at = now(),
  observaciones_internas = COALESCE(observaciones_internas || E'\n', '')
    || 'Soft-delete 2026-12-09: domingo 19/09 fuera de franja; PDF solo jue+sáb.'
FROM programas p
WHERE e.id_gira = p.id
  AND p.nombre_gira = 'Beethoven 200 años'
  AND p.fecha_desde = DATE '2027-09-15'
  AND e.id_tipo_evento = 1
  AND e.is_deleted IS NOT TRUE
  AND e.fecha = DATE '2027-09-19';

-- ---------------------------------------------------------------------------
-- Ciclo de Cámara I — vientos (franja 28 abr – 2 may)
-- Fechas por ensamble según solapa del PDF.
-- ---------------------------------------------------------------------------

-- ABRON: 29 + 30 abr
UPDATE eventos e SET fecha = v.new_fecha, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id, CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
    WHEN 1 THEN DATE '2027-04-29'
    ELSE DATE '2027-04-30'
  END AS new_fecha
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE

) v
WHERE e.id_gira = p.id
  AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara I — ABRON';

-- BRAT: 30 abr + 1 may
UPDATE eventos e SET fecha = v.new_fecha, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id, CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
    WHEN 1 THEN DATE '2027-04-30'
    ELSE DATE '2027-05-01'
  END AS new_fecha
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE

) v
WHERE e.id_gira = p.id
  AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara I — BRAT';

-- PV: 29 + 30 abr
UPDATE eventos e SET fecha = v.new_fecha, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id, CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
    WHEN 1 THEN DATE '2027-04-29'
    ELSE DATE '2027-04-30'
  END AS new_fecha
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE

) v
WHERE e.id_gira = p.id
  AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara I — PV';

-- TREPUN: 1 + 2 may
UPDATE eventos e SET fecha = v.new_fecha, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id, CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
    WHEN 1 THEN DATE '2027-05-01'
    ELSE DATE '2027-05-02'
  END AS new_fecha
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE

) v
WHERE e.id_gira = p.id
  AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara I — TREPUN';

-- VS: 29 abr + 1 may
UPDATE eventos e SET fecha = v.new_fecha, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id, CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
    WHEN 1 THEN DATE '2027-04-29'
    ELSE DATE '2027-05-01'
  END AS new_fecha
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE

) v
WHERE e.id_gira = p.id
  AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara I — VS';

-- ---------------------------------------------------------------------------
-- Ciclo de Cámara I — cuerdas (franja 5–9 may)
-- ---------------------------------------------------------------------------

UPDATE eventos e SET fecha = v.new_fecha, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id, CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
    WHEN 1 THEN DATE '2027-05-06'
    ELSE DATE '2027-05-07'
  END AS new_fecha
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE

) v
WHERE e.id_gira = p.id
  AND e.id = v.id
  AND p.nombre_gira IN (
  'Ciclo de Cámara I — CAV',
  'Ciclo de Cámara I — CEB',
  'Ciclo de Cámara I — CPAT',
  'Ciclo de Cámara I — ECAS'
);

UPDATE eventos e SET fecha = v.new_fecha, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id, CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
    WHEN 1 THEN DATE '2027-05-07'
    ELSE DATE '2027-05-09'
  END AS new_fecha
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE

) v
WHERE e.id_gira = p.id
  AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara I — ES';

UPDATE eventos e SET fecha = v.new_fecha, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id, CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
    WHEN 1 THEN DATE '2027-05-06'
    ELSE DATE '2027-05-08'
  END AS new_fecha
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE

) v
WHERE e.id_gira = p.id
  AND e.id = v.id
  AND p.nombre_gira IN (
  'Ciclo de Cámara I — PILTRI',
  'Ciclo de Cámara I — VN'
);

-- ---------------------------------------------------------------------------
-- Ciclo de Cámara II — vientos (franja 25–29 ago)
-- ---------------------------------------------------------------------------

UPDATE eventos e SET fecha = v.new_fecha, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id, CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
    WHEN 1 THEN DATE '2027-08-26'
    ELSE DATE '2027-08-27'
  END AS new_fecha
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE

) v
WHERE e.id_gira = p.id
  AND e.id = v.id
  AND p.nombre_gira IN (
  'Ciclo de Cámara II — ABRON',
  'Ciclo de Cámara II — PV'
);

UPDATE eventos e SET fecha = v.new_fecha, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id, CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
    WHEN 1 THEN DATE '2027-08-27'
    ELSE DATE '2027-08-28'
  END AS new_fecha
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE

) v
WHERE e.id_gira = p.id
  AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara II — BRAT';

UPDATE eventos e SET fecha = v.new_fecha, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id, CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
    WHEN 1 THEN DATE '2027-08-28'
    ELSE DATE '2027-08-29'
  END AS new_fecha
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE

) v
WHERE e.id_gira = p.id
  AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara II — TREPUN';

UPDATE eventos e SET fecha = v.new_fecha, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id, CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
    WHEN 1 THEN DATE '2027-08-26'
    ELSE DATE '2027-08-28'
  END AS new_fecha
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE

) v
WHERE e.id_gira = p.id
  AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara II — VS';

-- ---------------------------------------------------------------------------
-- Ciclo de Cámara II — cuerdas (franja 1–5 sep)
-- ---------------------------------------------------------------------------

UPDATE eventos e SET fecha = v.new_fecha, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id, CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
    WHEN 1 THEN DATE '2027-09-02'
    ELSE DATE '2027-09-03'
  END AS new_fecha
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE

) v
WHERE e.id_gira = p.id
  AND e.id = v.id
  AND p.nombre_gira IN (
  'Ciclo de Cámara II — CAV',
  'Ciclo de Cámara II — CEB',
  'Ciclo de Cámara II — CPAT'
);

UPDATE eventos e SET fecha = v.new_fecha, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id, CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
    WHEN 1 THEN DATE '2027-09-02'
    ELSE DATE '2027-09-04'
  END AS new_fecha
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE

) v
WHERE e.id_gira = p.id
  AND e.id = v.id
  AND p.nombre_gira IN (
  'Ciclo de Cámara II — ECAS',
  'Ciclo de Cámara II — PILTRI',
  'Ciclo de Cámara II — VN'
);

UPDATE eventos e SET fecha = v.new_fecha, updated_at = now()
FROM programas p,
LATERAL (
  SELECT e2.id, CASE row_number() OVER (ORDER BY e2.fecha, e2.id)
    WHEN 1 THEN DATE '2027-09-03'
    ELSE DATE '2027-09-05'
  END AS new_fecha
  FROM eventos e2
  WHERE e2.id_gira = p.id AND e2.id_tipo_evento = 1 AND e2.is_deleted IS NOT TRUE

) v
WHERE e.id_gira = p.id
  AND e.id = v.id
  AND p.nombre_gira = 'Ciclo de Cámara II — ES';

-- ---------------------------------------------------------------------------
-- Ciclo de Cámara III — Música para crecer (franja 20–24 oct)
-- 8 didácticos estaban en 7–8 oct; +13 días → 20–21 oct (solapa PDF 20–24/10).
-- ---------------------------------------------------------------------------

UPDATE eventos e SET
  fecha = e.fecha + 13,
  updated_at = now()
FROM programas p
WHERE e.id_gira = p.id
  AND p.nombre_gira LIKE 'Ciclo de Cámara III — %'
  AND p.fecha_desde = DATE '2027-10-20'
  AND e.id_tipo_evento = 1
  AND e.is_deleted IS NOT TRUE
  AND e.fecha IN (DATE '2027-10-07', DATE '2027-10-08');
