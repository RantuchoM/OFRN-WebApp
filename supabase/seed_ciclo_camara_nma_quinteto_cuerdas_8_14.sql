-- Ciclo de Cámara Nueva Música Argentina — quinteto_cuerdas
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Orgánico: quinteto_cuerdas · 7 fila(s)
-- Idempotente: cada obra se identifica por el marcador «Ciclo Cámara NMA [id]» al comienzo de obras.comentarios.
-- El INSERT en ciclo_camara_nma_obras va al final de este archivo, o en el *_catalogo.sql hermano si la tabla no existía al generar.

DO $$
DECLARE
  _id_obra bigint;
  _id_comp bigint;
BEGIN
  -- ======== quinteto_cuerdas-08 · Lerman, F. - 4 escenas tangueras ========
  -- POSIBLE DUPLICADO: obra 4001 «4 escenas tangueras» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-08]') LIMIT 1;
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
      '<p>4 escenas tangueras</p>',
      NULL,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [quinteto_cuerdas-08]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 8 (carpeta de AAC).
Observación del PDF: Saxofón alto y quinteto de cuerdas
Duración: PDF «sin dato».
Instrumentación: override.formacion.
El .txt de la carpeta trae un link de YouTube de la versión para saxo alto y piano (no de esta versión con cuerdas): no se cargó como link_youtube. Nota del compositor: en la versión con quinteto de cuerdas el compositor puede tocar como solista.
Archivos de la carpeta original no importados como particella/audio: 4 escenas tangueras - alto sax y piano -link Youtube.txt.
Carpeta original: https://drive.google.com/drive/folders/154ifTMtvLjm2H_9XALnny87h7q1ccYzG',
      'Str + Saxofón',
      'https://drive.google.com/drive/folders/14r7523hp6c6Pm7fvcsD7iaw3hJOk2LRo',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1g3MCmwQNFdFFyMtl4HrUWXNrc4wL6zky/view?usp=drivesdk","description":"Contrabajo - 4 escenas tangueras - Lerman, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '16', 'Saxofón', '[{"url":"https://drive.google.com/file/d/18obFD3LJTLrOuv3lJNZMLup5FwK_j4kX/view?usp=drivesdk","description":"Saxofón - 4 escenas tangueras - Lerman, F.pdf"}]', 'Saxofón alto', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1pzLRE3XsxeHEDePE1SlB1xPU92PVe3qK/view?usp=drivesdk","description":"Viola - 4 escenas tangueras - Lerman, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1d-08UC6K5gADEXSObjnuFHeFzROnYoza/view?usp=drivesdk","description":"Violoncello - 4 escenas tangueras - Lerman, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1G1P1ZEcQcsmoyHd8ylYbvB5cghymaXv2/view?usp=drivesdk","description":"Violín 1 - 4 escenas tangueras - Lerman, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/137Zvt3tTEm_Zg2Yr6mPX27FPczYBKZ9P/view?usp=drivesdk","description":"Violín 2 - 4 escenas tangueras - Lerman, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1M07Ya1_mFkeK8OwhN1YlgIffRFLh-ojt/view?usp=drivesdk","description":"SCORE - 4 escenas tangueras - Lerman, F.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): quinteto_cuerdas-08 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>4 escenas tangueras</p>',
      duracion_segundos = duracion_segundos,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [quinteto_cuerdas-08]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 8 (carpeta de AAC).
Observación del PDF: Saxofón alto y quinteto de cuerdas
Duración: PDF «sin dato».
Instrumentación: override.formacion.
El .txt de la carpeta trae un link de YouTube de la versión para saxo alto y piano (no de esta versión con cuerdas): no se cargó como link_youtube. Nota del compositor: en la versión con quinteto de cuerdas el compositor puede tocar como solista.
Archivos de la carpeta original no importados como particella/audio: 4 escenas tangueras - alto sax y piano -link Youtube.txt.
Carpeta original: https://drive.google.com/drive/folders/154ifTMtvLjm2H_9XALnny87h7q1ccYzG',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Contrabajo', 'Saxofón', 'Viola', 'Violoncello', 'Violín 1', 'Violín 2', 'SCORE');
    UPDATE obras_particellas SET id_instrumento = '04', url_archivo = '[{"url":"https://drive.google.com/file/d/1g3MCmwQNFdFFyMtl4HrUWXNrc4wL6zky/view?usp=drivesdk","description":"Contrabajo - 4 escenas tangueras - Lerman, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Contrabajo';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1g3MCmwQNFdFFyMtl4HrUWXNrc4wL6zky/view?usp=drivesdk","description":"Contrabajo - 4 escenas tangueras - Lerman, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '16', url_archivo = '[{"url":"https://drive.google.com/file/d/18obFD3LJTLrOuv3lJNZMLup5FwK_j4kX/view?usp=drivesdk","description":"Saxofón - 4 escenas tangueras - Lerman, F.pdf"}]', nota_organico = 'Saxofón alto', es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Saxofón';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '16', 'Saxofón', '[{"url":"https://drive.google.com/file/d/18obFD3LJTLrOuv3lJNZMLup5FwK_j4kX/view?usp=drivesdk","description":"Saxofón - 4 escenas tangueras - Lerman, F.pdf"}]', 'Saxofón alto', false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '02', url_archivo = '[{"url":"https://drive.google.com/file/d/1pzLRE3XsxeHEDePE1SlB1xPU92PVe3qK/view?usp=drivesdk","description":"Viola - 4 escenas tangueras - Lerman, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Viola';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1pzLRE3XsxeHEDePE1SlB1xPU92PVe3qK/view?usp=drivesdk","description":"Viola - 4 escenas tangueras - Lerman, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '03', url_archivo = '[{"url":"https://drive.google.com/file/d/1d-08UC6K5gADEXSObjnuFHeFzROnYoza/view?usp=drivesdk","description":"Violoncello - 4 escenas tangueras - Lerman, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violoncello';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1d-08UC6K5gADEXSObjnuFHeFzROnYoza/view?usp=drivesdk","description":"Violoncello - 4 escenas tangueras - Lerman, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1G1P1ZEcQcsmoyHd8ylYbvB5cghymaXv2/view?usp=drivesdk","description":"Violín 1 - 4 escenas tangueras - Lerman, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 1';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1G1P1ZEcQcsmoyHd8ylYbvB5cghymaXv2/view?usp=drivesdk","description":"Violín 1 - 4 escenas tangueras - Lerman, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/137Zvt3tTEm_Zg2Yr6mPX27FPczYBKZ9P/view?usp=drivesdk","description":"Violín 2 - 4 escenas tangueras - Lerman, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 2';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/137Zvt3tTEm_Zg2Yr6mPX27FPczYBKZ9P/view?usp=drivesdk","description":"Violín 2 - 4 escenas tangueras - Lerman, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1M07Ya1_mFkeK8OwhN1YlgIffRFLh-ojt/view?usp=drivesdk","description":"SCORE - 4 escenas tangueras - Lerman, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1M07Ya1_mFkeK8OwhN1YlgIffRFLh-ojt/view?usp=drivesdk","description":"SCORE - 4 escenas tangueras - Lerman, F.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== quinteto_cuerdas-09 · Posternak, N. - Chaya Ganesha ========
  -- POSIBLE DUPLICADO: obra 4002 «Chaya Ganesha» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-09]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Posternak')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Nicolás')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Posternak', 'Nicolás') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Chaya Ganesha</p>',
      180,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [quinteto_cuerdas-09]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 9 (carpeta de AAC).
