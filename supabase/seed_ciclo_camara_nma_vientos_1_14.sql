-- Ciclo de Cámara Nueva Música Argentina — vientos, filas 1 a 14 (consolidado de lo aplicado en la BD linked)
-- Filas 2 y 6 reutilizan obras 3333 y 3330. El bloque final de reconciliación fija comentarios / link_youtube /
-- duración / catálogo con los valores finales aplicados (post-proceso de división de PDFs).
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Orgánico: vientos · 27 fila(s)
-- Idempotente: cada obra se identifica por el marcador «Ciclo Cámara NMA [id]» al comienzo de obras.comentarios.
-- El INSERT en ciclo_camara_nma_obras va al final de este archivo, o en el *_catalogo.sql hermano si la tabla no existía al generar.

-- !!! NO APLICAR (histórico). 2026-12-11: la fila vientos-10 (Picciuolo) ya NO crea la obra 3967: se sustituyó por obras.id 3329
-- «Cuatro piezas breves, Op. 21» (la 3967 se eliminó y la fila de catálogo apunta a 3329). Re-ejecutar este seed recrearía la 3967;
-- por eso el bloque aborta si la fila de vientos del catálogo ya apunta a 3329.

DO $$
DECLARE
  _id_obra bigint;
  _id_comp bigint;
BEGIN
  IF EXISTS (SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = 3329 AND organico = 'vientos') THEN
    RAISE EXCEPTION 'Seed histórico: vientos-10 se sustituyó por obras.id 3329 (la 3967 fue eliminada); no re-aplicar este archivo';
  END IF;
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

  -- ======== vientos-08 · Florit-Servetti, C. - Trío VII ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-08]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Florit Servetti')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Carlos')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Florit Servetti', 'Carlos') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Trío VII</p>',
      450,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-08]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 8 (carpeta de AAC).
Observación del PDF: Trío: flauta, oboe y clarinete
Duración: PDF «7''30''''».
Instrumentación: override.formacion.
PDF único «partitura + partes» dividido por silla en este lote (PDF escaneado; score págs. 1-19; flauta 20-25, oboe 26-31, clarinete 32-37).
Archivos de la carpeta original no importados como particella/audio: Florit-Servetti, Carlos -Trío VII--Cuartetto Fenix--.docx.
Carpeta original: https://drive.google.com/drive/folders/1SffaJ-BhPFA9a0AUSX9_xNwlwTnK1Q7h',
      '1.1.1.0 - 0.0.0.0',
      'https://drive.google.com/drive/folders/1kX_sncBS9F3dwnIBLF20IBcBn-n3WpJn',
      '[{"url":"https://drive.google.com/file/d/1hCkxszFnWIUFxTGWWILtxXUHP65mr-Lq/view?usp=drivesdk","name":"AUDIO - Trío VII - Florit-Servetti, C.mp3","label":"Trío VII - Florit-Servetti, C","drive_file_id":"1hCkxszFnWIUFxTGWWILtxXUHP65mr-Lq"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/1j4J6XD2i8T4X1FokalqSSvyug-SREAia/view?usp=drivesdk","description":"Clarinete - Trío VII - Florit-Servetti, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1Bt02MEAicNCvPUJbabXflKCP9rqifuhZ/view?usp=drivesdk","description":"Flauta - Trío VII - Florit-Servetti, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/14q_UrHomyixYIJQgGqHocmqFVLTHP0K-/view?usp=drivesdk","description":"Oboe - Trío VII - Florit-Servetti, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1-DwvHW4BV_QE5_gX_pVbddES2kZREfd1/view?usp=drivesdk","description":"SCORE - Trío VII - Florit-Servetti, C.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-08 -> id %', _id_obra;
  END IF;

  -- ======== vientos-09 · Florit-Servetti, C. - Sa Taula ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-09]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Florit Servetti')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Carlos')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Florit Servetti', 'Carlos') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Sa Taula</p>',
      260,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-09]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 9 (carpeta de AAC).
Duración: PDF «4''20''''».
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (PDF escaneado; score págs. 2-13; flauta 14-16, oboe 17-19, clarinete 20-22, fagot 23-25, corno 26-28).
Archivos de la carpeta original no importados como particella/audio: Florit Servetti -Sa Taula-5° de vientos--.docx.
Carpeta original: https://drive.google.com/drive/folders/1xGOsXvAcJAauX7U79wPaQXPe4vxCpERD',
      '1.1.1.1 - 1.0.0.0',
      'https://drive.google.com/drive/folders/1wS2_3plrTgBNWostEkeWjwHIw0CFqIWC',
      '[{"url":"https://drive.google.com/file/d/1HVM7f06bppfbweTm4IQfPzBAxKNANcNq/view?usp=drivesdk","name":"AUDIO - Sa Taula - Florit-Servetti, C.mp3","label":"Sa Taula - Florit-Servetti, C","drive_file_id":"1HVM7f06bppfbweTm4IQfPzBAxKNANcNq"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/1ze7YPGbA7GaI7WaENch4UFcgG8344P86/view?usp=drivesdk","description":"Clarinete - Sa Taula - Florit-Servetti, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1d-PNi3sq4i3-7D5nsrpiRNeuQcgxSlfd/view?usp=drivesdk","description":"Corno - Sa Taula - Florit-Servetti, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1s1LnP5MA_iuANLCTPBI20lk3RQRBzEyn/view?usp=drivesdk","description":"Fagot - Sa Taula - Florit-Servetti, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/19u0-YxJsSl_Dlxs5bhkb7-cuycQQUOkc/view?usp=drivesdk","description":"Flauta - Sa Taula - Florit-Servetti, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/1ysHwFCiiIrHDtizAYCt_S93i_Wb1JP59/view?usp=drivesdk","description":"Oboe - Sa Taula - Florit-Servetti, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1cnWOI4zf1hkdPvUV2ts5llw32N0Khtox/view?usp=drivesdk","description":"SCORE - Sa Taula - Florit-Servetti, C.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-09 -> id %', _id_obra;
  END IF;

  -- ======== vientos-10 · Picciuolo, A. - 4 piezas breves para quinteto de vientos ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-10]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Picciuolo')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Alberto Miguel')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Picciuolo', 'Alberto Miguel') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>4 piezas breves para quinteto de vientos</p>',
      420,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-10]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 10 (carpeta de AAC).
