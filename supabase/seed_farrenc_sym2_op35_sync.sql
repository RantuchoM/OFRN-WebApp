-- Farrenc — Sinfonía Nro. 2 en Re mayor, Op. 35 → obra 3940
-- Generado: 2026-12-11 (scripts/imslp-work.mjs generate farrenc-sym2-op35)

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Sinfonía Nro. 2 en Re mayor, Op. 35</p><div>&nbsp; I. Andante - Allegro</div><div>&nbsp; II. Andante</div><div>&nbsp; III. Scherzo Vivace - Poco meno presto - Tempo I - Poco meno presto</div><div>&nbsp; IV. Andante - Allegro - Andante sostenuto - Tempo I</div>',
    link_drive = 'https://drive.google.com/open?id=1INhkcHeviuNkToErUKma6JSanxsFi-l0',
    observaciones = 'ORQUESTA — Farrenc, L. - Sinfonía Nro 2, Op. 35. Partitura y partes tipografiadas Pierre-Antoine Renioult (CC0, 2025, versión A d''après MS-7981 BnF) #986966 + #986980–#986991. Clarinetes en La; cornos y trompetas en Re. Una hoja por sección (I, II).',
    instrumentacion = '2.2.2.2 - 2.2.0.0 - Timp - Str',
    anio_composicion = 1845,
    duracion_segundos = 2075,
    link_youtube = 'https://www.youtube.com/watch?v=d6j0rBMSWaQ',
    link_imslp = COALESCE(NULLIF(link_imslp, ''), 'https://imslp.org/wiki/Symphony_No.2%2C_Op.35_(Farrenc%2C_Louise)'),
    estado = 'Oficial'
  WHERE id = 3940;

  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT 3940, c.id, 'compositor'
  FROM compositores c
  WHERE c.apellido = 'Farrenc' AND c.nombre = 'Louise'
  ON CONFLICT (id_obra, id_compositor) DO NOTHING;

  UPDATE imslp_catalog SET
    id_obra_ofrn = 3940,
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = 3940
     OR (imslp_page_title ILIKE '%Symphony No.2%' AND imslp_page_title ILIKE '%Op.35%' AND imslp_page_title ILIKE '%Farrenc%');

  DELETE FROM obras_particellas WHERE id_obra = 3940;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '07', 'Clarinete 1', '[{"url":"https://drive.google.com/file/d/1CFCon6w18j5-KTIir3xuC8l3N1kUbYbp/view?usp=drivesdk","description":"Clarinete A 1y2 - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '07', 'Clarinete 2', '[{"url":"https://drive.google.com/file/d/1CFCon6w18j5-KTIir3xuC8l3N1kUbYbp/view?usp=drivesdk","description":"Clarinete A 1y2 - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1rMTJvsV-9LMI-VnG4a6phEM1yNxEANZk/view?usp=drivesdk","description":"Contrabajo - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '09', 'Corno 1', '[{"url":"https://drive.google.com/file/d/1QgitB2Z53PHAg_RbHpcDoZ6z15yDSgfT/view?usp=drivesdk","description":"Corno D 1y2 - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '09', 'Corno 2', '[{"url":"https://drive.google.com/file/d/1QgitB2Z53PHAg_RbHpcDoZ6z15yDSgfT/view?usp=drivesdk","description":"Corno D 1y2 - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '08', 'Fagot 1', '[{"url":"https://drive.google.com/file/d/1T-mGzfzItzarvPJFs2-GlJ9IG8voI2Kx/view?usp=drivesdk","description":"Fagot 1y2 - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '08', 'Fagot 2', '[{"url":"https://drive.google.com/file/d/1T-mGzfzItzarvPJFs2-GlJ9IG8voI2Kx/view?usp=drivesdk","description":"Fagot 1y2 - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '05', 'Flauta 1', '[{"url":"https://drive.google.com/file/d/1LzcnOW4ENm92B5Ci8fERXkhxPl9eTe4p/view?usp=drivesdk","description":"Flauta 1y2 - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '05', 'Flauta 2', '[{"url":"https://drive.google.com/file/d/1LzcnOW4ENm92B5Ci8fERXkhxPl9eTe4p/view?usp=drivesdk","description":"Flauta 1y2 - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '06', 'Oboe 1', '[{"url":"https://drive.google.com/file/d/1AoXvM4QmMcXG7SieRgJw9moV07flVuJu/view?usp=drivesdk","description":"Oboe 1y2 - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '06', 'Oboe 2', '[{"url":"https://drive.google.com/file/d/1AoXvM4QmMcXG7SieRgJw9moV07flVuJu/view?usp=drivesdk","description":"Oboe 1y2 - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '13a', 'Perc Timbal', '[{"url":"https://drive.google.com/file/d/1maNbRXdaN9eDvQplngdbV4-bQfVNS-WD/view?usp=drivesdk","description":"Perc Timbal - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1h1-juGTUS3Yd2F2Z23_bddMIsPDBL128/view?usp=drivesdk","description":"SCORE - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '10', 'Trompeta 1', '[{"url":"https://drive.google.com/file/d/1EeOx6rRw0uUNYo81Ud1UziUFGpDvRQ06/view?usp=drivesdk","description":"Trompeta D 1y2 - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '10', 'Trompeta 2', '[{"url":"https://drive.google.com/file/d/1EeOx6rRw0uUNYo81Ud1UziUFGpDvRQ06/view?usp=drivesdk","description":"Trompeta D 1y2 - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1T_gGZd3QNXHa54IzduClbXbxtHMljFlg/view?usp=drivesdk","description":"Viola - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1gsafAbS7AMNm6e3K2u2ix3030jxDuE3H/view?usp=drivesdk","description":"Violín 1 - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1YYKpRQMDbNMal10GDD7ZBj2wvBZxvd-H/view?usp=drivesdk","description":"Violín 2 - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3940, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1ZwI92E8QQNJLKkeErxTFfuJUmr3KyfGh/view?usp=drivesdk","description":"Violoncello - Sinfonía Nro 2 - op.35 - Farrenc, L.pdf"}]', false);

END $$;
