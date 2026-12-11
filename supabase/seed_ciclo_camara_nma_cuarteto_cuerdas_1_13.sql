-- Ciclo de Cámara Nueva Música Argentina — cuarteto_cuerdas obras 1 a 13 (consolidado de lo aplicado a la BD linked).
-- Idempotente (marcador «Ciclo Cámara NMA [cuarteto_cuerdas-NN]» en obras.comentarios; catálogo con INSERT … WHERE NOT EXISTS + UPDATE).
-- Orden: 1-4, 5-9, 10 (Quipus; fila de cuarteto), 11 (reutiliza obra 3173), 12, 13.

-- Ciclo de Cámara Nueva Música Argentina — cuarteto_cuerdas
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Orgánico: cuarteto_cuerdas · 4 fila(s)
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
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1n4bWBpPKpEg8XLUgjPXEmHx289D7n-4s/view?usp=drivesdk","description":"Violoncello - Remembranzas 3 - Koppisch, N.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-04 -> id %', _id_obra;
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

END $$;

-- Ciclo de Cámara Nueva Música Argentina — cuarteto_cuerdas
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Orgánico: cuarteto_cuerdas · 5 fila(s)
-- Idempotente: cada obra se identifica por el marcador «Ciclo Cámara NMA [id]» al comienzo de obras.comentarios.
-- El INSERT en ciclo_camara_nma_obras va al final de este archivo, o en el *_catalogo.sql hermano si la tabla no existía al generar.

DO $$
DECLARE
  _id_obra bigint;
  _id_comp bigint;
BEGIN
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
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1qofaNvT3jXtDisWK2C03HRf4-6KcFkg8/view?usp=drivesdk","description":"Violoncello - Tensiones - Sozzi, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1SrseqaHm-o2MuM0CEi23QHx3fP5Oiz9M/view?usp=drivesdk","description":"Violín 1 - Tensiones - Sozzi, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1PvawHFRZQU6l6WeU23bGReZcR-ioKg-P/view?usp=drivesdk","description":"Violín 2 - Tensiones - Sozzi, N.pdf"}]', NULL, false);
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

END $$;

-- Ciclo de Cámara Nueva Música Argentina — cuarteto_cuerdas
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Catálogo NMA (tabla ciclo_camara_nma_obras: id_obra, organico, instituciones text[], orden, material_estado, notas).
-- Requiere que las obras ya estén cargadas (seed *_<organico>.sql). Idempotente: INSERT … WHERE NOT EXISTS + UPDATE.

DO $$
DECLARE
  _id_obra bigint;
BEGIN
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

END $$;

-- Ciclo de Cámara Nueva Música Argentina — cuarteto_cuerdas
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Orgánico: cuarteto_cuerdas · 1 fila(s)
-- Idempotente: cada obra se identifica por el marcador «Ciclo Cámara NMA [id]» al comienzo de obras.comentarios.
-- El INSERT en ciclo_camara_nma_obras va al final de este archivo, o en el *_catalogo.sql hermano si la tabla no existía al generar.

DO $$
DECLARE
  _id_obra bigint;
  _id_comp bigint;
BEGIN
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

END $$;

-- Ciclo de Cámara Nueva Música Argentina — cuarteto_cuerdas
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Catálogo NMA (tabla ciclo_camara_nma_obras: id_obra, organico, instituciones text[], orden, material_estado, notas).
-- Requiere que las obras ya estén cargadas (seed *_<organico>.sql). Idempotente: INSERT … WHERE NOT EXISTS + UPDATE.

DO $$
DECLARE
  _id_obra bigint;