Duración: PDF «7''».
Instrumentación: partes reales.
El audio de la carpeta (2:59) corresponde solo a la «Pieza nro 4»; la duración cargada (7'') es la del PDF para las 4 piezas. PDF único «partitura + partes» dividido por silla en este lote (portada excluida; score págs. 2-19; flauta 20-25, oboe 26-31, clarinete 32-35, corno 36-40, fagot 41-45). link_youtube: video citado en la portada de la partitura («Partes I, II y III»; no incluye la pieza 4).
Carpeta original: https://drive.google.com/drive/folders/1SsnLTPfWZT0o_bKw5BGn7Y6oz1Uu1DIK',
      '1.1.1.1 - 1.0.0.0',
      'https://drive.google.com/drive/folders/1vOeYfLwYXf4DPO4CZejvNkKCJdE0vTEr',
      '[{"url":"https://drive.google.com/file/d/1_EuF_DE6elkqy2ql1ZnM7Xpr72akqVUb/view?usp=drivesdk","name":"AUDIO - 4 piezas breves para quinteto de vientos - Picciuolo, A.mp3","label":"4 piezas breves para quinteto de vientos - Picciuolo, A","drive_file_id":"1_EuF_DE6elkqy2ql1ZnM7Xpr72akqVUb"}]'::jsonb,
      'https://www.youtube.com/watch?v=FoZk0D31x1c'
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/1aWWnACndi_YEswBhKHP_0X8qWt2Z-Ps_/view?usp=drivesdk","description":"Clarinete - 4 piezas breves para quinteto de vientos - Picciuolo, A.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1ayXjyGDZk8t2EKYeXaGzAoA1FoKDD88G/view?usp=drivesdk","description":"Corno - 4 piezas breves para quinteto de vientos - Picciuolo, A.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1U6lHsuCaCBpAXHfmxmEoRCb0K7NhVzmN/view?usp=drivesdk","description":"Fagot - 4 piezas breves para quinteto de vientos - Picciuolo, A.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1KJvTBIt-kSvHAtNOOOid_0demjy_zQBt/view?usp=drivesdk","description":"Flauta - 4 piezas breves para quinteto de vientos - Picciuolo, A.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/11KLzM5fz6Dut0x7W1UleQWhmbYFBKkPG/view?usp=drivesdk","description":"Oboe - 4 piezas breves para quinteto de vientos - Picciuolo, A.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1ikOoXAjZlbhRsYvjsuHd523Ig90CFRPw/view?usp=drivesdk","description":"SCORE - 4 piezas breves para quinteto de vientos - Picciuolo, A.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-10 -> id %', _id_obra;
  END IF;

  -- ======== vientos-11 · Laviola, N. - Parque Nacional Los Alerces ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-11]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Laviola')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Nahuel')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Laviola', 'Nahuel') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Parque Nacional Los Alerces</p>',
      780,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-11]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 11 (carpeta de AAC).
