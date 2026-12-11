-- Ciclo de Cámara Nueva Música Argentina — cuarteto_cuerdas
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Orgánico: cuarteto_cuerdas · 6 fila(s)
-- Idempotente: cada obra se identifica por el marcador «Ciclo Cámara NMA [id]» al comienzo de obras.comentarios.
-- El INSERT en ciclo_camara_nma_obras va al final de este archivo, o en el *_catalogo.sql hermano si la tabla no existía al generar.

DO $$
DECLARE
  _id_obra bigint;
  _id_comp bigint;
BEGIN
  -- ======== cuarteto_cuerdas-21 · Figueroa Mañas, A.I. - Alucitango ========
  -- POSIBLE DUPLICADO: obra 4017 «Alucitango» (revisar antes de aplicar)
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
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Alucitango</p>',
      duracion_segundos = 480,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [cuarteto_cuerdas-21]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 21 (archivo de AAC).
Observación del PDF: Cuarteto de cuerdas + flauta
Duración: PDF «8''».
Instrumentación: override.formacion.
PDF «score y partes» dividido por silla (SCORE 1-36; Violoncello 37-43; Flauta 44-50; Viola 51-57; Violín 1 58-64; Violín 2 65-70). Cuarteto de cuerdas + flauta. El SCORE incluye las notas de ejecución (págs. 33-36).
Carpeta original: https://drive.google.com/file/d/1HmLNlxFL93KQZyVyVSU4U3damUQEHGep/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Flauta', 'Viola', 'Violoncello', 'Violín 1', 'Violín 2', 'SCORE');
    UPDATE obras_particellas SET id_instrumento = '05', url_archivo = '[{"url":"https://drive.google.com/file/d/1N_7AXGyijfMy8q-NR4yUfVV4QR5sgOkc/view?usp=drivesdk","description":"Flauta - Alucitango - Figueroa Mañas, A.I.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Flauta';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1N_7AXGyijfMy8q-NR4yUfVV4QR5sgOkc/view?usp=drivesdk","description":"Flauta - Alucitango - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '02', url_archivo = '[{"url":"https://drive.google.com/file/d/1IMdpvyeDHMfnZJtJlaspgCXjNbQvT_jQ/view?usp=drivesdk","description":"Viola - Alucitango - Figueroa Mañas, A.I.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Viola';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1IMdpvyeDHMfnZJtJlaspgCXjNbQvT_jQ/view?usp=drivesdk","description":"Viola - Alucitango - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '03', url_archivo = '[{"url":"https://drive.google.com/file/d/1vQr8iYPY1Yv5SElttfxcBPbNaOPBR7LA/view?usp=drivesdk","description":"Violoncello - Alucitango - Figueroa Mañas, A.I.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violoncello';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1vQr8iYPY1Yv5SElttfxcBPbNaOPBR7LA/view?usp=drivesdk","description":"Violoncello - Alucitango - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/15GkQa8kCVWNHIBdpcz41215KkWkSuGez/view?usp=drivesdk","description":"Violín 1 - Alucitango - Figueroa Mañas, A.I.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 1';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/15GkQa8kCVWNHIBdpcz41215KkWkSuGez/view?usp=drivesdk","description":"Violín 1 - Alucitango - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1IrwPz9ksctLq1BTKNs362ZNXtxtWVtDU/view?usp=drivesdk","description":"Violín 2 - Alucitango - Figueroa Mañas, A.I.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 2';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1IrwPz9ksctLq1BTKNs362ZNXtxtWVtDU/view?usp=drivesdk","description":"Violín 2 - Alucitango - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1uAaKi_CZ3Lnc3R_FpaVBulxrC649vogv/view?usp=drivesdk","description":"SCORE - Alucitango - Figueroa Mañas, A.I.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1uAaKi_CZ3Lnc3R_FpaVBulxrC649vogv/view?usp=drivesdk","description":"SCORE - Alucitango - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== cuarteto_cuerdas-22 · Romanelli, F. - Urdimbre ========
  -- POSIBLE DUPLICADO: obra 4018 «Urdimbre» (revisar antes de aplicar)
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
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Urdimbre</p>',
      duracion_segundos = 510,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [cuarteto_cuerdas-22]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 22 (archivo de AAC).
