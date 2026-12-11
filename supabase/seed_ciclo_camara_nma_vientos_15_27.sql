-- Ciclo de Cámara Nueva Música Argentina — vientos, filas 15 a 27 (consolidado de lo aplicado en BD linked)
-- Obras 3972..3984 (comentarios «Ciclo Cámara NMA [vientos-15]» … «[vientos-27]»); filas en ciclo_camara_nma_obras (organico 'vientos', orden 15..27).
-- Generado por scripts/process-ciclo-camara-nma.mjs (--no-copy) y ajustado: notas de catálogo de 15, 16, 18 y 24 alineadas con la BD.
-- Carpetas ya archivadas en H:\Mi unidad\Archivo General OFRN\VIENTOS\MADERAS (id de Drive conservado).
-- Idempotente: cada obra se identifica por el marcador al comienzo de obras.comentarios; el catálogo usa INSERT … WHERE NOT EXISTS + UPDATE.
-- Las filas 1 a 14 las carga otro seed (supabase/seed_ciclo_camara_nma_vientos.sql).

-- Ciclo de Cámara Nueva Música Argentina — vientos
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Orgánico: vientos · 27 fila(s)
-- Idempotente: cada obra se identifica por el marcador «Ciclo Cámara NMA [id]» al comienzo de obras.comentarios.
-- El INSERT en ciclo_camara_nma_obras va al final de este archivo, o en el *_catalogo.sql hermano si la tabla no existía al generar.

DO $$
DECLARE
  _id_obra bigint;
  _id_comp bigint;
BEGIN
  -- ======== vientos-15 · Gentile, M. - Tres por tres ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-15]') LIMIT 1;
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
      '<p>Tres por tres</p>',
      NULL,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-15]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 15 (archivo de AAC).
Observación del PDF: Trío: flauta, clarinete y saxo alto (saxo reemplazable por corno)
Duración: PDF «sin dato».
Instrumentación: override.formacion.
Saxo alto reemplazable por corno. El PDF trae solo la partitura (sin partes por instrumento): queda como SCORE.
Carpeta original: https://drive.google.com/file/d/1SPyDNjqzp7VTGvSqSJ6zbYIlw4L9uGiP/view',
      '1.0.1.0 - 0.0.0.0 + Saxofón',
      'https://drive.google.com/drive/folders/1BW32biPSeLyxp304YXM6SIgsq_jy2gWy',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1NO0jdE_caqMjTu5Qsoz5PeNRZT1jy_6u/view?usp=drivesdk","description":"SCORE - Tres por tres - Gentile, M.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-15 -> id %', _id_obra;
  END IF;

  -- ======== vientos-16 · Gentile, M. - Música a tres ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-16]') LIMIT 1;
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
      '<p>Música a tres</p>',
      409,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      'Ciclo Cámara NMA [vientos-16]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 16 (carpeta de FAC).