Duración: PDF «13''».
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (score págs. 2-31; flauta 32-35, oboe 36-40, clarinete 41-46, fagot 47-51, corno 52-55). La carpeta trae además un acceso directo a un audio en streaming (.gdoc) que no se importa.
Archivos de la carpeta original no importados como particella/audio: audio en streaming.
Carpeta original: https://drive.google.com/drive/folders/12BIW5-7L2dxnh1uoa_fD_FnUowCTQBQj',
      '1.1.1.1 - 1.0.0.0',
      'https://drive.google.com/drive/folders/15RuPxwyotSLzEGDO74fV05-mhfCQSjog',
      '[{"url":"https://drive.google.com/file/d/1qbvPWBcXqRqXx4BLJ4wcD0qoxCFWABvX/view?usp=drivesdk","name":"AUDIO - Parque Nacional Los Alerces - Laviola, N.wav","label":"Parque Nacional Los Alerces - Laviola, N","drive_file_id":"1qbvPWBcXqRqXx4BLJ4wcD0qoxCFWABvX"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/11EswrtOxCitVCddaSgotshysb2bYu3Nj/view?usp=drivesdk","description":"Clarinete - Parque Nacional Los Alerces - Laviola, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1I1QYfznivzqHJxLM2p0MSX5TUPMAsKP7/view?usp=drivesdk","description":"Corno - Parque Nacional Los Alerces - Laviola, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/18Oji_RWYm_5hI_R6q92liyPpvd4_T6gL/view?usp=drivesdk","description":"Fagot - Parque Nacional Los Alerces - Laviola, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/14zRHp2BIKTwbk1jEaGDQx9UnNNa-ph4D/view?usp=drivesdk","description":"Flauta - Parque Nacional Los Alerces - Laviola, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/19ztxMQb7qXWHJXnh8UOPWgWWtXQKduq0/view?usp=drivesdk","description":"Oboe - Parque Nacional Los Alerces - Laviola, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1-O5oeDdYk6IMP2HidawK2BrBVUAYfPrP/view?usp=drivesdk","description":"SCORE - Parque Nacional Los Alerces - Laviola, N.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-11 -> id %', _id_obra;
  END IF;

  -- ======== vientos-12 · Figueroa Mañas, A.I. - Tangormación ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-12]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Figueroa Mañas')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Adriana Isabel')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Figueroa Mañas', 'Adriana Isabel') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Tangormación</p>',
      480,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-12]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 12 (archivo de AAC).