Duración: PDF «3''».
Instrumentación: partes reales.
PDF «score y partes» dividido por silla (score págs. 1-8, con portada; violín I 9-10, violín II 11-12, viola 13-14, violonchelo 15-16, contrabajo 17-18). Ganadora del primer concurso de Composición del Conservatorio de Buenos Aires Julián Aguirre 2018.
Carpeta original: https://drive.google.com/drive/folders/1dUdFszHD2ZE_tgEHtR6joVj7gTrEFLwl',
      'Str',
      'https://drive.google.com/drive/folders/1_eZqZrlsnrcCpzOiYW3i0KQImVc4J-Lz',
      '[{"url":"https://drive.google.com/file/d/1lO-HnbjWSDHPUEtim6ji6XjN9YlojDR7/view?usp=drivesdk","name":"AUDIO - Chaya Ganesha - Posternak, N.wav","label":"Chaya Ganesha - Posternak, N","drive_file_id":"1lO-HnbjWSDHPUEtim6ji6XjN9YlojDR7"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1qjvt_6F_mMBUXYv5FI9y2ldFZiAPQnAc/view?usp=drivesdk","description":"Contrabajo - Chaya Ganesha - Posternak, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1UpDfnswf7vdOHRFeY5Y_Y-1B0MUjyayz/view?usp=drivesdk","description":"Viola - Chaya Ganesha - Posternak, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1K1jJVIQzUccssPdH-N4s0dEuf_5EZlM4/view?usp=drivesdk","description":"Violoncello - Chaya Ganesha - Posternak, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1JEPysSBe_CuH3snAYV3QJjZh0-rs3mN-/view?usp=drivesdk","description":"Violín 1 - Chaya Ganesha - Posternak, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1e6sMj7XgluiiNHj2Zazn58zprO1--B2O/view?usp=drivesdk","description":"Violín 2 - Chaya Ganesha - Posternak, N.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1baG0f6T8RVHsaWDLAL7E-A1Baty8jVtB/view?usp=drivesdk","description":"SCORE - Chaya Ganesha - Posternak, N.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): quinteto_cuerdas-09 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Chaya Ganesha</p>',
      duracion_segundos = 180,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [quinteto_cuerdas-09]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 9 (carpeta de AAC).
Duración: PDF «3''».
Instrumentación: partes reales.
PDF «score y partes» dividido por silla (score págs. 1-8, con portada; violín I 9-10, violín II 11-12, viola 13-14, violonchelo 15-16, contrabajo 17-18). Ganadora del primer concurso de Composición del Conservatorio de Buenos Aires Julián Aguirre 2018.
Carpeta original: https://drive.google.com/drive/folders/1dUdFszHD2ZE_tgEHtR6joVj7gTrEFLwl',
      audios = '[{"url":"https://drive.google.com/file/d/1lO-HnbjWSDHPUEtim6ji6XjN9YlojDR7/view?usp=drivesdk","name":"AUDIO - Chaya Ganesha - Posternak, N.wav","label":"Chaya Ganesha - Posternak, N","drive_file_id":"1lO-HnbjWSDHPUEtim6ji6XjN9YlojDR7"}]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Contrabajo', 'Viola', 'Violoncello', 'Violín 1', 'Violín 2', 'SCORE');
    UPDATE obras_particellas SET id_instrumento = '04', url_archivo = '[{"url":"https://drive.google.com/file/d/1qjvt_6F_mMBUXYv5FI9y2ldFZiAPQnAc/view?usp=drivesdk","description":"Contrabajo - Chaya Ganesha - Posternak, N.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Contrabajo';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1qjvt_6F_mMBUXYv5FI9y2ldFZiAPQnAc/view?usp=drivesdk","description":"Contrabajo - Chaya Ganesha - Posternak, N.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '02', url_archivo = '[{"url":"https://drive.google.com/file/d/1UpDfnswf7vdOHRFeY5Y_Y-1B0MUjyayz/view?usp=drivesdk","description":"Viola - Chaya Ganesha - Posternak, N.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Viola';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1UpDfnswf7vdOHRFeY5Y_Y-1B0MUjyayz/view?usp=drivesdk","description":"Viola - Chaya Ganesha - Posternak, N.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '03', url_archivo = '[{"url":"https://drive.google.com/file/d/1K1jJVIQzUccssPdH-N4s0dEuf_5EZlM4/view?usp=drivesdk","description":"Violoncello - Chaya Ganesha - Posternak, N.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violoncello';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1K1jJVIQzUccssPdH-N4s0dEuf_5EZlM4/view?usp=drivesdk","description":"Violoncello - Chaya Ganesha - Posternak, N.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1JEPysSBe_CuH3snAYV3QJjZh0-rs3mN-/view?usp=drivesdk","description":"Violín 1 - Chaya Ganesha - Posternak, N.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 1';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1JEPysSBe_CuH3snAYV3QJjZh0-rs3mN-/view?usp=drivesdk","description":"Violín 1 - Chaya Ganesha - Posternak, N.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1e6sMj7XgluiiNHj2Zazn58zprO1--B2O/view?usp=drivesdk","description":"Violín 2 - Chaya Ganesha - Posternak, N.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 2';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1e6sMj7XgluiiNHj2Zazn58zprO1--B2O/view?usp=drivesdk","description":"Violín 2 - Chaya Ganesha - Posternak, N.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1baG0f6T8RVHsaWDLAL7E-A1Baty8jVtB/view?usp=drivesdk","description":"SCORE - Chaya Ganesha - Posternak, N.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1baG0f6T8RVHsaWDLAL7E-A1Baty8jVtB/view?usp=drivesdk","description":"SCORE - Chaya Ganesha - Posternak, N.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== quinteto_cuerdas-10 · Adamo, G. - Seis poemas, Op. 11 ========
  -- POSIBLE DUPLICADO: obra 4003 «Seis poemas, Op. 11» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-10]') LIMIT 1;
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
      '<p>Seis poemas, Op. 11</p>',
      570,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [quinteto_cuerdas-10]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 10 (carpeta de AAC).
