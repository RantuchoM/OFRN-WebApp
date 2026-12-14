-- Beethoven — Quinteto para vientos en Mib mayor, Op. 71 [arr. Stark] [sin Score] → obra 4037
-- Generado: 2026-12-14 (scripts/imslp-work.mjs generate beethoven-op71-stark)

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Quinteto para vientos en Mib mayor, Op. 71 [arr. Stark] [sin Score]</p><div>&nbsp; I. Adagio - Allegro</div><div>&nbsp; II. Adagio</div><div>&nbsp; III. Minuet. Quasi Allegretto - Trio</div><div>&nbsp; IV. Rondo. Allegro</div>',
    link_drive = 'https://drive.google.com/open?id=1dxyc-GKkDO5nKuasejGMq_-gAfQuxsZa',
    observaciones = 'VIENTOS — Beethoven, L. - Quinteto para vientos, Op. 71 [arr. Stark]. Arreglo Robert Stark del Sexteto Op.71 para flauta, oboe, clarinete, fagot y corno. Partes combinadas Anton J. Benjamin #487097. Sin SCORE de la versión Stark en IMSLP.',
    instrumentacion = '1.1.1.1 - 1.0.0.0',
    anio_composicion = 1796,
    duracion_segundos = 1022,
    link_youtube = 'https://www.youtube.com/watch?v=qO3qPKhCS3E',
    link_imslp = COALESCE(NULLIF(link_imslp, ''), 'https://imslp.org/wiki/Sextet_in_E-flat_major%2C_Op.71_(Beethoven%2C_Ludwig_van)'),
    estado = 'Oficial'
  WHERE id = 4037;

  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT 4037, c.id, 'compositor'
  FROM compositores c
  WHERE c.apellido = 'Beethoven' AND c.nombre = 'Ludwig van'
  ON CONFLICT (id_obra, id_compositor) DO NOTHING;

  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT 4037, c.id, 'arreglador'
  FROM compositores c
  WHERE c.apellido = 'Stark' AND c.nombre = 'Robert'
  ON CONFLICT (id_obra, id_compositor) DO NOTHING;

  UPDATE imslp_catalog SET
    id_obra_ofrn = 4037,
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = 4037
     OR (imslp_page_title ILIKE '%Sextet in E-flat major%' AND imslp_page_title ILIKE '%Op.71%' AND imslp_page_title ILIKE '%Beethoven%');

  DELETE FROM obras_particellas WHERE id_obra = 4037;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4037, '07', 'Clarinete Bb', '[{"url":"https://drive.google.com/file/d/1TDMbHG5Y4zlOqooD_rDiatS7hMne_alq/view?usp=drivesdk","description":"Clarinete Bb - Quinteto para vientos - op.71 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4037, '09', 'Corno Eb', '[{"url":"https://drive.google.com/file/d/1K189S6UOkDzwxGU0psmXDMY1tLRcEOe4/view?usp=drivesdk","description":"Corno Eb - Quinteto para vientos - op.71 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4037, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1HgEojVZGfm6_H2dqAK8LQs22UDU1QJps/view?usp=drivesdk","description":"Fagot - Quinteto para vientos - op.71 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4037, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1UaQsnuT8CLli5x98O47-hIVa-roxo2Fx/view?usp=drivesdk","description":"Flauta - Quinteto para vientos - op.71 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4037, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/1o6hw27TrKIuoogcKupFPYWR28PiUfGG7/view?usp=drivesdk","description":"Oboe - Quinteto para vientos - op.71 - Beethoven, L.pdf"}]', false);

END $$;
