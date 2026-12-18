-- Gestión de combustible de ruta.
-- La intranet entra con la clave anon (login contra integrantes, sin Supabase Auth),
-- igual que rutas_distancia y viaticos_recorridos_plantillas.
-- ajustes_manuales no lo escribe la edge function precios-combustible: un precio
-- corregido en Gestión sobrevive al botón Actualizar precios.

ALTER TABLE public.combustible_precios
  ADD COLUMN IF NOT EXISTS ajustes_manuales jsonb NOT NULL DEFAULT '{}'::jsonb;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'combustible_precios_ajustes_obj'
  ) THEN
    ALTER TABLE public.combustible_precios
      ADD CONSTRAINT combustible_precios_ajustes_obj
      CHECK (jsonb_typeof(ajustes_manuales) = 'object');
  END IF;
END $$;

COMMENT ON COLUMN public.combustible_precios.ajustes_manuales IS
  'Precios que Gestión corrigió a mano. Forma {nacional:{super:1234}}. La edge function no lo pisa.';

DROP POLICY IF EXISTS combustible_precios_update ON public.combustible_precios;
CREATE POLICY combustible_precios_update
  ON public.combustible_precios
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

GRANT UPDATE (ajustes_manuales) ON TABLE public.combustible_precios TO anon, authenticated;

CREATE TABLE IF NOT EXISTS public.combustible_consumos (
  id text PRIMARY KEY,
  km_por_unidad numeric(6,2) NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT combustible_consumos_km_pos CHECK (km_por_unidad > 0)
);

COMMENT ON TABLE public.combustible_consumos IS
  'Consumo promedio compartido del estimador de combustible. id = perfil (auto_super, micro, …). km por litro o por m³.';

ALTER TABLE public.combustible_consumos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS combustible_consumos_select ON public.combustible_consumos;
CREATE POLICY combustible_consumos_select
  ON public.combustible_consumos
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS combustible_consumos_insert ON public.combustible_consumos;
CREATE POLICY combustible_consumos_insert
  ON public.combustible_consumos
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS combustible_consumos_update ON public.combustible_consumos;
CREATE POLICY combustible_consumos_update
  ON public.combustible_consumos
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

REVOKE ALL ON TABLE public.combustible_consumos FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.combustible_consumos TO anon, authenticated;
GRANT ALL ON TABLE public.combustible_consumos TO service_role;

INSERT INTO public.combustible_consumos (id, km_por_unidad)
VALUES
  ('auto_super', 10),
  ('auto_premium', 10),
  ('auto_diesel', 14),
  ('auto_diesel_p', 14),
  ('combi', 8),
  ('micro', 3.2),
  ('micro_p', 3.2),
  ('gnc', 12)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS rutas_distancia_delete ON public.rutas_distancia;
CREATE POLICY rutas_distancia_delete
  ON public.rutas_distancia
  FOR DELETE
  TO anon, authenticated
  USING (true);

GRANT DELETE ON TABLE public.rutas_distancia TO anon, authenticated;

ALTER TABLE public.giras_transportes
  ADD COLUMN IF NOT EXISTS km_internos numeric(8,1) NOT NULL DEFAULT 0;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'giras_transportes_km_internos_nonneg'
  ) THEN
    ALTER TABLE public.giras_transportes
      ADD CONSTRAINT giras_transportes_km_internos_nonneg CHECK (km_internos >= 0);
  END IF;
END $$;

COMMENT ON COLUMN public.giras_transportes.km_internos IS
  'Kilómetros de transporte interno que se suman al km redondeado de la ruta antes de calcular litros y pesos. Default 0.';

NOTIFY pgrst, 'reload schema';