Observación del PDF: Trío: flauta (y flauta en sol), oboe y clarinete
Duración: PDF «6''49'''' (audio)»; valor cargado según pdf (tomada del audio de la carpeta).
Instrumentación: override.formacion.
El PDF trae solo la partitura (sin partes por instrumento): queda como SCORE.
Carpeta original: https://drive.google.com/drive/folders/1qQydbPclDsklp3xg8dLAevNu2obMC5p-',
      '1.1.1.0 - 0.0.0.0',
      'https://drive.google.com/drive/folders/1ObBWkIsJHpUetZr-LcKXQoM8eHr00cXh',
      '[{"url":"https://drive.google.com/file/d/1kAF9jCkrdMi8BAkxDOSA2P2cJM7mj61I/view?usp=drivesdk","name":"AUDIO - Música a tres - Gentile, M.mp3","label":"Música a tres - Gentile, M","drive_file_id":"1kAF9jCkrdMi8BAkxDOSA2P2cJM7mj61I"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/11VKPwsZRKbpLpOj8M465MT6PQbeOPTuY/view?usp=drivesdk","description":"SCORE - Música a tres - Gentile, M.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-16 -> id %', _id_obra;
  END IF;

  -- ======== vientos-17 · Romanelli, F. - Grooving in a Dorian Wooden Beat Box ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-17]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Romanelli')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Flavio')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Romanelli', 'Flavio') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Grooving in a Dorian Wooden Beat Box</p>',
      300,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-17]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 17 (carpeta de AAC).
Observación del PDF: Cuarteto: flauta, oboe, clarinete y fagot
Duración: PDF «5'' aprox.» (aproximada).
Instrumentación: override.formacion.
PDF único «partitura + partes» dividido por silla en este lote (score págs. 2-12; flauta 13-15, oboe 16-18, clarinete 19-21, fagot 22-24). La carpeta trae un acceso directo «Audio» (.gdoc) que no se importa.
Archivos de la carpeta original no importados como particella/audio: Audio.
Carpeta original: https://drive.google.com/drive/folders/1w292P_jcCCrW4wrTAOo3m9J31J8Q77R8',
      '1.1.1.1 - 0.0.0.0',
      'https://drive.google.com/drive/folders/1VKThRGI11LVmeqhdKbjCuDNimS3uFjxJ',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/1Kf04ymQyHs27FnvoxzTZhJbnME37v2mE/view?usp=drivesdk","description":"Clarinete - Grooving in a Dorian Wooden Beat Box - Romanelli, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1wMJIoPc3ltGVhMkXKaiNPvBVpzg9y7OZ/view?usp=drivesdk","description":"Fagot - Grooving in a Dorian Wooden Beat Box - Romanelli, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1CqxGhoiHJgYo7ri-DlUr3TWY7DQKCq6Q/view?usp=drivesdk","description":"Flauta - Grooving in a Dorian Wooden Beat Box - Romanelli, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/1SUoD1x4_3WOQEB1RR__Ps0BOuhXcBR9Z/view?usp=drivesdk","description":"Oboe - Grooving in a Dorian Wooden Beat Box - Romanelli, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1-buKQSGOylEiJxyfrdOydKEeP_vT1lC6/view?usp=drivesdk","description":"SCORE - Grooving in a Dorian Wooden Beat Box - Romanelli, F.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-17 -> id %', _id_obra;
  END IF;

  -- ======== vientos-18 · Tellechea, T. - Danzas mínimas ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-18]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Tellechea')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Tomás')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Tellechea', 'Tomás') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Danzas mínimas</p>',
      360,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-18]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 18 (carpeta de AAC).
Duración: PDF «6''».
Instrumentación: formación por defecto (vientos), a confirmar.
El link de YouTube sale del archivo «Audio en youtube» incluido en la carpeta original. El PDF trae solo la partitura (sin partes por instrumento): queda como SCORE.
Archivos de la carpeta original no importados como particella/audio: Audio en youtube httpsyoutu.be6-zhS.txt.
Carpeta original: https://drive.google.com/drive/folders/18eVH-uqAjqEMSb4dgbzorj4wW3H4oJ9X',
      '1.1.1.1 - 1.0.0.0',
      'https://drive.google.com/drive/folders/1lfBXS_EqSjOzMeh1Bix3j9vkH5mY_sKr',
      '[]'::jsonb,
      'https://youtu.be/6-zhSHMH_LA'
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1Awc3UmhgLxT3FVqdvgl7VT5agclV-UcP/view?usp=drivesdk","description":"SCORE - Danzas mínimas - Tellechea, T.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-18 -> id %', _id_obra;
  END IF;

  -- ======== vientos-19 · Mantiñán, L. - Rapsodia negra ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-19]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Mantiñán')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Leandro')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Mantiñán', 'Leandro') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Rapsodia negra</p>',
      570,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-19]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 19 (carpeta de AAC).
Duración: PDF «9''30''''».
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (PDF escaneado; score págs. 1-28; flauta 30-33, oboe 34-37, clarinete 38-40, fagot 41-43, corno 44-46).
Carpeta original: https://drive.google.com/drive/folders/1J7WLTarDQBz_TPtGIPaBG3_IytYOBWBO',
      '1.1.1.1 - 1.0.0.0',
      'https://drive.google.com/drive/folders/1CnNhWXctKV_H-vsk_5fVFCThAStKIDcL',
      '[{"url":"https://drive.google.com/file/d/10p1NagAk67UTeu9Lpr58FVD4PeQ1yziP/view?usp=drivesdk","name":"AUDIO - Rapsodia negra - Mantiñán, L.mp3","label":"Rapsodia negra - Mantiñán, L","drive_file_id":"10p1NagAk67UTeu9Lpr58FVD4PeQ1yziP"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/14Tt8PEvGXvtiJRxSyBhOfBIa5Q6oJ1Yz/view?usp=drivesdk","description":"Clarinete - Rapsodia negra - Mantiñán, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1OT9z-GIIP5wK06JRYwLsKDY3WE3HldWa/view?usp=drivesdk","description":"Corno - Rapsodia negra - Mantiñán, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1SnZJ_rqvKjqv7es2wF7tMoTgy_JTWh2t/view?usp=drivesdk","description":"Fagot - Rapsodia negra - Mantiñán, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1cxZYHFI404-1Vm3dgiWecSVSnHlQDSrh/view?usp=drivesdk","description":"Flauta - Rapsodia negra - Mantiñán, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/1MScpnqR_PZV6jn61TG7OY-O1gKcSFIno/view?usp=drivesdk","description":"Oboe - Rapsodia negra - Mantiñán, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1_p8Y4NcWi_6R4y_FRUilzdqMKs3OcnL6/view?usp=drivesdk","description":"SCORE - Rapsodia negra - Mantiñán, L.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-19 -> id %', _id_obra;
  END IF;

  -- ======== vientos-20 · Lerman, F. - Quinteto NOA (versión para vientos) ========
  -- POSIBLE DUPLICADO: obra 3064 «Quinteto NOA» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-20]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Lerman')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Fernando')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Lerman', 'Fernando') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Quinteto NOA (versión para vientos)</p>',
      NULL,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-20]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 20 (archivo de AAC).
