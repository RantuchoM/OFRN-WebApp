-- Elgar — Concierto para Violoncello en mi menor, Op. 85 → obra 3939
-- Generado: 2026-12-09

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Concierto para Violoncello en mi menor, Op. 85</p><div>&nbsp; I. Adagio; Moderato</div><div>&nbsp; II. Lento; Allegro molto</div><div>&nbsp; III. Adagio</div><div>&nbsp; IV. Allegro; Moderato; Allegro, ma non troppo; Poco più lento; Adagio</div>',
    link_drive = 'https://drive.google.com/open?id=1xrF7HJ1zraa0Jne8uCNMrds5u2Mm7elv',
    observaciones = 'ORQUESTA — Elgar, E. - Concierto Violoncello, Op. 85. Novello/Eulenburg score #22192 + solo Novello #31083 + Orchestra Parts Project Kalmus (#45002–#45012, timp #19804, Vc tutti #27944). Fl 2 dobla piccolo. Clarinetes en La; trompas en Fa; trompetas en Do.',
    instrumentacion = 'Vc - 2(Picc).2.2.2 - 4.2.3.1 - Timp - Str',
    anio_composicion = 1919,
    duracion_segundos = 1680,
    link_youtube = 'https://www.youtube.com/watch?v=XwMON0FsAaA',
    link_imslp = COALESCE(NULLIF(link_imslp, ''), 'https://imslp.org/wiki/Cello_Concerto%2C_Op.85_(Elgar%2C_Edward)'),
    estado = 'Oficial'
  WHERE id = 3939;

  UPDATE imslp_catalog SET
    id_obra_ofrn = 3939,
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = 3939
     OR (imslp_page_title ILIKE '%Cello Concerto%' AND imslp_page_title ILIKE '%Op.85%' AND imslp_page_title ILIKE '%Elgar%');

  DELETE FROM obras_particellas WHERE id_obra = 3939;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '07', 'Clarinete A 1', '[{"url":"https://drive.google.com/file/d/1Vq_BgyBZ_L4Eo1X6IKHdX8rLSuq_I_nX/view?usp=drivesdk","description":"Clarinete A 1 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '07', 'Clarinete A 2', '[{"url":"https://drive.google.com/file/d/1OWdTNGppc2byy4YJdyhH0Arj2rYrH4E0/view?usp=drivesdk","description":"Clarinete A 2 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/13egkxwq72RzB-6ffIsPeQt1PA_gktN2i/view?usp=drivesdk","description":"Contrabajo - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '09', 'Corno F 1', '[{"url":"https://drive.google.com/file/d/1UzrXbgKPj0DoDKuJVMFPkhuw-7HVxq9d/view?usp=drivesdk","description":"Corno F 1 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '09', 'Corno F 2', '[{"url":"https://drive.google.com/file/d/12qCNYMZyQB8eywWScykbsSYc7_XzS7GT/view?usp=drivesdk","description":"Corno F 2 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '09', 'Corno F 3', '[{"url":"https://drive.google.com/file/d/1e2QoM3oY48Ead8-a8AUxF982qsajWvPC/view?usp=drivesdk","description":"Corno F 3 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '09', 'Corno F 4', '[{"url":"https://drive.google.com/file/d/1T7bAJnoGsOD9wBiC3ld1ZryZg1c2_eMY/view?usp=drivesdk","description":"Corno F 4 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '08', 'Fagot 1', '[{"url":"https://drive.google.com/file/d/1HExW8XN3XD0gfYThqNz1CRnoFjSSdBhy/view?usp=drivesdk","description":"Fagot 1 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '08', 'Fagot 2', '[{"url":"https://drive.google.com/file/d/1dvznrpqIe9sAoGSpBqd08gcAWasAGwTQ/view?usp=drivesdk","description":"Fagot 2 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '05', 'Flauta 1', '[{"url":"https://drive.google.com/file/d/1kaXBPydy8gLIcW7Vx1auYuT--mq0R6Ia/view?usp=drivesdk","description":"Flauta 1 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '05', 'Flauta 2', '[{"url":"https://drive.google.com/file/d/1HDyihDqy3ikFpDJwUUG5dgneREB2_SO7/view?usp=drivesdk","description":"Flauta 2 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '06', 'Oboe 1', '[{"url":"https://drive.google.com/file/d/19xDxueSCo0XHRAVacbgrcLYyRPyOXh_1/view?usp=drivesdk","description":"Oboe 1 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '06', 'Oboe 2', '[{"url":"https://drive.google.com/file/d/1LqDrRS5Mm2aos3-tsOKYsz2V52Ojw_FT/view?usp=drivesdk","description":"Oboe 2 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '13a', 'Perc Timbal', '[{"url":"https://drive.google.com/file/d/1DMQt8Ba75yr6oTquUUBLfd6W8jpJahcM/view?usp=drivesdk","description":"Perc Timbal - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/12PqTfkMxElcfDc9jQ9hTw5Ch7rbrcqTQ/view?usp=drivesdk","description":"SCORE - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '11', 'Trombón 1', '[{"url":"https://drive.google.com/file/d/1fe2Bm7CMh1poAyE6VYyvmTfXj2ULsaLN/view?usp=drivesdk","description":"Trombón 1 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '11', 'Trombón 2', '[{"url":"https://drive.google.com/file/d/1nJmpDqrdTfNhXlATlYUSwIRrpYN_4M4y/view?usp=drivesdk","description":"Trombón 2 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '11', 'Trombón 3', '[{"url":"https://drive.google.com/file/d/1RqKzL8-stSHQa2GyZ9UDMBl8m3xJ1n8w/view?usp=drivesdk","description":"Trombón 3 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '10', 'Trompeta C 1', '[{"url":"https://drive.google.com/file/d/1_p7-IUgb5IQ9cRHis6nkaAtGpM7_tFGu/view?usp=drivesdk","description":"Trompeta C 1 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '10', 'Trompeta C 2', '[{"url":"https://drive.google.com/file/d/1QAWwmcOnQkHrMOZcdi6O1OOWxAjdYTFp/view?usp=drivesdk","description":"Trompeta C 2 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1bXpXOzhDns_1SdZvJ9Su7w7ZyY78KL_S/view?usp=drivesdk","description":"Tuba - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1Gk_ihabR0JNCX7MrIOSel8ZPxYpc_oXa/view?usp=drivesdk","description":"Viola - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1bKEbBwRFRYF0wVCb36FLQHyq_89Q-84e/view?usp=drivesdk","description":"Violín 1 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1SaqKypX7FHC8n1omC1qhMQqo5HEoJCHg/view?usp=drivesdk","description":"Violín 2 - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1n1So6Xekv-SNP79hLrTK31vh7KfVyZsL/view?usp=drivesdk","description":"Violoncello - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3939, '03', 'Violoncello Solo', '[{"url":"https://drive.google.com/file/d/16oHa3tgWL9i3e8oOP1dJiNcdfjHaAuaB/view?usp=drivesdk","description":"Violoncello Solo - Concierto Violoncello - op.85 - Elgar, E.pdf"}]', true);

  UPDATE obras_particellas SET nota_organico = 'Picc'
  WHERE id_obra = 3939 AND nombre_archivo = 'Flauta 2';
END $$;