Duración: PDF «8''30''''».
Instrumentación: override.formacion.
PDF «score y partes» dividido por silla (SCORE 1-10; Violín 1 11-13; Violín 2 14-16; Viola 17-19; Violoncello 20-22).
Carpeta original: https://drive.google.com/file/d/12_rPI6UAMgJK3haZI79ACH2aBF_98QES/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Viola', 'Violoncello', 'Violín 1', 'Violín 2', 'SCORE');
    UPDATE obras_particellas SET id_instrumento = '02', url_archivo = '[{"url":"https://drive.google.com/file/d/1zkGPXvW912i1pwvHqp5I1QCGUM00y2FM/view?usp=drivesdk","description":"Viola - Urdimbre - Romanelli, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Viola';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1zkGPXvW912i1pwvHqp5I1QCGUM00y2FM/view?usp=drivesdk","description":"Viola - Urdimbre - Romanelli, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '03', url_archivo = '[{"url":"https://drive.google.com/file/d/1t4Wc2m0BzwbTNjZt6MkMdGbkNjUAewza/view?usp=drivesdk","description":"Violoncello - Urdimbre - Romanelli, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violoncello';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1t4Wc2m0BzwbTNjZt6MkMdGbkNjUAewza/view?usp=drivesdk","description":"Violoncello - Urdimbre - Romanelli, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1F-2Mx4ZivhFf-MWQsp9AHImeLisVCIwz/view?usp=drivesdk","description":"Violín 1 - Urdimbre - Romanelli, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 1';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1F-2Mx4ZivhFf-MWQsp9AHImeLisVCIwz/view?usp=drivesdk","description":"Violín 1 - Urdimbre - Romanelli, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/15wZisTFktko1qYjR6NO1nuhHKGKijJi6/view?usp=drivesdk","description":"Violín 2 - Urdimbre - Romanelli, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 2';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/15wZisTFktko1qYjR6NO1nuhHKGKijJi6/view?usp=drivesdk","description":"Violín 2 - Urdimbre - Romanelli, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1pvkKYnEdyHzgLIUtOeTPpYkcylF3Vh2w/view?usp=drivesdk","description":"SCORE - Urdimbre - Romanelli, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1pvkKYnEdyHzgLIUtOeTPpYkcylF3Vh2w/view?usp=drivesdk","description":"SCORE - Urdimbre - Romanelli, F.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== cuarteto_cuerdas-23 · D'Antona, E. - La luz mala ========
  -- POSIBLE DUPLICADO: obra 4019 «La luz mala» (revisar antes de aplicar)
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
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>La luz mala</p>',
      duracion_segundos = 380,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [cuarteto_cuerdas-23]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 23 (carpeta de AAC).
Duración: PDF «6''20''''».
Instrumentación: override.formacion.
PDF «score y partes» dividido por silla (SCORE 1-15; Violoncello 16-21; Viola 22-27; Violín 1 28-33; Violín 2 34-38).
Carpeta original: https://drive.google.com/drive/folders/1lUkjW5YFIOXwJ2fdaUwxGYmutx2gukw2',
      audios = '[{"url":"https://drive.google.com/file/d/1a3N1kgIxtiyqDs7gdAywyT1_cgUJNwdJ/view?usp=drivesdk","name":"AUDIO - La luz mala - D''Antona, E.mp3","label":"La luz mala - D''Antona, E","drive_file_id":"1a3N1kgIxtiyqDs7gdAywyT1_cgUJNwdJ"}]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Viola', 'Violoncello', 'Violín 1', 'Violín 2', 'SCORE');
    UPDATE obras_particellas SET id_instrumento = '02', url_archivo = '[{"url":"https://drive.google.com/file/d/1T9FHR6466lfDXKvOoSjVWj1YBfai2CwB/view?usp=drivesdk","description":"Viola - La luz mala - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Viola';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1T9FHR6466lfDXKvOoSjVWj1YBfai2CwB/view?usp=drivesdk","description":"Viola - La luz mala - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '03', url_archivo = '[{"url":"https://drive.google.com/file/d/1zvT3IN1FchcJ37D67exv5Sw8l3LTGjqU/view?usp=drivesdk","description":"Violoncello - La luz mala - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violoncello';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1zvT3IN1FchcJ37D67exv5Sw8l3LTGjqU/view?usp=drivesdk","description":"Violoncello - La luz mala - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1_oAjgx-rdQwOW2kM9iSyZyMiwDyp-hPv/view?usp=drivesdk","description":"Violín 1 - La luz mala - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 1';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1_oAjgx-rdQwOW2kM9iSyZyMiwDyp-hPv/view?usp=drivesdk","description":"Violín 1 - La luz mala - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1yvHoLuynECrPcA5hCjr8iFuTYzNE0AKd/view?usp=drivesdk","description":"Violín 2 - La luz mala - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 2';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1yvHoLuynECrPcA5hCjr8iFuTYzNE0AKd/view?usp=drivesdk","description":"Violín 2 - La luz mala - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1r4bBWDtzkrt5LXMTwCp8FNSmEvfy0RjR/view?usp=drivesdk","description":"SCORE - La luz mala - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1r4bBWDtzkrt5LXMTwCp8FNSmEvfy0RjR/view?usp=drivesdk","description":"SCORE - La luz mala - D''Antona, E.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== cuarteto_cuerdas-24 · Luna, M. - Cuarteto de cuerdas Nro. 1 «Miniaturas» ========
  -- POSIBLE DUPLICADO: obra 4020 «Cuarteto de cuerdas Nro. 1 «Miniaturas»» (revisar antes de aplicar)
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
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Cuarteto de cuerdas Nro. 1 «Miniaturas»</p>',
      duracion_segundos = 490,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [cuarteto_cuerdas-24]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 24 (carpeta de AAC).