Duración: PDF «9''30'''' ca.» (aproximada).
Instrumentación: partes reales.
PDF «score y partes» dividido por silla (score págs. 1-20, con portada; violín I 21-26, violín II 27-32, viola 33-38, violonchelo 39-44, contrabajo 45-50). 6 audios, uno por poema (N.º 1 a 6).
Carpeta original: https://drive.google.com/drive/folders/1BWFoAfhaQIVQUAOFRjB8IsgLyTHRZqk0',
      'Str',
      'https://drive.google.com/drive/folders/1zGypBrUY7IOAhG-a7ClwxWDZ5wBHEEOo',
      '[{"url":"https://drive.google.com/file/d/19eWAcEjWB99z-4lYA-1l6cAB3lPdUmuX/view?usp=drivesdk","name":"AUDIO - N°-1 Seis Poemas Op.11 G G.Adamo.mp3","label":"N°-1 Seis Poemas Op.11 G G.Adamo","drive_file_id":"19eWAcEjWB99z-4lYA-1l6cAB3lPdUmuX"},{"url":"https://drive.google.com/file/d/1HHYa1B2_YJHWXJlOtSvDOinmNmFBCEx2/view?usp=drivesdk","name":"AUDIO - N°-2 Seis Poemas Op.11 G G. Adamo.mp3","label":"N°-2 Seis Poemas Op.11 G G. Adamo","drive_file_id":"1HHYa1B2_YJHWXJlOtSvDOinmNmFBCEx2"},{"url":"https://drive.google.com/file/d/1UWDD9vJnHO867MOGpri-ak1VlntJTe0s/view?usp=drivesdk","name":"AUDIO - N°-3 Seis Poemas Op.11 G G. Adamo.mp3","label":"N°-3 Seis Poemas Op.11 G G. Adamo","drive_file_id":"1UWDD9vJnHO867MOGpri-ak1VlntJTe0s"},{"url":"https://drive.google.com/file/d/17aFjRZGKkrNgDJj3hTp2TurwJE3t1sus/view?usp=drivesdk","name":"AUDIO - N°-4 Seis Poemas Op. 11 G G. Adamo.mp3","label":"N°-4 Seis Poemas Op. 11 G G. Adamo","drive_file_id":"17aFjRZGKkrNgDJj3hTp2TurwJE3t1sus"},{"url":"https://drive.google.com/file/d/1HTOHZ0psWVrKVuWn_bqcy_tKRNDAy4U8/view?usp=drivesdk","name":"AUDIO - N°-5 Seis Poemas Op.11 G G. Adamo.mp3","label":"N°-5 Seis Poemas Op.11 G G. Adamo","drive_file_id":"1HTOHZ0psWVrKVuWn_bqcy_tKRNDAy4U8"},{"url":"https://drive.google.com/file/d/1u4HNbRJdXeSo7ug_sctqpApP5J226nIM/view?usp=drivesdk","name":"AUDIO - N°-6 Seis Poemas Op.11 G G. Adamo.mp3","label":"N°-6 Seis Poemas Op.11 G G. Adamo","drive_file_id":"1u4HNbRJdXeSo7ug_sctqpApP5J226nIM"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1Kn4a3Cd1KXnNAG1QvDCHhcoB6yw2ylQ7/view?usp=drivesdk","description":"Contrabajo - Seis poemas - op.11 - Adamo, G.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1-Mye-_n0qa7Y-QZtZk7Tr_y3aRrCf7Pa/view?usp=drivesdk","description":"Viola - Seis poemas - op.11 - Adamo, G.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1BwYfuFY-diD1kbgAVZKp25qLVyGmCIH4/view?usp=drivesdk","description":"Violoncello - Seis poemas - op.11 - Adamo, G.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1cGcZq2U_szs1eB9o3YOeEvnBGpTJHBrs/view?usp=drivesdk","description":"Violín 1 - Seis poemas - op.11 - Adamo, G.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1b8-NyKvinqOHWLVFnHNmOxLnVhVqu9FX/view?usp=drivesdk","description":"Violín 2 - Seis poemas - op.11 - Adamo, G.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1sJ00ZHco5O3Kgi8-o5ujUJ0VWJoyCfGa/view?usp=drivesdk","description":"SCORE - Seis poemas - op.11 - Adamo, G.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): quinteto_cuerdas-10 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Seis poemas, Op. 11</p>',
      duracion_segundos = 570,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [quinteto_cuerdas-10]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 10 (carpeta de AAC).
Duración: PDF «9''30'''' ca.» (aproximada).
Instrumentación: partes reales.
PDF «score y partes» dividido por silla (score págs. 1-20, con portada; violín I 21-26, violín II 27-32, viola 33-38, violonchelo 39-44, contrabajo 45-50). 6 audios, uno por poema (N.º 1 a 6).
Carpeta original: https://drive.google.com/drive/folders/1BWFoAfhaQIVQUAOFRjB8IsgLyTHRZqk0',
      audios = '[{"url":"https://drive.google.com/file/d/19eWAcEjWB99z-4lYA-1l6cAB3lPdUmuX/view?usp=drivesdk","name":"AUDIO - N°-1 Seis Poemas Op.11 G G.Adamo.mp3","label":"N°-1 Seis Poemas Op.11 G G.Adamo","drive_file_id":"19eWAcEjWB99z-4lYA-1l6cAB3lPdUmuX"},{"url":"https://drive.google.com/file/d/1HHYa1B2_YJHWXJlOtSvDOinmNmFBCEx2/view?usp=drivesdk","name":"AUDIO - N°-2 Seis Poemas Op.11 G G. Adamo.mp3","label":"N°-2 Seis Poemas Op.11 G G. Adamo","drive_file_id":"1HHYa1B2_YJHWXJlOtSvDOinmNmFBCEx2"},{"url":"https://drive.google.com/file/d/1UWDD9vJnHO867MOGpri-ak1VlntJTe0s/view?usp=drivesdk","name":"AUDIO - N°-3 Seis Poemas Op.11 G G. Adamo.mp3","label":"N°-3 Seis Poemas Op.11 G G. Adamo","drive_file_id":"1UWDD9vJnHO867MOGpri-ak1VlntJTe0s"},{"url":"https://drive.google.com/file/d/17aFjRZGKkrNgDJj3hTp2TurwJE3t1sus/view?usp=drivesdk","name":"AUDIO - N°-4 Seis Poemas Op. 11 G G. Adamo.mp3","label":"N°-4 Seis Poemas Op. 11 G G. Adamo","drive_file_id":"17aFjRZGKkrNgDJj3hTp2TurwJE3t1sus"},{"url":"https://drive.google.com/file/d/1HTOHZ0psWVrKVuWn_bqcy_tKRNDAy4U8/view?usp=drivesdk","name":"AUDIO - N°-5 Seis Poemas Op.11 G G. Adamo.mp3","label":"N°-5 Seis Poemas Op.11 G G. Adamo","drive_file_id":"1HTOHZ0psWVrKVuWn_bqcy_tKRNDAy4U8"},{"url":"https://drive.google.com/file/d/1u4HNbRJdXeSo7ug_sctqpApP5J226nIM/view?usp=drivesdk","name":"AUDIO - N°-6 Seis Poemas Op.11 G G. Adamo.mp3","label":"N°-6 Seis Poemas Op.11 G G. Adamo","drive_file_id":"1u4HNbRJdXeSo7ug_sctqpApP5J226nIM"}]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Contrabajo', 'Viola', 'Violoncello', 'Violín 1', 'Violín 2', 'SCORE');
    UPDATE obras_particellas SET id_instrumento = '04', url_archivo = '[{"url":"https://drive.google.com/file/d/1Kn4a3Cd1KXnNAG1QvDCHhcoB6yw2ylQ7/view?usp=drivesdk","description":"Contrabajo - Seis poemas - op.11 - Adamo, G.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Contrabajo';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1Kn4a3Cd1KXnNAG1QvDCHhcoB6yw2ylQ7/view?usp=drivesdk","description":"Contrabajo - Seis poemas - op.11 - Adamo, G.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '02', url_archivo = '[{"url":"https://drive.google.com/file/d/1-Mye-_n0qa7Y-QZtZk7Tr_y3aRrCf7Pa/view?usp=drivesdk","description":"Viola - Seis poemas - op.11 - Adamo, G.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Viola';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1-Mye-_n0qa7Y-QZtZk7Tr_y3aRrCf7Pa/view?usp=drivesdk","description":"Viola - Seis poemas - op.11 - Adamo, G.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '03', url_archivo = '[{"url":"https://drive.google.com/file/d/1BwYfuFY-diD1kbgAVZKp25qLVyGmCIH4/view?usp=drivesdk","description":"Violoncello - Seis poemas - op.11 - Adamo, G.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violoncello';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1BwYfuFY-diD1kbgAVZKp25qLVyGmCIH4/view?usp=drivesdk","description":"Violoncello - Seis poemas - op.11 - Adamo, G.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1cGcZq2U_szs1eB9o3YOeEvnBGpTJHBrs/view?usp=drivesdk","description":"Violín 1 - Seis poemas - op.11 - Adamo, G.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 1';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1cGcZq2U_szs1eB9o3YOeEvnBGpTJHBrs/view?usp=drivesdk","description":"Violín 1 - Seis poemas - op.11 - Adamo, G.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1b8-NyKvinqOHWLVFnHNmOxLnVhVqu9FX/view?usp=drivesdk","description":"Violín 2 - Seis poemas - op.11 - Adamo, G.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 2';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1b8-NyKvinqOHWLVFnHNmOxLnVhVqu9FX/view?usp=drivesdk","description":"Violín 2 - Seis poemas - op.11 - Adamo, G.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1sJ00ZHco5O3Kgi8-o5ujUJ0VWJoyCfGa/view?usp=drivesdk","description":"SCORE - Seis poemas - op.11 - Adamo, G.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1sJ00ZHco5O3Kgi8-o5ujUJ0VWJoyCfGa/view?usp=drivesdk","description":"SCORE - Seis poemas - op.11 - Adamo, G.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== quinteto_cuerdas-11 · D'Antona, E. - Hacia la cumbre ========
  -- POSIBLE DUPLICADO: obra 4004 «Hacia la cumbre» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-11]') LIMIT 1;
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
      '<p>Hacia la cumbre</p>',
      540,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [quinteto_cuerdas-11]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 11 (archivo de AAC).