Duración: PDF «sin dato».
Instrumentación: partes reales.
Versión para quinteto de vientos. Distinta de la versión para metales (metales-01; en la BD es la obra 3064, que tiene partes de 2 trompetas, corno, trombón y tuba). PDF único «partitura + partes» dividido por silla en este lote: el PDF está ordenado por movimiento (score + partes de I, II y III); SCORE = págs. 1-11, 22-27 y 37-47; cada parte une sus tres movimientos.
Carpeta original: https://drive.google.com/file/d/109uyFlQ85E_lBvF_XR4sjbEq_p1EBK3G/view',
      '1.1.1.1 - 1.0.0.0',
      'https://drive.google.com/drive/folders/1kRRjVEHzZPg6ba4uX3hFMMiDL0ciKkld',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/1jd7Nu1D9hJCqbaUxVD3-lqC1EOdm3klO/view?usp=drivesdk","description":"Clarinete - Quinteto NOA - Lerman, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1g_XjngBXBoZyvUk2frkO8Wc_5BBerUjm/view?usp=drivesdk","description":"Corno - Quinteto NOA - Lerman, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1oUTsWyXgPq-ASIpMxgJ614GipevZwvXK/view?usp=drivesdk","description":"Fagot - Quinteto NOA - Lerman, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1yAys7BSG4_JbXsq2Ueg0pwIqGcEBETN9/view?usp=drivesdk","description":"Flauta - Quinteto NOA - Lerman, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/1injc8mgGYoMRGCo_Nhyi9fMvH3_FgDwS/view?usp=drivesdk","description":"Oboe - Quinteto NOA - Lerman, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/14piBuQSwxd2WsWs8OfSqm-t_61R_OiDg/view?usp=drivesdk","description":"SCORE - Quinteto NOA - Lerman, F.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-20 -> id %', _id_obra;
  END IF;

  -- ======== vientos-21 · Adamo, G. - Quinteto de vientos, Op. 57 ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-21]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Adamo')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Gabriel')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Adamo', 'Gabriel') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Quinteto de vientos, Op. 57</p>',
      400,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-21]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 21 (carpeta de AAC).
