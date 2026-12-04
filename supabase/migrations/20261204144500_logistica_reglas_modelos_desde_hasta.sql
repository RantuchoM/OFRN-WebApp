-- Modelos: ensambles + offsets de fin relativos a fecha_hasta (Hasta = 0).
-- Antes: check-in / comida inicio → desde; check-out / comida fin → hasta.
-- Esquema de referencia mié–sáb: Desde=mié, Hasta=sáb. Antes viejos (Wed-absolute)
-- restan 3 en columnas de fin.

ALTER TABLE public.logistica_reglas_modelos
  ADD COLUMN IF NOT EXISTS target_ensambles bigint[] NOT NULL DEFAULT '{}'::bigint[];

COMMENT ON COLUMN public.logistica_reglas_modelos.checkin_dia_offset IS
  'Días relativos a fecha_desde de la gira/tramo. NULL = sin check-in.';
COMMENT ON COLUMN public.logistica_reglas_modelos.checkout_dia_offset IS
  'Días relativos a fecha_hasta. NULL = sin check-out. (+1 = día siguiente al fin).';
COMMENT ON COLUMN public.logistica_reglas_modelos.comida_inicio_dia_offset IS
  'Días relativos a fecha_desde.';
COMMENT ON COLUMN public.logistica_reglas_modelos.comida_fin_dia_offset IS
  'Días relativos a fecha_hasta.';
COMMENT ON COLUMN public.logistica_reglas_modelos.target_ensambles IS
  'Ensambles objetivo del modelo (misma semántica que giras_logistica_reglas).';

-- Convertir seeds/datos creados con ancla única miércoles (sáb=+3, dom=+4)
-- a offsets relativos al fin (sáb=0, dom=+1). Idempotente: solo si parece
-- esquema viejo (fin >= 3).
UPDATE public.logistica_reglas_modelos
SET checkout_dia_offset = checkout_dia_offset - 3
WHERE checkout_dia_offset IS NOT NULL
  AND checkout_dia_offset >= 3;

UPDATE public.logistica_reglas_modelos
SET comida_fin_dia_offset = comida_fin_dia_offset - 3
WHERE comida_fin_dia_offset IS NOT NULL
  AND comida_fin_dia_offset >= 3;
