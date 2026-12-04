-- Dvořák — Sinfonía Nro. 6 en Re mayor, Op. 60 → obra 3931
-- Generado: 2026-12-03

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Sinfonía Nro. 6 en Re mayor, Op. 60</p><div>&nbsp; I. Allegro non tanto</div><div>&nbsp; II. Adagio</div><div>&nbsp; III. Scherzo (Furiant). Presto</div><div>&nbsp; IV. Finale. Allegro con spirito</div>',
    link_drive = 'https://drive.google.com/open?id=1LobFyDEB-w_uPAQsHF0fFqdMy2L25QV-',
    observaciones = 'Para acomodar — Dvorak, A. - Sinfonia Nro 6, Op. 60. Simrock/Kalmus OPP. Fl 1 dobla piccolo (sin PDF aparte). Clarinetes en La; trompas crooks D/E/F/Bb; trompetas en Re. Vc+Cb comparten hoja (misma página → dos particellas).',
    instrumentacion = '2.2.2.2 - 4.2.3.1 - Timp - Str',
    anio_composicion = 1880,
    duracion_segundos = 2580,
    link_youtube = COALESCE(NULLIF(link_youtube, ''), 'https://www.youtube.com/watch?v=GhY7kcmt4mw'),
    estado = 'Oficial'
  WHERE id = 3931;

  DELETE FROM obras_particellas WHERE id_obra = 3931;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '07', 'Clarinete A 1', '[{"url":"https://drive.google.com/file/d/1XtzUQCRLUvziPwbWnOxZSMcASHmH4U6E/view?usp=drivesdk","description":"Clarinete A 1 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '07', 'Clarinete A 2', '[{"url":"https://drive.google.com/file/d/1i5QbBuuAOoYZdfFV0VIbh9zvfkwLmeW0/view?usp=drivesdk","description":"Clarinete A 2 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1AtXvRQykvx7keoGRmO8-gJc-_q6gadPH/view?usp=drivesdk","description":"Contrabajo - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '09', 'Corno D 1', '[{"url":"https://drive.google.com/file/d/17SUPLoLXR8RZKjwBivPOE0lZqkitlf_H/view?usp=drivesdk","description":"Corno D 1 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '09', 'Corno D 2', '[{"url":"https://drive.google.com/file/d/16qf8EJwEj9ZGQTeTwtH_iNQ65ClbwPt6/view?usp=drivesdk","description":"Corno D 2 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '09', 'Corno E 3', '[{"url":"https://drive.google.com/file/d/178Gtf2T8G9JGs_kW3IlxHe3CB3ZVLXmn/view?usp=drivesdk","description":"Corno E 3 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '09', 'Corno E 4', '[{"url":"https://drive.google.com/file/d/1PSsY_HDb36SIpkLNTLXKP7IQrs0YnJWt/view?usp=drivesdk","description":"Corno E 4 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '08', 'Fagot 1', '[{"url":"https://drive.google.com/file/d/1j5yoZxVyX1UwPZNXJy2_UepEgyuA1DBX/view?usp=drivesdk","description":"Fagot 1 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '08', 'Fagot 2', '[{"url":"https://drive.google.com/file/d/1hbohPk2X2qvP5Yw-AAMX5ugmFV_BayXr/view?usp=drivesdk","description":"Fagot 2 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '05', 'Flauta 1', '[{"url":"https://drive.google.com/file/d/1dYhZN6teX93lz3Jmsh3qGQTy3KCYYBgF/view?usp=drivesdk","description":"Flauta 1 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '05', 'Flauta 2', '[{"url":"https://drive.google.com/file/d/15TSf2n08MbqVlONBF84g_-d8LI26l49g/view?usp=drivesdk","description":"Flauta 2 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '06', 'Oboe 1', '[{"url":"https://drive.google.com/file/d/1gPoYyEd8LT_saCSbVYLF34_E_HmsO4SS/view?usp=drivesdk","description":"Oboe 1 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '06', 'Oboe 2', '[{"url":"https://drive.google.com/file/d/1YIagAPxjgKfQaKsz-_TYrasipPKmU3FJ/view?usp=drivesdk","description":"Oboe 2 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '13a', 'Perc Timbal', '[{"url":"https://drive.google.com/file/d/176ea1rmbsu9TwcP8QCm3F1wktAS0gntD/view?usp=drivesdk","description":"Perc Timbal - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1LYNU3TMMgKVbLmYQvSpKx4gtfOSKpyBv/view?usp=drivesdk","description":"SCORE - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '11', 'Trombón 1', '[{"url":"https://drive.google.com/file/d/17-euj9l1wYXBiKqdReo9J_nYH6qf5VBJ/view?usp=drivesdk","description":"Trombón 1 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '11', 'Trombón 2', '[{"url":"https://drive.google.com/file/d/1x6gugt0eFD9vZ_39XcsDazS120VbvpEn/view?usp=drivesdk","description":"Trombón 2 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '11', 'Trombón 3', '[{"url":"https://drive.google.com/file/d/1vf8XBSnGLYBqxyZfyAlsCznsFMzesdPM/view?usp=drivesdk","description":"Trombón 3 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '10', 'Trompeta D 1', '[{"url":"https://drive.google.com/file/d/15r00zCSNAAcrEMsJxsfajHJHqMvzhbke/view?usp=drivesdk","description":"Trompeta D 1 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '10', 'Trompeta D 2', '[{"url":"https://drive.google.com/file/d/1noQvKdHEJoEHUFeym2jxY0sF3R2MVb_p/view?usp=drivesdk","description":"Trompeta D 2 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1HgvWXA6mlEsnoSWqy8H-qZ4N3l-B5wQo/view?usp=drivesdk","description":"Tuba - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1IozYb_NlVIktV9oPFYoyA85OTUrkYrgE/view?usp=drivesdk","description":"Viola - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1d_RzQrTEYwhkdZ8q1CO-7nmYPELN1AgB/view?usp=drivesdk","description":"Violín 1 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1qoO5KiyPgUyHlZpQo-Gl31YHhvWk-F3g/view?usp=drivesdk","description":"Violín 2 - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3931, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/11A3p_ZboV8V3qNJXufa652DDdYrkMiAw/view?usp=drivesdk","description":"Violoncello - Sinfonia Nro 6 - op.60 - Dvorak, A.pdf"}]', false);
END $$;