Observación del PDF: Suma de los 3 movimientos: 2''20'''', 2''10'''' y 2''10''''
Duración: PDF «6''40'''' ca.» (aproximada).
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (portada y hoja de instrumentación excluidas; score págs. 3-12; flauta 13-15, oboe 16-18, clarinete en Sib 19-21, trompa en Fa 22-24, fagot 25-27).
Carpeta original: https://drive.google.com/drive/folders/12lhxvYt5fJ3K2KPLZdy0AfW8WRniBVNV',
      '1.1.1.1 - 1.0.0.0',
      'https://drive.google.com/drive/folders/1mbfaH1ctqzjWdujq5fBvktYTZuLja8Ti',
      '[{"url":"https://drive.google.com/file/d/1Z3v1keEDlDYxMlqlYGIeMvkWPIjGLyo6/view?usp=drivesdk","name":"AUDIO - 1-Quinteto-de-Vientos-Op.57 MP3.mp3","label":"1-Quinteto-de-Vientos-Op.57 MP3","drive_file_id":"1Z3v1keEDlDYxMlqlYGIeMvkWPIjGLyo6"},{"url":"https://drive.google.com/file/d/1WwxQ9vSC1Nv4ruKNXnabrAp3_1aSwUlz/view?usp=drivesdk","name":"AUDIO - 2-Quinteto-de-Vientos-Op.57 MP3.mp3","label":"2-Quinteto-de-Vientos-Op.57 MP3","drive_file_id":"1WwxQ9vSC1Nv4ruKNXnabrAp3_1aSwUlz"},{"url":"https://drive.google.com/file/d/1DkbSqdOntJ9uQE96E0sBvCTfQROWPduQ/view?usp=drivesdk","name":"AUDIO - 3-Quinteto-de-Vientos-Op.57 MP3.mp3","label":"3-Quinteto-de-Vientos-Op.57 MP3","drive_file_id":"1DkbSqdOntJ9uQE96E0sBvCTfQROWPduQ"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/1Ni5kw0hA0irwtrUCnNAnT3vUoa85yrZY/view?usp=drivesdk","description":"Clarinete - Quinteto de vientos - op.57 - Adamo, G.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1br1mfxDXvGMHshaz0gjH07QcsrRakvhm/view?usp=drivesdk","description":"Corno - Quinteto de vientos - op.57 - Adamo, G.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1actiy1Jr5KPvNtjTL1IKrpV8RPQvYIvt/view?usp=drivesdk","description":"Fagot - Quinteto de vientos - op.57 - Adamo, G.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1pYtJ7XP2mWKW4vzSmHNMcE-72Z47OzxN/view?usp=drivesdk","description":"Flauta - Quinteto de vientos - op.57 - Adamo, G.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/1Zilo7QaSXvteHJko7qOglzSf8R-LWRjg/view?usp=drivesdk","description":"Oboe - Quinteto de vientos - op.57 - Adamo, G.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1ReXwe3ctyYdKx2kBl0ibbCUMYu7ZDBeI/view?usp=drivesdk","description":"SCORE - Quinteto de vientos - op.57 - Adamo, G.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-21 -> id %', _id_obra;
  END IF;

  -- ======== vientos-22 · Otero, L. - Fuga a los 4 vientos ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-22]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Otero')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Laura')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Otero', 'Laura') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Fuga a los 4 vientos</p>',
      180,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      'Ciclo Cámara NMA [vientos-22]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 22 (carpeta de FAC).