Duración: PDF «9''».
Instrumentación: partes reales.
PDF «score y partes» dividido por silla (score págs. 1-12; violín I 13-15, violín II 16-18, viola 19-21, violonchelo 22-24, contrabajo 25-26).
Carpeta original: https://drive.google.com/file/d/1R6qDGLEKEazt6--UceG8BlWXr3q57PNh/view',
      'Str',
      'https://drive.google.com/drive/folders/163xZMBr8c-XtPULNCZq-1KGj34zRs__b',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1o8m8ySuYxXwRzGyOZUPFyWVHw20DtZ6h/view?usp=drivesdk","description":"Contrabajo - Hacia la cumbre - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1A0vQ-61wQkDYnkcMV975_rsvFzy1_U8I/view?usp=drivesdk","description":"Viola - Hacia la cumbre - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1zt00Nf1g-RfrsRUllPJKzo4aQIE1lvoF/view?usp=drivesdk","description":"Violoncello - Hacia la cumbre - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1kztF1snF4-drBYP6LRiONQAiy9Ao9Qb6/view?usp=drivesdk","description":"Violín 1 - Hacia la cumbre - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1OSJzuVUuf2GGtx9tmLsa2nAtNkbLj6R1/view?usp=drivesdk","description":"Violín 2 - Hacia la cumbre - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1DKPvyQ2L-QNSuih3oddS9ZCvJQgQHxHK/view?usp=drivesdk","description":"SCORE - Hacia la cumbre - D''Antona, E.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): quinteto_cuerdas-11 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Hacia la cumbre</p>',
      duracion_segundos = 540,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [quinteto_cuerdas-11]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 11 (archivo de AAC).