Duración: PDF «8''».
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (score págs. 1-16; fagot 17-22, clarinete 23-28, corno 29-34, flauta 35-40, oboe 41-46).
Carpeta original: https://drive.google.com/file/d/1zxGfH5sgjY41cP_ixdTibTxLy2QX5-5k/view',
      '1.1.1.1 - 1.0.0.0',
      'https://drive.google.com/drive/folders/1OEbp7af4_5ht1zargtUsSXJl8tsx_bO4',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete 1', '[{"url":"https://drive.google.com/file/d/1tIdxBFls2Nfb27VbLzr9XEQtSJ_camxm/view?usp=drivesdk","description":"Clarinete 1 - Tangormación - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '09', 'Corno 1', '[{"url":"https://drive.google.com/file/d/1YyS1zxjuRlVapWG6LeuoE2f19oNhdLrw/view?usp=drivesdk","description":"Corno 1 - Tangormación - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot 1', '[{"url":"https://drive.google.com/file/d/1Vh3-0eVv8yW_rqNfp1kn28lGIuBwrLDg/view?usp=drivesdk","description":"Fagot 1 - Tangormación - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta 1', '[{"url":"https://drive.google.com/file/d/1PdSpnPPp3AReWeR8tCGzlTxBP70wJEqf/view?usp=drivesdk","description":"Flauta 1 - Tangormación - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06', 'Oboe 1', '[{"url":"https://drive.google.com/file/d/1MtNbod8ZUlWqeOh_aUeShIXXv8TqeyOc/view?usp=drivesdk","description":"Oboe 1 - Tangormación - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1cm9gUP1D5LEAUZUf7Q-pCv7bM7yL4U2M/view?usp=drivesdk","description":"SCORE - Tangormación - Figueroa Mañas, A.I.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-12 -> id %', _id_obra;
  END IF;

  -- ======== vientos-13 · Figueroa Mañas, A.I. - Mixtures (poem for wind quintet) ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-13]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Figueroa Mañas')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Adriana Isabel')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Figueroa Mañas', 'Adriana Isabel') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Mixtures (poem for wind quintet)</p>',
      540,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-13]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 13 (archivo de AAC).
Duración: PDF «9''».
Instrumentación: formación por defecto (vientos), a confirmar.
Carpeta original: https://drive.google.com/file/d/1NxhLNsYIcHBNdXyn1yHwrVhMsWUPgcRd/view',
      '1.1.1.1 - 1.0.0.0',
      'https://drive.google.com/drive/folders/1bDEpJn3gqbVR1QqyxIKd8ouLlhqwmxnS',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1fxl6UhVTSVPJqdHEwIb5ZzXEN8tZz-4_/view?usp=drivesdk","description":"SCORE - Mixtures (poem for wind quintet) - Figueroa Mañas, A.I.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-13 -> id %', _id_obra;
  END IF;

  -- ======== vientos-14 · Gentile, M. - Otoño en casa ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-14]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Gentile')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Marisol')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Gentile', 'Marisol') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Otoño en casa</p>',
      420,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC) y Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-14]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 14 (archivo de FAC / AAC).
Duración: PDF «7''».
Instrumentación: formación por defecto (vientos), a confirmar.
Carpeta original: https://drive.google.com/file/d/17VHSJNsqEpgiKc_a_gEXkSWXCwvWnOwL/view',
      '1.1.1.1 - 1.0.0.0',
      'https://drive.google.com/drive/folders/1o7a-dazoNWbWRU9HdyKyHXfDS35FuacL',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1xJlJxt4fFi9KtElRqQHb3lp6m8Mm3T9D/view?usp=drivesdk","description":"SCORE - Otoño en casa - Gentile, M.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-14 -> id %', _id_obra;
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

  -- vientos-08
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-08]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-08 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 8, 'completo', 'Trío: flauta, oboe y clarinete'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 8, material_estado = 'completo', notas = 'Trío: flauta, oboe y clarinete'
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-09
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-09]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-09 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 9, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 9, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-10
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-10]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-10 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 10, 'completo', 'Duda con obras.id 3329 «Cuatro piezas breves, Op. 21» (Picciuolo, quinteto de vientos, 4:17): no se reutilizó porque el PDF no indica opus y la duración (7'') no coincide · El audio de la carpeta es solo la pieza n.º 4 (2''59'''')'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 10, material_estado = 'completo', notas = 'Duda con obras.id 3329 «Cuatro piezas breves, Op. 21» (Picciuolo, quinteto de vientos, 4:17): no se reutilizó porque el PDF no indica opus y la duración (7'') no coincide · El audio de la carpeta es solo la pieza n.º 4 (2''59'''')'
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-11
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-11]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-11 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 11, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 11, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-12
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-12]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-12 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 12, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 12, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-13
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-13]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-13 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 13, 'completo', 'Formación estándar asumida (sin evidencia en el PDF ni en los archivos)'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 13, material_estado = 'completo', notas = 'Formación estándar asumida (sin evidencia en el PDF ni en los archivos)'
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-14
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-14]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-14 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['FAC', 'AAC']::text[], 14, 'completo', 'Formación estándar asumida (sin evidencia en el PDF ni en los archivos)'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC', 'AAC']::text[], orden = 14, material_estado = 'completo', notas = 'Formación estándar asumida (sin evidencia en el PDF ni en los archivos)'
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

