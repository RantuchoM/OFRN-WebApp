-- Solicitudes 2026-12-01 — Para acomodar (Danzón / Puttin / Christmas sexteto)
-- Generado: 2026-12-01


-- Márquez-Van Hof - Danzón No 2 → obra 3927
DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Danzón No. 2 [brass + perc]</p>',
    link_drive = 'https://drive.google.com/open?id=1Xqbpxk_pJphZPdi2nO_4y87tpSk-WYlq',
    observaciones = 'Para acomodar — Márquez-Van Hof - Danzón No 2.',
    instrumentacion = '0.0.0.0 - 1.2.1.1 - Timp.+3',
    anio_composicion = 1995,
    duracion_segundos = 540,
    link_youtube = COALESCE(link_youtube, 'https://www.youtube.com/watch?v=vPz-37N2mGU'),
    estado = 'Oficial'
  WHERE id = 3927;

  DELETE FROM obras_particellas WHERE id_obra = 3927;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3927, '09', 'Corno F', '[{"url":"https://drive.google.com/file/d/1bupe38bJ-5M_HxVlMBtDRmlkv3EIRa5U/view?usp=drivesdk","description":"Corno F - Danzón No 2 - Márquez-Van Hof.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3927, '13a', 'Perc Timbal', '[{"url":"https://drive.google.com/file/d/1t4hncVKzjU4k_TSUibhr2GR2KPc3fAnD/view?usp=drivesdk","description":"Perc Timbal - Danzón No 2 - Márquez-Van Hof.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3927, '13', 'Percusión 1', '[{"url":"https://drive.google.com/file/d/1h5XKMU2ERdflX37yVlMbKGiC-2JPce7_/view?usp=drivesdk","description":"Percusión 1 - Danzón No 2 - Márquez-Van Hof.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3927, '13', 'Percusión 2', '[{"url":"https://drive.google.com/file/d/1MsTr5ksoNnnKoz0kJcUdJNaDeEvQLvT0/view?usp=drivesdk","description":"Percusión 2 - Danzón No 2 - Márquez-Van Hof.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3927, '13', 'Percusión 3', '[{"url":"https://drive.google.com/file/d/1PBKg6mEOzv5qUh1AVah8KBcEp_JZEkUW/view?usp=drivesdk","description":"Percusión 3 - Danzón No 2 - Márquez-Van Hof.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3927, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1koGNgUCp9INr9M-9pq3DAZ9xWMjo0rsH/view?usp=drivesdk","description":"SCORE - Danzón No 2 - Márquez-Van Hof.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3927, '11', 'Trombón', '[{"url":"https://drive.google.com/file/d/1XFubsCoWi3VbZDUdlbyKt8dKfMRVTQOv/view?usp=drivesdk","description":"Trombón - Danzón No 2 - Márquez-Van Hof.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3927, '10', 'Trompeta 1', '[{"url":"https://drive.google.com/file/d/1j3hDCtH5_99DCnqo4dlWBeru9-XmU7xP/view?usp=drivesdk","description":"Trompeta 1 - Danzón No 2 - Márquez-Van Hof.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3927, '10', 'Trompeta 2', '[{"url":"https://drive.google.com/file/d/1GNgTuz6kGxhCr3J_5du4kcseH8vfditr/view?usp=drivesdk","description":"Trompeta 2 - Danzón No 2 - Márquez-Van Hof.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3927, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1ghORwVYIqYgsgoPeke5rMock8ZCToP7B/view?usp=drivesdk","description":"Tuba - Danzón No 2 - Márquez-Van Hof.pdf"}]', false);
END $$;

-- Berlin-Roberts - Puttin' on the Ritz → obra 3928
DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Puttin'' on the Ritz [quinteto de bronces]</p>',
    link_drive = 'https://drive.google.com/open?id=1NbY4MuU4CPUAyvMoepYe_NKwOV6c5dMF',
    observaciones = 'Para acomodar — Berlin-Roberts - Puttin'' on the Ritz.',
    instrumentacion = '0.0.0.0 - 1.2.1.1 - Perc',
    anio_composicion = 1990,
    duracion_segundos = 190,
    link_youtube = COALESCE(link_youtube, 'https://www.youtube.com/watch?v=oQVR-fnyM3o'),
    estado = 'Oficial'
  WHERE id = 3928;

  DELETE FROM obras_particellas WHERE id_obra = 3928;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3928, '09', 'Corno F', '[{"url":"https://drive.google.com/file/d/1u9QVe8tw87g83KftkuWr-1j_lwTaE6pu/view?usp=drivesdk","description":"Corno F - Puttin'' on the Ritz - Berlin-Roberts.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3928, '13', 'Percusión', '[{"url":"https://drive.google.com/file/d/1fH2bsgL7vR91iY49V1jDlcMYY7BhqfXg/view?usp=drivesdk","description":"Percusión - Puttin'' on the Ritz - Berlin-Roberts.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3928, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1IqpSUIqrPhVzQZtnKq2wD6e9XXZCHocQ/view?usp=drivesdk","description":"SCORE - Puttin'' on the Ritz - Berlin-Roberts.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3928, '11', 'Trombón', '[{"url":"https://drive.google.com/file/d/1ymT-gtD8l2FztApL_jIoalzRy65OC3k7/view?usp=drivesdk","description":"Trombón - Puttin'' on the Ritz - Berlin-Roberts.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3928, '10', 'Trompeta Bb 1', '[{"url":"https://drive.google.com/file/d/178qrPAklXkLyMzPWsXsDNAbiZFGw7sxH/view?usp=drivesdk","description":"Trompeta Bb 1 - Puttin'' on the Ritz - Berlin-Roberts.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3928, '10', 'Trompeta Bb 2', '[{"url":"https://drive.google.com/file/d/1wTSiLFCvdJftZx1nYChyXipVK6Hmk04g/view?usp=drivesdk","description":"Trompeta Bb 2 - Puttin'' on the Ritz - Berlin-Roberts.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3928, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1lQvjIMwCyChSASYuKin3ad7OQUuAaHpg/view?usp=drivesdk","description":"Tuba - Puttin'' on the Ritz - Berlin-Roberts.pdf"}]', false);
END $$;

-- Anderson, L. - Christmas Festival [sexteto] → obra 3929
DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>A Christmas Festival [sexteto]</p>',
    link_drive = 'https://drive.google.com/open?id=17_eS02PNuBfRH79cLVZqcbGT0e3atrOR',
    observaciones = 'Para acomodar — Anderson, L. - Christmas Festival [sexteto].',
    instrumentacion = '1.0.1.1 - 1.0.1.1',
    anio_composicion = 1950,
    duracion_segundos = 400,
    link_youtube = COALESCE(link_youtube, 'https://www.youtube.com/watch?v=Ap3r9Us5HJo'),
    estado = 'Oficial'
  WHERE id = 3929;

  DELETE FROM obras_particellas WHERE id_obra = 3929;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3929, '07', 'Clarinete Bb', '[{"url":"https://drive.google.com/file/d/1vFx0Qx_UBIGtm2qGdpnum9SikoRvHFoJ/view?usp=drivesdk","description":"Clarinete Bb - Christmas Festival - Anderson, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3929, '09', 'Corno F', '[{"url":"https://drive.google.com/file/d/1kpeiQqeJfekkVfpsitE6udujgp3iF-Vk/view?usp=drivesdk","description":"Corno F - Christmas Festival - Anderson, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3929, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1e5HJzg-FoUrp4RoliimyxbleP2EUFyw8/view?usp=drivesdk","description":"Fagot - Christmas Festival - Anderson, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3929, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1_ISdcwkvNPxYHp8ntpQJ4wm_ACL0D5gm/view?usp=drivesdk","description":"Flauta - Christmas Festival - Anderson, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3929, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1MvNvGf6I2QxNhepoy_c5E3i9Y6ElUrL-/view?usp=drivesdk","description":"SCORE - Christmas Festival - Anderson, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3929, '11', 'Trombón', '[{"url":"https://drive.google.com/file/d/1P3O2bZpJtPEss2NjxNt8LBIYGQxAJRkD/view?usp=drivesdk","description":"Trombón - Christmas Festival - Anderson, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3929, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1Bvcm7d_gsle05SU3qbFQSzEpIAMKJIj9/view?usp=drivesdk","description":"Tuba - Christmas Festival - Anderson, L.pdf"}]', false);
END $$;
