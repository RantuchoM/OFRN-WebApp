-- Ciclo de Cámara Nueva Música Argentina — vientos
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Orgánico: vientos · 7 fila(s)
-- Idempotente: cada obra se identifica por el marcador «Ciclo Cámara NMA [id]» al comienzo de obras.comentarios.
-- El INSERT en ciclo_camara_nma_obras va al final de este archivo, o en el *_catalogo.sql hermano si la tabla no existía al generar.

DO $$
DECLARE
  _id_obra bigint;
  _id_comp bigint;
BEGIN
  -- ======== vientos-01 · Diz, E. - Quinteto de vientos ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-01]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Diz')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Ezequiel')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Diz', 'Ezequiel') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Quinteto de vientos</p>',
      960,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-01]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 1 (carpeta de AAC).
Observación del PDF: Admite movimientos sueltos
Duración: PDF «16''».
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (score págs. 1-17; flauta 18-25, oboe 27-35, clarinete 36-44, corno 45-51, fagot 52-59). Audio: 5 archivos .wma convertidos a mp3 con ffmpeg (el .wma original se conserva en la carpeta).
Archivos de la carpeta original no importados como particella/audio: Ezequiel Diz Quinteto de maderas.docx.
Carpeta original: https://drive.google.com/drive/folders/1jQ7lhlK9QLN5PCLNYmXt5X3M5_Ahy9PR',
      '1.1.1.1 - 1.0.0.0',
      'https://drive.google.com/drive/folders/1kZxXqxWGPtHKJMcpj_rtArlJwuKCBzi4',
      '[{"url":"https://drive.google.com/file/d/1AxcmZDV_9KFqtZ5_9bEtun0SUV0GgTQm/view?usp=drivesdk","name":"AUDIO - 01 Ezequiel Diz - Quinteto de vientos Tango I.mp3","label":"01 Ezequiel Diz - Quinteto de vientos Tango I","drive_file_id":"1AxcmZDV_9KFqtZ5_9bEtun0SUV0GgTQm"},{"url":"https://drive.google.com/file/d/1uLYa6ECMq4XzKuoNZWZHTNbSIvXxjbSy/view?usp=drivesdk","name":"AUDIO - 02 Ezequiel Diz - Quinteto de vientos Lento.mp3","label":"02 Ezequiel Diz - Quinteto de vientos Lento","drive_file_id":"1uLYa6ECMq4XzKuoNZWZHTNbSIvXxjbSy"},{"url":"https://drive.google.com/file/d/1FfVZ-NpV5HuVgYjDuBEWuwifF8yUfldp/view?usp=drivesdk","name":"AUDIO - 03 Ezequiel Diz - Quinteto de vientos Allegro energico.mp3","label":"03 Ezequiel Diz - Quinteto de vientos Allegro energico","drive_file_id":"1FfVZ-NpV5HuVgYjDuBEWuwifF8yUfldp"},{"url":"https://drive.google.com/file/d/1gRLmSOoOK5YbrrqtrymOHPpLTzSbNv7q/view?usp=drivesdk","name":"AUDIO - 04 Ezequiel Diz - Quinteto de vientos Scerzo II.mp3","label":"04 Ezequiel Diz - Quinteto de vientos Scerzo II","drive_file_id":"1gRLmSOoOK5YbrrqtrymOHPpLTzSbNv7q"},{"url":"https://drive.google.com/file/d/1GlsApy4E8p9_NJlGYvGxvkJ6ZLcazgp9/view?usp=drivesdk","name":"AUDIO - 05 Ezequiel Diz - Quinteto de vientos Tango II.mp3","label":"05 Ezequiel Diz - Quinteto de vientos Tango II","drive_file_id":"1GlsApy4E8p9_NJlGYvGxvkJ6ZLcazgp9"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/1GI0yV8yFMRUs0v0F-uH34h0RLnPl6hWh/view?usp=drivesdk","description":"Clarinete - Quinteto de vientos - Diz, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1A5vG7SFQyOUX_jm2ommIEllF37ZBpife/view?usp=drivesdk","description":"Corno - Quinteto de vientos - Diz, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1bd0uu77eK2eQRNcOUiK91zO_T5qryP0G/view?usp=drivesdk","description":"Fagot - Quinteto de vientos - Diz, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1hX_lAGu46i08J3aXwskmhKgFpbm0q5TK/view?usp=drivesdk","description":"Flauta - Quinteto de vientos - Diz, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/1qIGdl9iCguWY9AKYDhTpwoc_GZcxxERu/view?usp=drivesdk","description":"Oboe - Quinteto de vientos - Diz, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1SEQADEpaUGAkJDz_J1z5Sx1_Ktys-p4H/view?usp=drivesdk","description":"SCORE - Quinteto de vientos - Diz, E.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-01 -> id %', _id_obra;
  END IF;

  -- ======== vientos-02 · REUTILIZA obra 3333 (Llamazares, P. - Cuarteto incaico, Op. 32) ========
  -- REUTILIZA obra 3333: no se pisan link_drive, particellas ni audios existentes
  IF NOT EXISTS (SELECT 1 FROM obras WHERE id = 3333) THEN
    RAISE EXCEPTION 'Obra a reutilizar % no existe (vientos-02)', 3333;
  END IF;
  UPDATE obras SET
    observaciones = CASE
      WHEN position('Proviene del Ciclo de Cámara Nueva Música Argentina' IN coalesce(observaciones, '')) > 0 THEN observaciones
      WHEN coalesce(btrim(observaciones), '') = '' THEN 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)'
      ELSE observaciones || E'\n' || 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)'
    END
  WHERE id = 3333;

  -- ======== vientos-03 · Llamazares, P. - El séptimo ángel, Op. 50 ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-03]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Llamazares')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Pablo Fernando')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Llamazares', 'Pablo Fernando') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>El séptimo ángel, Op. 50</p>',
      600,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-03]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 3 (archivo de AAC).
