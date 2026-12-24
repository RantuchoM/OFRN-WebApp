-- Temporada 2027 P10/P17: Scherzo para cuerdas de Schreker.
-- El material lo entregará Jorge Lhez (mail Martín Fraile Milstein, 24/12/2026).
-- La nota va en obras.comentarios (Comentarios internos del WorkForm).
-- Idempotente.

BEGIN;

INSERT INTO obras (titulo, anio_composicion, duracion_segundos, estado, instrumentacion, observaciones, comentarios)
SELECT
  'Scherzo para cuerdas',
  1900,
  420,
  'Solicitud',
  'Str',
  'Temporada 2027 P10 · La música por venir y P17. Duración 7 min (Boosey & Hawkes). Confirmar edición y materiales.',
  'Material: lo entregará Jorge Lhez (mail de Martín Fraile Milstein, 24/12/2026). Programas 10 y 17.'
WHERE NOT EXISTS (
  SELECT 1
  FROM obras o
  JOIN obras_compositores oc ON oc.id_obra = o.id
  JOIN compositores c ON c.id = oc.id_compositor
  WHERE c.id = 2615
    AND o.titulo ILIKE '%scherzo%'
);

INSERT INTO obras_compositores (id_obra, id_compositor, rol)
SELECT o.id, 2615, 'compositor'
FROM obras o
WHERE o.titulo = 'Scherzo para cuerdas'
  AND o.anio_composicion = 1900
  AND NOT EXISTS (
    SELECT 1 FROM obras_compositores oc
    WHERE oc.id_obra = o.id AND oc.id_compositor = 2615 AND oc.rol = 'compositor'
  );

UPDATE obras o
SET comentarios = CASE
  WHEN o.comentarios IS NULL OR btrim(o.comentarios) = '' THEN
    'Material: lo entregará Jorge Lhez (mail de Martín Fraile Milstein, 24/12/2026). Programas 10 y 17.'
  WHEN o.comentarios ILIKE '%Jorge Lhez%' THEN o.comentarios
  ELSE o.comentarios || E'\nMaterial: lo entregará Jorge Lhez (mail de Martín Fraile Milstein, 24/12/2026). Programas 10 y 17.'
END
FROM obras_compositores oc
WHERE oc.id_obra = o.id
  AND oc.id_compositor = 2615
  AND o.titulo ILIKE '%scherzo%';

COMMIT;
