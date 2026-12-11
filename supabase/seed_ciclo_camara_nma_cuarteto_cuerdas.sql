-- Ciclo de Cámara Nueva Música Argentina — cuarteto_cuerdas
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Orgánico: cuarteto_cuerdas · 26 fila(s)
-- Idempotente: cada obra se identifica por el marcador «Ciclo Cámara NMA [id]» al comienzo de obras.comentarios.
-- El INSERT en ciclo_camara_nma_obras va al final de este archivo, o en el *_catalogo.sql hermano si la tabla no existía al generar.

DO $$
DECLARE
  _id_obra bigint;
  _id_comp bigint;
BEGIN
  -- ======== cuarteto_cuerdas-01 · Fiorentino, C. - Cuarteto de cuerdas Nro. 2 ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-01]') LIMIT 1;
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
      '<p>Cuarteto de cuerdas Nro. 2</p>',
      600,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-01]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 1 (carpeta de FAC).
Duración: PDF «casi 10''» (aproximada).
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (PDF escaneado; score págs. 1-27, con portada; violín I 28-33, violín II 34-39, viola 40-45, violonchelo 46-51; cada parte trae los 4 movimientos: I. Introito, II. Nocturno, III. Scherzo, IV. Fughetta).
Carpeta original: https://drive.google.com/drive/folders/1Gq9AIEESkte4DXUaBsJ5icaIObl1MB1E',
      'Str',
      'https://drive.google.com/drive/folders/1k6jaVn-LQ81fyyvsHxjA6ot0G7rAeKM1',
      '[{"url":"https://drive.google.com/file/d/13hWXYNOGaehAw6qZnRig8jDDRQfpktKJ/view?usp=drivesdk","name":"AUDIO - Cuarteto de cuerdas Nro. 2 - Fiorentino, C.mp3","label":"Cuarteto de cuerdas Nro. 2 - Fiorentino, C","drive_file_id":"13hWXYNOGaehAw6qZnRig8jDDRQfpktKJ"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1jJi0NarlRREha9eD6vPBJWGq4M9Bvr6J/view?usp=drivesdk","description":"SCORE - Cuarteto de cuerdas Nro. 2 - Fiorentino, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1OdZXI79rWf--1xF4yhUuKX7QYGdeuAIe/view?usp=drivesdk","description":"Violín 1 - Cuarteto de cuerdas Nro. 2 - Fiorentino, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1vynLoboRKyJBud9o8H9x-FZT-RfMU9tg/view?usp=drivesdk","description":"Violín 2 - Cuarteto de cuerdas Nro. 2 - Fiorentino, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1dYSMxOY5_R8EDFbXimYgRDTFSDxhr8Zc/view?usp=drivesdk","description":"Viola - Cuarteto de cuerdas Nro. 2 - Fiorentino, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/16nNh3emSULibqHYE8eLmZZu2rQxCPBW2/view?usp=drivesdk","description":"Violoncello - Cuarteto de cuerdas Nro. 2 - Fiorentino, C.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-01 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-02 · Fligler, J. - Oración ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-02]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Fligler')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Jeanette')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Fligler', 'Jeanette') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Oración</p>',
      277,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-02]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 2 (archivo de FAC).
Duración: PDF «4''37''''».
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (score págs. 1-7; violín I 8-9, violín II 10-11, viola 12-13, violonchelo 14-16). Sin audio en la carpeta.
Carpeta original: https://drive.google.com/file/d/1ZZMHHP04J_TNxjC3qp5_Vw88X01vzFL4/view',
      'Str',
      'https://drive.google.com/drive/folders/1hJ8gLALcc1ShzE2Zu229Yuyovl5xAX3e',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1yiozrSkAoRYzW3HfSW-EbxEdXn_funjo/view?usp=drivesdk","description":"SCORE - Oración - Fligler, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/14sdlwJueED4aFWcAiDcBpVnCAAE6EdN6/view?usp=drivesdk","description":"Violín 1 - Oración - Fligler, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1VgsASwyz1y8fPmLnUrod2otLnkApYp6_/view?usp=drivesdk","description":"Violín 2 - Oración - Fligler, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1Y8VhdTF70RgovXuLioWcRpl5AJdVWkcg/view?usp=drivesdk","description":"Viola - Oración - Fligler, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1XlowTc3GQfwPg_tmyu9gQFXdt0JZG_Pf/view?usp=drivesdk","description":"Violoncello - Oración - Fligler, J.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-02 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-03 · Fligler, J. - Divertimento «Más» ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-03]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Fligler')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Jeanette')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Fligler', 'Jeanette') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Divertimento «Más»</p>',
      443,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-03]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 3 (archivo de FAC).
Duración: PDF «7''23''''».
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (score págs. 1-22; violín 1 23-27, violín 2 28-33, viola 34-39, violonchelo 40-45). Sin audio en la carpeta.
Carpeta original: https://drive.google.com/file/d/1Kx8HTsCyy7P7aR5kxD318qFMyCLHYihb/view',
      'Str',
      'https://drive.google.com/drive/folders/1oQT-tEHNz51FzrgGD1j-gvg55qT5oxlL',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/17at3jqY3QJnx5DTK6T8L3dFZUiPyc8QG/view?usp=drivesdk","description":"SCORE - Divertimento «Más» - Fligler, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1En7HLTUWbcca6LkMC-ouwy2nGR6l8_iK/view?usp=drivesdk","description":"Violín 1 - Divertimento «Más» - Fligler, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1MOZEEI_8X-ZBexozpLwUsPT0AQWtaZFm/view?usp=drivesdk","description":"Violín 2 - Divertimento «Más» - Fligler, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1tOIFOJwtphVd2V141pZF908xtzy2EW9W/view?usp=drivesdk","description":"Viola - Divertimento «Más» - Fligler, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1EKxiprDxmu_gUfkaSTU3mQ0bChvivjKS/view?usp=drivesdk","description":"Violoncello - Divertimento «Más» - Fligler, J.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-03 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-04 · Koppisch, N. - Remembranzas 3 ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-04]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Koppisch')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Nidia')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Koppisch', 'Nidia') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Remembranzas 3</p>',
      180,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-04]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 4 (carpeta de FAC).
