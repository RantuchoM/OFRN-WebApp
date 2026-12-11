-- Ciclo de Cámara Nueva Música Argentina — quinteto_cuerdas-02 (Quipus, Iglesias Rossi)
-- Alias de cuarteto_cuerdas-10: no crea obra; solo agrega la fila de catálogo del orgánico quinteto_cuerdas.
-- Requiere cargar antes supabase/seed_ciclo_camara_nma_cuarteto_cuerdas_10_quipus.sql. Idempotente.

DO $$
DECLARE
  _id_obra bigint;
BEGIN
  -- quinteto_cuerdas-02 (misma obra que cuarteto_cuerdas-10)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-10]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE EXCEPTION 'Catálogo: falta la obra cuarteto_cuerdas-10 (cargar primero su seed)';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['UNTREF']::text[], 2, 'duracion_pendiente', 'Cuarteto de cuerdas amplificado; también figura en el orgánico de quinteto de cuerdas · Partitura general, Viola, Violín 2 y Violoncello (falta la parte de Violín 1) · [interno] duración sin dato y sin audio · [interno] carpeta con GENERAL SCORE, Viola, Violín 2 y Violoncello; misma obra en cuarteto_cuerdas-10 y quinteto_cuerdas-02'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['UNTREF']::text[], orden = 2, material_estado = 'duracion_pendiente', notas = 'Cuarteto de cuerdas amplificado; también figura en el orgánico de quinteto de cuerdas · Partitura general, Viola, Violín 2 y Violoncello (falta la parte de Violín 1) · [interno] duración sin dato y sin audio · [interno] carpeta con GENERAL SCORE, Viola, Violín 2 y Violoncello; misma obra en cuarteto_cuerdas-10 y quinteto_cuerdas-02'
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

END $$;
