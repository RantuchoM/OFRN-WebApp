-- Beethoven — Cuarteto de cuerdas Nro. 10 en Mib mayor, Op. 74 → obra 4060
-- Generado: 2026-12-24 (scripts/imslp-work.mjs generate beethoven-sq10-op74)

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Cuarteto de cuerdas Nro. 10 en Mib mayor, Op. 74</p><div>&nbsp; I. Poco adagio - Allegro</div><div>&nbsp; II. Adagio ma non troppo</div><div>&nbsp; III. Presto - Più presto quasi prestissimo</div><div>&nbsp; IV. Allegretto con variazioni</div>',
    link_drive = 'https://drive.google.com/open?id=1oYr2RAq9HZQRraUM3ap98jj2KsmwL7aN',
    observaciones = 'CUERDAS — Beethoven, L. - Cuarteto de cuerdas Nro. 10, Op. 74. Score Henle 1968 (Paul Mies) #886260. Partes Schott ca.1867 (Sibley) #182354–#182357. Ediciones elegidas en la solicitud.',
    instrumentacion = 'Str',
    anio_composicion = 1809,
    duracion_segundos = 1800,
    link_youtube = 'https://www.youtube.com/watch?v=exMaWKVcCEs',
    link_imslp = COALESCE(NULLIF(link_imslp, ''), 'https://imslp.org/wiki/String_Quartet_No.10%2C_Op.74_(Beethoven%2C_Ludwig_van)'),
    estado = 'Oficial'
  WHERE id = 4060;

  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT 4060, c.id, 'compositor'
  FROM compositores c
  WHERE c.apellido = 'Beethoven' AND c.nombre = 'Ludwig van'
  ON CONFLICT (id_obra, id_compositor, rol) DO NOTHING;

  UPDATE imslp_catalog SET
    id_obra_ofrn = 4060,
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = 4060
     OR (imslp_page_title ILIKE '%String Quartet No.10%' AND imslp_page_title ILIKE '%Op.74%' AND imslp_page_title ILIKE '%Beethoven%');

  DELETE FROM obras_particellas WHERE id_obra = 4060;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4060, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1b3xfrbhJyvL0bUHWphz2NOKV7lo50Ac6/view?usp=drivesdk","description":"SCORE - Cuarteto de cuerdas Nro 10 - op.74 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4060, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/17TDqxiZUbJxBheIz6TZe8sXpgKlEcW3W/view?usp=drivesdk","description":"Viola - Cuarteto de cuerdas Nro 10 - op.74 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4060, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1ID3wUFEkKzVzxtEUoFmtc4BW-8WImgZn/view?usp=drivesdk","description":"Violín 1 - Cuarteto de cuerdas Nro 10 - op.74 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4060, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/120_DLePNi4VmKZdtscG5CNmegHUdjv7N/view?usp=drivesdk","description":"Violín 2 - Cuarteto de cuerdas Nro 10 - op.74 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4060, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1XGoDXJL1gVwBA8_3R74rP23cEwBj8rDq/view?usp=drivesdk","description":"Violoncello - Cuarteto de cuerdas Nro 10 - op.74 - Beethoven, L.pdf"}]', false);

END $$;