Duración: PDF «3'' aprox.» (aproximada).
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (score págs. 1-6, con portada e indicaciones; violín I pág. 7, violín II 8, viola 9, violonchelo 10). Duración aprox. 3 min (portada: «Duración aproximada: 3 minutos»; audio 2:28).
Carpeta original: https://drive.google.com/drive/folders/1LKimw6KCqEpeMEOSBE1tGV_-palJSc9r',
      'Str',
      'https://drive.google.com/drive/folders/1HGhVPvgQ9fOx5JeJZ0ipr7zyLlInu-Fh',
      '[{"url":"https://drive.google.com/file/d/1CVmW9mkf8ELv6ZYMFy3QslVH87OJ3RSb/view?usp=drivesdk","name":"AUDIO - Remembranzas 3 - Koppisch, N.mp3","label":"Remembranzas 3 - Koppisch, N","drive_file_id":"1CVmW9mkf8ELv6ZYMFy3QslVH87OJ3RSb"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/18J0vmNts-XbTcWky4VCeJB6xTZcPysS0/view?usp=drivesdk","description":"SCORE - Remembranzas 3 - Koppisch, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/10_L8Plh4UUVwC1xIQ-p3sGnSN7tiEKS9/view?usp=drivesdk","description":"Violín 1 - Remembranzas 3 - Koppisch, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1p9FRm7JcI9B57qnGPkFV87eEm5QibxmB/view?usp=drivesdk","description":"Violín 2 - Remembranzas 3 - Koppisch, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/17FoLumcrXRgRQVjTJJYqEExvR1wDWkUM/view?usp=drivesdk","description":"Viola - Remembranzas 3 - Koppisch, N.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-04 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-05 · Sozzi, N. - Tensiones ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-05]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Sozzi')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Noemí')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Sozzi', 'Noemí') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Tensiones</p>',
      330,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-05]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 5 (carpeta de FAC).
Duración: PDF «5''30''''».
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote: las partes vienen ANTES de la partitura (viola 1-2, violín I 3-4, violín II 5-6, violonchelo 7-8; score págs. 9-18). Título en las hojas: «Tensiones - Cuarteto de Cuerdas - Movimiento I».
Carpeta original: https://drive.google.com/drive/folders/1N3WQn7Js0WQC2hr49FFtUFhVgHJSumUf',
      'Str',
      'https://drive.google.com/drive/folders/1Tzx8ojm71LMqH53i3FCOq_wQY-sTrakb',
      '[{"url":"https://drive.google.com/file/d/1MWMOHwtdUrZYd8kS0scF4DFG-_Cs8Jee/view?usp=drivesdk","name":"AUDIO - Tensiones - Sozzi, N.mp3","label":"Tensiones - Sozzi, N","drive_file_id":"1MWMOHwtdUrZYd8kS0scF4DFG-_Cs8Jee"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1VoPpR5XQhVtdfiDGGlH755GyKdD2jGdZ/view?usp=drivesdk","description":"Viola - Tensiones - Sozzi, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1SrseqaHm-o2MuM0CEi23QHx3fP5Oiz9M/view?usp=drivesdk","description":"Violín 1 - Tensiones - Sozzi, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1PvawHFRZQU6l6WeU23bGReZcR-ioKg-P/view?usp=drivesdk","description":"Violín 2 - Tensiones - Sozzi, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1qofaNvT3jXtDisWK2C03HRf4-6KcFkg8/view?usp=drivesdk","description":"Violoncello - Tensiones - Sozzi, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1MLlWM3oAkiXDp_gPsIC0_s7aorL3eQpx/view?usp=drivesdk","description":"SCORE - Tensiones - Sozzi, N.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-05 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-06 · Gentile, M. - Dos paisajes para cuerdas ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-06]') LIMIT 1;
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
      '<p>Dos paisajes para cuerdas</p>',
      600,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-06]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 6 (archivo de FAC).
Duración: PDF «10''».
Instrumentación: formación por defecto (cuarteto_cuerdas), a confirmar.
PDF único de 13 págs. con la partitura general (portada + «I. Primer cuadro» + «II. Segundo cuadro»), sin partes por silla: queda como SCORE. La portada indica duración total ca. 11'' (primer cuadro ca. 4''30'''', segundo ca. 6''30''''); se cargó la del PDF del festival (10'').
Carpeta original: https://drive.google.com/file/d/1jimPYpehyL2rsAO_Sym8HRDaXLwiuFo0/view',
      'Str',
      'https://drive.google.com/drive/folders/13bQa5pVbH645xq4jcMg90j-URRBBrk6_',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1HA2Z0TlOy0gySk4p7fb4IJ5cuBLUXB-8/view?usp=drivesdk","description":"SCORE - Dos paisajes para cuerdas - Gentile, M.pdf"}]', NULL, false);
    UPDATE obras SET instrumentacion = 'Str' WHERE id = _id_obra;
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-06 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-07 · Gentile, M. - Agelaius ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-07]') LIMIT 1;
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
      '<p>Agelaius</p>',
      390,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-07]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 7 (archivo de FAC).
Duración: PDF «6''30''''».
Instrumentación: formación por defecto (cuarteto_cuerdas), a confirmar.
PDF único de 9 págs. con la partitura general manuscrita (portada «Agelaius (2011) - Pájaro Varillero - for string quartet»), sin partes por silla: queda como SCORE.
Carpeta original: https://drive.google.com/file/d/1oQEW4UwKcCq3ywQjZvHe0V1Dx6lQBVPY/view',
      'Str',
      'https://drive.google.com/drive/folders/1S1E-w_MDJOsB55wOPX_uyDakc0VJi7Cj',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1pT-w9wPYGPI3QSIgj-8T8W-HZjIhxLF1/view?usp=drivesdk","description":"SCORE - Agelaius - Gentile, M.pdf"}]', NULL, false);
    UPDATE obras SET instrumentacion = 'Str' WHERE id = _id_obra;
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-07 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-08 · Gentile, M. - Stringando ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-08]') LIMIT 1;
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
      '<p>Stringando</p>',
      480,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-08]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 8 (archivo de AAC).
Duración: PDF «8''».
Instrumentación: formación por defecto (cuarteto_cuerdas), a confirmar.
PDF único escaneado de 15 págs. con la partitura general manuscrita, sin partes por silla: queda como SCORE. La portada dice «para orquesta de cuerdas / for string orchestra» (Stringando, 2000; escrito para la Orquesta de cuerdas de la Escuela de Música «Carl Maria von Weber» de Dresde).
Carpeta original: https://drive.google.com/file/d/1w9ynxrisjEiGbnvgNWjRlJ5uRohZy4ty/view',
      'Str',
      'https://drive.google.com/drive/folders/1zcn_9UFZqQIl5OboIn0bx5RUR8MgFH_u',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1gs9IQ-PU4wo_HdV6L6b2PKRW2BJCixe-/view?usp=drivesdk","description":"SCORE - Stringando - Gentile, M.pdf"}]', NULL, false);
    UPDATE obras SET instrumentacion = 'Str' WHERE id = _id_obra;
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-08 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-09 · Gentile, M. - Música para escenas imaginarias ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-09]') LIMIT 1;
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
      '<p>Música para escenas imaginarias</p>',
      480,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-09]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 9 (archivo de AAC).