Duración: PDF «3''».
Instrumentación: override.formacion.
PDF único «partitura + partes» dividido por silla en este lote (score págs. 1-5; flauta 6-7, oboe 8-9, clarinete en Sib 10-11, fagot 12-13).
Carpeta original: https://drive.google.com/drive/folders/1heAX-O02nOL5EgBbBzCPUT-c1F4WuMYo',
      '1.1.1.1 - 0.0.0.0',
      'https://drive.google.com/drive/folders/1yYxjLEe48spXWcBiwQUw-dPRy-Y6iQkl',
      '[{"url":"https://drive.google.com/file/d/1IuwDJqZzDKhy4F7H8fkWMQTaGr3cr9UQ/view?usp=drivesdk","name":"AUDIO - Fuga a los 4 vientos - Otero, L.mp3","label":"Fuga a los 4 vientos - Otero, L","drive_file_id":"1IuwDJqZzDKhy4F7H8fkWMQTaGr3cr9UQ"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/1mPqvmQgDHuqPy8xix_7hW9nRJxjMdyq2/view?usp=drivesdk","description":"Clarinete - Fuga a los 4 vientos - Otero, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1VPpatSb-ddENHN9iNF2XQhhD_lEDdXAX/view?usp=drivesdk","description":"Fagot - Fuga a los 4 vientos - Otero, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1ONIA2r8z5DiexzH3A8BL9fYQYO-RNmh1/view?usp=drivesdk","description":"Flauta - Fuga a los 4 vientos - Otero, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/13NTKZvvBYMymhgXAVQVupDY-5LGXYDKE/view?usp=drivesdk","description":"Oboe - Fuga a los 4 vientos - Otero, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1g0A_hujVdF7xrVvhJsQihcgkktx41n0L/view?usp=drivesdk","description":"SCORE - Fuga a los 4 vientos - Otero, L.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-22 -> id %', _id_obra;
  END IF;

  -- ======== vientos-23 · Fiorentino, C. - Quinteto ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-23]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Fiorentino')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Cecilia')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Fiorentino', 'Cecilia') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Quinteto</p>',
      NULL,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      'Ciclo Cámara NMA [vientos-23]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 23 (carpeta de FAC).
Duración: PDF «sin dato».
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (score págs. 3-37, 5 movimientos; flauta 38-44, oboe 45-51, clarinete 52-59, fagot 60-65, trompa en Fa 66-71). Sin audio ni duración en el PDF.
Carpeta original: https://drive.google.com/drive/folders/1BCwTdlqo8G3Clrbb_3t9w1NqchCi69T8',
      '1.1.1.1 - 1.0.0.0',
      'https://drive.google.com/drive/folders/1syrPi8j7ire6xHxzDDDXybPj3h3Gjt2C',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/1h66kbHofHlBW7u7QUbkBA63Zhfa-RXKm/view?usp=drivesdk","description":"Clarinete - Quinteto - Fiorentino, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1AsuETvaxcMlZpf0A2jWmuzfexv3YmqUP/view?usp=drivesdk","description":"Corno - Quinteto - Fiorentino, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1GYgi4ey6b4EwcICk2ZRQWS88GLk2F9bS/view?usp=drivesdk","description":"Fagot - Quinteto - Fiorentino, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1Lefn9xjvXUtj4OcrspUcLABKdN2vnMPm/view?usp=drivesdk","description":"Flauta - Quinteto - Fiorentino, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/1MJ3YbpGTzenuDs57RfPgBvUx0CoQRFEc/view?usp=drivesdk","description":"Oboe - Quinteto - Fiorentino, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1RtvTKkXrlL49JbzXlP4VUOuqWlDn8tkD/view?usp=drivesdk","description":"SCORE - Quinteto - Fiorentino, C.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-23 -> id %', _id_obra;
  END IF;

  -- ======== vientos-24 · Bologna, N. - Cosmopolita ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-24]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Bologna')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Nora')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Bologna', 'Nora') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Cosmopolita</p>',
      260,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      'Ciclo Cámara NMA [vientos-24]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 24 (carpeta de FAC).
