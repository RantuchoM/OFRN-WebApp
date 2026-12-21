-- Consumo promedio y combustible estándar del catálogo de vehículos.
-- Null: la calculadora cae al consumo compartido del perfil (combustible_consumos).
-- No se rellenan filas existentes. No toca giras_transportes ni gasto_combustible.

ALTER TABLE public.transportes
  ADD COLUMN IF NOT EXISTS km_por_unidad numeric(6,2);

ALTER TABLE public.transportes
  ADD COLUMN IF NOT EXISTS tipo_combustible text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'transportes_km_por_unidad_pos'
  ) THEN
    ALTER TABLE public.transportes
      ADD CONSTRAINT transportes_km_por_unidad_pos
      CHECK (km_por_unidad IS NULL OR km_por_unidad > 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'transportes_tipo_combustible_ok'
  ) THEN
    ALTER TABLE public.transportes
      ADD CONSTRAINT transportes_tipo_combustible_ok
      CHECK (
        tipo_combustible IS NULL
        OR tipo_combustible IN ('super', 'premium', 'gasoil2', 'gasoil3', 'gnc')
      );
  END IF;
END $$;

COMMENT ON COLUMN public.transportes.km_por_unidad IS
  'Consumo promedio del vehículo de catálogo: km por litro, o km por m³ si el combustible es GNC. Null usa el consumo compartido del perfil.';

COMMENT ON COLUMN public.transportes.tipo_combustible IS
  'Combustible estándar del vehículo: super, premium, gasoil2, gasoil3 o gnc. Null infiere el tipo por nombre e ícono.';

NOTIFY pgrst, 'reload schema';