Duración: PDF «8''».
Instrumentación: formación por defecto (cuarteto_cuerdas), a confirmar.
PDF único escaneado de 10 págs. con la partitura general manuscrita, sin partes por silla: queda como SCORE. La portada dice «para orquesta de cuerdas / for string orchestra» (2012; escrita para el Festival «Músicas oscuras, músicas luminosas», CEPE, Rosario).
Carpeta original: https://drive.google.com/file/d/1fckAaBPK_1js9oW7QqkBCfI4vWIqogJq/view',
      'Str',
      'https://drive.google.com/drive/folders/1LjCdz-ln4LhnmE79fG3b6KcqSwJBzaLD',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1eZ9t55i-nspwrRDR1mP8LyjeMiVoV_x5/view?usp=drivesdk","description":"SCORE - Música para escenas imaginarias - Gentile, M.pdf"}]', NULL, false);
    UPDATE obras SET instrumentacion = 'Str' WHERE id = _id_obra;
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-09 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-10 · Iglesias Rossi, A. - Quipus ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-10]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Iglesias Rossi')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Alejandro')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Iglesias Rossi', 'Alejandro') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Quipus</p>',
      NULL,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Universidad Nacional de Tres de Febrero (UNTREF)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-10]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 10 (carpeta de UNTREF).
Observación del PDF: Para cuarteto de cuerdas amplificado. También figura en Quinteto de cuerdas
Duración: PDF «sin dato».
Instrumentación: partes reales.
Portada: «Quipus for amplified string quartet». La carpeta trae GENERAL SCORE, Viola, Violín 2 y Violoncello (sin Violín 1). También figura en el orgánico quinteto de cuerdas (otra fila de catálogo, misma obra).
Carpeta original: https://drive.google.com/drive/folders/198YOqGRHffLNHHqp-ZSzdFL03wMXXg4N',
      'Str',
      'https://drive.google.com/drive/folders/1DT1qwA8x07jybxEtqfJAqxiaDpZKIJrW',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/116jgS8QkKj68MCjQBWafhR2otYItUXqq/view?usp=drivesdk","description":"SCORE - Quipus - Iglesias Rossi, A.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1dPdozUsJlWiTJZ4e2NR3qc3R4XwvHPzA/view?usp=drivesdk","description":"Viola - Quipus - Iglesias Rossi, A.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1wTV7GdOnaSVsMY-KfbqrVcor0GmY_fhd/view?usp=drivesdk","description":"Violoncello - Quipus - Iglesias Rossi, A.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1y8igbgairE2IjYlIvQjy8WztD2CBq1l9/view?usp=drivesdk","description":"Violín 2 - Quipus - Iglesias Rossi, A.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-10 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-11 · REUTILIZA obra 3173 (Diz, E. - Cuarteto de cuerdas (2018)) ========
  -- REUTILIZA obra 3173: no se pisan link_drive, particellas ni audios existentes
  IF NOT EXISTS (SELECT 1 FROM obras WHERE id = 3173) THEN
    RAISE EXCEPTION 'Obra a reutilizar % no existe (cuarteto_cuerdas-11)', 3173;
  END IF;
  UPDATE obras SET
    observaciones = CASE
      WHEN position('Proviene del Ciclo de Cámara Nueva Música Argentina' IN coalesce(observaciones, '')) > 0 THEN observaciones
      WHEN coalesce(btrim(observaciones), '') = '' THEN 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)'
      ELSE observaciones || E'\n' || 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)'
    END
  WHERE id = 3173;

  -- ======== cuarteto_cuerdas-12 · Llamazares, P. - Cuarteto de cuerdas, Op. 37 ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-12]') LIMIT 1;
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
      '<p>Cuarteto de cuerdas, Op. 37</p>',
      720,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-12]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 12 (carpeta de AAC).
Duración: PDF «12''».
Instrumentación: partes reales.
PDF único «partitura + partes» dividido por silla en este lote (score págs. 1-18, con portada y nota; violín I 19-25, violín II 26-31, viola 32-38, violonchelo 39-44). Audio de 10:59 vs 12'' del PDF: se cargó la duración del PDF.
Carpeta original: https://drive.google.com/drive/folders/19VINXOOSdmtBtgMV5_FickXFWHBg2NCE',
      'Str',
      'https://drive.google.com/drive/folders/1wNbNtMxomvqd930gvASpw4sxylcS7ax2',
      '[{"url":"https://drive.google.com/file/d/1kPphs49vxZphoOK5MVsoIoo_hcSJ3nl8/view?usp=drivesdk","name":"AUDIO - Cuarteto de cuerdas - Llamazares, P.mp3","label":"Cuarteto de cuerdas - Llamazares, P","drive_file_id":"1kPphs49vxZphoOK5MVsoIoo_hcSJ3nl8"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1ulnt93muqYDbhlcAjup_PGMVNcUAXOka/view?usp=drivesdk","description":"SCORE - Cuarteto de cuerdas - op.37 - Llamazares, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1DS7qmzN510cyp05KZmQqHGRmUhOnwr5w/view?usp=drivesdk","description":"Violín 1 - Cuarteto de cuerdas - op.37 - Llamazares, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/19FevatKJ9dhTWqbN95xNqC57Tl6MlrFq/view?usp=drivesdk","description":"Violín 2 - Cuarteto de cuerdas - op.37 - Llamazares, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/17lHIRVWTBn1mVHmTH9kaLSCEYedXsPwO/view?usp=drivesdk","description":"Viola - Cuarteto de cuerdas - op.37 - Llamazares, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1nMvouJGUCOhDSb4acqXeiSR9WmhhNfYX/view?usp=drivesdk","description":"Violoncello - Cuarteto de cuerdas - op.37 - Llamazares, P.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-12 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-13 · Ventura de Buligovich, R. - Cuarteto de cuerdas Nro. 2 «Danzas» ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-13]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Ventura de Buligovich')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Rita')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Ventura de Buligovich', 'Rita') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Cuarteto de cuerdas Nro. 2 «Danzas»</p>',
      810,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-13]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 13 (carpeta de AAC).
