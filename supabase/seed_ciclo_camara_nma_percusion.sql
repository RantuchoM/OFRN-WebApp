-- Ciclo de Cámara Nueva Música Argentina — percusion
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Orgánico: percusion · 11 fila(s)
-- Idempotente: cada obra se identifica por el marcador «Ciclo Cámara NMA [id]» al comienzo de obras.comentarios.
-- El INSERT en ciclo_camara_nma_obras va al final de este archivo, o en el *_catalogo.sql hermano si la tabla no existía al generar.

DO $$
DECLARE
  _id_obra bigint;
  _id_comp bigint;
BEGIN
  -- ======== percusion-01 · Casarin, J. - Tierra ========
  -- POSIBLE DUPLICADO: obra 3949 «Tierra» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-01]') LIMIT 1;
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
      '<p>Tierra</p>',
      420,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      'Ciclo Cámara NMA [percusion-01]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 1 (carpeta de FAC).
Observación del PDF: Vibráfono y piano
Duración: PDF «7''».
Instrumentación: override.formacion.
La carpeta trae además Tierra.mid (MIDI): no se importa como audio.
Carpeta original: https://drive.google.com/drive/folders/1JNgn7rDVgJ3_enMeXC3PUV6FEQvDwulM',
      'Perc - Key',
      'https://drive.google.com/drive/folders/183pjJ43lvGCo9fVUtEk0nbZXBY4bMbq1',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '13', 'Perc Vibráfono', '[{"url":"https://drive.google.com/file/d/1Uyl-oLXwqS2D80KWxVu6slyzr4hXROH-/view?usp=drivesdk","description":"Perc Vibráfono - Tierra - Casarin, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '15', 'Piano', '[{"url":"https://drive.google.com/file/d/1VSQVnigJsprx0oUqKbCEa5kzIZ2QFkZ1/view?usp=drivesdk","description":"Piano - Tierra - Casarin, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1_h3kuh7bvvmM2rg50u8mRr_aKcR5PmGC/view?usp=drivesdk","description":"SCORE - Tierra - Casarin, J.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): percusion-01 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Tierra</p>',
      duracion_segundos = 420,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      comentarios = 'Ciclo Cámara NMA [percusion-01]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 1 (carpeta de FAC).
Observación del PDF: Vibráfono y piano
Duración: PDF «7''».
Instrumentación: override.formacion.
La carpeta trae además Tierra.mid (MIDI): no se importa como audio.
Carpeta original: https://drive.google.com/drive/folders/1JNgn7rDVgJ3_enMeXC3PUV6FEQvDwulM',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Perc Vibráfono', 'Piano', 'SCORE');
    UPDATE obras_particellas SET id_instrumento = '13', url_archivo = '[{"url":"https://drive.google.com/file/d/1Uyl-oLXwqS2D80KWxVu6slyzr4hXROH-/view?usp=drivesdk","description":"Perc Vibráfono - Tierra - Casarin, J.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Perc Vibráfono';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '13', 'Perc Vibráfono', '[{"url":"https://drive.google.com/file/d/1Uyl-oLXwqS2D80KWxVu6slyzr4hXROH-/view?usp=drivesdk","description":"Perc Vibráfono - Tierra - Casarin, J.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '15', url_archivo = '[{"url":"https://drive.google.com/file/d/1VSQVnigJsprx0oUqKbCEa5kzIZ2QFkZ1/view?usp=drivesdk","description":"Piano - Tierra - Casarin, J.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Piano';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '15', 'Piano', '[{"url":"https://drive.google.com/file/d/1VSQVnigJsprx0oUqKbCEa5kzIZ2QFkZ1/view?usp=drivesdk","description":"Piano - Tierra - Casarin, J.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1_h3kuh7bvvmM2rg50u8mRr_aKcR5PmGC/view?usp=drivesdk","description":"SCORE - Tierra - Casarin, J.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1_h3kuh7bvvmM2rg50u8mRr_aKcR5PmGC/view?usp=drivesdk","description":"SCORE - Tierra - Casarin, J.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== percusion-02 · Gentile, M. - Aires de arrabal ========
  -- POSIBLE DUPLICADO: obra 3950 «Aires de arrabal» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-02]') LIMIT 1;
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
      '<p>Aires de arrabal</p>',
      660,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC) y Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [percusion-02]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 2 (archivo de FAC / AAC).
Observación del PDF: El archivo dice «puede adaptarse para vibráfono y marimba»
Duración: PDF «11''».
Instrumentación: override.formacion.
Partitura única «para vibráfono y piano»; el archivo indica que puede adaptarse para vibráfono y marimba.
Carpeta original: https://drive.google.com/file/d/1kcBcyXAQkQ3YFE3XXNBybYvaV_yz10Fw/view',
      'Perc - Key',
      'https://drive.google.com/drive/folders/1iHrP9tDfZeFvx7i5hWX9f6sVdaa4DLia',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1gi1pr-I-2AUR6bndcWN2jerR-9h8A6Ok/view?usp=drivesdk","description":"SCORE - Aires de arrabal - Gentile, M.pdf"}]', NULL, false);
    UPDATE obras SET instrumentacion = 'Perc - Key' WHERE id = _id_obra;
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): percusion-02 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Aires de arrabal</p>',
      duracion_segundos = 660,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC) y Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [percusion-02]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 2 (archivo de FAC / AAC).
