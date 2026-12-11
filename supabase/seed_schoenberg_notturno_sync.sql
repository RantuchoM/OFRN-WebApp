-- Schoenberg — Notturno para Cuerdas y Arpa → obra 3941
-- Generado: 2026-12-11 (scripts/imslp-work.mjs generate schoenberg-notturno)

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Notturno para Cuerdas y Arpa</p>',
    link_drive = 'https://drive.google.com/open?id=1Nl8t_7_oXlUp540rWYlzOZqTGKk0EldM',
    observaciones = 'ORQUESTA — Schoenberg, A. - Notturno. Notturno / Adagio para cuerdas y arpa (1895-96). Edición tipografiada Luca Albanese 2019 (CC BY-NC-SA 4.0) #593958–#593965, sobre el manuscrito. Violín solista.',
    instrumentacion = 'Vn - Hp - Str',
    anio_composicion = 1896,
    duracion_segundos = 240,
    link_youtube = 'https://www.youtube.com/watch?v=AOMrINN56sw',
    link_imslp = COALESCE(NULLIF(link_imslp, ''), 'https://imslp.org/wiki/Notturno_for_Harp_and_Strings_(Schoenberg%2C_Arnold)'),
    estado = 'Oficial'
  WHERE id = 3941;

  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT 3941, c.id, 'compositor'
  FROM compositores c
  WHERE c.apellido = 'Schoenberg' AND c.nombre = 'Arnold'
  ON CONFLICT (id_obra, id_compositor) DO NOTHING;

  UPDATE imslp_catalog SET
    imslp_page_title = 'Notturno for Harp and Strings (Schoenberg, Arnold)',
    imslp_url = 'https://imslp.org/wiki/Notturno_for_Harp_and_Strings_(Schoenberg%2C_Arnold)',
    work_title = 'Notturno for Harp and Strings',
    composer_label = 'Schoenberg, Arnold',
    composer_apellido = 'Schoenberg',
    composer_nombre = 'Arnold',
    id_compositor = (SELECT id FROM compositores WHERE apellido = 'Schoenberg' AND nombre = 'Arnold' LIMIT 1)
  WHERE id_obra_solicitada = 3941 AND imslp_page_title LIKE 'Notturno for Harp and Strings%&ved=%';

  UPDATE imslp_catalog SET
    id_obra_ofrn = 3941,
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = 3941
     OR (imslp_page_title ILIKE 'Notturno for Harp and Strings%' AND imslp_page_title ILIKE '%Schoenberg%');

  DELETE FROM obras_particellas WHERE id_obra = 3941;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3941, '14', 'Arpa', '[{"url":"https://drive.google.com/file/d/1-fZMoQerTwCVbiIj8xbSJalU5W9icPDo/view?usp=drivesdk","description":"Arpa - Notturno - Schoenberg, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3941, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1PMVIkeTgR1JRPWjlG-WYamMtup9WRKmm/view?usp=drivesdk","description":"Contrabajo - Notturno - Schoenberg, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3941, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1wfD9J03QcmXGa-sABgrLppDvuEItK0lu/view?usp=drivesdk","description":"SCORE - Notturno - Schoenberg, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3941, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1YNNgaSf6lMWKoddNltl-Kta4o0r_fh5f/view?usp=drivesdk","description":"Viola - Notturno - Schoenberg, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3941, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/17f779dSBJpw_fgkYKrZj9SIIMNo9IBIV/view?usp=drivesdk","description":"Violín 1 - Notturno - Schoenberg, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3941, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1QXkGEgwo_LF8QGd8w61jWLWEui1lzEgu/view?usp=drivesdk","description":"Violín 2 - Notturno - Schoenberg, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3941, '01', 'Violín Solo', '[{"url":"https://drive.google.com/file/d/1XXSJjCfHB9u_WH_2MIgxgeQk3bAsOyim/view?usp=drivesdk","description":"Violín Solo - Notturno - Schoenberg, A.pdf"}]', true);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3941, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1XEjHGeRpxnN7mAZwNNEYq8moAFSzo1zR/view?usp=drivesdk","description":"Violoncello - Notturno - Schoenberg, A.pdf"}]', false);

END $$;