Duración: PDF «13''30''''».
Instrumentación: partes reales.
Carpeta original: https://drive.google.com/drive/folders/1Hx2w_aIV3NWGLsV4htkZYIz8Pqtkw3An',
      'Str',
      'https://drive.google.com/drive/folders/1a3p2fwcJFwqnsttSYGly2z6sQqjocnet',
      '[{"url":"https://drive.google.com/file/d/1xfuFbZm8yCKymJNEyyBTMONVDTfwTaWY/view?usp=drivesdk","name":"AUDIO - Rita Ventura de Buligovich - Cuarteto de cuerdas Nº2 DANZAS - I.mp3","label":"Rita Ventura de Buligovich - Cuarteto de cuerdas Nº2 DANZAS - I","drive_file_id":"1xfuFbZm8yCKymJNEyyBTMONVDTfwTaWY"},{"url":"https://drive.google.com/file/d/1BIm5qG9XUEzRQ0_eIxKQT5pReZ4C6VNv/view?usp=drivesdk","name":"AUDIO - Rita Ventura de Buligovich - Cuarteto de cuerdas Nº2 DANZAS - II.mp3","label":"Rita Ventura de Buligovich - Cuarteto de cuerdas Nº2 DANZAS - II","drive_file_id":"1BIm5qG9XUEzRQ0_eIxKQT5pReZ4C6VNv"},{"url":"https://drive.google.com/file/d/1vB-q7Pm1TofEtByln7H3LZr7m-q0uV3e/view?usp=drivesdk","name":"AUDIO - Rita Ventura de Buligovich - Cuarteto de cuerdas Nº2 DANZAS - III.mp3","label":"Rita Ventura de Buligovich - Cuarteto de cuerdas Nº2 DANZAS - III","drive_file_id":"1vB-q7Pm1TofEtByln7H3LZr7m-q0uV3e"},{"url":"https://drive.google.com/file/d/1NddJINsNHju0TipDIgnjlyD8qmXuj-Pc/view?usp=drivesdk","name":"AUDIO - Rita Ventura de Buligovich - Cuarteto de cuerdas Nº2 DANZAS - IV.mp3","label":"Rita Ventura de Buligovich - Cuarteto de cuerdas Nº2 DANZAS - IV","drive_file_id":"1NddJINsNHju0TipDIgnjlyD8qmXuj-Pc"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1H3WVQ5l3tXjfS1uvDuWGwORsRUZaoJt_/view?usp=drivesdk","description":"Viola - Cuarteto de cuerdas Nro. 2 «Danzas» - Ventura de Buligovich, R.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1gOExiMfGXyDFPHqOisWUGZUoqtERWpMI/view?usp=drivesdk","description":"Violoncello - Cuarteto de cuerdas Nro. 2 «Danzas» - Ventura de Buligovich, R.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1bZdBRw73OrUfsjhaxrVZfumxZM8-6PsV/view?usp=drivesdk","description":"Violín 1 - Cuarteto de cuerdas Nro. 2 «Danzas» - Ventura de Buligovich, R.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1HssmUo_RT-sjL3iNDYOyRuCXfXKyVadf/view?usp=drivesdk","description":"SCORE - Cuarteto de cuerdas Nro. 2 «Danzas» - Ventura de Buligovich, R.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1yT3LRRAZ8S7dtPssuDiWGk-FEFL0ODvU/view?usp=drivesdk","description":"Violín 2 - Cuarteto de cuerdas Nro. 2 «Danzas» - Ventura de Buligovich, R.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-13 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-14 · Suárez, M. - Odiseo y el mar ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-14]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Suárez')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('María')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Suárez', 'María') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Odiseo y el mar</p>',
      546,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-14]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 14 (carpeta de AAC).
Duración: PDF «9''06'''' (audio)»; valor cargado según pdf (tomada del audio de la carpeta).
Instrumentación: override.formacion.
PDF «score y partes» dividido por silla (SCORE 1-25; Violín 1 26-31; Violín 2 32-36; Viola 37-41; Violoncello 42-45).
Carpeta original: https://drive.google.com/drive/folders/12sX46TqWWQqoxNfiFTBtQJnVkocSklP1',
      'Str',
      'https://drive.google.com/drive/folders/1wbUoMehc-d3eBaexc4gjE9JdWcKnh9Rz',
      '[{"url":"https://drive.google.com/file/d/10uD64dD4GVK-JgHNQ7GhuLB53vZtnU6I/view?usp=drivesdk","name":"AUDIO - Odiseo y el mar - Suárez, M.mp3","label":"Odiseo y el mar - Suárez, M","drive_file_id":"10uD64dD4GVK-JgHNQ7GhuLB53vZtnU6I"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1vu1iQ-7FGYQjxbB7Y-uZIw4uB69HDjxc/view?usp=drivesdk","description":"Viola - Odiseo y el mar - Suárez, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/16Nm1ADXs4jHp_VoybZIsC9B9l2kfp_we/view?usp=drivesdk","description":"Violoncello - Odiseo y el mar - Suárez, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1tTtzw6ima1IZnqUCgbBtb42JIUZJ7z7I/view?usp=drivesdk","description":"Violín 1 - Odiseo y el mar - Suárez, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1rtYzHwSKB_qcJqocsuHGkbSBWal5rH-Y/view?usp=drivesdk","description":"Violín 2 - Odiseo y el mar - Suárez, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1S5t9emlzfJ_Vn3-NIlpotD6uzy4hh6WW/view?usp=drivesdk","description":"SCORE - Odiseo y el mar - Suárez, M.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-14 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-15 · Oliva, T. - Cuarteto tangueado en III movimientos ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-15]') LIMIT 1;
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
      '<p>Cuarteto tangueado en III movimientos</p>',
      924,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-15]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 15 (carpeta de AAC).
