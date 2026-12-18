-- Precios de combustible compartidos (Gestión → Combustible de ruta).
-- Una sola fila. La intranet entra con la clave anon (sin Supabase Auth),
-- igual que rutas_distancia: anon puede leer. Escribir lo hace la edge
-- function precios-combustible con service_role.
-- La semilla es el respaldo embebido del 16/12/2026. ON CONFLICT DO NOTHING
-- para no pisar una fila ya actualizada si esta migración se reaplicara.

CREATE TABLE IF NOT EXISTS public.combustible_precios (
  id smallint PRIMARY KEY DEFAULT 1,
  actualizado timestamptz NOT NULL,
  corte date NOT NULL,
  fuente text NOT NULL,
  nacional jsonb NOT NULL,
  provincias jsonb NOT NULL,
  ciudades jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT combustible_precios_singleton CHECK (id = 1),
  CONSTRAINT combustible_precios_nacional_obj CHECK (jsonb_typeof(nacional) = 'object'),
  CONSTRAINT combustible_precios_provincias_obj CHECK (jsonb_typeof(provincias) = 'object'),
  CONSTRAINT combustible_precios_ciudades_obj CHECK (jsonb_typeof(ciudades) = 'object')
);

COMMENT ON TABLE public.combustible_precios IS
  'Promedios recortados de precios en surtidor (Secretaría de Energía) para el estimador de combustible. Una fila (id = 1).';
COMMENT ON COLUMN public.combustible_precios.actualizado IS
  'Fecha del archivo oficial (Last-Modified), no el momento en que se guardó la fila.';
COMMENT ON COLUMN public.combustible_precios.corte IS
  'Vigencia mínima incluida: 120 días antes de la fecha máxima del archivo.';
COMMENT ON COLUMN public.combustible_precios.nacional IS
  'Por combustible: {precio, n}. Claves super, premium, gasoil2, gasoil3, gnc.';
COMMENT ON COLUMN public.combustible_precios.ciudades IS
  'Clave prov|localidad normalizada (sin tildes, minúsculas) y el precio por combustible.';

ALTER TABLE public.combustible_precios ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS combustible_precios_select ON public.combustible_precios;
CREATE POLICY combustible_precios_select
  ON public.combustible_precios
  FOR SELECT
  TO anon, authenticated
  USING (true);

REVOKE ALL ON TABLE public.combustible_precios FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.combustible_precios TO anon, authenticated;
GRANT ALL ON TABLE public.combustible_precios TO service_role;

INSERT INTO public.combustible_precios (
  id, actualizado, corte, fuente, nacional, provincias, ciudades
)
VALUES (
  1,
  '2026-12-16T14:11:56Z',
  '2026-09-01',
  'Secretaría de Energía, precios en surtidor (Res. 314/2016). Promedio recortado, horario diurno.',
  '{"super":{"precio":2231.6,"n":781},"premium":{"precio":2498.4,"n":754},"gasoil2":{"precio":2457.1,"n":770},"gasoil3":{"precio":2714,"n":771},"gnc":{"precio":866.8,"n":310}}'::jsonb,
  '{"rio negro":{"super":{"precio":1921.9,"n":8},"premium":{"precio":2237.1,"n":8},"gasoil2":{"precio":2427,"n":7},"gasoil3":{"precio":2778.6,"n":8},"gnc":{"precio":1283.3,"n":3}},"neuquen":{"super":{"precio":1932.7,"n":3},"premium":{"precio":2255,"n":3},"gasoil2":{"precio":2479.3,"n":3},"gasoil3":{"precio":2877.7,"n":3}}}'::jsonb,
  '{"rio negro|viedma":{"super":1984.5,"premium":2330.5,"gasoil2":2441,"gasoil3":2807,"gnc":1070},"rio negro|san carlos de bariloche":{"super":1959,"premium":2319,"gasoil2":2499,"gasoil3":2859},"neuquen|neuquen":{"super":1949,"premium":2299,"gasoil3":2939}}'::jsonb
)
ON CONFLICT (id) DO NOTHING;

NOTIFY pgrst, 'reload schema';
