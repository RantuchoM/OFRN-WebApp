-- Beethoven — Obertura Egmont, Op. 84 [quinteto de bronces] [sin partes] → obra 4042
-- Generado: 2026-12-14 (scripts/imslp-work.mjs generate beethoven-egmont-quinteto)

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Obertura Egmont, Op. 84 [quinteto de bronces] [sin partes]</p>',
    link_drive = 'https://drive.google.com/open?id=1qL1FVtpb1CHsJ5pLgOJ2nltqpSo8tUnv',
    observaciones = 'VIENTOS — Beethoven - Obertura Egmont [quinteto de bronces]. Solo SCORE MuseScore (Egmont Overture quinteto, 23 pp.). Sin partes individuales en el origen. Distinta de orquesta #2467.',
    instrumentacion = '0.0.0.0 - 1.2.1.1',
    anio_composicion = 1810,
    duracion_segundos = 558,
    link_youtube = 'https://www.youtube.com/watch?v=hTikBmpVl2Y',
    link_imslp = COALESCE(NULLIF(link_imslp, ''), ''),
    estado = 'Oficial'
  WHERE id = 4042;

  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT 4042, c.id, 'compositor'
  FROM compositores c
  WHERE c.apellido = 'Beethoven' AND c.nombre = 'Ludwig van'
  ON CONFLICT (id_obra, id_compositor) DO NOTHING;

  UPDATE imslp_catalog SET
    id_obra_ofrn = 4042,
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = 4042;

  DELETE FROM obras_particellas WHERE id_obra = 4042;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4042, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1rMDFLQwNzOFJtKgSNZLCbAT1CWxM207I/view?usp=drivesdk","description":"SCORE - Obertura Egmont - op.84 - Beethoven, L.pdf"}]', false);

END $$;