Observación del PDF: Suma de los movimientos: 5''20'''', 5''47'''' y 4''17''''
Duración: PDF «15''24''''».
Instrumentación: override.formacion.
Cada movimiento venía en su subcarpeta con un PDF «score + partes» (I 18 págs., II 16, III 24); se dividió cada uno por silla y se unieron los 3 movimientos en un único SCORE y una parte por silla (merge_pdfs.py). Un audio por movimiento.
Carpeta original: https://drive.google.com/drive/folders/10uT6xO_ICreG0KhQA4ksR34Vh6VfjBBH',
      'Str',
      'https://drive.google.com/drive/folders/1u0YtEMnH1KttCqRt91s-bPuqJDgK3ZQ9',
      '[{"url":"https://drive.google.com/file/d/1b3YbNJRdCIQ3MTRNK42gIcn1X64azbdL/view?usp=drivesdk","name":"AUDIO - Cuarteto Tangueado I.mp3","label":"Cuarteto Tangueado I","drive_file_id":"1b3YbNJRdCIQ3MTRNK42gIcn1X64azbdL"},{"url":"https://drive.google.com/file/d/1xoJKdpritK1C9ImzGAKmMs8aGAu8dTR9/view?usp=drivesdk","name":"AUDIO - Cuarteto Tangueado II.mp3","label":"Cuarteto Tangueado II","drive_file_id":"1xoJKdpritK1C9ImzGAKmMs8aGAu8dTR9"},{"url":"https://drive.google.com/file/d/1osfDpuGguWkzpxEzC-EABFrpTXh3ntuF/view?usp=drivesdk","name":"AUDIO - Cuarteto Tangueado III.mp3","label":"Cuarteto Tangueado III","drive_file_id":"1osfDpuGguWkzpxEzC-EABFrpTXh3ntuF"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1VluegSKXm7pcYz5EDBdo4_cJ1wF7IpaE/view?usp=drivesdk","description":"SCORE - Cuarteto tangueado en III movimientos - Oliva, T.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1hyFuu34SNiz_MLboRln8vjtimcB8s8wb/view?usp=drivesdk","description":"Viola - Cuarteto tangueado en III movimientos - Oliva, T.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1F6zjbV_upja5WJ02wroOBjpWDTgab4DD/view?usp=drivesdk","description":"Violoncello - Cuarteto tangueado en III movimientos - Oliva, T.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1TqpmHG75xy_Zf6ausoLZG82fDT3Q8nPZ/view?usp=drivesdk","description":"Violín 1 - Cuarteto tangueado en III movimientos - Oliva, T.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1Qh-0e6mvj7bXIDCfkb3rAXrvMpyDZGXf/view?usp=drivesdk","description":"Violín 2 - Cuarteto tangueado en III movimientos - Oliva, T.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-15 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-16 · Cosentino, S. - En la emboscada ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-16]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Cosentino')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Saúl')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Cosentino', 'Saúl') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>En la emboscada</p>',
      198,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-16]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 16 (carpeta de AAC).
Duración: PDF «3''18''''».
Instrumentación: override.formacion.
PDF «score y partes» dividido por silla (SCORE 1-13; Viola 14-17; Violín 1 18-21; Violín 2 22-25; Violoncello 26-29).
Carpeta original: https://drive.google.com/drive/folders/1x4neEFpLZKvU-i7aPaPNZ16jbJSj61Dk',
      'Str',
      'https://drive.google.com/drive/folders/1CAc78GdgZTOmljGWD9vwiZV4UR17RTZv',
      '[{"url":"https://drive.google.com/file/d/15ONBXJwXfkx-gYDtadYBQNXozQyxNykZ/view?usp=drivesdk","name":"AUDIO - En la emboscada - Cosentino, S.mp3","label":"En la emboscada - Cosentino, S","drive_file_id":"15ONBXJwXfkx-gYDtadYBQNXozQyxNykZ"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1s4emdXO52rMgVbFljmXJetgvZO_eF6Lb/view?usp=drivesdk","description":"Viola - En la emboscada - Cosentino, S.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/15B8dXTjR_sHl077uUElxoAKkEk1ArFvX/view?usp=drivesdk","description":"Violoncello - En la emboscada - Cosentino, S.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1mvZIEQ_enMZYcm8EQGLvZD6xd4lBUx-b/view?usp=drivesdk","description":"Violín 1 - En la emboscada - Cosentino, S.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1vwaJ3WE4HN8nJPRFEuI9-MsEN4lnJmUW/view?usp=drivesdk","description":"Violín 2 - En la emboscada - Cosentino, S.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/16oJq05Quql8_LBLGheycRkLGmcDg68Kf/view?usp=drivesdk","description":"SCORE - En la emboscada - Cosentino, S.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-16 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-17 · Pérez Tedesco, F. - Quartetto Nro. 2 «Dolci rose» ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-17]') LIMIT 1;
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
      '<p>Quartetto Nro. 2 «Dolci rose»</p>',
      480,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-17]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 17 (archivo de AAC).
Duración: PDF «8'' ca.» (aproximada).
Instrumentación: override.formacion.
PDF «score y partes» dividido por silla (SCORE 1-10; Violín 1 11-13; Violín 2 14-16; Viola 17-19; Violoncello 20-22).
Carpeta original: https://drive.google.com/file/d/1wUOVskBZU5Hy_jn8Na_HCfbAs0FEVDw-/view',
      'Str',
      'https://drive.google.com/drive/folders/1zS35I-7rCygFLCUAmbVy3bL2c0IInigV',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1Qzm363E5oCG-3O-dHUUhvmBH5yg7oJLp/view?usp=drivesdk","description":"SCORE - Quartetto Nro. 2 «Dolci rose» - Pérez Tedesco, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1_cZe_zD4zgL1Se_-8HogCarFRaWq3xfg/view?usp=drivesdk","description":"Violín 1 - Quartetto Nro. 2 «Dolci rose» - Pérez Tedesco, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1ixDMeFuNTqkqrNE0XnArR9Z-RKBIUS6n/view?usp=drivesdk","description":"Violín 2 - Quartetto Nro. 2 «Dolci rose» - Pérez Tedesco, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1PxW1UHZ0xJ7QF2KU2cc8sMAaiPS4q6vD/view?usp=drivesdk","description":"Viola - Quartetto Nro. 2 «Dolci rose» - Pérez Tedesco, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1xS9LnJIOMbz0G3BTn_YDa4kPnB3JfBbX/view?usp=drivesdk","description":"Violoncello - Quartetto Nro. 2 «Dolci rose» - Pérez Tedesco, F.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-17 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-18 · Loudet, P. - Cuarteto de cuerdas ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-18]') LIMIT 1;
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
      '<p>Cuarteto de cuerdas</p>',
      840,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-18]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 18 (carpeta de AAC).
Duración: PDF «14''».
Instrumentación: partes reales.
El PDF «link de audios y notas» trae 3 videos de YouTube (uno por movimiento, de una lista) y duración total aprox. 15 min (5:30 + 3:30 + 5:30). No se cargó link_youtube porque cada video es un solo movimiento: I https://www.youtube.com/watch?v=SCg7QqJ4dL0 · II https://www.youtube.com/watch?v=qzd5bLzz9Ys · III https://www.youtube.com/watch?v=M09eEWnuXHc
Archivos de la carpeta original no importados como particella/audio: Loudet Pablo - Cuarteto de cuerdas-link de audios y notas.pdf.
Carpeta original: https://drive.google.com/drive/folders/1Qfi2lpu6A2f1QNU--4sRzd7ZcEOMKrVh',
      'Str',
      'https://drive.google.com/drive/folders/1g0Vpz27ZKYzYVelkj-uKXpYtp9-oPNlU',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1xkizB55Zj966qcaAZdFjyjoBY0T91JOl/view?usp=drivesdk","description":"Viola - Cuarteto de cuerdas - Loudet, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1lPvQxFfcNEpssLZ0iqvhC593nuiK25xp/view?usp=drivesdk","description":"Violoncello - Cuarteto de cuerdas - Loudet, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1SOkjjeH2ZCMdQzCMDFQpkA32KzYiha3F/view?usp=drivesdk","description":"Violín 1 - Cuarteto de cuerdas - Loudet, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/14j699B9nLGt2CDv3IHGX2TBBmwdspO-4/view?usp=drivesdk","description":"Violín 2 - Cuarteto de cuerdas - Loudet, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1CVcBJ5ssU-rXHRpfWDKBb7JM9MlBaJ4D/view?usp=drivesdk","description":"SCORE - Cuarteto de cuerdas - Loudet, P.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-18 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-19 · Rodríguez, M. - Aforismos ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-19]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Rodríguez')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Marcelo Alejandro')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Rodríguez', 'Marcelo Alejandro') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Aforismos</p>',
      390,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-19]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 19 (carpeta de AAC).
Duración: PDF «6''30''''».
Instrumentación: override.formacion.
PDF «score y partes» dividido por silla (SCORE 1-8; Violín 1 9-10; Violín 2 11-12; Viola 13-14; Violoncello 15-16).
Carpeta original: https://drive.google.com/drive/folders/1Xz-2tQCKsxh1zobgiJAj1m5RELkgBqCF',
      'Str',
      'https://drive.google.com/drive/folders/1yboxnwNiBHNUxBjnCzh01dokdPUnFdjY',
      '[{"url":"https://drive.google.com/file/d/1Z-IWU7xoXBxu0sYJTNDmS-453AK3r0rl/view?usp=drivesdk","name":"AUDIO - Aforismos - Rodríguez, M.mp3","label":"Aforismos - Rodríguez, M","drive_file_id":"1Z-IWU7xoXBxu0sYJTNDmS-453AK3r0rl"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1jgevZwGMTJYii5u_sGm49qNvHHRn0ulY/view?usp=drivesdk","description":"SCORE - Aforismos - Rodríguez, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1ywHCArjrOj9ImaUSNK505eJ-CPMrAnnn/view?usp=drivesdk","description":"Violín 1 - Aforismos - Rodríguez, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1-_y678mvd0ck04ShD9Abw1bJsh5LAR5x/view?usp=drivesdk","description":"Violín 2 - Aforismos - Rodríguez, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/11DODkLAnSMqo6V3zc6Ss_4Zup_n0jnVQ/view?usp=drivesdk","description":"Viola - Aforismos - Rodríguez, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1aq_6RFiSomvx-5H_YKcq3mv2xBxkNYx1/view?usp=drivesdk","description":"Violoncello - Aforismos - Rodríguez, M.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-19 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-20 · Figueroa Mañas, A.I. - Tangoimpresiones ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-20]') LIMIT 1;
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
      '<p>Tangoimpresiones</p>',
      480,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-20]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 20 (archivo de AAC).
