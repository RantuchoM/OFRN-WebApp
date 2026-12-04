-- Borodin — En las estepas del Asia Central → obra 3926
-- Generado: 2026-12-03

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>En las estepas del Asia Central</p><div>&nbsp; Allegretto con moto</div>',
    link_drive = 'https://drive.google.com/open?id=1GBslOuvf6ak4f2RS95pEC1SAS-YNHlF4',
    observaciones = 'Para acomodar — Borodin, A. - En las estepas del Asia Central. Tipografía Richard Steele Bobo (CC0, IMSLP). Clarinetes en La; trompas y trompetas en Fa. Sin tuba.',
    instrumentacion = '2.2(EH).2.2 - 4.2.3.0 - Timp - Str',
    anio_composicion = 1880,
    duracion_segundos = 480,
    link_youtube = COALESCE(NULLIF(link_youtube, ''), 'https://www.youtube.com/watch?v=_W2aQf8Lb5M'),
    estado = 'Oficial'
  WHERE id = 3926;

  DELETE FROM obras_particellas WHERE id_obra = 3926;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '07', 'Clarinete A 1', '[{"url":"https://drive.google.com/file/d/1r03J5mLG6EIPI3IbQF54oCm5y3kjFDRS/view?usp=drivesdk","description":"Clarinete A 1 - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '07', 'Clarinete A 2', '[{"url":"https://drive.google.com/file/d/1LovPVlFStYWS_hJtOKn3fQJbwwDgVbz_/view?usp=drivesdk","description":"Clarinete A 2 - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/19BfKvlLKV9WexeZWWQUwkRk18oFUgTeN/view?usp=drivesdk","description":"Contrabajo - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '09', 'Corno F 1', '[{"url":"https://drive.google.com/file/d/1nTgUJ8XjSs5H36G9Z6MOfbBaPsFqOYxm/view?usp=drivesdk","description":"Corno F 1 - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '09', 'Corno F 2', '[{"url":"https://drive.google.com/file/d/1hOK04kIPHsbl2HHEURxqsV-GlDBwRihk/view?usp=drivesdk","description":"Corno F 2 - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '09', 'Corno F 3', '[{"url":"https://drive.google.com/file/d/1no9WJPWsiZYLGL8mAFcjbomk2HzYaQn-/view?usp=drivesdk","description":"Corno F 3 - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '09', 'Corno F 4', '[{"url":"https://drive.google.com/file/d/109zG-5yFa_hUTVPlUiOzqlOrWT4mjWXB/view?usp=drivesdk","description":"Corno F 4 - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '08', 'Fagot 1', '[{"url":"https://drive.google.com/file/d/13gbOwyNyi7wjklXcCEtpzbP9eJTXGC6I/view?usp=drivesdk","description":"Fagot 1 - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '08', 'Fagot 2', '[{"url":"https://drive.google.com/file/d/1h0590tP-tW-vuBCuDpSAVX0NpghgGUJm/view?usp=drivesdk","description":"Fagot 2 - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '05', 'Flauta 1', '[{"url":"https://drive.google.com/file/d/1O4-VnsmD1YlH7gyutMo7UEuGL9QOorEi/view?usp=drivesdk","description":"Flauta 1 - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '05', 'Flauta 2', '[{"url":"https://drive.google.com/file/d/1A9esNQISRzyeBIdJlFwgEcz0Bb5Hxhb8/view?usp=drivesdk","description":"Flauta 2 - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '06b', 'Ob EH', '[{"url":"https://drive.google.com/file/d/1IKjRMZz6MsjIJkxV1wTMJiYjDtkfZ45r/view?usp=drivesdk","description":"Ob EH - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  UPDATE obras_particellas SET nota_organico = 'EH'
  WHERE id_obra = 3926 AND nombre_archivo = 'Ob EH';

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/1moPa6aS7nEzc6_if_6XSin7mfXVrqpwx/view?usp=drivesdk","description":"Oboe - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '13a', 'Perc Timbal', '[{"url":"https://drive.google.com/file/d/1YVx_b8lVFuGeCaKsI5GTiBcM027-7s98/view?usp=drivesdk","description":"Perc Timbal - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1P1p8do1ScQLnQa6eRuZVjc9ESykbLM6L/view?usp=drivesdk","description":"SCORE - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '11', 'Trombón 1', '[{"url":"https://drive.google.com/file/d/10U8sjs4Q_3_qc3KnCBQwL7OaZXBfq30Z/view?usp=drivesdk","description":"Trombón 1 - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '11', 'Trombón 2', '[{"url":"https://drive.google.com/file/d/1vKfRdBV_2MOoKi2geT_N-uF8tofJwnpd/view?usp=drivesdk","description":"Trombón 2 - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '11', 'Trombón 3', '[{"url":"https://drive.google.com/file/d/14C0DQovm3QD5rZnKo5Q79kELnTxl275v/view?usp=drivesdk","description":"Trombón 3 - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '10', 'Trompeta F 1', '[{"url":"https://drive.google.com/file/d/1bptsjxP3G0I5v8Es5jg3mlYjSZh8JNQJ/view?usp=drivesdk","description":"Trompeta F 1 - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '10', 'Trompeta F 2', '[{"url":"https://drive.google.com/file/d/1aVykI9n6Do8bM0jwwIRuLFvgslvYa3Rb/view?usp=drivesdk","description":"Trompeta F 2 - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/15EHbzOtTJ8mdCtdi4MtpL8cGeHPvM10N/view?usp=drivesdk","description":"Viola - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1Eo-MQ_6mGJ-9WSrGNNhpI_CrR-IIILC_/view?usp=drivesdk","description":"Violín 1 - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1VSTwo2f6-ZukmxqDxb9kAkk3VhDQyhI-/view?usp=drivesdk","description":"Violín 2 - En las estepas del Asia Central - Borodin, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3926, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1so9HZl6PnXZ4jQbtKBoUr2vWPX7vQsIS/view?usp=drivesdk","description":"Violoncello - En las estepas del Asia Central - Borodin, A.pdf"}]', false);
END $$;