Observación del PDF: Cuarteto de maderas (fl, ob, cl, fg)
Duración: PDF «4''20''''».
Instrumentación: override.formacion.
La duración del PDF (4''20'''') difiere del audio de la carpeta (6:54); se cargó la del PDF. PDF único «partitura + partes» dividido por silla en este lote: el «PDF_merged» repetía el material (partitura 1-16 y partes 17-31 se repiten en 32-65, con la parte de fagot duplicada y sin fagot en la segunda copia); se usó la primera copia (score 1-16; flauta 17-19, clarinete en Sib 20-22, corno inglés 23-25, fagot 26-28; páginas 29-65 descartadas por duplicadas).
Carpeta original: https://drive.google.com/drive/folders/11V8l64JwJwgB75Bqv9J3D4ZWrV8x89Wg',
      '1.1.1.1 - 0.0.0.0',
      'https://drive.google.com/drive/folders/1OD4ugCbcqCdaTJ3pk_48stHT3TvIcntp',
      '[{"url":"https://drive.google.com/file/d/1OfzWKUhdIIYX5-f5B1DrT4R6ZGJozzqx/view?usp=drivesdk","name":"AUDIO - Cosmopolita - Bologna, N.mp3","label":"Cosmopolita - Bologna, N","drive_file_id":"1OfzWKUhdIIYX5-f5B1DrT4R6ZGJozzqx"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/17CYycYzKFR0lxO_xYg-EmT5AEzNWlMfM/view?usp=drivesdk","description":"Clarinete - Cosmopolita - Bologna, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/181T3pyu9f4e4qVUibSsHsbyEMS3Yd3Bi/view?usp=drivesdk","description":"Fagot - Cosmopolita - Bologna, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1q20ClCpeUSguuPv0AfC40CqkTYRG3dKo/view?usp=drivesdk","description":"Flauta - Cosmopolita - Bologna, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1GcLcOARU96DqHle7Hod7EjD-7yliyi7d/view?usp=drivesdk","description":"SCORE - Cosmopolita - Bologna, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06a-b', 'Corno Inglés', '[{"url":"https://drive.google.com/file/d/1fcmuhGFAU0Eh5qgk99TuVrBD8sacswOs/view?usp=drivesdk","description":"Corno Inglés - Cosmopolita - Bologna, N.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-24 -> id %', _id_obra;
  END IF;

  -- ======== vientos-25 · Oliva, T. - Quinteto de vientos ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-25]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Oliva')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Tito')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Oliva', 'Tito') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Quinteto de vientos</p>',
      311,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-25]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 25 (carpeta de AAC).