Observación del PDF: El archivo dice «puede adaptarse para vibráfono y marimba»
Duración: PDF «11''».
Instrumentación: override.formacion.
Partitura única «para vibráfono y piano»; el archivo indica que puede adaptarse para vibráfono y marimba.
Carpeta original: https://drive.google.com/file/d/1kcBcyXAQkQ3YFE3XXNBybYvaV_yz10Fw/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('SCORE');
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1gi1pr-I-2AUR6bndcWN2jerR-9h8A6Ok/view?usp=drivesdk","description":"SCORE - Aires de arrabal - Gentile, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1gi1pr-I-2AUR6bndcWN2jerR-9h8A6Ok/view?usp=drivesdk","description":"SCORE - Aires de arrabal - Gentile, M.pdf"}]', NULL, false);
    END IF;
    UPDATE obras SET instrumentacion = 'Perc - Key' WHERE id = _id_obra;
  END IF;

  -- ======== percusion-03 · Lerman, F. - Astitor ========
  -- POSIBLE DUPLICADO: obra 3951 «Astitor» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-03]') LIMIT 1;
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
      '<p>Astitor</p>',
      NULL,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [percusion-03]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 3 (carpeta de AAC).
Observación del PDF: Versión para marimba y vibráfono
Duración: PDF «sin dato».
Instrumentación: override.formacion.
Archivos de la carpeta original no importados como particella/audio: Astitor soprano sax-marimba link.txt.
Carpeta original: https://drive.google.com/drive/folders/1-aaMgyOWWbsG86Zr7u-dzzfNYMn_DSSO',
      'Perc.x2',
      'https://drive.google.com/drive/folders/1k_XaTXFFDv6sUVhpNdOuDlSeADfV-AyS',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1Pou0KvKwGCVI8lFwJlM2MgLrh1WV0J2M/view?usp=drivesdk","description":"SCORE - Astitor - Lerman, F.pdf"}]', NULL, false);
    UPDATE obras SET instrumentacion = 'Perc.x2' WHERE id = _id_obra;
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): percusion-03 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Astitor</p>',
      duracion_segundos = duracion_segundos,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [percusion-03]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 3 (carpeta de AAC).
Observación del PDF: Versión para marimba y vibráfono
Duración: PDF «sin dato».
Instrumentación: override.formacion.
Archivos de la carpeta original no importados como particella/audio: Astitor soprano sax-marimba link.txt.
Carpeta original: https://drive.google.com/drive/folders/1-aaMgyOWWbsG86Zr7u-dzzfNYMn_DSSO',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('SCORE');
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1Pou0KvKwGCVI8lFwJlM2MgLrh1WV0J2M/view?usp=drivesdk","description":"SCORE - Astitor - Lerman, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1Pou0KvKwGCVI8lFwJlM2MgLrh1WV0J2M/view?usp=drivesdk","description":"SCORE - Astitor - Lerman, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras SET instrumentacion = 'Perc.x2' WHERE id = _id_obra;
  END IF;

  -- ======== percusion-04 · D'Antona, E. - Por ser olvido ========
  -- POSIBLE DUPLICADO: obra 3952 «Por ser olvido» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-04]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('D´Antona')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Esteban')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('D´Antona', 'Esteban') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Por ser olvido</p>',
      180,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [percusion-04]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 4 (carpeta de AAC).