Duración: PDF «8''10''''».
Instrumentación: override.formacion.
PDF «score y partes» dividido por silla (SCORE 1-19; Violín 1 20-22; Violín 2 23-26; Viola 27-29; Violoncello 30-32).
Carpeta original: https://drive.google.com/drive/folders/1Ys3mKymuSzzIzzCb1JYpZzbSSDayeag9',
      audios = '[{"url":"https://drive.google.com/file/d/1kLka1_PWMzp9CcrnyyYdpGtu07yr-IlO/view?usp=drivesdk","name":"AUDIO - Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M.mp3","label":"Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M","drive_file_id":"1kLka1_PWMzp9CcrnyyYdpGtu07yr-IlO"}]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Viola', 'Violoncello', 'Violín 2', 'SCORE', 'Violín 1');
    UPDATE obras_particellas SET id_instrumento = '02', url_archivo = '[{"url":"https://drive.google.com/file/d/18Kse7vgx_n8hdC4f0mf2kD0Bg9IooJ6Q/view?usp=drivesdk","description":"Viola - Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Viola';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/18Kse7vgx_n8hdC4f0mf2kD0Bg9IooJ6Q/view?usp=drivesdk","description":"Viola - Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '03', url_archivo = '[{"url":"https://drive.google.com/file/d/1YY7CykYiPVC7s7usbNMks5mY2VaYny2P/view?usp=drivesdk","description":"Violoncello - Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violoncello';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1YY7CykYiPVC7s7usbNMks5mY2VaYny2P/view?usp=drivesdk","description":"Violoncello - Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1t32FtZMqOTSl6VoQaUMQPjXHh9D7VFS7/view?usp=drivesdk","description":"Violín 2 - Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 2';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1t32FtZMqOTSl6VoQaUMQPjXHh9D7VFS7/view?usp=drivesdk","description":"Violín 2 - Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1fgrH9Y9NozAu8EXYwfmIkq9CkhCLOuGy/view?usp=drivesdk","description":"SCORE - Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1fgrH9Y9NozAu8EXYwfmIkq9CkhCLOuGy/view?usp=drivesdk","description":"SCORE - Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1hNTilUCGjPDxMcQn2AC4b3dodfVxB_5t/view?usp=drivesdk","description":"Violín 1 - Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 1';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1hNTilUCGjPDxMcQn2AC4b3dodfVxB_5t/view?usp=drivesdk","description":"Violín 1 - Cuarteto de cuerdas Nro. 1 «Miniaturas» - Luna, M.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== cuarteto_cuerdas-25 · Tellechea, T. - Insinuación Nro. 1 ========
  -- POSIBLE DUPLICADO: obra 4021 «Insinuación Nro. 1» (revisar antes de aplicar)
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
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Insinuación Nro. 1</p>',
      duracion_segundos = 360,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [cuarteto_cuerdas-25]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 25 (archivo de AAC).
Duración: PDF «6''».
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1q2I3AZyN4krctrlTekIACoYjgDDjtQvF/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('SCORE');
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1dDzFjReoXpKvPJd2HrkK3CVlPNCAazUi/view?usp=drivesdk","description":"SCORE - Insinuación Nro. 1 - Tellechea, T.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1dDzFjReoXpKvPJd2HrkK3CVlPNCAazUi/view?usp=drivesdk","description":"SCORE - Insinuación Nro. 1 - Tellechea, T.pdf"}]', NULL, false);
    END IF;
    UPDATE obras SET instrumentacion = 'Str' WHERE id = _id_obra;
  END IF;

  -- ======== cuarteto_cuerdas-26 · Tellechea, T. - Insinuación Nro. 2 ========
  -- POSIBLE DUPLICADO: obra 4022 «Insinuación Nro. 2» (revisar antes de aplicar)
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
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Insinuación Nro. 2</p>',
      duracion_segundos = 240,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [cuarteto_cuerdas-26]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 26 (archivo de AAC).
Duración: PDF «4''».
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1clkUcT2_vhHLUtS-L1RnTS-2UIvw7TzD/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('SCORE');
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1W_hmms2NQENG07cnATMNZAVU9AztKxPq/view?usp=drivesdk","description":"SCORE - Insinuación Nro. 2 - Tellechea, T.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1W_hmms2NQENG07cnATMNZAVU9AztKxPq/view?usp=drivesdk","description":"SCORE - Insinuación Nro. 2 - Tellechea, T.pdf"}]', NULL, false);
    END IF;
    UPDATE obras SET instrumentacion = 'Str' WHERE id = _id_obra;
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
  -- cuarteto_cuerdas-21
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-21]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-21 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 21, 'completo', 'Cuarteto de cuerdas y flauta · Partitura y partes por instrumento (flauta, violines, viola y violonchelo) · [interno] PDF único «score + partes» dividido por silla; el SCORE incluye las notas de ejecución (págs. 33-36); sin audio'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 21, material_estado = 'completo', notas = 'Cuarteto de cuerdas y flauta · Partitura y partes por instrumento (flauta, violines, viola y violonchelo) · [interno] PDF único «score + partes» dividido por silla; el SCORE incluye las notas de ejecución (págs. 33-36); sin audio'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-22
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-22]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-22 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 22, 'completo', 'Cuarteto de cuerdas · Partitura y partes por instrumento · [interno] PDF único «score + partes» dividido por silla; sin audio'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 22, material_estado = 'completo', notas = 'Cuarteto de cuerdas · Partitura y partes por instrumento · [interno] PDF único «score + partes» dividido por silla; sin audio'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-23
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-23]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-23 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 23, 'completo', 'Cuarteto de cuerdas · Partitura, partes por instrumento y audio · [interno] PDF único «score + partes» dividido por silla; audio 6:26 vs 6''20'''' del PDF (se cargó la del PDF)'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 23, material_estado = 'completo', notas = 'Cuarteto de cuerdas · Partitura, partes por instrumento y audio · [interno] PDF único «score + partes» dividido por silla; audio 6:26 vs 6''20'''' del PDF (se cargó la del PDF)'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-24
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-24]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-24 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 24, 'completo', 'Cuarteto de cuerdas · Partitura, partes por instrumento y audio · [interno] PDF único «score + partes» dividido por silla; audio 8:06 vs 8''10'''' del PDF (se cargó la del PDF)'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 24, material_estado = 'completo', notas = 'Cuarteto de cuerdas · Partitura, partes por instrumento y audio · [interno] PDF único «score + partes» dividido por silla; audio 8:06 vs 8''10'''' del PDF (se cargó la del PDF)'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-25
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-25]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-25 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 25, 'completo', 'Cuarteto de cuerdas · duracion_aproximada · Solo partitura general (sin partes por instrumento) · [interno] SCORE único: el PDF (22 págs.) trae solo la partitura; sin audio'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 25, material_estado = 'completo', notas = 'Cuarteto de cuerdas · duracion_aproximada · Solo partitura general (sin partes por instrumento) · [interno] SCORE único: el PDF (22 págs.) trae solo la partitura; sin audio'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

  -- cuarteto_cuerdas-26
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-26]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-26 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'cuarteto_cuerdas', ARRAY['AAC']::text[], 26, 'completo', 'Cuarteto de cuerdas · duracion_aproximada · Solo partitura general (sin partes por instrumento) · [interno] SCORE único: el PDF (14 págs.) trae solo la partitura; sin audio'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 26, material_estado = 'completo', notas = 'Cuarteto de cuerdas · duracion_aproximada · Solo partitura general (sin partes por instrumento) · [interno] SCORE único: el PDF (14 págs.) trae solo la partitura; sin audio'
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END IF;

END $$;