Observación del PDF: Estaba guardada en la carpeta de metales
Duración: PDF «5''11''''».
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (score págs. 2-16; flauta 17-19, oboe 20-22, clarinete 23-25, corno 26-28, fagot 29-31). Estaba guardada en la carpeta de metales: es de quinteto de vientos.
Carpeta original: https://drive.google.com/drive/folders/1IosukEL8Ya5sG-yFa_tmNYbj6-9dmyW-',
      '1.1.1.1 - 1.0.0.0',
      'https://drive.google.com/drive/folders/1ZRKALo5NvrVfWaHSglFpTqcdtBp3q5MX',
      '[{"url":"https://drive.google.com/file/d/1Fj6pND_mGh3Xs7C6xEu7acujvTY9tHIp/view?usp=drivesdk","name":"AUDIO - Quinteto de vientos - Oliva, T.mp3","label":"Quinteto de vientos - Oliva, T","drive_file_id":"1Fj6pND_mGh3Xs7C6xEu7acujvTY9tHIp"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/1M8qfGeX4jNSKfsBM4uDOCvWsM58QmPzQ/view?usp=drivesdk","description":"Clarinete - Quinteto de vientos - Oliva, T.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1Tpioapvwci06kTXZvVwGhJvnLsxqXDdd/view?usp=drivesdk","description":"Corno - Quinteto de vientos - Oliva, T.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1yJJ_-nPlVqSD8H3oZ3YSNY2D40dnOg-f/view?usp=drivesdk","description":"Fagot - Quinteto de vientos - Oliva, T.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1zw6B6sh7TlsfdthNexkxJY6IwBzK1PiA/view?usp=drivesdk","description":"Flauta - Quinteto de vientos - Oliva, T.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/1EEJv0gy85fX72m2mVVFunDOlFKGoPx66/view?usp=drivesdk","description":"Oboe - Quinteto de vientos - Oliva, T.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1LI3CS56dh8Siru4bTS4xOBVomwA8f2Pu/view?usp=drivesdk","description":"SCORE - Quinteto de vientos - Oliva, T.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-25 -> id %', _id_obra;
  END IF;

  -- ======== vientos-26 · Casarin, J. - TR3S ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-26]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Casarin')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Julieta')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Casarin', 'Julieta') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>TR3S</p>',
      210,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      'Ciclo Cámara NMA [vientos-26]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 26 (carpeta de FAC).
Observación del PDF: Para cuarteto de vientos
Duración: PDF «3''30''''».
Instrumentación: override.formacion.
PDF combinado «Cuarteto de vientos. TR3S» dividido por silla (partitura + flauta, oboe, clarinete en Sib y fagot).
Carpeta original: https://drive.google.com/drive/folders/1939p5T-prDeojLZvIeztMBqLSZ2WvDiA',
      '1.1.1.1 - 0.0.0.0',
      'https://drive.google.com/drive/folders/1rgUDGtKeDZ73yq4HA-HZ6jEU55PiiL21',
      '[{"url":"https://drive.google.com/file/d/1tHUSEc4Xq8pyk3yiMHAtjgC6smwkgd99/view?usp=drivesdk","name":"AUDIO - TR3S - Casarin, J.wav","label":"TR3S - Casarin, J","drive_file_id":"1tHUSEc4Xq8pyk3yiMHAtjgC6smwkgd99"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/1rNzZ6KiaXNqVqVYLO-DdBVppyBPy-xd3/view?usp=drivesdk","description":"Clarinete - TR3S - Casarin, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/12CYuSDqGe32mATAGcWwMfPsszwjQoWfD/view?usp=drivesdk","description":"Fagot - TR3S - Casarin, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1SuZNasxUYm-8MSdbv4F-TxUpziOxC66J/view?usp=drivesdk","description":"Flauta - TR3S - Casarin, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/1EZKTnmZIuN4IuRQtGcjE5YkVpN1ZX4bY/view?usp=drivesdk","description":"Oboe - TR3S - Casarin, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1KuQiWA7kvw-gmOiWYmy408DdjFGsVB4L/view?usp=drivesdk","description":"SCORE - TR3S - Casarin, J.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-26 -> id %', _id_obra;
  END IF;

  -- ======== vientos-27 · Perazzo, G. - Suite de danzas para quinteto de vientos ========
  -- SIN MATERIAL: la carpeta no trae PDF utilizable
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-27]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Perazzo')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Georgina')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Perazzo', 'Georgina') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Suite de danzas para quinteto de vientos</p>',
      817,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [vientos-27]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», vientos n.º 27 (carpeta de AAC).
