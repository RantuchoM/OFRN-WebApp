-- Ciclo de Cámara Nueva Música Argentina — cuarteto_cuerdas obras 14-26 (consolidado de lo aplicado en linked; obras.id 4017-4022, 4026-4032)
-- Fuente: extracto de seed_ciclo_camara_nma_cuarteto_cuerdas.sql (obras 14-26 y catálogo) + notas de catálogo reconciliadas. Idempotente.
-- PDFs «score + partes» divididos por silla (SCORE + Vn1, Vn2, Va, Vc; 21 con Flauta); 15 = 3 movimientos unidos; 25 y 26 solo SCORE.

DO $$
DECLARE
  _id_obra bigint;
  _id_comp bigint;
BEGIN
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

-- Catálogo (ciclo_camara_nma_obras) obras 14-26
DO $$
DECLARE
  _id_obra bigint;
BEGIN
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

UPDATE ciclo_camara_nma_obras SET notas = 'Cuarteto de cuerdas · Partitura, partes por instrumento y audio · [interno] PDF único «score y partes» (45 págs.) dividido por silla · [interno] duración tomada del audio (9:06)' WHERE organico = 'cuarteto_cuerdas' AND orden = 14;
UPDATE ciclo_camara_nma_obras SET notas = 'Cuarteto de cuerdas en tres movimientos · duracion_aproximada · Partitura, partes por instrumento y audio (un archivo por movimiento) · [interno] un PDF «score + partes» por movimiento: se dividió cada uno por silla y se unieron los 3 en un SCORE y una parte por silla · [interno] duración = suma de los movimientos (5''20'''', 5''47'''' y 4''17'''')' WHERE organico = 'cuarteto_cuerdas' AND orden = 15;

DO $$
DECLARE
  _id_obra bigint;
  r record;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    (16, $n$Cuarteto de cuerdas · Partitura, partes por instrumento y audio · [interno] PDF único «score + partes» (29 págs.) dividido por silla; cortes verificados con PNG$n$),
    (17, $n$Cuarteto de cuerdas · duracion_aproximada · Partitura y partes por instrumento; sin audio · [interno] PDF único «score + partes» (22 págs.) dividido por silla; la carpeta traía una parte «Violín» duplicada de Violín 2 (se eliminó)$n$),
    (18, $n$Cuarteto de cuerdas en tres movimientos · Partitura y partes por instrumento; sin audio · [interno] PDF único «score + partes» (74 págs.) dividido por silla · [interno] el PDF «link de audios y notas» trae 3 videos de YouTube (uno por movimiento) que no se cargaron como link_youtube; duración total aprox. 15 min según ese PDF (se cargó 14' del catálogo)$n$),
    (19, $n$Cuarteto de cuerdas · Partitura, partes por instrumento y audio (grabación de ensayo) · [interno] PDF único «score + partes» (16 págs.) dividido por silla$n$),
    (20, $n$Cuarteto de cuerdas · Partitura y partes por instrumento; sin audio · [interno] PDF único «score + partes» (43 págs.) dividido por silla; cortes verificados$n$)
  ) AS t(n, notas) LOOP
    SELECT id INTO _id_obra FROM obras
      WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-' || r.n || ']') LIMIT 1;
    IF _id_obra IS NULL THEN
      RAISE EXCEPTION 'Obra cuarteto_cuerdas-% no encontrada', r.n;
    END IF;
    UPDATE ciclo_camara_nma_obras
       SET notas = r.notas, updated_at = now()
     WHERE id_obra = _id_obra AND organico = 'cuarteto_cuerdas';
  END LOOP;
END $$;