Observación del PDF: Vibráfono y bombo
Duración: PDF «3''».
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/drive/folders/1kpmkppvJLZ8aWVVFpZEMgRm7XxjDqD-D',
      'Perc.x2',
      'https://drive.google.com/drive/folders/1wrKMrP0iQpRPKyNCQMleI45_7dw51S-R',
      '[{"url":"https://drive.google.com/file/d/1bKJBRdR7NNfEHGPr092ZI9jq2wOz-4YQ/view?usp=drivesdk","name":"AUDIO - Por ser olvido - D''Antona, E.mp3","label":"Por ser olvido - D''Antona, E","drive_file_id":"1bKJBRdR7NNfEHGPr092ZI9jq2wOz-4YQ"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '13', 'Perc Bombo', '[{"url":"https://drive.google.com/file/d/1rAuDZXHaQi78gIzbseJ1f5_ju-fCeMeF/view?usp=drivesdk","description":"Perc Bombo - Por ser olvido - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '13', 'Perc Vibráfono', '[{"url":"https://drive.google.com/file/d/1-MJ_lu3d42PNDfN2hcFo5llMB-70w_ZZ/view?usp=drivesdk","description":"Perc Vibráfono - Por ser olvido - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/15gQGBqoDje2Y-9MkQC3eBnPhFCkdGoYH/view?usp=drivesdk","description":"SCORE - Por ser olvido - D''Antona, E.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): percusion-04 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Por ser olvido</p>',
      duracion_segundos = 180,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [percusion-04]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 4 (carpeta de AAC).
Observación del PDF: Vibráfono y bombo
Duración: PDF «3''».
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/drive/folders/1kpmkppvJLZ8aWVVFpZEMgRm7XxjDqD-D',
      audios = '[{"url":"https://drive.google.com/file/d/1bKJBRdR7NNfEHGPr092ZI9jq2wOz-4YQ/view?usp=drivesdk","name":"AUDIO - Por ser olvido - D''Antona, E.mp3","label":"Por ser olvido - D''Antona, E","drive_file_id":"1bKJBRdR7NNfEHGPr092ZI9jq2wOz-4YQ"}]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Perc Bombo', 'Perc Vibráfono', 'SCORE');
    UPDATE obras_particellas SET id_instrumento = '13', url_archivo = '[{"url":"https://drive.google.com/file/d/1rAuDZXHaQi78gIzbseJ1f5_ju-fCeMeF/view?usp=drivesdk","description":"Perc Bombo - Por ser olvido - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Perc Bombo';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '13', 'Perc Bombo', '[{"url":"https://drive.google.com/file/d/1rAuDZXHaQi78gIzbseJ1f5_ju-fCeMeF/view?usp=drivesdk","description":"Perc Bombo - Por ser olvido - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '13', url_archivo = '[{"url":"https://drive.google.com/file/d/1-MJ_lu3d42PNDfN2hcFo5llMB-70w_ZZ/view?usp=drivesdk","description":"Perc Vibráfono - Por ser olvido - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Perc Vibráfono';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '13', 'Perc Vibráfono', '[{"url":"https://drive.google.com/file/d/1-MJ_lu3d42PNDfN2hcFo5llMB-70w_ZZ/view?usp=drivesdk","description":"Perc Vibráfono - Por ser olvido - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/15gQGBqoDje2Y-9MkQC3eBnPhFCkdGoYH/view?usp=drivesdk","description":"SCORE - Por ser olvido - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/15gQGBqoDje2Y-9MkQC3eBnPhFCkdGoYH/view?usp=drivesdk","description":"SCORE - Por ser olvido - D''Antona, E.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== percusion-05 · Cosentino, S. - Tango barroco (marimba y vibráfono) ========
  -- POSIBLE DUPLICADO: obra 2646 «Tango Barroco» (revisar antes de aplicar)
  -- POSIBLE DUPLICADO: obra 3953 «Tango barroco (marimba y vibráfono)» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-05]') LIMIT 1;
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
      '<p>Tango barroco (marimba y vibráfono)</p>',
      195,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [percusion-05]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 5 (archivo de AAC).
Observación del PDF: Marimba y vibráfono
Duración: PDF «3''15''''».
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1p0mEx4CPv_nfSJAjX1P8DgCCEcvJyyH2/view',
      'Perc.x2',
      'https://drive.google.com/drive/folders/101C31UUgvjLbkKyE9FdlBo23mYiSdi-b',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '13', 'Perc Marimba', '[{"url":"https://drive.google.com/file/d/1zuFs2RtkKk1y1xvzPIs_LEQVy6eH8BZM/view?usp=drivesdk","description":"Perc Marimba - Tango barroco - Cosentino, S.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '13', 'Perc Vibráfono', '[{"url":"https://drive.google.com/file/d/1v1WGmIaOEYUaKkrSsmOFTWsaLNu3C7_B/view?usp=drivesdk","description":"Perc Vibráfono - Tango barroco - Cosentino, S.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1t13pjYIMZMsxb2ZtsTk6ytXMWycNMDaE/view?usp=drivesdk","description":"SCORE - Tango barroco - Cosentino, S.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): percusion-05 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Tango barroco (marimba y vibráfono)</p>',
      duracion_segundos = 195,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [percusion-05]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 5 (archivo de AAC).
Observación del PDF: Marimba y vibráfono
Duración: PDF «3''15''''».
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1p0mEx4CPv_nfSJAjX1P8DgCCEcvJyyH2/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Perc Marimba', 'Perc Vibráfono', 'SCORE');
    UPDATE obras_particellas SET id_instrumento = '13', url_archivo = '[{"url":"https://drive.google.com/file/d/1zuFs2RtkKk1y1xvzPIs_LEQVy6eH8BZM/view?usp=drivesdk","description":"Perc Marimba - Tango barroco - Cosentino, S.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Perc Marimba';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '13', 'Perc Marimba', '[{"url":"https://drive.google.com/file/d/1zuFs2RtkKk1y1xvzPIs_LEQVy6eH8BZM/view?usp=drivesdk","description":"Perc Marimba - Tango barroco - Cosentino, S.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '13', url_archivo = '[{"url":"https://drive.google.com/file/d/1v1WGmIaOEYUaKkrSsmOFTWsaLNu3C7_B/view?usp=drivesdk","description":"Perc Vibráfono - Tango barroco - Cosentino, S.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Perc Vibráfono';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '13', 'Perc Vibráfono', '[{"url":"https://drive.google.com/file/d/1v1WGmIaOEYUaKkrSsmOFTWsaLNu3C7_B/view?usp=drivesdk","description":"Perc Vibráfono - Tango barroco - Cosentino, S.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1t13pjYIMZMsxb2ZtsTk6ytXMWycNMDaE/view?usp=drivesdk","description":"SCORE - Tango barroco - Cosentino, S.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1t13pjYIMZMsxb2ZtsTk6ytXMWycNMDaE/view?usp=drivesdk","description":"SCORE - Tango barroco - Cosentino, S.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== percusion-06 · Cosentino, S. - La depre ========
  -- POSIBLE DUPLICADO: obra 3954 «La depre» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-06]') LIMIT 1;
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
      '<p>La depre</p>',
      308,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [percusion-06]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 6 (archivo de AAC).
Observación del PDF: Marimba y vibráfono
Duración: PDF «5''08''''».
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1jTgNMPII0dzpW6U-balKQ_xXeWoEpK0H/view',
      'Perc.x2',
      'https://drive.google.com/drive/folders/1BZktgZfBkCRSFy1a-C4JZJvtZW2ZTY_v',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '13', 'Perc Marimba', '[{"url":"https://drive.google.com/file/d/1USJE2HMmHRurTi2sA0KlvpjRW1CJ4sS-/view?usp=drivesdk","description":"Perc Marimba - La depre - Cosentino, S.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '13', 'Perc Vibráfono', '[{"url":"https://drive.google.com/file/d/1G4s6zSKWvf1FR2pYcAwfb-foMFPvZFYU/view?usp=drivesdk","description":"Perc Vibráfono - La depre - Cosentino, S.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1XWYKWSPC-K1jm-O-fBoe-3d0G50yavxS/view?usp=drivesdk","description":"SCORE - La depre - Cosentino, S.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): percusion-06 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>La depre</p>',
      duracion_segundos = 308,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [percusion-06]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 6 (archivo de AAC).
Observación del PDF: Marimba y vibráfono
Duración: PDF «5''08''''».
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1jTgNMPII0dzpW6U-balKQ_xXeWoEpK0H/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Perc Marimba', 'Perc Vibráfono', 'SCORE');
    UPDATE obras_particellas SET id_instrumento = '13', url_archivo = '[{"url":"https://drive.google.com/file/d/1USJE2HMmHRurTi2sA0KlvpjRW1CJ4sS-/view?usp=drivesdk","description":"Perc Marimba - La depre - Cosentino, S.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Perc Marimba';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '13', 'Perc Marimba', '[{"url":"https://drive.google.com/file/d/1USJE2HMmHRurTi2sA0KlvpjRW1CJ4sS-/view?usp=drivesdk","description":"Perc Marimba - La depre - Cosentino, S.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '13', url_archivo = '[{"url":"https://drive.google.com/file/d/1G4s6zSKWvf1FR2pYcAwfb-foMFPvZFYU/view?usp=drivesdk","description":"Perc Vibráfono - La depre - Cosentino, S.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Perc Vibráfono';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '13', 'Perc Vibráfono', '[{"url":"https://drive.google.com/file/d/1G4s6zSKWvf1FR2pYcAwfb-foMFPvZFYU/view?usp=drivesdk","description":"Perc Vibráfono - La depre - Cosentino, S.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1XWYKWSPC-K1jm-O-fBoe-3d0G50yavxS/view?usp=drivesdk","description":"SCORE - La depre - Cosentino, S.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1XWYKWSPC-K1jm-O-fBoe-3d0G50yavxS/view?usp=drivesdk","description":"SCORE - La depre - Cosentino, S.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== percusion-07 · Pérez Tedesco, F. - El hornero compadrito ========
  -- POSIBLE DUPLICADO: obra 3955 «El hornero compadrito» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-07]') LIMIT 1;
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
      '<p>El hornero compadrito</p>',
      540,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [percusion-07]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 7 (archivo de AAC).
Observación del PDF: Dúo de percusión
Duración: PDF «8''30'''' a 9''» (aproximada).
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1dETz3SBHtNcJIAuSVTVC60IffjIzIaxR/view',
      'Perc.x2',
      'https://drive.google.com/drive/folders/1o_mWpOCR-NY8ZeG0y4cHWkQJEO-JWF9H',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1rrJYTqy2kaod5VUfH6q7G6zghenTDyiv/view?usp=drivesdk","description":"SCORE - El hornero compadrito - Pérez Tedesco, F.pdf"}]', NULL, false);
    UPDATE obras SET instrumentacion = 'Perc.x2' WHERE id = _id_obra;
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): percusion-07 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>El hornero compadrito</p>',
      duracion_segundos = 540,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [percusion-07]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 7 (archivo de AAC).
Observación del PDF: Dúo de percusión
Duración: PDF «8''30'''' a 9''» (aproximada).
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1dETz3SBHtNcJIAuSVTVC60IffjIzIaxR/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('SCORE');
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1rrJYTqy2kaod5VUfH6q7G6zghenTDyiv/view?usp=drivesdk","description":"SCORE - El hornero compadrito - Pérez Tedesco, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1rrJYTqy2kaod5VUfH6q7G6zghenTDyiv/view?usp=drivesdk","description":"SCORE - El hornero compadrito - Pérez Tedesco, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras SET instrumentacion = 'Perc.x2' WHERE id = _id_obra;
  END IF;

  -- ======== percusion-08 · Pérez Tedesco, F. - Duello ========
  -- POSIBLE DUPLICADO: obra 3956 «Duello» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-08]') LIMIT 1;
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
      '<p>Duello</p>',
      360,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [percusion-08]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 8 (archivo de AAC).
Observación del PDF: Dúo de percusión
Duración: PDF «6'' ca.» (aproximada).
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1oc2VHvRU4jAQyX9pGrn10e3QY0YCYYa9/view',
      'Perc.x2',
      'https://drive.google.com/drive/folders/1hTzYjxVW75ank7hKQytH_ViFJ8i6TkBs',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '13', 'Percusión 1', '[{"url":"https://drive.google.com/file/d/16IhfFnjLNU_GBqHS1-mdxVrxI-Vx_DKm/view?usp=drivesdk","description":"Percusión 1 - Duello - Pérez Tedesco, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '13', 'Percusión 2', '[{"url":"https://drive.google.com/file/d/17qJ97lPHNXqweinWSqyuIiLse7pRzDn3/view?usp=drivesdk","description":"Percusión 2 - Duello - Pérez Tedesco, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1-9yvTEyCkaByLf8cmlfkJ8Ao_4wxPaNi/view?usp=drivesdk","description":"SCORE - Duello - Pérez Tedesco, F.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): percusion-08 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Duello</p>',
      duracion_segundos = 360,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [percusion-08]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 8 (archivo de AAC).
Observación del PDF: Dúo de percusión
Duración: PDF «6'' ca.» (aproximada).
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1oc2VHvRU4jAQyX9pGrn10e3QY0YCYYa9/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Percusión 1', 'Percusión 2', 'SCORE');
    UPDATE obras_particellas SET id_instrumento = '13', url_archivo = '[{"url":"https://drive.google.com/file/d/16IhfFnjLNU_GBqHS1-mdxVrxI-Vx_DKm/view?usp=drivesdk","description":"Percusión 1 - Duello - Pérez Tedesco, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Percusión 1';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '13', 'Percusión 1', '[{"url":"https://drive.google.com/file/d/16IhfFnjLNU_GBqHS1-mdxVrxI-Vx_DKm/view?usp=drivesdk","description":"Percusión 1 - Duello - Pérez Tedesco, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '13', url_archivo = '[{"url":"https://drive.google.com/file/d/17qJ97lPHNXqweinWSqyuIiLse7pRzDn3/view?usp=drivesdk","description":"Percusión 2 - Duello - Pérez Tedesco, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Percusión 2';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '13', 'Percusión 2', '[{"url":"https://drive.google.com/file/d/17qJ97lPHNXqweinWSqyuIiLse7pRzDn3/view?usp=drivesdk","description":"Percusión 2 - Duello - Pérez Tedesco, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1-9yvTEyCkaByLf8cmlfkJ8Ao_4wxPaNi/view?usp=drivesdk","description":"SCORE - Duello - Pérez Tedesco, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1-9yvTEyCkaByLf8cmlfkJ8Ao_4wxPaNi/view?usp=drivesdk","description":"SCORE - Duello - Pérez Tedesco, F.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== percusion-09 · Figueroa Mañas, A.I. - Cuatro miniaturas para percusiones ========
  -- POSIBLE DUPLICADO: obra 3957 «Cuatro miniaturas para percusiones» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-09]') LIMIT 1;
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
      '<p>Cuatro miniaturas para percusiones</p>',
      330,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [percusion-09]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 9 (archivo de AAC).
Duración: PDF «5''30''''».
Instrumentación: pendiente (confirmar con la partitura).
Partitura con 5 pentagramas: glockenspiel, xilófono, vibráfono, congas y accesorios de percusión. Cantidad de intérpretes no indicada.
Carpeta original: https://drive.google.com/file/d/1F6SWa6DSglawTLVKeRqQybbq14ZFbhd6/view',
      NULL,
      'https://drive.google.com/drive/folders/1s35lkP6U0mTaLFBWwRpa2aF7DD8eakfT',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1QQaJjDC6hN3AFtdsFrOalwUhileE9EqE/view?usp=drivesdk","description":"SCORE - Cuatro miniaturas para percusiones - Figueroa Mañas, A.I.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): percusion-09 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Cuatro miniaturas para percusiones</p>',
      duracion_segundos = 330,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [percusion-09]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 9 (archivo de AAC).
Duración: PDF «5''30''''».
Instrumentación: pendiente (confirmar con la partitura).
Partitura con 5 pentagramas: glockenspiel, xilófono, vibráfono, congas y accesorios de percusión. Cantidad de intérpretes no indicada.
Carpeta original: https://drive.google.com/file/d/1F6SWa6DSglawTLVKeRqQybbq14ZFbhd6/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('SCORE');
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1QQaJjDC6hN3AFtdsFrOalwUhileE9EqE/view?usp=drivesdk","description":"SCORE - Cuatro miniaturas para percusiones - Figueroa Mañas, A.I.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1QQaJjDC6hN3AFtdsFrOalwUhileE9EqE/view?usp=drivesdk","description":"SCORE - Cuatro miniaturas para percusiones - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== percusion-10 · Figueroa Mañas, A.I. - Dos impresiones para vibráfono y xilofón ========
  -- POSIBLE DUPLICADO: obra 3958 «Dos impresiones para vibráfono y xilofón» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-10]') LIMIT 1;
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
      '<p>Dos impresiones para vibráfono y xilofón</p>',
      440,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [percusion-10]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 10 (archivo de AAC).
Duración: PDF «7''20''''».
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/13tTg38qIBVcwI6Wtkul2Jv6w3ainoCUM/view',
      'Perc.x2',
      'https://drive.google.com/drive/folders/1wewh0GsZm7bxtTVP8AvEclBg6YPg2MPK',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1W2KhsRDJJtx6rkiktGuDgl5rK2v1bYv1/view?usp=drivesdk","description":"SCORE - Dos impresiones para vibráfono y xilofón - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    UPDATE obras SET instrumentacion = 'Perc.x2' WHERE id = _id_obra;
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): percusion-10 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Dos impresiones para vibráfono y xilofón</p>',
      duracion_segundos = 440,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [percusion-10]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 10 (archivo de AAC).
Duración: PDF «7''20''''».
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/13tTg38qIBVcwI6Wtkul2Jv6w3ainoCUM/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('SCORE');
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1W2KhsRDJJtx6rkiktGuDgl5rK2v1bYv1/view?usp=drivesdk","description":"SCORE - Dos impresiones para vibráfono y xilofón - Figueroa Mañas, A.I.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1W2KhsRDJJtx6rkiktGuDgl5rK2v1bYv1/view?usp=drivesdk","description":"SCORE - Dos impresiones para vibráfono y xilofón - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    END IF;
    UPDATE obras SET instrumentacion = 'Perc.x2' WHERE id = _id_obra;
  END IF;

  -- ======== percusion-11 · Martin, L.A. - Artistn ========
  -- POSIBLE DUPLICADO: obra 3959 «Artistn» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-11]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Martin')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Leandro A.')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Martin', 'Leandro A.') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Artistn</p>',
      NULL,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [percusion-11]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 11 (carpeta de AAC).
Observación del PDF: Una marimba, dos intérpretes. Título tomado del nombre del archivo: a confirmar
Duración: PDF «sin dato».
Instrumentación: override.formacion.
Una marimba, dos intérpretes. Título tomado del nombre del archivo: a confirmar. Partitura gráfica manuscrita (13 páginas).
Archivos de la carpeta original no importados como particella/audio: 29_june,_hátún,_the_rwcmd_percussion_quartet, (1080p).mp4.
Carpeta original: https://drive.google.com/drive/folders/1T_LAIbVXDS1Xhl8sWvryA16moRUVjwao',
      'Perc.x2',
      'https://drive.google.com/drive/folders/1VzGfcYaV5R0zw02yj-WKC7MXwgLvbOv_',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1UQCMZrZoa5mBYj2I_FDIUB6zdxW2f5hX/view?usp=drivesdk","description":"SCORE - Artistn - Martin, L.A.pdf"}]', NULL, false);
    UPDATE obras SET instrumentacion = 'Perc.x2' WHERE id = _id_obra;
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): percusion-11 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Artistn</p>',
      duracion_segundos = duracion_segundos,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [percusion-11]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», percusion n.º 11 (carpeta de AAC).
Observación del PDF: Una marimba, dos intérpretes. Título tomado del nombre del archivo: a confirmar
Duración: PDF «sin dato».
Instrumentación: override.formacion.
Una marimba, dos intérpretes. Título tomado del nombre del archivo: a confirmar. Partitura gráfica manuscrita (13 páginas).
Archivos de la carpeta original no importados como particella/audio: 29_june,_hátún,_the_rwcmd_percussion_quartet, (1080p).mp4.
Carpeta original: https://drive.google.com/drive/folders/1T_LAIbVXDS1Xhl8sWvryA16moRUVjwao',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('SCORE');
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1UQCMZrZoa5mBYj2I_FDIUB6zdxW2f5hX/view?usp=drivesdk","description":"SCORE - Artistn - Martin, L.A.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1UQCMZrZoa5mBYj2I_FDIUB6zdxW2f5hX/view?usp=drivesdk","description":"SCORE - Artistn - Martin, L.A.pdf"}]', NULL, false);
    END IF;
    UPDATE obras SET instrumentacion = 'Perc.x2' WHERE id = _id_obra;
  END IF;

END $$;

-- Ciclo de Cámara Nueva Música Argentina — percusion
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Catálogo NMA (tabla ciclo_camara_nma_obras: id_obra, organico, instituciones text[], orden, material_estado, notas).
-- Requiere que las obras ya estén cargadas (seed *_<organico>.sql). Idempotente: INSERT … WHERE NOT EXISTS + UPDATE.

DO $$
DECLARE
  _id_obra bigint;
BEGIN
  -- percusion-01
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-01]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra percusion-01 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'percusion', ARRAY['FAC']::text[], 1, 'completo', 'Vibráfono y piano'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'percusion'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC']::text[], orden = 1, material_estado = 'completo', notas = 'Vibráfono y piano'
     WHERE id_obra = _id_obra AND organico = 'percusion';
  END IF;

  -- percusion-02
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-02]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra percusion-02 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'percusion', ARRAY['FAC', 'AAC']::text[], 2, 'completo', 'El archivo dice «puede adaptarse para vibráfono y marimba» · Un solo PDF (partitura general con vibráfono y piano en la misma hoja): no hay partes separadas, queda como SCORE'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'percusion'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC', 'AAC']::text[], orden = 2, material_estado = 'completo', notas = 'El archivo dice «puede adaptarse para vibráfono y marimba» · Un solo PDF (partitura general con vibráfono y piano en la misma hoja): no hay partes separadas, queda como SCORE'
     WHERE id_obra = _id_obra AND organico = 'percusion';
  END IF;

  -- percusion-03
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-03]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra percusion-03 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'percusion', ARRAY['AAC']::text[], 3, 'duracion_pendiente', 'Versión para marimba y vibráfono · Un solo PDF (partitura para marimba y vibráfono en la misma hoja): queda como SCORE · El .txt de la carpeta tiene un link de YouTube de la versión soprano sax y marimba, no de esta versión: no se cargó'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'percusion'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 3, material_estado = 'duracion_pendiente', notas = 'Versión para marimba y vibráfono · Un solo PDF (partitura para marimba y vibráfono en la misma hoja): queda como SCORE · El .txt de la carpeta tiene un link de YouTube de la versión soprano sax y marimba, no de esta versión: no se cargó'
     WHERE id_obra = _id_obra AND organico = 'percusion';
  END IF;

  -- percusion-04
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-04]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra percusion-04 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'percusion', ARRAY['AAC']::text[], 4, 'completo', 'Vibráfono y bombo'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'percusion'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 4, material_estado = 'completo', notas = 'Vibráfono y bombo'
     WHERE id_obra = _id_obra AND organico = 'percusion';
  END IF;

  -- percusion-05
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-05]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra percusion-05 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'percusion', ARRAY['AAC']::text[], 5, 'completo', 'Marimba y vibráfono · Obra nueva: no se reutilizó obras.id 2646 «Tango Barroco» (Cosentino) por ser de cuerdas (Str, 4:00) y no de marimba y vibráfono (3''15'''')'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'percusion'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 5, material_estado = 'completo', notas = 'Marimba y vibráfono · Obra nueva: no se reutilizó obras.id 2646 «Tango Barroco» (Cosentino) por ser de cuerdas (Str, 4:00) y no de marimba y vibráfono (3''15'''')'
     WHERE id_obra = _id_obra AND organico = 'percusion';
  END IF;

  -- percusion-06
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-06]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra percusion-06 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'percusion', ARRAY['AAC']::text[], 6, 'completo', 'Marimba y vibráfono'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'percusion'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 6, material_estado = 'completo', notas = 'Marimba y vibráfono'
     WHERE id_obra = _id_obra AND organico = 'percusion';
  END IF;

  -- percusion-07
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-07]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra percusion-07 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'percusion', ARRAY['AAC']::text[], 7, 'completo', 'Dúo de percusión · duracion_aproximada · Un solo PDF (partitura para dos percusionistas, xilófono y vibráfono en la misma hoja): queda como SCORE'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'percusion'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 7, material_estado = 'completo', notas = 'Dúo de percusión · duracion_aproximada · Un solo PDF (partitura para dos percusionistas, xilófono y vibráfono en la misma hoja): queda como SCORE'
     WHERE id_obra = _id_obra AND organico = 'percusion';
  END IF;

  -- percusion-08
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-08]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra percusion-08 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'percusion', ARRAY['AAC']::text[], 8, 'completo', 'Dúo de percusión · duracion_aproximada'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'percusion'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 8, material_estado = 'completo', notas = 'Dúo de percusión · duracion_aproximada'
     WHERE id_obra = _id_obra AND organico = 'percusion';
  END IF;

  -- percusion-09
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-09]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra percusion-09 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'percusion', ARRAY['AAC']::text[], 9, 'completo', 'Un solo PDF (partitura general de conjunto de percusión): queda como SCORE · Instrumentación pendiente: la partitura no indica cantidad de intérpretes'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'percusion'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 9, material_estado = 'completo', notas = 'Un solo PDF (partitura general de conjunto de percusión): queda como SCORE · Instrumentación pendiente: la partitura no indica cantidad de intérpretes'
     WHERE id_obra = _id_obra AND organico = 'percusion';
  END IF;

  -- percusion-10
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-10]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra percusion-10 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'percusion', ARRAY['AAC']::text[], 10, 'completo', 'Un solo PDF (partitura para xilófono y vibráfono en la misma hoja): queda como SCORE'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'percusion'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 10, material_estado = 'completo', notas = 'Un solo PDF (partitura para xilófono y vibráfono en la misma hoja): queda como SCORE'
     WHERE id_obra = _id_obra AND organico = 'percusion';
  END IF;

  -- percusion-11
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [percusion-11]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra percusion-11 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'percusion', ARRAY['AAC']::text[], 11, 'duracion_pendiente', 'Una marimba, dos intérpretes. Título tomado del nombre del archivo: a confirmar · Un solo PDF (partitura gráfica manuscrita, sin partes separadas): queda como SCORE · Sin audio; el mp4 de la carpeta (video de otro grupo) no se importa, duración pendiente'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'percusion'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 11, material_estado = 'duracion_pendiente', notas = 'Una marimba, dos intérpretes. Título tomado del nombre del archivo: a confirmar · Un solo PDF (partitura gráfica manuscrita, sin partes separadas): queda como SCORE · Sin audio; el mp4 de la carpeta (video de otro grupo) no se importa, duración pendiente'
     WHERE id_obra = _id_obra AND organico = 'percusion';
  END IF;

END $$;
