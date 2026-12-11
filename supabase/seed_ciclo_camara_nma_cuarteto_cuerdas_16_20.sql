-- Ciclo de Cámara NMA · cuarteto_cuerdas obras 16-20 (obras.id 4028-4032).
-- Las obras y particellas ya estaban cargadas en linked (SCORE + Violín 1 + Violín 2 + Viola + Violoncello; audio en 16 y 19).
-- Este archivo reconcilia solo las notas del catálogo (públicas primero; internas con prefijo `[interno] `). Idempotente.
-- Se omitió el seed autogenerado porque arrastraba una parte «Violín» duplicada de Violín 2 en la obra 17 (ver deuda técnica en la spec).
DO $$
DECLARE
  _id_obra bigint;
  r record;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    (16, $n$Cuarteto de cuerdas · Partitura, partes por instrumento y audio · [interno] PDF único «score + partes» (29 págs.) dividido por silla; cortes verificados con PNG$n$),
    (17, $n$Cuarteto de cuerdas · duracion_aproximada · Partitura y partes por instrumento; sin audio · [interno] PDF único «score + partes» (22 págs.) dividido por silla; la carpeta traía una parte «Violín» duplicada de Violín 2 (se eliminó)$n$),
    (18, $n$Cuarteto de cuerdas en tres movimientos · Partitura y partes por instrumento; sin audio · [interno] PDF único «score + partes» (74 págs.) dividido por silla · [interno] el PDF «link de audios y notas» trae 3 videos de YouTube (uno por movimiento) que no se cargaron como link_youtube; duración total aprox. 15 min según ese PDF (se cargó 14' del catálogo)$n$),
    (19, $n$Cuarteto de cuerdas · Partitura, partes por instrumento y audio (grabación de ensayo) · [interno] PDF único «score + partes» (16 págs.) dividido por silla$n$),
    (20, $n$Cuarteto de cuerdas · Partitura y partes por instrumento; sin audio · [interno] PDF único «score + partes» (43 págs.) dividido por silla; cortes verificados$n$)
  ) AS t(n, notas) LOOP
    SELECT id INTO _id_obra FROM obras
      WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-' || r.n || ']') LIMIT 1;
    IF _id_obra IS NULL THEN
      RAISE EXCEPTION 'Obra cuarteto_cuerdas-% no encontrada', r.n;
    END IF;
    UPDATE ciclo_camara_nma_obras
       SET notas = r.notas, updated_at = now()
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END LOOP;
END $$;