BEGIN
  -- cuarteto_cuerdas-10
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-10]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-10 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['UNTREF']::text[], 10, 'duracion_pendiente', 'Cuarteto de cuerdas amplificado; también figura en el orgánico de quinteto de cuerdas · Partitura general, Viola, Violín 2 y Violoncello (falta la parte de Violín 1) · [interno] duración sin dato y sin audio · [interno] carpeta con GENERAL SCORE, Viola, Violín 2 y Violoncello; misma obra en cuarteto_cuerdas-10 y quinteto_cuerdas-02'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['UNTREF']::text[], orden = 10, material_estado = 'duracion_pendiente', notas = 'Cuarteto de cuerdas amplificado; también figura en el orgánico de quinteto de cuerdas · Partitura general, Viola, Violín 2 y Violoncello (falta la parte de Violín 1) · [interno] duración sin dato y sin audio · [interno] carpeta con GENERAL SCORE, Viola, Violín 2 y Violoncello; misma obra en cuarteto_cuerdas-10 y quinteto_cuerdas-02'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

END $$;

-- ---- cuarteto_cuerdas-11 ----
DO $$
DECLARE
  _id_obra bigint;
  _id_comp bigint;
BEGIN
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
END $$;

-- Catálogo de cuarteto_cuerdas-11 (obra reutilizada 3173)
DO $$
DECLARE
  _id_obra bigint;
BEGIN
  SELECT id INTO _id_obra FROM obras WHERE id = 3173;
  IF _id_obra IS NOT NULL THEN
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 11, 'completo', 'Admite movimientos sueltos · Obra preexistente reutilizada (obras.id 3173); no se copió la carpeta del PDF'
    WHERE NOT EXISTS (SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas');
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 11, material_estado = 'completo', notas = 'Admite movimientos sueltos · Obra preexistente reutilizada (obras.id 3173); no se copió la carpeta del PDF'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;
END $$;
-- Ciclo de Cámara Nueva Música Argentina — cuarteto_cuerdas
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Orgánico: cuarteto_cuerdas · 1 fila(s)
-- Idempotente: cada obra se identifica por el marcador «Ciclo Cámara NMA [id]» al comienzo de obras.comentarios.
-- El INSERT en ciclo_camara_nma_obras va al final de este archivo, o en el *_catalogo.sql hermano si la tabla no existía al generar.

DO $$
DECLARE
  _id_obra bigint;
  _id_comp bigint;
BEGIN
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
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/17lHIRVWTBn1mVHmTH9kaLSCEYedXsPwO/view?usp=drivesdk","description":"Viola - Cuarteto de cuerdas - op.37 - Llamazares, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1nMvouJGUCOhDSb4acqXeiSR9WmhhNfYX/view?usp=drivesdk","description":"Violoncello - Cuarteto de cuerdas - op.37 - Llamazares, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1DS7qmzN510cyp05KZmQqHGRmUhOnwr5w/view?usp=drivesdk","description":"Violín 1 - Cuarteto de cuerdas - op.37 - Llamazares, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/19FevatKJ9dhTWqbN95xNqC57Tl6MlrFq/view?usp=drivesdk","description":"Violín 2 - Cuarteto de cuerdas - op.37 - Llamazares, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1ulnt93muqYDbhlcAjup_PGMVNcUAXOka/view?usp=drivesdk","description":"SCORE - Cuarteto de cuerdas - op.37 - Llamazares, P.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-12 -> id %', _id_obra;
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

END $$;

-- Ciclo de Cámara Nueva Música Argentina — cuarteto_cuerdas
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Orgánico: cuarteto_cuerdas · 1 fila(s)
-- Idempotente: cada obra se identifica por el marcador «Ciclo Cámara NMA [id]» al comienzo de obras.comentarios.
-- El INSERT en ciclo_camara_nma_obras va al final de este archivo, o en el *_catalogo.sql hermano si la tabla no existía al generar.

DO $$
DECLARE
  _id_obra bigint;
  _id_comp bigint;
BEGIN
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

END $$;

-- Ciclo de Cámara Nueva Música Argentina — cuarteto_cuerdas
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Catálogo NMA (tabla ciclo_camara_nma_obras: id_obra, organico, instituciones text[], orden, material_estado, notas).
-- Requiere que las obras ya estén cargadas (seed *_<organico>.sql). Idempotente: INSERT … WHERE NOT EXISTS + UPDATE.

DO $$
DECLARE
  _id_obra bigint;
BEGIN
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

END $$;