Duración: PDF «8''».
Instrumentación: override.formacion.
PDF «score y partes» dividido por silla (SCORE 1-20; Violoncello 21-25; Viola 26-31; Violín 1 32-37; Violín 2 38-43).
Carpeta original: https://drive.google.com/file/d/1pnlb5q3nc4pkdfrkzHKiwpSp7lLTbTnt/view',
      'Str',
      'https://drive.google.com/drive/folders/1J40yhVINHUCkGLTDgkG8AbJSnD6PUKn3',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1DKSGfunRtAwV-mkyDSZ8nbTGnimtXZD4/view?usp=drivesdk","description":"SCORE - Tangoimpresiones - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1_uOr8VTIOldVlaMfOvm7VFsJJL26bQkY/view?usp=drivesdk","description":"Violoncello - Tangoimpresiones - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1uEhgPqhrkYrG1uk0fx4zgsxz1fEDwFpa/view?usp=drivesdk","description":"Viola - Tangoimpresiones - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1LsF6oI8dcAwTqqIQ69xWW9PM3216NjL5/view?usp=drivesdk","description":"Violín 1 - Tangoimpresiones - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1HWXMgdBb4G0JDBZWDywKtEjWc9nhm0It/view?usp=drivesdk","description":"Violín 2 - Tangoimpresiones - Figueroa Mañas, A.I.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-20 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-21 · Figueroa Mañas, A.I. - Alucitango ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-21]') LIMIT 1;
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
      '<p>Alucitango</p>',
      480,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-21]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 21 (archivo de AAC).
Observación del PDF: Cuarteto de cuerdas + flauta
Duración: PDF «8''».
Instrumentación: override.formacion.
PDF «score y partes» dividido por silla (SCORE 1-36; Violoncello 37-43; Flauta 44-50; Viola 51-57; Violín 1 58-64; Violín 2 65-70). Cuarteto de cuerdas + flauta. El SCORE incluye las notas de ejecución (págs. 33-36).
Carpeta original: https://drive.google.com/file/d/1HmLNlxFL93KQZyVyVSU4U3damUQEHGep/view',
      '1.0.0.0 - 0.0.0.0 - Str',
      'https://drive.google.com/drive/folders/1Xy0mrKsH_ZbyV0tmo4zjHstpZyrgOVyH',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1N_7AXGyijfMy8q-NR4yUfVV4QR5sgOkc/view?usp=drivesdk","description":"Flauta - Alucitango - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1IMdpvyeDHMfnZJtJlaspgCXjNbQvT_jQ/view?usp=drivesdk","description":"Viola - Alucitango - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1vQr8iYPY1Yv5SElttfxcBPbNaOPBR7LA/view?usp=drivesdk","description":"Violoncello - Alucitango - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/15GkQa8kCVWNHIBdpcz41215KkWkSuGez/view?usp=drivesdk","description":"Violín 1 - Alucitango - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1IrwPz9ksctLq1BTKNs362ZNXtxtWVtDU/view?usp=drivesdk","description":"Violín 2 - Alucitango - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1uAaKi_CZ3Lnc3R_FpaVBulxrC649vogv/view?usp=drivesdk","description":"SCORE - Alucitango - Figueroa Mañas, A.I.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-21 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-22 · Romanelli, F. - Urdimbre ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-22]') LIMIT 1;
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
      '<p>Urdimbre</p>',
      510,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-22]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 22 (archivo de AAC).
