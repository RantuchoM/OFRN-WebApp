-- Dvořák — Suite Checa en Re mayor, Op. 39 → obra 3938
-- Generado: 2026-12-09

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Suite Checa en Re mayor, Op. 39</p><div>&nbsp; I. Preludium (Pastorale). Allegro moderato</div><div>&nbsp; II. Polka. Allegretto grazioso</div><div>&nbsp; III. Sousedská (Minuet). Allegro giusto</div><div>&nbsp; IV. Romance. Andante con moto</div><div>&nbsp; V. Finale (Furiant). Presto</div>',
    link_drive = 'https://drive.google.com/open?id=1wwIArZSCYwWEpTdUCVnWFjliQjupPFDp',
    observaciones = 'ORQUESTA — Dvorak, A. - Czech Suite, Op. 39. Schlesinger first edition (Luck''s 05437 partes #407944–#407962 + score Sibley #219276). Clarinetes Bb/A; trompas crooks D/F; trompetas en Re. EH solo en Romance.',
    instrumentacion = '2.3(EH).2.2 - 2.2.0.0 - Timp - Str',
    anio_composicion = 1879,
    duracion_segundos = 1380,
    link_youtube = 'https://www.youtube.com/watch?v=PrfoPv-FHgY',
    link_imslp = COALESCE(NULLIF(link_imslp, ''), 'https://imslp.org/wiki/Czech_Suite%2C_Op.39_(Dvo%C5%99%C3%A1k%2C_Anton%C3%ADn)'),
    estado = 'Oficial'
  WHERE id = 3938;

  UPDATE imslp_catalog SET
    id_obra_ofrn = 3938,
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = 3938
     OR (imslp_page_title ILIKE '%Czech Suite%' AND imslp_page_title ILIKE '%Op.39%');

  DELETE FROM obras_particellas WHERE id_obra = 3938;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '07', 'Clarinete Bb 1', '[{"url":"https://drive.google.com/file/d/1ZChSX5_2CXma7iYvl3XZ3LKlrNim3nij/view?usp=drivesdk","description":"Clarinete Bb 1 - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '07', 'Clarinete Bb 2', '[{"url":"https://drive.google.com/file/d/1Rx6q5xeNyPNtEySXTHvMsAUv4379u6vY/view?usp=drivesdk","description":"Clarinete Bb 2 - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1EIHUCkBaumbepGLpavT8pin1ShN00cGK/view?usp=drivesdk","description":"Contrabajo - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '09', 'Corno D 1', '[{"url":"https://drive.google.com/file/d/1SJTmvVYiOQAxA6P1oWBgNPFzI_QOMA9g/view?usp=drivesdk","description":"Corno D 1 - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '09', 'Corno D 2', '[{"url":"https://drive.google.com/file/d/1CqOlZhRSms1ED0cpgHIcR9XO_uRrnz2A/view?usp=drivesdk","description":"Corno D 2 - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '08', 'Fagot 1', '[{"url":"https://drive.google.com/file/d/110RkhS11OGOginqZaRKvS_QdssfyZMxS/view?usp=drivesdk","description":"Fagot 1 - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '08', 'Fagot 2', '[{"url":"https://drive.google.com/file/d/15-20IDhRZ9ztKRDRWaoScGIAG17KY4Fh/view?usp=drivesdk","description":"Fagot 2 - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '05', 'Flauta 1', '[{"url":"https://drive.google.com/file/d/1uFLjplGnqyaYGF5LrE1bUAGfVCXtqouX/view?usp=drivesdk","description":"Flauta 1 - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '05', 'Flauta 2', '[{"url":"https://drive.google.com/file/d/1qkzqtwEpYQurzofKEKJfjEsZ_CyByrOr/view?usp=drivesdk","description":"Flauta 2 - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '06b', 'Ob EH', '[{"url":"https://drive.google.com/file/d/1WJGNBGTTxj7zoqEwfD3GJFKphoDEeUun/view?usp=drivesdk","description":"Ob EH - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  UPDATE obras_particellas SET nota_organico = 'EH'
  WHERE id_obra = 3938 AND nombre_archivo = 'Ob EH';

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '06', 'Oboe 1', '[{"url":"https://drive.google.com/file/d/1HSASYRuTIdwvsiNk9i-x5OGrwcy739gX/view?usp=drivesdk","description":"Oboe 1 - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '06', 'Oboe 2', '[{"url":"https://drive.google.com/file/d/1MZR9xBqItblNPec0oEbv63nEgYxVvvaI/view?usp=drivesdk","description":"Oboe 2 - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '13a', 'Perc Timbal', '[{"url":"https://drive.google.com/file/d/1d9I_5cnyNdw8Y05ZtrC4Q_0_DN5Lboq4/view?usp=drivesdk","description":"Perc Timbal - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1XfH_20ylVGaA96bk8nr2T-n0kuibYJNj/view?usp=drivesdk","description":"SCORE - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '10', 'Trompeta D 1', '[{"url":"https://drive.google.com/file/d/132pf6zV3LTPbxRxOtlgXIW1qXuB-r7uF/view?usp=drivesdk","description":"Trompeta D 1 - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '10', 'Trompeta D 2', '[{"url":"https://drive.google.com/file/d/1NRkffu63_H5iedXED52cDMeocOqxe-zL/view?usp=drivesdk","description":"Trompeta D 2 - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1NZhi4V0Mycr588g9oyQYay7CYd0HQYly/view?usp=drivesdk","description":"Viola - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1Ay13Sr7Lr2J_eB4mTv1HRWnAPqzB1-ls/view?usp=drivesdk","description":"Violín 1 - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1dmboZb7bisTbYaAvukOam9dIxXr1x0V5/view?usp=drivesdk","description":"Violín 2 - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (3938, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1_eBwTSaC7S4ejRXjZ7p--iwfcuAK-_4w/view?usp=drivesdk","description":"Violoncello - Czech Suite - op.39 - Dvorak, A.pdf"}]', false);
END $$;