Duración: PDF «9''».
Instrumentación: partes reales.
PDF «score y partes» dividido por silla (score págs. 1-12; violín I 13-15, violín II 16-18, viola 19-21, violonchelo 22-24, contrabajo 25-26).
Carpeta original: https://drive.google.com/file/d/1R6qDGLEKEazt6--UceG8BlWXr3q57PNh/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Contrabajo', 'Viola', 'Violoncello', 'Violín 1', 'Violín 2', 'SCORE');
    UPDATE obras_particellas SET id_instrumento = '04', url_archivo = '[{"url":"https://drive.google.com/file/d/1o8m8ySuYxXwRzGyOZUPFyWVHw20DtZ6h/view?usp=drivesdk","description":"Contrabajo - Hacia la cumbre - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Contrabajo';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1o8m8ySuYxXwRzGyOZUPFyWVHw20DtZ6h/view?usp=drivesdk","description":"Contrabajo - Hacia la cumbre - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '02', url_archivo = '[{"url":"https://drive.google.com/file/d/1A0vQ-61wQkDYnkcMV975_rsvFzy1_U8I/view?usp=drivesdk","description":"Viola - Hacia la cumbre - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Viola';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1A0vQ-61wQkDYnkcMV975_rsvFzy1_U8I/view?usp=drivesdk","description":"Viola - Hacia la cumbre - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '03', url_archivo = '[{"url":"https://drive.google.com/file/d/1zt00Nf1g-RfrsRUllPJKzo4aQIE1lvoF/view?usp=drivesdk","description":"Violoncello - Hacia la cumbre - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violoncello';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1zt00Nf1g-RfrsRUllPJKzo4aQIE1lvoF/view?usp=drivesdk","description":"Violoncello - Hacia la cumbre - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1kztF1snF4-drBYP6LRiONQAiy9Ao9Qb6/view?usp=drivesdk","description":"Violín 1 - Hacia la cumbre - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 1';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1kztF1snF4-drBYP6LRiONQAiy9Ao9Qb6/view?usp=drivesdk","description":"Violín 1 - Hacia la cumbre - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1OSJzuVUuf2GGtx9tmLsa2nAtNkbLj6R1/view?usp=drivesdk","description":"Violín 2 - Hacia la cumbre - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 2';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1OSJzuVUuf2GGtx9tmLsa2nAtNkbLj6R1/view?usp=drivesdk","description":"Violín 2 - Hacia la cumbre - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1DKPvyQ2L-QNSuih3oddS9ZCvJQgQHxHK/view?usp=drivesdk","description":"SCORE - Hacia la cumbre - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1DKPvyQ2L-QNSuih3oddS9ZCvJQgQHxHK/view?usp=drivesdk","description":"SCORE - Hacia la cumbre - D''Antona, E.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== quinteto_cuerdas-12 · D'Antona, E. - El enero tilcareño ========
  -- POSIBLE DUPLICADO: obra 4005 «El enero tilcareño» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-12]') LIMIT 1;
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
      '<p>El enero tilcareño</p>',
      300,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [quinteto_cuerdas-12]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 12 (archivo de AAC).
Duración: PDF «5''».
Instrumentación: partes reales.
PDF «score y partes» dividido por silla (score págs. 1-15; violín I 16-19, violín II 20-22, viola 23-25, violonchelo 26-28, contrabajo 29-31).
Carpeta original: https://drive.google.com/file/d/1KyoLzLAxv1qKgTMw46LIo4d84RRy6oj0/view',
      'Str',
      'https://drive.google.com/drive/folders/1Hs4FVFQ0EV9JfeC8m8T0TExRMdIf9V3F',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1BUfe0HJ21I_ko00sr-NEtyOzr__m6Px_/view?usp=drivesdk","description":"Contrabajo - El enero tilcareño - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1uEKpeDFtYI5h30PnZO9jBCQWFBy-zCPH/view?usp=drivesdk","description":"Viola - El enero tilcareño - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1nFbA2CQmDOXQSRlqeGNhOJdUQ_p4-jKs/view?usp=drivesdk","description":"Violoncello - El enero tilcareño - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1qp2BoTPfnZIXG7ooC23E7033b8xZhQLl/view?usp=drivesdk","description":"Violín 1 - El enero tilcareño - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1cr4z-7CazVAyRPO1rwqVbKVwKwnCmIjT/view?usp=drivesdk","description":"Violín 2 - El enero tilcareño - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1LiGAcRaf_MPQ9307h4UAbsVzpTVSPaYx/view?usp=drivesdk","description":"SCORE - El enero tilcareño - D''Antona, E.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): quinteto_cuerdas-12 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>El enero tilcareño</p>',
      duracion_segundos = 300,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [quinteto_cuerdas-12]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 12 (archivo de AAC).