Duración: PDF «8''30''''».
Instrumentación: override.formacion.
PDF «score y partes» dividido por silla (SCORE 1-10; Violín 1 11-13; Violín 2 14-16; Viola 17-19; Violoncello 20-22).
Carpeta original: https://drive.google.com/file/d/12_rPI6UAMgJK3haZI79ACH2aBF_98QES/view',
      'Str',
      'https://drive.google.com/drive/folders/1A_l0sjSeBIClrU00LONF_NRT87u51KgJ',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1zkGPXvW912i1pwvHqp5I1QCGUM00y2FM/view?usp=drivesdk","description":"Viola - Urdimbre - Romanelli, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1t4Wc2m0BzwbTNjZt6MkMdGbkNjUAewza/view?usp=drivesdk","description":"Violoncello - Urdimbre - Romanelli, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1F-2Mx4ZivhFf-MWQsp9AHImeLisVCIwz/view?usp=drivesdk","description":"Violín 1 - Urdimbre - Romanelli, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/15wZisTFktko1qYjR6NO1nuhHKGKijJi6/view?usp=drivesdk","description":"Violín 2 - Urdimbre - Romanelli, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1pvkKYnEdyHzgLIUtOeTPpYkcylF3Vh2w/view?usp=drivesdk","description":"SCORE - Urdimbre - Romanelli, F.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-22 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-23 · D'Antona, E. - La luz mala ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-23]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('D''Antona')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Esteban')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('D''Antona', 'Esteban') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>La luz mala</p>',
      380,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-23]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 23 (carpeta de AAC).
Duración: PDF «6''20''''».
Instrumentación: override.formacion.
PDF «score y partes» dividido por silla (SCORE 1-15; Violoncello 16-21; Viola 22-27; Violín 1 28-33; Violín 2 34-38).
Carpeta original: https://drive.google.com/drive/folders/1lUkjW5YFIOXwJ2fdaUwxGYmutx2gukw2',
      'Str',
      'https://drive.google.com/drive/folders/1PwuDeMj8bp4gCYNsDQwSIVB8mAYcITmy',
      '[{"url":"https://drive.google.com/file/d/1a3N1kgIxtiyqDs7gdAywyT1_cgUJNwdJ/view?usp=drivesdk","name":"AUDIO - La luz mala - D''Antona, E.mp3","label":"La luz mala - D''Antona, E","drive_file_id":"1a3N1kgIxtiyqDs7gdAywyT1_cgUJNwdJ"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1T9FHR6466lfDXKvOoSjVWj1YBfai2CwB/view?usp=drivesdk","description":"Viola - La luz mala - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1zvT3IN1FchcJ37D67exv5Sw8l3LTGjqU/view?usp=drivesdk","description":"Violoncello - La luz mala - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1_oAjgx-rdQwOW2kM9iSyZyMiwDyp-hPv/view?usp=drivesdk","description":"Violín 1 - La luz mala - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1yvHoLuynECrPcA5hCjr8iFuTYzNE0AKd/view?usp=drivesdk","description":"Violín 2 - La luz mala - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1r4bBWDtzkrt5LXMTwCp8FNSmEvfy0RjR/view?usp=drivesdk","description":"SCORE - La luz mala - D''Antona, E.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-23 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-24 · Luna, M. - Cuarteto de cuerdas Nro. 1 «Miniaturas» ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-24]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Luna')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Maximiliano')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Luna', 'Maximiliano') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Cuarteto de cuerdas Nro. 1 «Miniaturas»</p>',
      490,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-24]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 24 (carpeta de AAC).
