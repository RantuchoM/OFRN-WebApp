-- Bootstrap FIMBA 2027: edición + usuarios staff (misma nómina operativa que edición 1).
-- Programa OFRN: id 204 «Festival Internacional de Música Bariloche» (2027-04-14..18).
-- Idempotente: no duplica edición (UNIQUE id_gira) ni usuarios (mail+id_edicion).
--
-- Aplicar linked:
--   npx supabase db query --linked -f supabase/seed/fimba_edicion_2027_bootstrap.sql
--
-- No copia artistas / contrataciones / flota / grupos de 2026 (carga operativa aparte).

BEGIN;

-- 1) Edición 1:1 con programa 204
INSERT INTO public.fimba_ediciones (nombre, anio, id_gira)
SELECT
  'FIMBA 2027',
  2027,
  204
WHERE NOT EXISTS (
  SELECT 1 FROM public.fimba_ediciones e WHERE e.id_gira = 204
)
  AND EXISTS (
    SELECT 1 FROM public.programas p WHERE p.id = 204
  );

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.fimba_ediciones WHERE id_gira = 204) THEN
    RAISE EXCEPTION
      'No se creó fimba_ediciones para id_gira=204 — ¿existe programas.id=204?';
  END IF;
END $$;

-- 2) Usuarios: mirror de edición 1 (roles actuales) + clave desde integrantes
CREATE TEMP TABLE _fimba_seed_usuarios_2027 (
  mail text PRIMARY KEY,
  nombre text NOT NULL,
  rol_fimba text NOT NULL
) ON COMMIT DROP;

INSERT INTO _fimba_seed_usuarios_2027 (mail, nombre, rol_fimba) VALUES
  ('charbonniermauricio@gmail.com', 'Mauricio Charbonnier', 'editor_general'),
  ('claudiorossi194@gmail.com', 'Claudio Rossi', 'consulta'),
  ('martinvidondo@outlook.com', 'Martín Vidondo', 'editor_general'),
  ('martinfraile@gmail.com', 'Martín Fraile Milstein', 'editor_general'),
  ('milanesijulian@gmail.com', 'Julián Milanesi', 'editor_general'),
  ('marianosalomone7@gmail.com', 'Mariano Salomone', 'editor_general'),
  ('lucasreysaenz@gmail.com', 'Lucas Rey Saenz', 'consulta'),
  ('alexisluciacalvo.scrn@gmail.com', 'Alexis', 'editor_general');

UPDATE public.fimba_usuarios u
SET
  nombre = s.nombre,
  rol_fimba = s.rol_fimba,
  activo = true,
  clave_acceso = COALESCE(
    NULLIF(btrim(i.clave_acceso), ''),
    u.clave_acceso
  ),
  updated_at = now()
FROM _fimba_seed_usuarios_2027 s
CROSS JOIN public.fimba_ediciones e
LEFT JOIN public.integrantes i ON lower(btrim(i.mail)) = lower(s.mail)
WHERE e.id_gira = 204
  AND lower(u.mail) = lower(s.mail)
  AND u.id_edicion = e.id;

INSERT INTO public.fimba_usuarios (
  mail, nombre, rol_fimba, id_edicion, clave_acceso, activo
)
SELECT
  s.mail,
  s.nombre,
  s.rol_fimba,
  e.id,
  NULLIF(btrim(i.clave_acceso), ''),
  true
FROM _fimba_seed_usuarios_2027 s
CROSS JOIN public.fimba_ediciones e
LEFT JOIN public.integrantes i ON lower(btrim(i.mail)) = lower(s.mail)
WHERE e.id_gira = 204
  AND NOT EXISTS (
    SELECT 1
    FROM public.fimba_usuarios u
    WHERE lower(u.mail) = lower(s.mail)
      AND u.id_edicion = e.id
  );

COMMIT;

-- Verificación (fuera de la transacción de seed)
SELECT
  e.id AS id_edicion,
  e.nombre,
  e.anio,
  e.id_gira,
  p.nombre_gira,
  p.fecha_desde,
  p.fecha_hasta,
  (SELECT count(*) FROM public.fimba_usuarios u WHERE u.id_edicion = e.id AND u.activo) AS usuarios_activos
FROM public.fimba_ediciones e
JOIN public.programas p ON p.id = e.id_gira
WHERE e.id_gira = 204;