Duración: PDF «10''».
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (score págs. 2-15; flauta 16-19, oboe 20-23, clarinete 24-27, fagot 28-31, corno 32-35).
Carpeta original: https://drive.google.com/file/d/1n5Du3yVtgMmP896jVcfBaEA0n47eGXhh/view',
      '1.1.1.1 - 1.0.0.0',
      'https://drive.google.com/drive/folders/1iLilUEUOf9SID7ZwNPu4tIsWBs3p46CK',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/16arACJzApWB9bWTsqi4zZpCiiZhXCt8I/view?usp=drivesdk","description":"Clarinete - El séptimo ángel - op.50 - Llamazares, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1ejwbtFjflHLU1SqSRpwwGzHpxEfdAXSS/view?usp=drivesdk","description":"Corno - El séptimo ángel - op.50 - Llamazares, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1h4B2sfVR-7kgpHuZeKYnXsIzgnRpn-k7/view?usp=drivesdk","description":"Fagot - El séptimo ángel - op.50 - Llamazares, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1a_o0r6DLyiorlXTUvnv3MkBnyldH9c5m/view?usp=drivesdk","description":"Flauta - El séptimo ángel - op.50 - Llamazares, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/1kqz3VrMDIXXSjXk28YtBv9upfU3dXCSx/view?usp=drivesdk","description":"Oboe - El séptimo ángel - op.50 - Llamazares, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1IRwoBl9we_0eXyt2zlF1zKFvX0CqpJXC/view?usp=drivesdk","description":"SCORE - El séptimo ángel - op.50 - Llamazares, P.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-03 -> id %', _id_obra;
  END IF;

  -- ======== vientos-04 · Pérez Tedesco, F. - 3 escenas para quinteto de vientos ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-04]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Pérez Tedesco')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Fabián')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Pérez Tedesco', 'Fabián') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>3 escenas para quinteto de vientos</p>',
      540,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-04]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 4 (archivo de AAC).
Duración: PDF «9'' ca.» (aproximada).
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (score págs. 2-32; flauta 33-39, oboe 40-46, clarinete 47-53, corno 54-60, fagot 61-67).
Carpeta original: https://drive.google.com/file/d/1p43y0Qd0T9fED6xpXF25vy5hwixInTCe/view',
      '1.1.1.1 - 1.0.0.0',
      'https://drive.google.com/drive/folders/1KXpnUpGOdEAqvgk7vi6IICRB98-EaHcR',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/1DpCd-9bkQ1GD9FNcWv5m183yjHQ4SfKt/view?usp=drivesdk","description":"Clarinete - 3 escenas para quinteto de vientos - Pérez Tedesco, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1FeQD5axI92ap4tk_R_QCtamtbeiP01PT/view?usp=drivesdk","description":"Corno - 3 escenas para quinteto de vientos - Pérez Tedesco, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1shGWyncgTAit0b1yKJZpSZH_Mu3TmJx_/view?usp=drivesdk","description":"Fagot - 3 escenas para quinteto de vientos - Pérez Tedesco, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1BgtsxWxiCQQx5yXJO23LC69MwDFg0zVg/view?usp=drivesdk","description":"Flauta - 3 escenas para quinteto de vientos - Pérez Tedesco, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/1F2hhWWRlP_qwxrrNtvCZoBm6-x1LNsvc/view?usp=drivesdk","description":"Oboe - 3 escenas para quinteto de vientos - Pérez Tedesco, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/10M8S71Hpq98FjxjZiAGD-4ZiQ6m1knvT/view?usp=drivesdk","description":"SCORE - 3 escenas para quinteto de vientos - Pérez Tedesco, F.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-04 -> id %', _id_obra;
  END IF;

  -- ======== vientos-05 · Franzoi, L. - Flores para Kandinsky ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-05]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Franzoi')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Leonel')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Franzoi', 'Leonel') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Flores para Kandinsky</p>',
      173,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-05]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 5 (carpeta de AAC).