END $$;

-- ===== Reconciliación (valores finales aplicados en la BD) =====
-- Obra reutilizada 3333: audio faltante completado (no se pisan link_drive ni particellas)
UPDATE obras
SET audios = '[{"url":"https://drive.google.com/file/d/1oylgqsR2p4j0t5vsHxRMpbZ9UuSQ_thF/view?usp=drivesdk","name":"AUDIO - Llamazares - Cuarteto incaico - fl ob fg corno.mp3","label":"Llamazares - Cuarteto incaico - fl ob fg corno","drive_file_id":"1oylgqsR2p4j0t5vsHxRMpbZ9UuSQ_thF"}]'::jsonb
WHERE id = 3333 AND (audios IS NULL OR audios = '[]'::jsonb);

-- vientos-01
UPDATE obras SET comentarios = 'Ciclo Cámara NMA [vientos-01]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 1 (carpeta de AAC).
Observación del PDF: Admite movimientos sueltos
Duración: PDF «16''».
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (score págs. 1-17; flauta 18-25, oboe 27-35, clarinete 36-44, corno 45-51, fagot 52-59). Audio: 5 archivos .wma convertidos a mp3 con ffmpeg (el .wma original se conserva en la carpeta).
Archivos de la carpeta original no importados como particella/audio: Ezequiel Diz Quinteto de maderas.docx.
Carpeta original: https://drive.google.com/drive/folders/1jQ7lhlK9QLN5PCLNYmXt5X3M5_Ahy9PR', link_youtube = NULL, duracion_segundos = 960 WHERE id = 3960;
UPDATE ciclo_camara_nma_obras SET instituciones = '{AAC}'::text[], orden = 1, material_estado = 'completo', notas = 'Admite movimientos sueltos' WHERE id_obra = 3960 AND organico = 'vientos';
-- vientos-03
UPDATE obras SET comentarios = 'Ciclo Cámara NMA [vientos-03]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 3 (archivo de AAC).
Duración: PDF «10''».
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (score págs. 2-15; flauta 16-19, oboe 20-23, clarinete 24-27, fagot 28-31, corno 32-35).
Carpeta original: https://drive.google.com/file/d/1n5Du3yVtgMmP896jVcfBaEA0n47eGXhh/view', link_youtube = NULL, duracion_segundos = 600 WHERE id = 3961;
UPDATE ciclo_camara_nma_obras SET instituciones = '{AAC}'::text[], orden = 3, material_estado = 'completo', notas = NULL WHERE id_obra = 3961 AND organico = 'vientos';
-- vientos-04
UPDATE obras SET comentarios = 'Ciclo Cámara NMA [vientos-04]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 4 (archivo de AAC).
Duración: PDF «9'' ca.» (aproximada).
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (score págs. 2-32; flauta 33-39, oboe 40-46, clarinete 47-53, corno 54-60, fagot 61-67).
Carpeta original: https://drive.google.com/file/d/1p43y0Qd0T9fED6xpXF25vy5hwixInTCe/view', link_youtube = NULL, duracion_segundos = 540 WHERE id = 3962;
UPDATE ciclo_camara_nma_obras SET instituciones = '{AAC}'::text[], orden = 4, material_estado = 'completo', notas = 'duracion_aproximada' WHERE id_obra = 3962 AND organico = 'vientos';
-- vientos-05
UPDATE obras SET comentarios = 'Ciclo Cámara NMA [vientos-05]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 5 (carpeta de AAC).
Duración: PDF «2''53''''».
Instrumentación: partes reales.
PDF combinado «Score y partes» dividido por silla (score págs. 1-6; flauta 7-8, oboe 9-10, clarinete en Sib 11-12, trompa en Fa 13-14, fagot 15-16). Audio: «versión para quinteto de maderas y corno».
Archivos de la carpeta original no importados como particella/audio: Flores para Kandisky info.docx.
Carpeta original: https://drive.google.com/drive/folders/1sxumrIOCYaoJwHU-beif96SS0IS3l9oB', link_youtube = NULL, duracion_segundos = 173 WHERE id = 3963;
UPDATE ciclo_camara_nma_obras SET instituciones = '{AAC}'::text[], orden = 5, material_estado = 'completo', notas = NULL WHERE id_obra = 3963 AND organico = 'vientos';
-- vientos-07
UPDATE obras SET comentarios = 'Ciclo Cámara NMA [vientos-07]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 7 (carpeta de AAC).
Duración: PDF «10''».
Instrumentación: override.formacion.
Según la partitura: «para cuarteto de maderas» (flauta, oboe, clarinete en Sib, fagot). PDF combinado «Score y partes» dividido por silla (score págs. 2-20; partes págs. 22-29, 31-38, 40-47, 49-56; portadas excluidas). Tres movimientos (I, II, III) con un audio por movimiento.
Carpeta original: https://drive.google.com/drive/folders/1rM5pjjIcZosO4IdZsl6QeFbnuPthAQl3', link_youtube = NULL, duracion_segundos = 600 WHERE id = 3964;
UPDATE ciclo_camara_nma_obras SET instituciones = '{AAC}'::text[], orden = 7, material_estado = 'completo', notas = NULL WHERE id_obra = 3964 AND organico = 'vientos';
-- vientos-08
UPDATE obras SET comentarios = 'Ciclo Cámara NMA [vientos-08]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 8 (carpeta de AAC).
Observación del PDF: Trío: flauta, oboe y clarinete
Duración: PDF «7''30''''».
Instrumentación: override.formacion.
PDF único «partitura + partes» dividido por silla en este lote (PDF escaneado; score págs. 1-19; flauta 20-25, oboe 26-31, clarinete 32-37).
Archivos de la carpeta original no importados como particella/audio: Florit-Servetti, Carlos -Trío VII--Cuartetto Fenix--.docx.
Carpeta original: https://drive.google.com/drive/folders/1SffaJ-BhPFA9a0AUSX9_xNwlwTnK1Q7h', link_youtube = NULL, duracion_segundos = 450 WHERE id = 3965;
UPDATE ciclo_camara_nma_obras SET instituciones = '{AAC}'::text[], orden = 8, material_estado = 'completo', notas = 'Trío: flauta, oboe y clarinete' WHERE id_obra = 3965 AND organico = 'vientos';
-- vientos-09
UPDATE obras SET comentarios = 'Ciclo Cámara NMA [vientos-09]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 9 (carpeta de AAC).
Duración: PDF «4''20''''».
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (PDF escaneado; score págs. 2-13; flauta 14-16, oboe 17-19, clarinete 20-22, fagot 23-25, corno 26-28).
Archivos de la carpeta original no importados como particella/audio: Florit Servetti -Sa Taula-5° de vientos--.docx.
Carpeta original: https://drive.google.com/drive/folders/1xGOsXvAcJAauX7U79wPaQXPe4vxCpERD', link_youtube = NULL, duracion_segundos = 260 WHERE id = 3966;
UPDATE ciclo_camara_nma_obras SET instituciones = '{AAC}'::text[], orden = 9, material_estado = 'completo', notas = NULL WHERE id_obra = 3966 AND organico = 'vientos';
-- vientos-10
UPDATE obras SET comentarios = 'Ciclo Cámara NMA [vientos-10]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 10 (carpeta de AAC).
Duración: PDF «7''».
Instrumentación: partes reales.
El audio de la carpeta (2:59) corresponde solo a la «Pieza nro 4»; la duración cargada (7'') es la del PDF para las 4 piezas. PDF único «partitura + partes» dividido por silla en este lote (portada excluida; score págs. 2-19; flauta 20-25, oboe 26-31, clarinete 32-35, corno 36-40, fagot 41-45). link_youtube: video citado en la portada de la partitura («Partes I, II y III»; no incluye la pieza 4).
Carpeta original: https://drive.google.com/drive/folders/1SsnLTPfWZT0o_bKw5BGn7Y6oz1Uu1DIK', link_youtube = 'https://www.youtube.com/watch?v=FoZk0D31x1c', duracion_segundos = 420 WHERE id = 3967;
UPDATE ciclo_camara_nma_obras SET instituciones = '{AAC}'::text[], orden = 10, material_estado = 'completo', notas = 'Duda con obras.id 3329 «Cuatro piezas breves, Op. 21» (Picciuolo, quinteto de vientos, 4:17): no se reutilizó porque el PDF no indica opus y la duración (7'') no coincide · El audio de la carpeta es solo la pieza n.º 4 (2''59'''')' WHERE id_obra = 3967 AND organico = 'vientos';
-- vientos-11
UPDATE obras SET comentarios = 'Ciclo Cámara NMA [vientos-11]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 11 (carpeta de AAC).
Duración: PDF «13''».
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (score págs. 2-31; flauta 32-35, oboe 36-40, clarinete 41-46, fagot 47-51, corno 52-55). La carpeta trae además un acceso directo a un audio en streaming (.gdoc) que no se importa.
Archivos de la carpeta original no importados como particella/audio: audio en streaming.
Carpeta original: https://drive.google.com/drive/folders/12BIW5-7L2dxnh1uoa_fD_FnUowCTQBQj', link_youtube = NULL, duracion_segundos = 780 WHERE id = 3968;
UPDATE ciclo_camara_nma_obras SET instituciones = '{AAC}'::text[], orden = 11, material_estado = 'completo', notas = NULL WHERE id_obra = 3968 AND organico = 'vientos';
-- vientos-12
UPDATE obras SET comentarios = 'Ciclo Cámara NMA [vientos-12]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 12 (archivo de AAC).
Duración: PDF «8''».
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (score págs. 1-16; fagot 17-22, clarinete 23-28, corno 29-34, flauta 35-40, oboe 41-46).
Carpeta original: https://drive.google.com/file/d/1zxGfH5sgjY41cP_ixdTibTxLy2QX5-5k/view', link_youtube = NULL, duracion_segundos = 480 WHERE id = 3969;
UPDATE ciclo_camara_nma_obras SET instituciones = '{AAC}'::text[], orden = 12, material_estado = 'completo', notas = NULL WHERE id_obra = 3969 AND organico = 'vientos';
-- vientos-13
UPDATE obras SET comentarios = 'Ciclo Cámara NMA [vientos-13]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 13 (archivo de AAC).
Duración: PDF «9''».
Instrumentación: formación por defecto (vientos), a confirmar.
Carpeta original: https://drive.google.com/file/d/1NxhLNsYIcHBNdXyn1yHwrVhMsWUPgcRd/view', link_youtube = NULL, duracion_segundos = 540 WHERE id = 3970;
UPDATE ciclo_camara_nma_obras SET instituciones = '{AAC}'::text[], orden = 13, material_estado = 'completo', notas = 'Formación tomada de la partitura · PDF único con la partitura general (sin partes separadas): queda como SCORE' WHERE id_obra = 3970 AND organico = 'vientos';
-- vientos-14
UPDATE obras SET comentarios = 'Ciclo Cámara NMA [vientos-14]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 14 (archivo de FAC / AAC).
Duración: PDF «7''».
Instrumentación: formación por defecto (vientos), a confirmar.
Carpeta original: https://drive.google.com/file/d/17VHSJNsqEpgiKc_a_gEXkSWXCwvWnOwL/view', link_youtube = NULL, duracion_segundos = 420 WHERE id = 3971;
UPDATE ciclo_camara_nma_obras SET instituciones = '{FAC,AAC}'::text[], orden = 14, material_estado = 'completo', notas = 'Formación tomada de la partitura · PDF único con la partitura general (sin partes separadas): queda como SCORE' WHERE id_obra = 3971 AND organico = 'vientos';
