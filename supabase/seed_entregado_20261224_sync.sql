-- Entregado 2026-12-24 — Christmas Festival [bronces] + Río Negro [orgánico 4231]
-- Generado: 2026-12-24


-- Anderson-Lema - A Christmas Festival [bronces] → obra 3930
DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>A Christmas Festival [bronces]</p>',
    link_drive = 'https://drive.google.com/open?id=1-W2aJ-UMlsERBBhlyqNec9PsxPbyLxb5',
    observaciones = 'Para acomodar — Anderson-Lema - A Christmas Festival [bronces]. Quinteto de bronces (2 Tpt Bb, Corno F, Tbn, Tuba) + SCORE. Distinta de orquesta 1999 y sexteto 3929.',
    instrumentacion = '0.0.0.0 - 1.2.1.1',
    duracion_segundos = 304,
    link_youtube = COALESCE(link_youtube, 'https://www.youtube.com/watch?v=kB9OTFqMCs4'),
    link_imslp = COALESCE(link_imslp, 'https://imslp.org/wiki/A_Christmas_Festival_(Anderson%2C_Leroy)'),
    estado = 'Oficial'
  WHERE id = 3930;

  DELETE FROM obras_particellas WHERE id_obra = 3930;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3930, '09', 'Corno F', '[{"url":"https://drive.google.com/file/d/1FH3_G9f32Evj3BpwXmJcnldQVGWD3BKJ/view?usp=drivesdk","description":"Corno F - A Christmas Festival - Anderson-Lema.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3930, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1uFJax14oFJzeULBRGrAlEHdyIHkXzkIC/view?usp=drivesdk","description":"SCORE - A Christmas Festival - Anderson-Lema.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3930, '11', 'Trombón', '[{"url":"https://drive.google.com/file/d/1JjonbYOAwl6pG5KfHHh2vHKLIoTmJx2N/view?usp=drivesdk","description":"Trombón - A Christmas Festival - Anderson-Lema.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3930, '10', 'Trompeta Bb 1', '[{"url":"https://drive.google.com/file/d/1KBJEbKFxBX6v9CRCPKf5cVO_XedsQq00/view?usp=drivesdk","description":"Trompeta Bb 1 - A Christmas Festival - Anderson-Lema.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3930, '10', 'Trompeta Bb 2', '[{"url":"https://drive.google.com/file/d/1VEZ70fsQ3Op6ylhGddrbC3fYtkvx6KTY/view?usp=drivesdk","description":"Trompeta Bb 2 - A Christmas Festival - Anderson-Lema.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3930, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1iMU-0H7lxsij38zxJJ1_5G77Geh1dKhD/view?usp=drivesdk","description":"Tuba - A Christmas Festival - Anderson-Lema.pdf"}]', false);

  INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
  VALUES (3930, 43)
  ON CONFLICT (id_obra, id_palabra_clave) DO NOTHING;

  INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
  VALUES (3930, 69)
  ON CONFLICT (id_obra, id_palabra_clave) DO NOTHING;
END $$;

-- Lema, G. - Río Negro [orgánico 4231] → obra 4051
DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Río Negro [orgánico 4231]</p>',
    link_drive = 'https://drive.google.com/open?id=1My8MCHG3lOkk-kSuu3Zc8MmcNwTVorqk',
    observaciones = 'Para acomodar — Lema, G. - Río Negro [orgánico 4231]. 4 Cor, 2 Tpt, 3 Tbn, Tuba, Saxo Alto, Órgano, Batería, Congas + SCORE. Distinta de 3049 y 3050.',
    instrumentacion = '0.0.0.0 - 4.2.3.1 - Perc.x2 - Key + Saxofón',
    duracion_segundos = 276,
    link_youtube = COALESCE(link_youtube, NULL),
    link_imslp = COALESCE(link_imslp, NULL),
    estado = 'Oficial'
  WHERE id = 4051;

  DELETE FROM obras_particellas WHERE id_obra = 4051;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4051, '09', 'Corno F 1', '[{"url":"https://drive.google.com/file/d/1W0hpVqyo5cD9-RTeyDr3QWNbFjKabzi4/view?usp=drivesdk","description":"Corno F 1 - Río Negro - Lema, G.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4051, '09', 'Corno F 2', '[{"url":"https://drive.google.com/file/d/1dGCjtMFId72-dWNwCcSKZZrdC2rk7led/view?usp=drivesdk","description":"Corno F 2 - Río Negro - Lema, G.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4051, '09', 'Corno F 3', '[{"url":"https://drive.google.com/file/d/1U0cZvBbdjC72McAqnaSV0GvVcgA96Y4Z/view?usp=drivesdk","description":"Corno F 3 - Río Negro - Lema, G.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4051, '09', 'Corno F 4', '[{"url":"https://drive.google.com/file/d/18JROi9D_p1M7a6cnqa0KSBvRgh6OQdgJ/view?usp=drivesdk","description":"Corno F 4 - Río Negro - Lema, G.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4051, '15', 'Órgano', '[{"url":"https://drive.google.com/file/d/1n8HDvlJz9Ug8dDTohcyv1NvBbYvLWjpM/view?usp=drivesdk","description":"Órgano - Río Negro - Lema, G.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4051, '13', 'Perc Batería', '[{"url":"https://drive.google.com/file/d/1PsNQLndKHGqxrlg7iT5jcUTL4yDhAdHS/view?usp=drivesdk","description":"Perc Batería - Río Negro - Lema, G.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4051, '13', 'Perc Congas', '[{"url":"https://drive.google.com/file/d/1xSRgEUn2v6j2gSpO0fVPhFuGybU08qmQ/view?usp=drivesdk","description":"Perc Congas - Río Negro - Lema, G.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4051, '16', 'Saxo Alto', '[{"url":"https://drive.google.com/file/d/1QwMYaYL7KocK9ZkTkKD-9aOWKQD7t6Ve/view?usp=drivesdk","description":"Saxo Alto - Río Negro - Lema, G.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4051, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/18D2yE6V6QqWMqqK2cF76391mNkTXmvN3/view?usp=drivesdk","description":"SCORE - Río Negro - Lema, G.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4051, '11', 'Trombón 1', '[{"url":"https://drive.google.com/file/d/1UPeyRuo1UA0hrmMb2cJUHH2dCvOD8HJL/view?usp=drivesdk","description":"Trombón 1 - Río Negro - Lema, G.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4051, '11', 'Trombón 2', '[{"url":"https://drive.google.com/file/d/1CTJMQjqF_9c1Ozdh0M0cX1R8im8KFXHB/view?usp=drivesdk","description":"Trombón 2 - Río Negro - Lema, G.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4051, '11', 'Trombón Bajo', '[{"url":"https://drive.google.com/file/d/1BBNWUTT2f8wm52WxGEcjSeygoxDj84pe/view?usp=drivesdk","description":"Trombón Bajo - Río Negro - Lema, G.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4051, '10', 'Trompeta Bb 1', '[{"url":"https://drive.google.com/file/d/12xrkmXJA_7YGedPAf4eDrFvKM_nk-JXi/view?usp=drivesdk","description":"Trompeta Bb 1 - Río Negro - Lema, G.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4051, '10', 'Trompeta Bb 2', '[{"url":"https://drive.google.com/file/d/1OjNbXNbjSDAOpDk7yFZWliVvLsGCSkc7/view?usp=drivesdk","description":"Trompeta Bb 2 - Río Negro - Lema, G.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4051, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1_m-YRBHsy-xcV9yHKHLrB3UdhUDhU6UG/view?usp=drivesdk","description":"Tuba - Río Negro - Lema, G.pdf"}]', false);

  INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
  VALUES (4051, 8)
  ON CONFLICT (id_obra, id_palabra_clave) DO NOTHING;

  INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
  VALUES (4051, 33)
  ON CONFLICT (id_obra, id_palabra_clave) DO NOTHING;
END $$;