Duración: PDF «2''53''''».
Instrumentación: partes reales.
PDF combinado «Score y partes» dividido por silla (score págs. 1-6; flauta 7-8, oboe 9-10, clarinete en Sib 11-12, trompa en Fa 13-14, fagot 15-16). Audio: «versión para quinteto de maderas y corno».
Archivos de la carpeta original no importados como particella/audio: Flores para Kandisky info.docx.
Carpeta original: https://drive.google.com/drive/folders/1sxumrIOCYaoJwHU-beif96SS0IS3l9oB',
      '1.1.1.1 - 1.0.0.0',
      'https://drive.google.com/drive/folders/1spXNApZo0rhYMQhi2M2mSS3YJ3QSxE_h',
      '[{"url":"https://drive.google.com/file/d/1GG59Na3hhQgTrUq5SbHHFX03xbr-bGaa/view?usp=drivesdk","name":"AUDIO - Flores para Kandinsky - Franzoi, L.mp3","label":"Flores para Kandinsky - Franzoi, L","drive_file_id":"1GG59Na3hhQgTrUq5SbHHFX03xbr-bGaa"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/1eEvTHiRuaibO1qSfNMyKsnG_6hxr_S5e/view?usp=drivesdk","description":"Clarinete - Flores para Kandinsky - Franzoi, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1srXeKL-wtBzczQGQyUpSO0Exa5v7zWJr/view?usp=drivesdk","description":"Corno - Flores para Kandinsky - Franzoi, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1OULcVvIM8L-rBtQgBbtKDlxpAp_cxgRj/view?usp=drivesdk","description":"Fagot - Flores para Kandinsky - Franzoi, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1LHxUdQB-hBtoLOovePISw9hMpJKfEWSD/view?usp=drivesdk","description":"Flauta - Flores para Kandinsky - Franzoi, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/1nzWr3Nn9qxJ6lY-eVbMmsTEPQ3i0XbNK/view?usp=drivesdk","description":"Oboe - Flores para Kandinsky - Franzoi, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1rWpeIuAVzOmiGyMDjgyMbGHFIG18WW1I/view?usp=drivesdk","description":"SCORE - Flores para Kandinsky - Franzoi, L.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-05 -> id %', _id_obra;
  END IF;

  -- ======== vientos-06 · REUTILIZA obra 3330 (Rodríguez, M. - La Verónica) ========
  -- REUTILIZA obra 3330: no se pisan link_drive, particellas ni audios existentes
  IF NOT EXISTS (SELECT 1 FROM obras WHERE id = 3330) THEN
    RAISE EXCEPTION 'Obra a reutilizar % no existe (vientos-06)', 3330;
  END IF;
  UPDATE obras SET
    observaciones = CASE
      WHEN position('Proviene del Ciclo de Cámara Nueva Música Argentina' IN coalesce(observaciones, '')) > 0 THEN observaciones
      WHEN coalesce(btrim(observaciones), '') = '' THEN 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)'
      ELSE observaciones || E'\n' || 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)'
    END,
    audios = CASE WHEN audios IS NULL OR audios = '[]'::jsonb THEN '[{"url":"https://drive.google.com/file/d/1kPtGkz-8PG4rkGyfrJ31DZmA7N69Px-8/view?usp=drivesdk","name":"AUDIO - La Verónica - Rodríguez, M.wav","label":"La Verónica - Rodríguez, M","drive_file_id":"1kPtGkz-8PG4rkGyfrJ31DZmA7N69Px-8"}]'::jsonb ELSE audios END
  WHERE id = 3330;

  -- ======== vientos-07 · Loudet, P. - Música incidental para un relato imaginario ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-07]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Loudet')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Pablo')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Loudet', 'Pablo') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Música incidental para un relato imaginario</p>',
      600,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-07]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 7 (carpeta de AAC).
Duración: PDF «10''».
Instrumentación: override.formacion.
Según la partitura: «para cuarteto de maderas» (flauta, oboe, clarinete en Sib, fagot). PDF combinado «Score y partes» dividido por silla (score págs. 2-20; partes págs. 22-29, 31-38, 40-47, 49-56; portadas excluidas). Tres movimientos (I, II, III) con un audio por movimiento.
Carpeta original: https://drive.google.com/drive/folders/1rM5pjjIcZosO4IdZsl6QeFbnuPthAQl3',
      '1.1.1.1 - 0.0.0.0',
      'https://drive.google.com/drive/folders/12LtB1DIjD5cBHNn5TyroSocPrtrTys9q',
      '[{"url":"https://drive.google.com/file/d/1X4DwhAjA2QMxhBxMKAh8pxjArXspdE8L/view?usp=drivesdk","name":"AUDIO - Musica incidental para un relato imaginario - I.mp3","label":"Musica incidental para un relato imaginario - I","drive_file_id":"1X4DwhAjA2QMxhBxMKAh8pxjArXspdE8L"},{"url":"https://drive.google.com/file/d/1_rWF5NI5lOGLbKSPwlsVSppMdXRe2zo1/view?usp=drivesdk","name":"AUDIO - Musica incidental para un relato imaginario - II.mp3","label":"Musica incidental para un relato imaginario - II","drive_file_id":"1_rWF5NI5lOGLbKSPwlsVSppMdXRe2zo1"},{"url":"https://drive.google.com/file/d/1dPv5N7gNT_5XNgbyGIfJsQW1YPKS2Gt2/view?usp=drivesdk","name":"AUDIO - Musica incidental para un relato imaginario - III.mp3","label":"Musica incidental para un relato imaginario - III","drive_file_id":"1dPv5N7gNT_5XNgbyGIfJsQW1YPKS2Gt2"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/1B986ddVLB_QJ9Rp0v_vQ7A7EOvK-FzeE/view?usp=drivesdk","description":"Clarinete - Música incidental para un relato imaginario - Loudet, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1TXRSziBKI3GmcCdgF1vCvevE9DxZGaja/view?usp=drivesdk","description":"Fagot - Música incidental para un relato imaginario - Loudet, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1dPNgCq0-b15woL7Ntfvk5SorOMPMr6RL/view?usp=drivesdk","description":"Flauta - Música incidental para un relato imaginario - Loudet, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/1eEsuvABuV1wkM088GqZ2xKCqoj5eAX-t/view?usp=drivesdk","description":"Oboe - Música incidental para un relato imaginario - Loudet, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1R3CyEz77enyyMAxrgOeAkUNoMOu0rypX/view?usp=drivesdk","description":"SCORE - Música incidental para un relato imaginario - Loudet, P.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-07 -> id %', _id_obra;
  END IF;

END $$;

-- Ciclo de Cámara Nueva Música Argentina — vientos
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Catálogo NMA (tabla ciclo_camara_nma_obras: id_obra, organico, instituciones text[], orden, material_estado, notas).
-- Requiere que las obras ya estén cargadas (seed *_<organico>.sql). Idempotente: INSERT … WHERE NOT EXISTS + UPDATE.

DO $$
DECLARE
  _id_obra bigint;
BEGIN
  -- vientos-01
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-01]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-01 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 1, 'completo', 'Admite movimientos sueltos'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 1, material_estado = 'completo', notas = 'Admite movimientos sueltos'
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-02
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE id = 3333;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-02 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 2, 'completo', 'Ficha: «11''+». Flauta, oboe, fagot y trompa · Obra preexistente reutilizada (obras.id 3333); no se copió la carpeta del PDF · Reutiliza la obra existente 3333'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 2, material_estado = 'completo', notas = 'Ficha: «11''+». Flauta, oboe, fagot y trompa · Obra preexistente reutilizada (obras.id 3333); no se copió la carpeta del PDF · Reutiliza la obra existente 3333'
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-03
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-03]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-03 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 3, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 3, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-04
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-04]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-04 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 4, 'completo', 'duracion_aproximada'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 4, material_estado = 'completo', notas = 'duracion_aproximada'
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-05
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-05]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-05 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 5, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 5, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-06
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE id = 3330;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-06 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 6, 'completo', 'Obra preexistente reutilizada (obras.id 3330); no se copió la carpeta del PDF · Reutiliza la obra existente 3330'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 6, material_estado = 'completo', notas = 'Obra preexistente reutilizada (obras.id 3330); no se copió la carpeta del PDF · Reutiliza la obra existente 3330'
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-07
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-07]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-07 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 7, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 7, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

END $$;
