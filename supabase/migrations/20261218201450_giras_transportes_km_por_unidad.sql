-- Consumo de este vehículo en la gira (km por litro o por m³).
-- Null: se usa el consumo compartido de combustible_consumos según el perfil.
-- No toca vacantes ni habitaciones.

ALTER TABLE public.giras_transportes
  ADD COLUMN IF NOT EXISTS km_por_unidad numeric(6,2);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'giras_transportes_km_por_unidad_pos'
  ) THEN
    ALTER TABLE public.giras_transportes
      ADD CONSTRAINT giras_transportes_km_por_unidad_pos
      CHECK (km_por_unidad IS NULL OR km_por_unidad > 0);
  END IF;
END $$;

COMMENT ON COLUMN public.giras_transportes.km_por_unidad IS
  'Km por litro o m³ de este vehículo en la gira. Null usa combustible_consumos del perfil.';

NOTIFY pgrst, 'reload schema';