Duración: PDF «8''10''''».
Instrumentación: override.formacion.
PDF «score y partes» dividido por silla (SCORE 1-19; Violín 1 20-22; Violín 2 23-26; Viola 27-29; Violoncello 30-32).
Carpeta original: https://drive.google.com/drive/folders/1Ys3mKymuSzzIzzCb1JYpZzbSSDayeag9',
      'Str',
      'https://drive.google.com/drive/folders/17wUYAXAd5HqsQ7ZJ2cihQZaRXfc9YXqY',
      '[{"url":"https://drive.google.com/file/d/1kLka1_PWMzp9CcrnyyYdpGtu07yr-IlO/view?usp=drivesdk","name":"AUDIO - Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M.mp3","label":"Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M","drive_file_id":"1kLka1_PWMzp9CcrnyyYdpGtu07yr-IlO"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/18Kse7vgx_n8hdC4f0mf2kD0Bg9IooJ6Q/view?usp=drivesdk","description":"Viola - Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1YY7CykYiPVC7s7usbNMks5mY2VaYny2P/view?usp=drivesdk","description":"Violoncello - Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1t32FtZMqOTSl6VoQaUMQPjXHh9D7VFS7/view?usp=drivesdk","description":"Violín 2 - Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1fgrH9Y9NozAu8EXYwfmIkq9CkhCLOuGy/view?usp=drivesdk","description":"SCORE - Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1hNTilUCGjPDxMcQn2AC4b3dodfVxB_5t/view?usp=drivesdk","description":"Violín 1 - Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-24 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-25 · Tellechea, T. - Insinuación Nro. 1 ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-25]') LIMIT 1;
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
      '<p>Insinuación Nro. 1</p>',
      360,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-25]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 25 (archivo de AAC).
Duración: PDF «6''».
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1q2I3AZyN4krctrlTekIACoYjgDDjtQvF/view',
      'Str',
      'https://drive.google.com/drive/folders/1sqbqEuQM9IX-qEFcChT9buUUo0bn8wv8',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1dDzFjReoXpKvPJd2HrkK3CVlPNCAazUi/view?usp=drivesdk","description":"SCORE - Insinuación Nro. 1 - Tellechea, T.pdf"}]', NULL, false);
    UPDATE obras SET instrumentacion = 'Str' WHERE id = _id_obra;
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-25 -> id %', _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-26 · Tellechea, T. - Insinuación Nro. 2 ========
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-26]') LIMIT 1;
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
      '<p>Insinuación Nro. 2</p>',
      240,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-26]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 26 (archivo de AAC).
Duración: PDF «4''».
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1clkUcT2_vhHLUtS-L1RnTS-2UIvw7TzD/view',
      'Str',
      'https://drive.google.com/drive/folders/1iY3vr5D6YBlYuRAuejoaQwfXnfE6aVxX',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1W_hmms2NQENG07cnATMNZAVU9AztKxPq/view?usp=drivesdk","description":"SCORE - Insinuación Nro. 2 - Tellechea, T.pdf"}]', NULL, false);
    UPDATE obras SET instrumentacion = 'Str' WHERE id = _id_obra;
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-26 -> id %', _id_obra;
  END IF;

END $$;

-- Ciclo de Cámara Nueva Música Argentina — cuarteto_cuerdas
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Catálogo NMA (tabla ciclo_camara_nma_obras: id_obra, organico, instituciones text[], orden, material_estado, notas).
-- Requiere que las obras ya estén cargadas (seed *_<organico>.sql). Idempotente: INSERT … WHERE NOT EXISTS + UPDATE.

DO $$
DECLARE
  _id_obra bigint;
BEGIN
  -- cuarteto_cuerdas-01
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-01]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-01 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['FAC']::text[], 1, 'completo', 'duracion_aproximada'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC']::text[], orden = 1, material_estado = 'completo', notas = 'duracion_aproximada'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-02
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-02]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-02 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['FAC']::text[], 2, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC']::text[], orden = 2, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-03
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-03]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-03 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['FAC']::text[], 3, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC']::text[], orden = 3, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-04
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-04]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-04 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['FAC']::text[], 4, 'completo', 'duracion_aproximada'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC']::text[], orden = 4, material_estado = 'completo', notas = 'duracion_aproximada'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-05
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-05]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-05 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['FAC']::text[], 5, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC']::text[], orden = 5, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-06
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-06]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-06 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['FAC']::text[], 6, 'completo', 'Formación estándar asumida (sin evidencia en el PDF ni en los archivos) · Solo SCORE: el PDF trae únicamente la partitura general (sin partes por silla) · Duración del PDF 10'' vs portada de la partitura ca. 11'' (se cargó la del PDF; verificar)'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC']::text[], orden = 6, material_estado = 'completo', notas = 'Formación estándar asumida (sin evidencia en el PDF ni en los archivos) · Solo SCORE: el PDF trae únicamente la partitura general (sin partes por silla) · Duración del PDF 10'' vs portada de la partitura ca. 11'' (se cargó la del PDF; verificar)'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-07
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-07]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-07 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['FAC']::text[], 7, 'completo', 'Formación estándar asumida (sin evidencia en el PDF ni en los archivos) · Solo SCORE: el PDF trae únicamente la partitura general manuscrita (sin partes por silla)'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC']::text[], orden = 7, material_estado = 'completo', notas = 'Formación estándar asumida (sin evidencia en el PDF ni en los archivos) · Solo SCORE: el PDF trae únicamente la partitura general manuscrita (sin partes por silla)'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-08
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-08]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-08 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 8, 'completo', 'Formación estándar asumida (sin evidencia en el PDF ni en los archivos) · Solo SCORE: el PDF trae únicamente la partitura general manuscrita (sin partes por silla) · La portada dice «para orquesta de cuerdas»; figura en el orgánico cuarteto de cuerdas del PDF del festival'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 8, material_estado = 'completo', notas = 'Formación estándar asumida (sin evidencia en el PDF ni en los archivos) · Solo SCORE: el PDF trae únicamente la partitura general manuscrita (sin partes por silla) · La portada dice «para orquesta de cuerdas»; figura en el orgánico cuarteto de cuerdas del PDF del festival'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-09
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-09]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-09 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 9, 'completo', 'Formación estándar asumida (sin evidencia en el PDF ni en los archivos) · Solo SCORE: el PDF trae únicamente la partitura general manuscrita (sin partes por silla) · La portada dice «para orquesta de cuerdas»; figura en el orgánico cuarteto de cuerdas del PDF del festival'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 9, material_estado = 'completo', notas = 'Formación estándar asumida (sin evidencia en el PDF ni en los archivos) · Solo SCORE: el PDF trae únicamente la partitura general manuscrita (sin partes por silla) · La portada dice «para orquesta de cuerdas»; figura en el orgánico cuarteto de cuerdas del PDF del festival'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-10
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-10]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-10 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['UNTREF']::text[], 10, 'duracion_pendiente', 'Para cuarteto de cuerdas amplificado. También figura en Quinteto de cuerdas · Falta la parte de Violín 1 en la carpeta (hay partitura general, Viola, Violín 2 y Violoncello). Duración sin dato y sin audio'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['UNTREF']::text[], orden = 10, material_estado = 'duracion_pendiente', notas = 'Para cuarteto de cuerdas amplificado. También figura en Quinteto de cuerdas · Falta la parte de Violín 1 en la carpeta (hay partitura general, Viola, Violín 2 y Violoncello). Duración sin dato y sin audio'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-11
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE id = 3173;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-11 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 11, 'completo', 'Admite movimientos sueltos · Obra preexistente reutilizada (obras.id 3173); no se copió la carpeta del PDF'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 11, material_estado = 'completo', notas = 'Admite movimientos sueltos · Obra preexistente reutilizada (obras.id 3173); no se copió la carpeta del PDF'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-12
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-12]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-12 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 12, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 12, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-13
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-13]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-13 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 13, 'completo', 'Los 4 audios (un movimiento cada uno) suman 16:06; se carga la duración del PDF (13:30)'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 13, material_estado = 'completo', notas = 'Los 4 audios (un movimiento cada uno) suman 16:06; se carga la duración del PDF (13:30)'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-14
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-14]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-14 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 14, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 14, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-15
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-15]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-15 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 15, 'completo', 'Suma de los movimientos: 5''20'''', 5''47'''' y 4''17'''''
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 15, material_estado = 'completo', notas = 'Suma de los movimientos: 5''20'''', 5''47'''' y 4''17'''''
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-16
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-16]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-16 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 16, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 16, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-17
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-17]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-17 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 17, 'completo', 'duracion_aproximada'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 17, material_estado = 'completo', notas = 'duracion_aproximada'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-18
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-18]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-18 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 18, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 18, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-19
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-19]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-19 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 19, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 19, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-20
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-20]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-20 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 20, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 20, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-21
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-21]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-21 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 21, 'completo', 'Cuarteto de cuerdas + flauta'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 21, material_estado = 'completo', notas = 'Cuarteto de cuerdas + flauta'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-22
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-22]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-22 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 22, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 22, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-23
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-23]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-23 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 23, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 23, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-24
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-24]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-24 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 24, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 24, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-25
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-25]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-25 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 25, 'completo', 'Solo SCORE: el PDF (22 págs.) trae únicamente la partitura general (Vln. I, Vln. II, Vla., Vc.), sin partes por silla'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 25, material_estado = 'completo', notas = 'Solo SCORE: el PDF (22 págs.) trae únicamente la partitura general (Vln. I, Vln. II, Vla., Vc.), sin partes por silla'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-26
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-26]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-26 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 26, 'completo', 'Solo SCORE: el PDF (14 págs.) trae únicamente la partitura general, sin partes por silla'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 26, material_estado = 'completo', notas = 'Solo SCORE: el PDF (14 págs.) trae únicamente la partitura general, sin partes por silla'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

END $$;