Duración: PDF «5''».
Instrumentación: partes reales.
PDF «score y partes» dividido por silla (score págs. 1-15; violín I 16-19, violín II 20-22, viola 23-25, violonchelo 26-28, contrabajo 29-31).
Carpeta original: https://drive.google.com/file/d/1KyoLzLAxv1qKgTMw46LIo4d84RRy6oj0/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Contrabajo', 'Viola', 'Violoncello', 'Violín 1', 'Violín 2', 'SCORE');
    UPDATE obras_particellas SET id_instrumento = '04', url_archivo = '[{"url":"https://drive.google.com/file/d/1BUfe0HJ21I_ko00sr-NEtyOzr__m6Px_/view?usp=drivesdk","description":"Contrabajo - El enero tilcareño - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Contrabajo';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1BUfe0HJ21I_ko00sr-NEtyOzr__m6Px_/view?usp=drivesdk","description":"Contrabajo - El enero tilcareño - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '02', url_archivo = '[{"url":"https://drive.google.com/file/d/1uEKpeDFtYI5h30PnZO9jBCQWFBy-zCPH/view?usp=drivesdk","description":"Viola - El enero tilcareño - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Viola';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1uEKpeDFtYI5h30PnZO9jBCQWFBy-zCPH/view?usp=drivesdk","description":"Viola - El enero tilcareño - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '03', url_archivo = '[{"url":"https://drive.google.com/file/d/1nFbA2CQmDOXQSRlqeGNhOJdUQ_p4-jKs/view?usp=drivesdk","description":"Violoncello - El enero tilcareño - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violoncello';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1nFbA2CQmDOXQSRlqeGNhOJdUQ_p4-jKs/view?usp=drivesdk","description":"Violoncello - El enero tilcareño - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1qp2BoTPfnZIXG7ooC23E7033b8xZhQLl/view?usp=drivesdk","description":"Violín 1 - El enero tilcareño - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 1';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1qp2BoTPfnZIXG7ooC23E7033b8xZhQLl/view?usp=drivesdk","description":"Violín 1 - El enero tilcareño - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1cr4z-7CazVAyRPO1rwqVbKVwKwnCmIjT/view?usp=drivesdk","description":"Violín 2 - El enero tilcareño - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 2';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1cr4z-7CazVAyRPO1rwqVbKVwKwnCmIjT/view?usp=drivesdk","description":"Violín 2 - El enero tilcareño - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1LiGAcRaf_MPQ9307h4UAbsVzpTVSPaYx/view?usp=drivesdk","description":"SCORE - El enero tilcareño - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1LiGAcRaf_MPQ9307h4UAbsVzpTVSPaYx/view?usp=drivesdk","description":"SCORE - El enero tilcareño - D''Antona, E.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== quinteto_cuerdas-13 · Loudet, P. - Introducción y danza ========
  -- POSIBLE DUPLICADO: obra 4006 «Introducción y danza» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-13]') LIMIT 1;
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
      '<p>Introducción y danza</p>',
      480,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [quinteto_cuerdas-13]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 13 (carpeta de AAC).
Duración: PDF «8''».
Instrumentación: partes reales.
La partitura dice «para ensamble de cuerdas» (Violines I y II, Violas, Violonchelos, Contrabajos). PDF «score y partes» dividido por silla (score págs. 1-17; violín I 19-21, violín II 23-25, viola 27-29, violonchelo 31-33, contrabajo 35-37; las portadas de cada parte, págs. 18, 22, 26, 30 y 34, se excluyeron).
Carpeta original: https://drive.google.com/drive/folders/1DcucVSV12xeWA9DkAk9GiaDp3gzv6kNm',
      'Str',
      'https://drive.google.com/drive/folders/1oSae_mADYEq2HzWynW4Ae6n65aYBDReo',
      '[{"url":"https://drive.google.com/file/d/1nn9YEPxm6IKiNh1wJor4cADbzba_Do8g/view?usp=drivesdk","name":"AUDIO - 01 - Loudet Pablo - Introducción.mp3","label":"01 - Loudet Pablo - Introducción","drive_file_id":"1nn9YEPxm6IKiNh1wJor4cADbzba_Do8g"},{"url":"https://drive.google.com/file/d/1-Nmf9iFNPmScSiikJGO5Ccc6hWOLSM6K/view?usp=drivesdk","name":"AUDIO - 02 - Loudet Pablo - Danza.mp3","label":"02 - Loudet Pablo - Danza","drive_file_id":"1-Nmf9iFNPmScSiikJGO5Ccc6hWOLSM6K"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1T9hb4cimnSL9plwaUaXVqUH3EMkep8di/view?usp=drivesdk","description":"Contrabajo - Introducción y danza - Loudet, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1RF1tpQl9Gx807mMSvhrya02xJDhbiAzV/view?usp=drivesdk","description":"Viola - Introducción y danza - Loudet, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1WbqSKsgUfWvtPnWTjzxbyuvmcemliJKV/view?usp=drivesdk","description":"Violoncello - Introducción y danza - Loudet, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1YlimGg8aZS3tW8V78U7c8mcv_f3oDF5y/view?usp=drivesdk","description":"Violín 1 - Introducción y danza - Loudet, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1YxiG4HhXd93pO8lG8LaasdILWhQDWdY1/view?usp=drivesdk","description":"Violín 2 - Introducción y danza - Loudet, P.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1IAa9TejcPtKqpekOvwj3NzVAf1A5LnU1/view?usp=drivesdk","description":"SCORE - Introducción y danza - Loudet, P.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): quinteto_cuerdas-13 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Introducción y danza</p>',
      duracion_segundos = 480,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [quinteto_cuerdas-13]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 13 (carpeta de AAC).