Observación del PDF: En la carpeta solo hay parte de flauta y audio
Duración: PDF «sin dato»; valor cargado según audio ffprobe.
Instrumentación: formación por defecto (vientos), a confirmar.
En la carpeta solo hay parte de flauta y audio (no hay partitura ni resto de partes).
Carpeta original: https://drive.google.com/drive/folders/1gLTSHTXL8M1Heh-tBNecGR_ii1R8pZ_E',
      '1.1.1.1 - 1.0.0.0',
      'https://drive.google.com/drive/folders/13BeLogELnHNJ_IvBv31mRY9dcz5J681l',
      '[{"url":"https://drive.google.com/file/d/1V3rUKkHydEKrZxBoMkqPxIKrjm8zLqr5/view?usp=drivesdk","name":"AUDIO - Suite de danzas para quinteto de vientos - Perazzo, G.mp3","label":"Suite de danzas para quinteto de vientos - Perazzo, G","drive_file_id":"1V3rUKkHydEKrZxBoMkqPxIKrjm8zLqr5"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1m_6ypHtcRjOXvRg6nZcIMQe7DE8sxKZR/view?usp=drivesdk","description":"Flauta - Suite de danzas para quinteto de vientos - Perazzo, G.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): vientos-27 -> id %', _id_obra;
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
  -- vientos-15
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-15]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-15 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 15, 'duracion_pendiente', 'Trío: flauta, clarinete y saxo alto (saxo reemplazable por corno) · PDF único con la partitura general (sin partes separadas): queda como SCORE'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 15, material_estado = 'duracion_pendiente', notas = 'Trío: flauta, clarinete y saxo alto (saxo reemplazable por corno) · PDF único con la partitura general (sin partes separadas): queda como SCORE'
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-16
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-16]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-16 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['FAC']::text[], 16, 'completo', 'Trío: flauta (y flauta en sol), oboe y clarinete · PDF único con la partitura general (sin partes separadas): queda como SCORE'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC']::text[], orden = 16, material_estado = 'completo', notas = 'Trío: flauta (y flauta en sol), oboe y clarinete · PDF único con la partitura general (sin partes separadas): queda como SCORE'
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-17
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-17]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-17 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 17, 'completo', 'Cuarteto: flauta, oboe, clarinete y fagot · duracion_aproximada'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 17, material_estado = 'completo', notas = 'Cuarteto: flauta, oboe, clarinete y fagot · duracion_aproximada'
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-18
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-18]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-18 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 18, 'completo', 'Formación tomada de la partitura · PDF único con la partitura general (sin partes separadas): queda como SCORE'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 18, material_estado = 'completo', notas = 'Formación tomada de la partitura · PDF único con la partitura general (sin partes separadas): queda como SCORE'
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-19
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-19]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-19 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 19, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 19, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-20
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-20]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-20 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 20, 'duracion_pendiente', 'Versión para vientos; la obra 3064 «Quinteto NOA» de la BD es la versión para metales (no se reutiliza)'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 20, material_estado = 'duracion_pendiente', notas = 'Versión para vientos; la obra 3064 «Quinteto NOA» de la BD es la versión para metales (no se reutiliza)'
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-21
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-21]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-21 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 21, 'completo', 'Suma de los 3 movimientos: 2''20'''', 2''10'''' y 2''10'''' · duracion_aproximada'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 21, material_estado = 'completo', notas = 'Suma de los 3 movimientos: 2''20'''', 2''10'''' y 2''10'''' · duracion_aproximada'
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-22
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-22]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-22 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['FAC']::text[], 22, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC']::text[], orden = 22, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-23
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-23]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-23 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['FAC']::text[], 23, 'duracion_pendiente', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC']::text[], orden = 23, material_estado = 'duracion_pendiente', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-24
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-24]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-24 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['FAC']::text[], 24, 'completo', 'Cuarteto de maderas: flauta, corno inglés (silla de oboe), clarinete en Sib y fagot · Duración del PDF 4''20'''' pero el audio de la carpeta dura 6''54'''': revisar cuál es la correcta'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC']::text[], orden = 24, material_estado = 'completo', notas = 'Cuarteto de maderas: flauta, corno inglés (silla de oboe), clarinete en Sib y fagot · Duración del PDF 4''20'''' pero el audio de la carpeta dura 6''54'''': revisar cuál es la correcta'
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-25
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-25]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-25 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 25, 'completo', 'Estaba guardada en la carpeta de metales'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 25, material_estado = 'completo', notas = 'Estaba guardada en la carpeta de metales'
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-26
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-26]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-26 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['FAC']::text[], 26, 'completo', 'Para cuarteto de vientos'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC']::text[], orden = 26, material_estado = 'completo', notas = 'Para cuarteto de vientos'
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

  -- vientos-27
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-27]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra vientos-27 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'vientos', ARRAY['AAC']::text[], 27, 'sin_material', 'En la carpeta solo hay parte de flauta y audio · duracion_aproximada · Formación estándar asumida (sin evidencia en el PDF ni en los archivos) · Material parcial: la carpeta solo trae la parte de flauta y el audio (sin partitura ni el resto de las partes)'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'vientos'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 27, material_estado = 'sin_material', notas = 'En la carpeta solo hay parte de flauta y audio · duracion_aproximada · Formación estándar asumida (sin evidencia en el PDF ni en los archivos) · Material parcial: la carpeta solo trae la parte de flauta y el audio (sin partitura ni el resto de las partes)'
     WHERE id_obra = _id_obra AND organico = 'vientos';
  END IF;

END $$;

