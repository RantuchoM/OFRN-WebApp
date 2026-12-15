-- Beethoven — Sinfonía Nro. 5 en do menor, Op. 67 — I. Allegro con brio [quinteto de bronces] → obra 4038
-- Generado: 2026-12-14 (scripts/imslp-work.mjs generate beethoven-gale-sym5m1)

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Sinfonía Nro. 5 en do menor, Op. 67 — I. Allegro con brio [quinteto de bronces]</p>',
    link_drive = 'https://drive.google.com/open?id=1AT9LFqJKThETzvu4mxCVnTuq8-9XptSB',
    observaciones = 'VIENTOS — Beethoven-Gale - Sinfonía Nro 5 Mov 1 [quinteto de bronces]. Arr. Jack Gale para quinteto de bronces (Parts.pdf Natalia). Distinta de orquesta completa #2462. Sin SCORE en el origen. 2 Tpt Bb, Corno F, Trombón, Tuba.',
    instrumentacion = '0.0.0.0 - 1.2.1.1',
    anio_composicion = 1808,
    duracion_segundos = 388,
    link_youtube = 'https://www.youtube.com/watch?v=8-dB3eLXjOE',
    link_imslp = COALESCE(NULLIF(link_imslp, ''), ''),
    estado = 'Oficial'
  WHERE id = 4038;

  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT 4038, c.id, 'compositor'
  FROM compositores c
  WHERE c.apellido = 'Beethoven' AND c.nombre = 'Ludwig van'
  ON CONFLICT (id_obra, id_compositor) DO NOTHING;

  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT 4038, c.id, 'arreglador'
  FROM compositores c
  WHERE c.apellido = 'Gale' AND c.nombre = 'Jack'
  ON CONFLICT (id_obra, id_compositor) DO NOTHING;

  UPDATE imslp_catalog SET
    id_obra_ofrn = 4038,
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = 4038;

  DELETE FROM obras_particellas WHERE id_obra = 4038;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4038, '09', 'Corno F', '[{"url":"https://drive.google.com/file/d/10c29YFtlT-A_-TQITyXakrQhr7LmGGC7/view?usp=drivesdk","description":"Corno F - Sinfonía Nro 5 Mov 1 - Beethoven-Gale.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4038, '11', 'Trombón', '[{"url":"https://drive.google.com/file/d/16JzUVIZxRNukiz_Vb4gDg1bwwPz9CctU/view?usp=drivesdk","description":"Trombón - Sinfonía Nro 5 Mov 1 - Beethoven-Gale.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4038, '10', 'Trompeta Bb 1', '[{"url":"https://drive.google.com/file/d/1Cgv8iNsZhXCiUlCi1cFZMb72etTvXp_G/view?usp=drivesdk","description":"Trompeta Bb 1 - Sinfonía Nro 5 Mov 1 - Beethoven-Gale.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4038, '10', 'Trompeta Bb 2', '[{"url":"https://drive.google.com/file/d/1JP_0CC3iNdVHobJSts8R05lIMgB08UEi/view?usp=drivesdk","description":"Trompeta Bb 2 - Sinfonía Nro 5 Mov 1 - Beethoven-Gale.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4038, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1I2Ej3OoH4OPg0zMisGdYXEiNtuPaggyI/view?usp=drivesdk","description":"Tuba - Sinfonía Nro 5 Mov 1 - Beethoven-Gale.pdf"}]', false);

END $$;