Duración: PDF «8''».
Instrumentación: partes reales.
La partitura dice «para ensamble de cuerdas» (Violines I y II, Violas, Violonchelos, Contrabajos). PDF «score y partes» dividido por silla (score págs. 1-17; violín I 19-21, violín II 23-25, viola 27-29, violonchelo 31-33, contrabajo 35-37; las portadas de cada parte, págs. 18, 22, 26, 30 y 34, se excluyeron).
Carpeta original: https://drive.google.com/drive/folders/1DcucVSV12xeWA9DkAk9GiaDp3gzv6kNm',
      audios = '[{"url":"https://drive.google.com/file/d/1nn9YEPxm6IKiNh1wJor4cADbzba_Do8g/view?usp=drivesdk","name":"AUDIO - 01 - Loudet Pablo - Introducción.mp3","label":"01 - Loudet Pablo - Introducción","drive_file_id":"1nn9YEPxm6IKiNh1wJor4cADbzba_Do8g"},{"url":"https://drive.google.com/file/d/1-Nmf9iFNPmScSiikJGO5Ccc6hWOLSM6K/view?usp=drivesdk","name":"AUDIO - 02 - Loudet Pablo - Danza.mp3","label":"02 - Loudet Pablo - Danza","drive_file_id":"1-Nmf9iFNPmScSiikJGO5Ccc6hWOLSM6K"}]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Contrabajo', 'Viola', 'Violoncello', 'Violín 1', 'Violín 2', 'SCORE');
    UPDATE obras_particellas SET id_instrumento = '04', url_archivo = '[{"url":"https://drive.google.com/file/d/1T9hb4cimnSL9plwaUaXVqUH3EMkep8di/view?usp=drivesdk","description":"Contrabajo - Introducción y danza - Loudet, P.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Contrabajo';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1T9hb4cimnSL9plwaUaXVqUH3EMkep8di/view?usp=drivesdk","description":"Contrabajo - Introducción y danza - Loudet, P.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '02', url_archivo = '[{"url":"https://drive.google.com/file/d/1RF1tpQl9Gx807mMSvhrya02xJDhbiAzV/view?usp=drivesdk","description":"Viola - Introducción y danza - Loudet, P.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Viola';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1RF1tpQl9Gx807mMSvhrya02xJDhbiAzV/view?usp=drivesdk","description":"Viola - Introducción y danza - Loudet, P.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '03', url_archivo = '[{"url":"https://drive.google.com/file/d/1WbqSKsgUfWvtPnWTjzxbyuvmcemliJKV/view?usp=drivesdk","description":"Violoncello - Introducción y danza - Loudet, P.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violoncello';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1WbqSKsgUfWvtPnWTjzxbyuvmcemliJKV/view?usp=drivesdk","description":"Violoncello - Introducción y danza - Loudet, P.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1YlimGg8aZS3tW8V78U7c8mcv_f3oDF5y/view?usp=drivesdk","description":"Violín 1 - Introducción y danza - Loudet, P.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 1';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1YlimGg8aZS3tW8V78U7c8mcv_f3oDF5y/view?usp=drivesdk","description":"Violín 1 - Introducción y danza - Loudet, P.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1YxiG4HhXd93pO8lG8LaasdILWhQDWdY1/view?usp=drivesdk","description":"Violín 2 - Introducción y danza - Loudet, P.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 2';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1YxiG4HhXd93pO8lG8LaasdILWhQDWdY1/view?usp=drivesdk","description":"Violín 2 - Introducción y danza - Loudet, P.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1IAa9TejcPtKqpekOvwj3NzVAf1A5LnU1/view?usp=drivesdk","description":"SCORE - Introducción y danza - Loudet, P.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1IAa9TejcPtKqpekOvwj3NzVAf1A5LnU1/view?usp=drivesdk","description":"SCORE - Introducción y danza - Loudet, P.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== quinteto_cuerdas-14 · Zanardo, M. - Suturas ========
  -- POSIBLE DUPLICADO: obra 4007 «Suturas» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-14]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Zanardo')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Marcelo')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Zanardo', 'Marcelo') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Suturas</p>',
      420,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [quinteto_cuerdas-14]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 14 (carpeta de AAC).
Duración: PDF «7''».
Instrumentación: partes reales.
PDF «score y partes» dividido por silla (score págs. 1-12; violín I 13-16, violín II 17-20, viola 21-24, violonchelo 25-28, contrabajo 29-31). Audio: grabación del estreno (2021).
Carpeta original: https://drive.google.com/drive/folders/19F1m6ztQCPJwgn_ZR174Cgds_ogDQmcj',
      'Str',
      'https://drive.google.com/drive/folders/16soReWlmdXz9gtrPi-krUq81z4ONAsgz',
      '[{"url":"https://drive.google.com/file/d/18zvoqGWujrYhTUVT_xs04yGhaCZjq3Im/view?usp=drivesdk","name":"AUDIO - Suturas - Zanardo, M.mp3","label":"Suturas - Zanardo, M","drive_file_id":"18zvoqGWujrYhTUVT_xs04yGhaCZjq3Im"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1yNlc_W1a7lH0w-hp8j5l4zrQjMCSxJ85/view?usp=drivesdk","description":"Contrabajo - Suturas - Zanardo, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1ppW0FKBD8m1XnSHzL5ySkgtknNtFuf1-/view?usp=drivesdk","description":"Viola - Suturas - Zanardo, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1_VCnt7kEzv15Ax0aQfwF7sOOu7G_MB9I/view?usp=drivesdk","description":"Violoncello - Suturas - Zanardo, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1aW8dVCBNHamPgN3Mbc0QVj8FF_avSkdx/view?usp=drivesdk","description":"Violín 1 - Suturas - Zanardo, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1a-CURMZ7fzpH-TAlsxNvjelcKGrUBKo5/view?usp=drivesdk","description":"Violín 2 - Suturas - Zanardo, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1q55Xi3C0adEcIP9lx7KebHlGTWaXlfAq/view?usp=drivesdk","description":"SCORE - Suturas - Zanardo, M.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): quinteto_cuerdas-14 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Suturas</p>',
      duracion_segundos = 420,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [quinteto_cuerdas-14]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 14 (carpeta de AAC).
Duración: PDF «7''».
Instrumentación: partes reales.
PDF «score y partes» dividido por silla (score págs. 1-12; violín I 13-16, violín II 17-20, viola 21-24, violonchelo 25-28, contrabajo 29-31). Audio: grabación del estreno (2021).
Carpeta original: https://drive.google.com/drive/folders/19F1m6ztQCPJwgn_ZR174Cgds_ogDQmcj',
      audios = '[{"url":"https://drive.google.com/file/d/18zvoqGWujrYhTUVT_xs04yGhaCZjq3Im/view?usp=drivesdk","name":"AUDIO - Suturas - Zanardo, M.mp3","label":"Suturas - Zanardo, M","drive_file_id":"18zvoqGWujrYhTUVT_xs04yGhaCZjq3Im"}]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Contrabajo', 'Viola', 'Violoncello', 'Violín 1', 'Violín 2', 'SCORE');
    UPDATE obras_particellas SET id_instrumento = '04', url_archivo = '[{"url":"https://drive.google.com/file/d/1yNlc_W1a7lH0w-hp8j5l4zrQjMCSxJ85/view?usp=drivesdk","description":"Contrabajo - Suturas - Zanardo, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Contrabajo';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1yNlc_W1a7lH0w-hp8j5l4zrQjMCSxJ85/view?usp=drivesdk","description":"Contrabajo - Suturas - Zanardo, M.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '02', url_archivo = '[{"url":"https://drive.google.com/file/d/1ppW0FKBD8m1XnSHzL5ySkgtknNtFuf1-/view?usp=drivesdk","description":"Viola - Suturas - Zanardo, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Viola';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1ppW0FKBD8m1XnSHzL5ySkgtknNtFuf1-/view?usp=drivesdk","description":"Viola - Suturas - Zanardo, M.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '03', url_archivo = '[{"url":"https://drive.google.com/file/d/1_VCnt7kEzv15Ax0aQfwF7sOOu7G_MB9I/view?usp=drivesdk","description":"Violoncello - Suturas - Zanardo, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violoncello';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1_VCnt7kEzv15Ax0aQfwF7sOOu7G_MB9I/view?usp=drivesdk","description":"Violoncello - Suturas - Zanardo, M.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1aW8dVCBNHamPgN3Mbc0QVj8FF_avSkdx/view?usp=drivesdk","description":"Violín 1 - Suturas - Zanardo, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 1';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1aW8dVCBNHamPgN3Mbc0QVj8FF_avSkdx/view?usp=drivesdk","description":"Violín 1 - Suturas - Zanardo, M.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1a-CURMZ7fzpH-TAlsxNvjelcKGrUBKo5/view?usp=drivesdk","description":"Violín 2 - Suturas - Zanardo, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 2';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1a-CURMZ7fzpH-TAlsxNvjelcKGrUBKo5/view?usp=drivesdk","description":"Violín 2 - Suturas - Zanardo, M.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1q55Xi3C0adEcIP9lx7KebHlGTWaXlfAq/view?usp=drivesdk","description":"SCORE - Suturas - Zanardo, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1q55Xi3C0adEcIP9lx7KebHlGTWaXlfAq/view?usp=drivesdk","description":"SCORE - Suturas - Zanardo, M.pdf"}]', NULL, false);
    END IF;
  END IF;

