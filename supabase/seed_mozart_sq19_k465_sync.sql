-- Mozart — Cuarteto de cuerdas Nro. 19 en Do mayor, K. 465 → obra 4061
-- Generado: 2026-12-24 (scripts/imslp-work.mjs generate mozart-sq19-k465)

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Cuarteto de cuerdas Nro. 19 en Do mayor, K. 465</p><div>&nbsp; I. Adagio - Allegro</div><div>&nbsp; II. Andante cantabile</div><div>&nbsp; III. Menuetto and Trio. Allegro</div><div>&nbsp; IV. Allegro</div>',
    link_drive = 'https://drive.google.com/open?id=1ud0bIn3cTNRZwh5m0j40tfv_uPnMRNXV',
    observaciones = 'CUERDAS — Mozart, W.A. - Cuarteto de cuerdas Nro. 19, K. 465. Score NMA scan (Finscher / Bärenreiter 1962) #482556. Partes Bärenreiter 1962 #251346–#251349. Ediciones elegidas en la solicitud. Op. 10 Nro. 6.',
    instrumentacion = 'Str',
    anio_composicion = 1785,
    duracion_segundos = 1784,
    link_youtube = 'https://www.youtube.com/watch?v=f3oK4XVMARs',
    link_imslp = COALESCE(NULLIF(link_imslp, ''), 'https://imslp.org/wiki/String_Quartet_No.19_in_C_major%2C_K.465_(Mozart%2C_Wolfgang_Amadeus)'),
    estado = 'Oficial'
  WHERE id = 4061;

  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT 4061, c.id, 'compositor'
  FROM compositores c
  WHERE c.apellido = 'Mozart' AND c.nombre = 'Wolfgang Amadeus'
  ON CONFLICT (id_obra, id_compositor, rol) DO NOTHING;

  UPDATE imslp_catalog SET
    id_obra_ofrn = 4061,
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = 4061
     OR (imslp_page_title ILIKE '%String Quartet No.19%' AND imslp_page_title ILIKE '%K.465%' AND imslp_page_title ILIKE '%Mozart%');

  DELETE FROM obras_particellas WHERE id_obra = 4061;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4061, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1C0o4Akion9po7_sOPB9qEgjv1TfIRvPD/view?usp=drivesdk","description":"SCORE - Cuarteto de cuerdas Nro 19 - K.465 - Mozart, W.A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4061, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1QQ9fBs08NhvcT-slD8nmhnfdw2M0yiJX/view?usp=drivesdk","description":"Viola - Cuarteto de cuerdas Nro 19 - K.465 - Mozart, W.A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4061, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1f8NmmVcrK4j8j1n87vGhe4mDRiQcfLhs/view?usp=drivesdk","description":"Violín 1 - Cuarteto de cuerdas Nro 19 - K.465 - Mozart, W.A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4061, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/11QZfIMd0laUU-EY947h8cmX0dg6hab98/view?usp=drivesdk","description":"Violín 2 - Cuarteto de cuerdas Nro 19 - K.465 - Mozart, W.A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4061, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1OEAaCi2nIOIFeglGofwWT_aeCfAiERq7/view?usp=drivesdk","description":"Violoncello - Cuarteto de cuerdas Nro 19 - K.465 - Mozart, W.A.pdf"}]', false);

END $$;
