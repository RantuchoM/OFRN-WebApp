-- Lote navidad cuerdas: Carol / Jingle / Palladio / Noche cuarteto / Deck the Halls
-- Generado: 2026-11-30

DO $$
DECLARE
  _id_obra bigint;
  _id_tag bigint;
  _id_comp_Leontovych_Mykola bigint;
  _id_comp_Pierpont_James bigint;
  _id_comp_Jenkins_Karl bigint;
  _id_comp_Gruber_Franz_Xavier bigint;
  _id_arr_Naughtin_Matthew bigint;
  _id_arr_Kono_Masayuki bigint;
BEGIN
  SELECT id INTO _id_tag FROM palabras_clave WHERE tag = 'Navidad' LIMIT 1;
  IF _id_tag IS NULL THEN
    INSERT INTO palabras_clave (tag) VALUES ('Navidad') RETURNING id INTO _id_tag;
  END IF;

  SELECT id INTO _id_comp_Leontovych_Mykola FROM compositores WHERE apellido = 'Leontovych' AND (nombre = 'Mykola' OR (nombre IS NULL AND 'Mykola' IS NULL)) LIMIT 1;
  IF _id_comp_Leontovych_Mykola IS NULL THEN
    INSERT INTO compositores (apellido, nombre) VALUES ('Leontovych', 'Mykola') RETURNING id INTO _id_comp_Leontovych_Mykola;
  END IF;

  SELECT id INTO _id_comp_Pierpont_James FROM compositores WHERE apellido = 'Pierpont' AND (nombre = 'James' OR (nombre IS NULL AND 'James' IS NULL)) LIMIT 1;
  IF _id_comp_Pierpont_James IS NULL THEN
    INSERT INTO compositores (apellido, nombre) VALUES ('Pierpont', 'James') RETURNING id INTO _id_comp_Pierpont_James;
  END IF;

  SELECT id INTO _id_comp_Jenkins_Karl FROM compositores WHERE apellido = 'Jenkins' AND (nombre = 'Karl' OR (nombre IS NULL AND 'Karl' IS NULL)) LIMIT 1;
  IF _id_comp_Jenkins_Karl IS NULL THEN
    INSERT INTO compositores (apellido, nombre) VALUES ('Jenkins', 'Karl') RETURNING id INTO _id_comp_Jenkins_Karl;
  END IF;

  SELECT id INTO _id_comp_Gruber_Franz_Xavier FROM compositores WHERE apellido = 'Gruber' AND (nombre = 'Franz Xavier' OR (nombre IS NULL AND 'Franz Xavier' IS NULL)) LIMIT 1;
  IF _id_comp_Gruber_Franz_Xavier IS NULL THEN
    INSERT INTO compositores (apellido, nombre) VALUES ('Gruber', 'Franz Xavier') RETURNING id INTO _id_comp_Gruber_Franz_Xavier;
  END IF;

  SELECT id INTO _id_arr_Naughtin_Matthew FROM compositores WHERE apellido = 'Naughtin' AND (nombre = 'Matthew' OR (nombre IS NULL AND 'Matthew' IS NULL)) LIMIT 1;
  IF _id_arr_Naughtin_Matthew IS NULL THEN
    INSERT INTO compositores (apellido, nombre) VALUES ('Naughtin', 'Matthew') RETURNING id INTO _id_arr_Naughtin_Matthew;
  END IF;

  SELECT id INTO _id_arr_Kono_Masayuki FROM compositores WHERE apellido = 'Kono' AND (nombre = 'Masayuki' OR (nombre IS NULL AND 'Masayuki' IS NULL)) LIMIT 1;
  IF _id_arr_Kono_Masayuki IS NULL THEN
    INSERT INTO compositores (apellido, nombre) VALUES ('Kono', 'Masayuki') RETURNING id INTO _id_arr_Kono_Masayuki;
  END IF;

  -- <p>Carol of the Bells, para Cuarteto de Cuerdas</p>
  IF NOT EXISTS (
    SELECT 1 FROM obras o
        JOIN obras_compositores oc ON oc.id_obra = o.id AND oc.rol = 'arreglador'
    WHERE o.titulo = '<p>Carol of the Bells, para Cuarteto de Cuerdas</p>' AND oc.id_compositor = _id_arr_Naughtin_Matthew
  ) THEN
    INSERT INTO obras (titulo, id_arreglador, anio_composicion, duracion_segundos, estado, observaciones, instrumentacion, link_drive)
    VALUES (
      '<p>Carol of the Bells, para Cuarteto de Cuerdas</p>',
      _id_arr_Naughtin_Matthew,
      1914,
      NULL,
      'Oficial',
      'Para acomodar — Cuarteto (Leontovych / arr. Matthew Naughtin). SCORE + Vn1, Vn2, Va, Vc.',
      'Str',
      'https://drive.google.com/open?id=1yKtIATfp7QM94KdwyQniyS8ArD1mx4J8'
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp_Leontovych_Mykola, 'compositor');
    INSERT INTO obras_compositores (id_obra, id_compositor, rol)
    SELECT _id_obra, _id_arr_Naughtin_Matthew, 'arreglador'
    WHERE NOT EXISTS (
      SELECT 1 FROM obras_compositores oc
      WHERE oc.id_obra = _id_obra AND oc.id_compositor = _id_arr_Naughtin_Matthew
    );

    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1y5ZMBhbqJ-VrCQT_K5xIsKtXsE-MksrC/view?usp=drivesdk","description":"SCORE - Carol of the Bells - Leontovych, M.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/117Kex7LhhzgWGuuIUY8RjzNqPfq4hB7m/view?usp=drivesdk","description":"Viola - Carol of the Bells - Leontovych, M.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1nZ71F7nUdy3Eh40TSr6gKl8PLApPJhNu/view?usp=drivesdk","description":"Violoncello - Carol of the Bells - Leontovych, M.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1KdUgxbtJUeGiQcEfZ_XpNRERnWwxfpFE/view?usp=drivesdk","description":"Violín 1 - Carol of the Bells - Leontovych, M.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1q-tsPB4w8QCCKADdaeprcuXaW0aC1pgZ/view?usp=drivesdk","description":"Violín 2 - Carol of the Bells - Leontovych, M.pdf"}]', false);
    INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
    SELECT _id_obra, _id_tag
    WHERE NOT EXISTS (
      SELECT 1 FROM obras_palabras_clave opc
      WHERE opc.id_obra = _id_obra AND opc.id_palabra_clave = _id_tag
    );

  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): <p>Carol of the Bells, para Cuarteto de Cuerdas</p>';
  END IF;

  -- <p>Jingle Bells, para Cuerdas</p>
  IF NOT EXISTS (
    SELECT 1 FROM obras o
        WHERE o.titulo = '<p>Jingle Bells, para Cuerdas</p>'
      AND o.observaciones = 'Para acomodar — Cuerdas. Dos atriles de Violín 1 (·1 y ·2), Vn2, Va, Vc, Cb + SCORE.'
  ) THEN
    INSERT INTO obras (titulo, id_arreglador, anio_composicion, duracion_segundos, estado, observaciones, instrumentacion, link_drive)
    VALUES (
      '<p>Jingle Bells, para Cuerdas</p>',
      NULL,
      1857,
      NULL,
      'Oficial',
      'Para acomodar — Cuerdas. Dos atriles de Violín 1 (·1 y ·2), Vn2, Va, Vc, Cb + SCORE.',
      'Str',
      'https://drive.google.com/open?id=1oh69oNAEfyskP7UgWy96p9JSf89B7m-D'
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp_Pierpont_James, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/12hkBiyhutgF4y52RpooLEuqjS4XG6q3g/view?usp=drivesdk","description":"Contrabajo - Jingle Bells - Pierpont, J.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1s21l8jA3ApiB8XgrlbyZ-F1n0buy6glX/view?usp=drivesdk","description":"SCORE - Jingle Bells - Pierpont, J.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1nzJ7iSms2OZF4W0qNEVTvBylQE2BcKfI/view?usp=drivesdk","description":"Viola - Jingle Bells - Pierpont, J.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1RnT7EtGfRPfwFGxgqmclBCCVtzhpLtlU/view?usp=drivesdk","description":"Violoncello - Jingle Bells - Pierpont, J.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '01', 'Violín 1 ·1', '[{"url":"https://drive.google.com/file/d/1YRdzEWdLvzvZMX8adRBIaA2vAhiNQEzG/view?usp=drivesdk","description":"Violín 1 ·1 - Jingle Bells - Pierpont, J.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '01', 'Violín 1 ·2', '[{"url":"https://drive.google.com/file/d/1mtkRw80AQWq68QJiKid1pY5i3zRIfvQ3/view?usp=drivesdk","description":"Violín 1 ·2 - Jingle Bells - Pierpont, J.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/11-91V0orpC7r35psFpwHsnV-kUeNW9Ju/view?usp=drivesdk","description":"Violín 2 - Jingle Bells - Pierpont, J.pdf"}]', false);
    INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
    SELECT _id_obra, _id_tag
    WHERE NOT EXISTS (
      SELECT 1 FROM obras_palabras_clave opc
      WHERE opc.id_obra = _id_obra AND opc.id_palabra_clave = _id_tag
    );

  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): <p>Jingle Bells, para Cuerdas</p>';
  END IF;

  -- <p>Palladio</p><div>&nbsp; I. Allegretto</div><div>&nbsp; II. Largo</div><div>&nbsp; III. Vivace</div>
  IF NOT EXISTS (
    SELECT 1 FROM obras o
        WHERE o.titulo = '<p>Palladio</p><div>&nbsp; I. Allegretto</div><div>&nbsp; II. Largo</div><div>&nbsp; III. Vivace</div>'
      AND o.observaciones = 'Para acomodar — Concerto grosso para cuerdas (Boosey & Hawkes). SCORE (sin portada) + Vn1, Vn2, Va, Vc, Cb. Duración ~16′ (Boosey).'
  ) THEN
    INSERT INTO obras (titulo, id_arreglador, anio_composicion, duracion_segundos, estado, observaciones, instrumentacion, link_drive)
    VALUES (
      '<p>Palladio</p><div>&nbsp; I. Allegretto</div><div>&nbsp; II. Largo</div><div>&nbsp; III. Vivace</div>',
      NULL,
      1995,
      960,
      'Oficial',
      'Para acomodar — Concerto grosso para cuerdas (Boosey & Hawkes). SCORE (sin portada) + Vn1, Vn2, Va, Vc, Cb. Duración ~16′ (Boosey).',
      'Str',
      'https://drive.google.com/open?id=1u6ERxXloXl416YjEg4gfKWUF-1rjzxwr'
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp_Jenkins_Karl, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1uQnFQT7_fEQp8iPWz3iXyIatLs8AyZJ4/view?usp=drivesdk","description":"Contrabajo - Palladio - Jenkins, K.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1B84alGaqQWVfoZfu_N-_fiEb4tvWM9ul/view?usp=drivesdk","description":"SCORE - Palladio - Jenkins, K.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1dzg1AY8sy1rTtbGqZgM6pRhKomXSUPG2/view?usp=drivesdk","description":"Viola - Palladio - Jenkins, K.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1T6yIgycNXr_ltXXPMljNsvi9TyiCx5SF/view?usp=drivesdk","description":"Violoncello - Palladio - Jenkins, K.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/18BKvBeEEfspm0pUSP7ggamORIWOOp8-H/view?usp=drivesdk","description":"Violín 1 - Palladio - Jenkins, K.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1g6uIhZPe9IahcaX-wN12kUJA4WuV-bmc/view?usp=drivesdk","description":"Violín 2 - Palladio - Jenkins, K.pdf"}]', false);
    INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
    SELECT _id_obra, _id_tag
    WHERE NOT EXISTS (
      SELECT 1 FROM obras_palabras_clave opc
      WHERE opc.id_obra = _id_obra AND opc.id_palabra_clave = _id_tag
    );

  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): <p>Palladio</p><div>&nbsp; I. Allegretto</div><div>&nbsp; II. Largo</div><div>&nbsp; III. Vivace</div>';
  END IF;

  -- <p>Noche de Paz, para Cuarteto de Cuerdas</p>
  IF NOT EXISTS (
    SELECT 1 FROM obras o
        JOIN obras_compositores oc ON oc.id_obra = o.id AND oc.rol = 'arreglador'
    WHERE o.titulo = '<p>Noche de Paz, para Cuarteto de Cuerdas</p>' AND oc.id_compositor = _id_arr_Kono_Masayuki
  ) THEN
    INSERT INTO obras (titulo, id_arreglador, anio_composicion, duracion_segundos, estado, observaciones, instrumentacion, link_drive)
    VALUES (
      '<p>Noche de Paz, para Cuarteto de Cuerdas</p>',
      _id_arr_Kono_Masayuki,
      1818,
      NULL,
      'Oficial',
      'Para acomodar — Cuarteto Free-scores (arr. Masayuki Kono / MK2011). SCORE sin portada + Vn1, Vn2, Va, Vc.',
      'Str',
      'https://drive.google.com/open?id=1vBYY2QQivCN_toemFI09tAhulTo-0iLX'
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp_Gruber_Franz_Xavier, 'compositor');
    INSERT INTO obras_compositores (id_obra, id_compositor, rol)
    SELECT _id_obra, _id_arr_Kono_Masayuki, 'arreglador'
    WHERE NOT EXISTS (
      SELECT 1 FROM obras_compositores oc
      WHERE oc.id_obra = _id_obra AND oc.id_compositor = _id_arr_Kono_Masayuki
    );

    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1lA6hsx9kj_JUUqMpGJbSF-nVJOPqTazh/view?usp=drivesdk","description":"SCORE - Noche de Paz - Gruber, F.X.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1iyFngiY-3trJTcKwJDAYAePyofCwYmoo/view?usp=drivesdk","description":"Viola - Noche de Paz - Gruber, F.X.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1jjWdHHIvzgk8I8Jt-FsOlMguYddMILwr/view?usp=drivesdk","description":"Violoncello - Noche de Paz - Gruber, F.X.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1CutN9fH46djP40wHRK39ewMmjhRCkk6p/view?usp=drivesdk","description":"Violín 1 - Noche de Paz - Gruber, F.X.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/104BzOvq2tflYSleEJurOtXIb_Lb7Vbde/view?usp=drivesdk","description":"Violín 2 - Noche de Paz - Gruber, F.X.pdf"}]', false);
    INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
    SELECT _id_obra, _id_tag
    WHERE NOT EXISTS (
      SELECT 1 FROM obras_palabras_clave opc
      WHERE opc.id_obra = _id_obra AND opc.id_palabra_clave = _id_tag
    );

  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): <p>Noche de Paz, para Cuarteto de Cuerdas</p>';
  END IF;

  -- <p>Deck the Halls, para Cuerdas</p>
  IF NOT EXISTS (
    SELECT 1 FROM obras o
        WHERE o.titulo = '<p>Deck the Halls, para Cuerdas</p>'
      AND o.observaciones = 'Para acomodar — Solo SCORE (orquesta de cuerdas con contrabajo). Partes pendientes: sillas vacías Vn1, Vn2, Va, Vc, Cb listas para cargar.'
  ) THEN
    INSERT INTO obras (titulo, id_arreglador, anio_composicion, duracion_segundos, estado, observaciones, instrumentacion, link_drive)
    VALUES (
      '<p>Deck the Halls, para Cuerdas</p>',
      NULL,
      NULL,
      NULL,
      'Oficial',
      'Para acomodar — Solo SCORE (orquesta de cuerdas con contrabajo). Partes pendientes: sillas vacías Vn1, Vn2, Va, Vc, Cb listas para cargar.',
      'Str',
      'https://drive.google.com/open?id=1nEa4YR_ciD50FB2_XCv1KcUj7XwZAwiu'
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1S0ztQSWPMtexdFsKomxtEcWcnppYim6A/view?usp=drivesdk","description":"SCORE - Deck the Halls - Tradicional.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '02', 'Viola', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '04', 'Contrabajo', NULL, false);
    INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)
    SELECT _id_obra, _id_tag
    WHERE NOT EXISTS (
      SELECT 1 FROM obras_palabras_clave opc
      WHERE opc.id_obra = _id_obra AND opc.id_palabra_clave = _id_tag
    );

  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): <p>Deck the Halls, para Cuerdas</p>';
  END IF;

END $$;

UPDATE obras SET estado = 'Solicitud'
WHERE observaciones LIKE 'Para acomodar — Solo SCORE (orquesta de cuerdas con contrabajo).%'
  AND estado <> 'Solicitud';