END $$;

-- Ciclo de Cámara Nueva Música Argentina — quinteto_cuerdas
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Catálogo NMA (tabla ciclo_camara_nma_obras: id_obra, organico, instituciones text[], orden, material_estado, notas).
-- Requiere que las obras ya estén cargadas (seed *_<organico>.sql). Idempotente: INSERT … WHERE NOT EXISTS + UPDATE.

DO $$
DECLARE
  _id_obra bigint;
BEGIN
  -- quinteto_cuerdas-08
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-08]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra quinteto_cuerdas-08 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['AAC']::text[], 8, 'duracion_pendiente', 'Saxofón alto y quinteto de cuerdas · duracion_pendiente · Partitura y partes de saxofón alto, 2 violines, viola, violonchelo y contrabajo (sin audio) · [interno] PDF único dividido por silla: las partes venían ordenadas por movimiento (I a IV) y se rearmaron por instrumento con los rangos de cada movimiento · [interno] el .txt con link de YouTube es de la versión saxo alto y piano: no se cargó'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 8, material_estado = 'duracion_pendiente', notas = 'Saxofón alto y quinteto de cuerdas · duracion_pendiente · Partitura y partes de saxofón alto, 2 violines, viola, violonchelo y contrabajo (sin audio) · [interno] PDF único dividido por silla: las partes venían ordenadas por movimiento (I a IV) y se rearmaron por instrumento con los rangos de cada movimiento · [interno] el .txt con link de YouTube es de la versión saxo alto y piano: no se cargó'
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

  -- quinteto_cuerdas-09
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-09]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra quinteto_cuerdas-09 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['AAC']::text[], 9, 'completo', 'Quinteto de cuerdas: 2 violines, viola, violonchelo y contrabajo · Partitura, partes por instrumento y audio · [interno] PDF único «score y partes» dividido por silla'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 9, material_estado = 'completo', notas = 'Quinteto de cuerdas: 2 violines, viola, violonchelo y contrabajo · Partitura, partes por instrumento y audio · [interno] PDF único «score y partes» dividido por silla'
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

  -- quinteto_cuerdas-10
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-10]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra quinteto_cuerdas-10 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['AAC']::text[], 10, 'completo', 'duracion_aproximada · Quinteto de cuerdas: 2 violines, viola, violonchelo y contrabajo · Partitura, partes por instrumento y 6 audios (uno por poema) · [interno] PDF único «score y partes» dividido por silla'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 10, material_estado = 'completo', notas = 'duracion_aproximada · Quinteto de cuerdas: 2 violines, viola, violonchelo y contrabajo · Partitura, partes por instrumento y 6 audios (uno por poema) · [interno] PDF único «score y partes» dividido por silla'
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

  -- quinteto_cuerdas-11
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-11]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra quinteto_cuerdas-11 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['AAC']::text[], 11, 'completo', 'Quinteto de cuerdas: 2 violines, viola, violonchelo y contrabajo · Partitura y partes por instrumento (sin audio) · [interno] PDF único «score y partes» dividido por silla'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 11, material_estado = 'completo', notas = 'Quinteto de cuerdas: 2 violines, viola, violonchelo y contrabajo · Partitura y partes por instrumento (sin audio) · [interno] PDF único «score y partes» dividido por silla'
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

  -- quinteto_cuerdas-12
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-12]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra quinteto_cuerdas-12 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['AAC']::text[], 12, 'completo', 'Quinteto de cuerdas: 2 violines, viola, violonchelo y contrabajo · Partitura y partes por instrumento (sin audio) · [interno] PDF único «score y partes» dividido por silla'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 12, material_estado = 'completo', notas = 'Quinteto de cuerdas: 2 violines, viola, violonchelo y contrabajo · Partitura y partes por instrumento (sin audio) · [interno] PDF único «score y partes» dividido por silla'
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

  -- quinteto_cuerdas-13
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-13]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra quinteto_cuerdas-13 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['AAC']::text[], 13, 'completo', 'Ensamble de cuerdas: violines I y II, viola, violonchelo y contrabajo · Partitura, partes por instrumento y 2 audios (Introducción y Danza) · [interno] la partitura dice «para ensamble de cuerdas» (violines I y II, violas, violonchelos, contrabajos): se cargó una parte por silla · [interno] PDF único «score y partes» dividido por silla'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 13, material_estado = 'completo', notas = 'Ensamble de cuerdas: violines I y II, viola, violonchelo y contrabajo · Partitura, partes por instrumento y 2 audios (Introducción y Danza) · [interno] la partitura dice «para ensamble de cuerdas» (violines I y II, violas, violonchelos, contrabajos): se cargó una parte por silla · [interno] PDF único «score y partes» dividido por silla'
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

  -- quinteto_cuerdas-14
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-14]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra quinteto_cuerdas-14 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['AAC']::text[], 14, 'completo', 'Quinteto de cuerdas: 2 violines, viola, violonchelo y contrabajo · Partitura, partes por instrumento y audio del estreno (2021) · [interno] PDF único «score y partes» dividido por silla'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 14, material_estado = 'completo', notas = 'Quinteto de cuerdas: 2 violines, viola, violonchelo y contrabajo · Partitura, partes por instrumento y audio del estreno (2021) · [interno] PDF único «score y partes» dividido por silla'
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

END $$;
