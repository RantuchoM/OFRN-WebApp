-- Ciclo de Cámara Nueva Música Argentina — metales
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Orgánico: metales · 8 fila(s)
-- Idempotente: cada obra se identifica por el marcador «Ciclo Cámara NMA [id]» al comienzo de obras.comentarios.
-- El INSERT en ciclo_camara_nma_obras va al final de este archivo, o en el *_catalogo.sql hermano si la tabla no existía al generar.

DO $$
DECLARE
  _id_obra bigint;
  _id_comp bigint;
BEGIN
  -- ======== metales-01 · REUTILIZA obra 3064 (Lerman, F. - Quinteto NOA [metales]) ========
  -- REUTILIZA obra 3064: no se pisan link_drive, particellas ni audios existentes
  IF NOT EXISTS (SELECT 1 FROM obras WHERE id = 3064) THEN
    RAISE EXCEPTION 'Obra a reutilizar % no existe (metales-01)', 3064;
  END IF;
  UPDATE obras SET
    observaciones = CASE
      WHEN position('Proviene del Ciclo de Cámara Nueva Música Argentina' IN coalesce(observaciones, '')) > 0 THEN observaciones
      WHEN coalesce(btrim(observaciones), '') = '' THEN 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)'
      ELSE observaciones || E'\n' || 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)'
    END
  WHERE id = 3064;

  -- ======== metales-02 · Suárez, M. - Ciudad perpetua ========
  -- POSIBLE DUPLICADO: obra 3942 «Ciudad perpetua» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [metales-02]') LIMIT 1;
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
      '<p>Ciudad perpetua</p>',
      224,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [metales-02]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», metales n.º 2 (carpeta de AAC).
Duración: PDF «3''44'''' (audio)»; valor cargado según pdf (tomada del audio de la carpeta).
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/drive/folders/1GhiJxUX5SA0-5qx00kcORg6RkOAoDP_B',
      '0.0.0.0 - 1.2.1.1',
      'https://drive.google.com/drive/folders/1yknVB_TeP1-04mp0gGPmfWJJPS4YADO1',
      '[{"url":"https://drive.google.com/file/d/1ALALGirwht60W3NvnWcuHZzNk159QF88/view?usp=drivesdk","name":"AUDIO - Ciudad perpetua - Suárez, M.mp3","label":"Ciudad perpetua - Suárez, M","drive_file_id":"1ALALGirwht60W3NvnWcuHZzNk159QF88"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1kd6F5ATWjfK4lK2GtERfqqNvFUy_ZgRI/view?usp=drivesdk","description":"Corno - Ciudad perpetua - Suárez, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/18tRZTM_9ua9R46eCr7bJpUjODIfztpbP/view?usp=drivesdk","description":"SCORE - Ciudad perpetua - Suárez, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '11', 'Trombón', '[{"url":"https://drive.google.com/file/d/1xPynKrYw8TsJ1GsKr4uO1dogeO1uXLdL/view?usp=drivesdk","description":"Trombón - Ciudad perpetua - Suárez, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '10', 'Trompeta 1', '[{"url":"https://drive.google.com/file/d/1pGH2FZ5Q6ZyFH82XXqLiMVpm_0rvbTXk/view?usp=drivesdk","description":"Trompeta 1 - Ciudad perpetua - Suárez, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '10', 'Trompeta 2', '[{"url":"https://drive.google.com/file/d/1vx_7Pw4Hm2jTq6hlMk4gpRvdgVI8tqhr/view?usp=drivesdk","description":"Trompeta 2 - Ciudad perpetua - Suárez, M.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1WJpOJF1Nz1MUHd5NuzjVXwjJOz6a7D0H/view?usp=drivesdk","description":"Tuba - Ciudad perpetua - Suárez, M.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): metales-02 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Ciudad perpetua</p>',
      duracion_segundos = 224,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [metales-02]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», metales n.º 2 (carpeta de AAC).
Duración: PDF «3''44'''' (audio)»; valor cargado según pdf (tomada del audio de la carpeta).
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/drive/folders/1GhiJxUX5SA0-5qx00kcORg6RkOAoDP_B',
      audios = '[{"url":"https://drive.google.com/file/d/1ALALGirwht60W3NvnWcuHZzNk159QF88/view?usp=drivesdk","name":"AUDIO - Ciudad perpetua - Suárez, M.mp3","label":"Ciudad perpetua - Suárez, M","drive_file_id":"1ALALGirwht60W3NvnWcuHZzNk159QF88"}]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Corno', 'SCORE', 'Trombón', 'Trompeta 1', 'Trompeta 2', 'Tuba');
    UPDATE obras_particellas SET id_instrumento = '09', url_archivo = '[{"url":"https://drive.google.com/file/d/1kd6F5ATWjfK4lK2GtERfqqNvFUy_ZgRI/view?usp=drivesdk","description":"Corno - Ciudad perpetua - Suárez, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Corno';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1kd6F5ATWjfK4lK2GtERfqqNvFUy_ZgRI/view?usp=drivesdk","description":"Corno - Ciudad perpetua - Suárez, M.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/18tRZTM_9ua9R46eCr7bJpUjODIfztpbP/view?usp=drivesdk","description":"SCORE - Ciudad perpetua - Suárez, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/18tRZTM_9ua9R46eCr7bJpUjODIfztpbP/view?usp=drivesdk","description":"SCORE - Ciudad perpetua - Suárez, M.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '11', url_archivo = '[{"url":"https://drive.google.com/file/d/1xPynKrYw8TsJ1GsKr4uO1dogeO1uXLdL/view?usp=drivesdk","description":"Trombón - Ciudad perpetua - Suárez, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Trombón';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '11', 'Trombón', '[{"url":"https://drive.google.com/file/d/1xPynKrYw8TsJ1GsKr4uO1dogeO1uXLdL/view?usp=drivesdk","description":"Trombón - Ciudad perpetua - Suárez, M.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '10', url_archivo = '[{"url":"https://drive.google.com/file/d/1pGH2FZ5Q6ZyFH82XXqLiMVpm_0rvbTXk/view?usp=drivesdk","description":"Trompeta 1 - Ciudad perpetua - Suárez, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Trompeta 1';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '10', 'Trompeta 1', '[{"url":"https://drive.google.com/file/d/1pGH2FZ5Q6ZyFH82XXqLiMVpm_0rvbTXk/view?usp=drivesdk","description":"Trompeta 1 - Ciudad perpetua - Suárez, M.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '10', url_archivo = '[{"url":"https://drive.google.com/file/d/1vx_7Pw4Hm2jTq6hlMk4gpRvdgVI8tqhr/view?usp=drivesdk","description":"Trompeta 2 - Ciudad perpetua - Suárez, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Trompeta 2';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '10', 'Trompeta 2', '[{"url":"https://drive.google.com/file/d/1vx_7Pw4Hm2jTq6hlMk4gpRvdgVI8tqhr/view?usp=drivesdk","description":"Trompeta 2 - Ciudad perpetua - Suárez, M.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '12', url_archivo = '[{"url":"https://drive.google.com/file/d/1WJpOJF1Nz1MUHd5NuzjVXwjJOz6a7D0H/view?usp=drivesdk","description":"Tuba - Ciudad perpetua - Suárez, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Tuba';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1WJpOJF1Nz1MUHd5NuzjVXwjJOz6a7D0H/view?usp=drivesdk","description":"Tuba - Ciudad perpetua - Suárez, M.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== metales-03 · Pérez Tedesco, F. - Última cena ========
  -- POSIBLE DUPLICADO: obra 3943 «Última cena» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [metales-03]') LIMIT 1;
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
      '<p>Última cena</p>',
      150,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [metales-03]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», metales n.º 3 (archivo de AAC).
Duración: PDF «2''30''''».
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1hPPwMz2gkAucc29RGn5kkFYb2aow308g/view',
      '0.0.0.0 - 1.2.1.1',
      'https://drive.google.com/drive/folders/10q060GlVekLhNd-kg9v7Q0_vRM6bBwb_',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1cmuses7SBkGQl_I1THTIQ8xwq4aNHDuD/view?usp=drivesdk","description":"SCORE - Última cena - Pérez Tedesco, F.pdf"}]', NULL, false);
    UPDATE obras SET instrumentacion = '0.0.0.0 - 1.2.1.1' WHERE id = _id_obra;
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): metales-03 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Última cena</p>',
      duracion_segundos = 150,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [metales-03]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», metales n.º 3 (archivo de AAC).
Duración: PDF «2''30''''».
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1hPPwMz2gkAucc29RGn5kkFYb2aow308g/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('SCORE');
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1cmuses7SBkGQl_I1THTIQ8xwq4aNHDuD/view?usp=drivesdk","description":"SCORE - Última cena - Pérez Tedesco, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1cmuses7SBkGQl_I1THTIQ8xwq4aNHDuD/view?usp=drivesdk","description":"SCORE - Última cena - Pérez Tedesco, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras SET instrumentacion = '0.0.0.0 - 1.2.1.1' WHERE id = _id_obra;
  END IF;

  -- ======== metales-04 · Pérez Tedesco, F. - Miniatura tanguera ========
  -- POSIBLE DUPLICADO: obra 3944 «Miniatura tanguera» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [metales-04]') LIMIT 1;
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
      '<p>Miniatura tanguera</p>',
      180,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [metales-04]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», metales n.º 4 (archivo de AAC).
Duración: PDF «3''».
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1CtV4OHrbss-PIDz-JUOzBmMYVIQDn75n/view',
      '0.0.0.0 - 1.2.1.1',
      'https://drive.google.com/drive/folders/1I9yfOE5Dp6yh0poocY0ZLBNBz_XdYW74',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1MnNDSN4ySkR_aiTo-0Vi6aiPVaKAD_Ar/view?usp=drivesdk","description":"Corno - Miniatura tanguera - Pérez Tedesco, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1_Ic48a7ua4PjiZccZorKRuCyB2L4gGr7/view?usp=drivesdk","description":"SCORE - Miniatura tanguera - Pérez Tedesco, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '11', 'Trombón', '[{"url":"https://drive.google.com/file/d/14hmzhP-wNGm8CiMo-I1KhhKkjU2wJtgE/view?usp=drivesdk","description":"Trombón - Miniatura tanguera - Pérez Tedesco, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '10', 'Trompeta 1', '[{"url":"https://drive.google.com/file/d/1oPVzpcFtwMuPoK5xecAlT_aa2phEIlse/view?usp=drivesdk","description":"Trompeta 1 - Miniatura tanguera - Pérez Tedesco, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '10', 'Trompeta 2', '[{"url":"https://drive.google.com/file/d/1t_XnE9DrGKjxcvlQVoPilMBcpQMIaWTq/view?usp=drivesdk","description":"Trompeta 2 - Miniatura tanguera - Pérez Tedesco, F.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1D147oEz4RgYyUiY_LurdXEdz82_eyQKa/view?usp=drivesdk","description":"Tuba - Miniatura tanguera - Pérez Tedesco, F.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): metales-04 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Miniatura tanguera</p>',
      duracion_segundos = 180,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [metales-04]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», metales n.º 4 (archivo de AAC).
Duración: PDF «3''».
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1CtV4OHrbss-PIDz-JUOzBmMYVIQDn75n/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Corno', 'SCORE', 'Trombón', 'Trompeta 1', 'Trompeta 2', 'Tuba');
    UPDATE obras_particellas SET id_instrumento = '09', url_archivo = '[{"url":"https://drive.google.com/file/d/1MnNDSN4ySkR_aiTo-0Vi6aiPVaKAD_Ar/view?usp=drivesdk","description":"Corno - Miniatura tanguera - Pérez Tedesco, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Corno';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1MnNDSN4ySkR_aiTo-0Vi6aiPVaKAD_Ar/view?usp=drivesdk","description":"Corno - Miniatura tanguera - Pérez Tedesco, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1_Ic48a7ua4PjiZccZorKRuCyB2L4gGr7/view?usp=drivesdk","description":"SCORE - Miniatura tanguera - Pérez Tedesco, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1_Ic48a7ua4PjiZccZorKRuCyB2L4gGr7/view?usp=drivesdk","description":"SCORE - Miniatura tanguera - Pérez Tedesco, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '11', url_archivo = '[{"url":"https://drive.google.com/file/d/14hmzhP-wNGm8CiMo-I1KhhKkjU2wJtgE/view?usp=drivesdk","description":"Trombón - Miniatura tanguera - Pérez Tedesco, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Trombón';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '11', 'Trombón', '[{"url":"https://drive.google.com/file/d/14hmzhP-wNGm8CiMo-I1KhhKkjU2wJtgE/view?usp=drivesdk","description":"Trombón - Miniatura tanguera - Pérez Tedesco, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '10', url_archivo = '[{"url":"https://drive.google.com/file/d/1oPVzpcFtwMuPoK5xecAlT_aa2phEIlse/view?usp=drivesdk","description":"Trompeta 1 - Miniatura tanguera - Pérez Tedesco, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Trompeta 1';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '10', 'Trompeta 1', '[{"url":"https://drive.google.com/file/d/1oPVzpcFtwMuPoK5xecAlT_aa2phEIlse/view?usp=drivesdk","description":"Trompeta 1 - Miniatura tanguera - Pérez Tedesco, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '10', url_archivo = '[{"url":"https://drive.google.com/file/d/1t_XnE9DrGKjxcvlQVoPilMBcpQMIaWTq/view?usp=drivesdk","description":"Trompeta 2 - Miniatura tanguera - Pérez Tedesco, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Trompeta 2';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '10', 'Trompeta 2', '[{"url":"https://drive.google.com/file/d/1t_XnE9DrGKjxcvlQVoPilMBcpQMIaWTq/view?usp=drivesdk","description":"Trompeta 2 - Miniatura tanguera - Pérez Tedesco, F.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '12', url_archivo = '[{"url":"https://drive.google.com/file/d/1D147oEz4RgYyUiY_LurdXEdz82_eyQKa/view?usp=drivesdk","description":"Tuba - Miniatura tanguera - Pérez Tedesco, F.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Tuba';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1D147oEz4RgYyUiY_LurdXEdz82_eyQKa/view?usp=drivesdk","description":"Tuba - Miniatura tanguera - Pérez Tedesco, F.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== metales-05 · Gentile, M. - Zu Dritt ========
  -- POSIBLE DUPLICADO: obra 3945 «Zu Dritt» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [metales-05]') LIMIT 1;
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
      '<p>Zu Dritt</p>',
      540,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC) y Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [metales-05]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», metales n.º 5 (archivo de FAC / AAC).
Observación del PDF: Trío: trompeta, corno y tuba
Duración: PDF «9'' ca.» (aproximada).
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1dV-gsx1Z-rCITAsnATTS2MnBl9NuF2do/view',
      '0.0.0.0 - 1.1.0.1',
      'https://drive.google.com/drive/folders/1mBILt9I3btVVQJZPhL1FHhYD8Y2xmKoA',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1rydF7tf6p2GhO1DwwWr9uFWLY7i6ZbNr/view?usp=drivesdk","description":"SCORE - Zu Dritt - Gentile, M.pdf"}]', NULL, false);
    UPDATE obras SET instrumentacion = '0.0.0.0 - 1.1.0.1' WHERE id = _id_obra;
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): metales-05 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Zu Dritt</p>',
      duracion_segundos = 540,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC) y Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [metales-05]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», metales n.º 5 (archivo de FAC / AAC).
Observación del PDF: Trío: trompeta, corno y tuba
Duración: PDF «9'' ca.» (aproximada).
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1dV-gsx1Z-rCITAsnATTS2MnBl9NuF2do/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('SCORE');
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1rydF7tf6p2GhO1DwwWr9uFWLY7i6ZbNr/view?usp=drivesdk","description":"SCORE - Zu Dritt - Gentile, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1rydF7tf6p2GhO1DwwWr9uFWLY7i6ZbNr/view?usp=drivesdk","description":"SCORE - Zu Dritt - Gentile, M.pdf"}]', NULL, false);
    END IF;
    UPDATE obras SET instrumentacion = '0.0.0.0 - 1.1.0.1' WHERE id = _id_obra;
  END IF;

  -- ======== metales-06 · Figueroa Mañas, A.I. - Dos pinturas argentinas ========
  -- POSIBLE DUPLICADO: obra 3946 «Dos pinturas argentinas» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [metales-06]') LIMIT 1;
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
      '<p>Dos pinturas argentinas</p>',
      420,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [metales-06]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», metales n.º 6 (archivo de AAC).
Duración: PDF «7''».
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1aiIPqMwNWVwgX6tS32AFiuDfULB6i2BZ/view',
      '0.0.0.0 - 1.2.1.1',
      'https://drive.google.com/drive/folders/170H1hQVXt71lW1FgpDnbh__txMOS7E5p',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1yRULDRX967WAejiXQZmCx2QN3pNZzFXa/view?usp=drivesdk","description":"Corno - Dos pinturas argentinas - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1Tg6bp1MJxAX9l3wwuWMYJ4vtpjj6M-am/view?usp=drivesdk","description":"SCORE - Dos pinturas argentinas - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '11', 'Trombón', '[{"url":"https://drive.google.com/file/d/1ivjpTOBpyZYbzZ_JxhJ1_ZJ5Rtf_lOFs/view?usp=drivesdk","description":"Trombón - Dos pinturas argentinas - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '10', 'Trompeta 1', '[{"url":"https://drive.google.com/file/d/1N-h4ywbXCg7HTif1_nLmV7A19iISaqig/view?usp=drivesdk","description":"Trompeta 1 - Dos pinturas argentinas - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '10', 'Trompeta 2', '[{"url":"https://drive.google.com/file/d/1u3vNsamUvH2SGIiHq0cfVFONL69Gptpr/view?usp=drivesdk","description":"Trompeta 2 - Dos pinturas argentinas - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/11ud2JqdRmoKKb44sBw1SlGkOfaaUdpVr/view?usp=drivesdk","description":"Tuba - Dos pinturas argentinas - Figueroa Mañas, A.I.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): metales-06 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Dos pinturas argentinas</p>',
      duracion_segundos = 420,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [metales-06]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», metales n.º 6 (archivo de AAC).
Duración: PDF «7''».
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/file/d/1aiIPqMwNWVwgX6tS32AFiuDfULB6i2BZ/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Corno', 'SCORE', 'Trombón', 'Trompeta 1', 'Trompeta 2', 'Tuba');
    UPDATE obras_particellas SET id_instrumento = '09', url_archivo = '[{"url":"https://drive.google.com/file/d/1yRULDRX967WAejiXQZmCx2QN3pNZzFXa/view?usp=drivesdk","description":"Corno - Dos pinturas argentinas - Figueroa Mañas, A.I.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Corno';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1yRULDRX967WAejiXQZmCx2QN3pNZzFXa/view?usp=drivesdk","description":"Corno - Dos pinturas argentinas - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1Tg6bp1MJxAX9l3wwuWMYJ4vtpjj6M-am/view?usp=drivesdk","description":"SCORE - Dos pinturas argentinas - Figueroa Mañas, A.I.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1Tg6bp1MJxAX9l3wwuWMYJ4vtpjj6M-am/view?usp=drivesdk","description":"SCORE - Dos pinturas argentinas - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '11', url_archivo = '[{"url":"https://drive.google.com/file/d/1ivjpTOBpyZYbzZ_JxhJ1_ZJ5Rtf_lOFs/view?usp=drivesdk","description":"Trombón - Dos pinturas argentinas - Figueroa Mañas, A.I.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Trombón';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '11', 'Trombón', '[{"url":"https://drive.google.com/file/d/1ivjpTOBpyZYbzZ_JxhJ1_ZJ5Rtf_lOFs/view?usp=drivesdk","description":"Trombón - Dos pinturas argentinas - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '10', url_archivo = '[{"url":"https://drive.google.com/file/d/1N-h4ywbXCg7HTif1_nLmV7A19iISaqig/view?usp=drivesdk","description":"Trompeta 1 - Dos pinturas argentinas - Figueroa Mañas, A.I.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Trompeta 1';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '10', 'Trompeta 1', '[{"url":"https://drive.google.com/file/d/1N-h4ywbXCg7HTif1_nLmV7A19iISaqig/view?usp=drivesdk","description":"Trompeta 1 - Dos pinturas argentinas - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '10', url_archivo = '[{"url":"https://drive.google.com/file/d/1u3vNsamUvH2SGIiHq0cfVFONL69Gptpr/view?usp=drivesdk","description":"Trompeta 2 - Dos pinturas argentinas - Figueroa Mañas, A.I.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Trompeta 2';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '10', 'Trompeta 2', '[{"url":"https://drive.google.com/file/d/1u3vNsamUvH2SGIiHq0cfVFONL69Gptpr/view?usp=drivesdk","description":"Trompeta 2 - Dos pinturas argentinas - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '12', url_archivo = '[{"url":"https://drive.google.com/file/d/11ud2JqdRmoKKb44sBw1SlGkOfaaUdpVr/view?usp=drivesdk","description":"Tuba - Dos pinturas argentinas - Figueroa Mañas, A.I.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Tuba';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/11ud2JqdRmoKKb44sBw1SlGkOfaaUdpVr/view?usp=drivesdk","description":"Tuba - Dos pinturas argentinas - Figueroa Mañas, A.I.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== metales-07 · D'Antona, E. - Llaxsay (suite) ========
  -- POSIBLE DUPLICADO: obra 3947 «Llaxsay (suite)» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [metales-07]') LIMIT 1;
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
      '<p>Llaxsay (suite)</p><div>&nbsp; I. Allegro Festejo</div><div>&nbsp; II. Andante Zamba</div><div>&nbsp; III. Allegro Forró</div>',
      600,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [metales-07]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», metales n.º 7 (carpeta de AAC).
Duración: PDF «10''».
Instrumentación: override.
Suite sudamericana para quinteto de metales (y percusión optativa). La partitura indica 9,45 min; el PDF del festival, 10''.
Carpeta original: https://drive.google.com/drive/folders/1uXqB7TRCeKhFkrAqY2lkMqJic5letfJk',
      '0.0.0.0 - 1.2.1.1',
      'https://drive.google.com/drive/folders/1WvwCyC5RBQpFwVDwuFXKh00p43hV_380',
      '[{"url":"https://drive.google.com/file/d/1FS8YBqtnN4VNX5r-_0EBDJEY5L_lXV0Z/view?usp=drivesdk","name":"AUDIO - Llaxsay (suite) - D''Antona, E.mp3","label":"Llaxsay (suite) - D''Antona, E","drive_file_id":"1FS8YBqtnN4VNX5r-_0EBDJEY5L_lXV0Z"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1V1g0Lm63csq2zAciNAGtaO3DvbxfA6vh/view?usp=drivesdk","description":"Corno - Llaxsay (suite) - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '13', 'Percusión', '[{"url":"https://drive.google.com/file/d/1aiAOmoEts5ADJmQOt4dprnOzkrsdN_pK/view?usp=drivesdk","description":"Percusión - Llaxsay (suite) - D''Antona, E.pdf"}]', 'Optativa: cajón y ton de pie', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1BbDoMZrLV_QGpcKf3Fx4sBoqhmDNw-Ra/view?usp=drivesdk","description":"SCORE - Llaxsay (suite) - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '11', 'Trombón', '[{"url":"https://drive.google.com/file/d/14ZfVPm39cLPTe_OJKDGwTtXXRhMgAlOB/view?usp=drivesdk","description":"Trombón - Llaxsay (suite) - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '10', 'Trompeta 1', '[{"url":"https://drive.google.com/file/d/19D2PI3ZXQPWp_GWW3GihbQVUg0eNnJ6K/view?usp=drivesdk","description":"Trompeta 1 - Llaxsay (suite) - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '10', 'Trompeta 2', '[{"url":"https://drive.google.com/file/d/1FRioxngdu819z-AdhWugKmlwLgZYesYc/view?usp=drivesdk","description":"Trompeta 2 - Llaxsay (suite) - D''Antona, E.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1oOdaKlON1OTIq7iyUU0UvMB6LxcE_qQd/view?usp=drivesdk","description":"Tuba - Llaxsay (suite) - D''Antona, E.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): metales-07 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Llaxsay (suite)</p><div>&nbsp; I. Allegro Festejo</div><div>&nbsp; II. Andante Zamba</div><div>&nbsp; III. Allegro Forró</div>',
      duracion_segundos = 600,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [metales-07]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», metales n.º 7 (carpeta de AAC).
Duración: PDF «10''».
Instrumentación: override.
Suite sudamericana para quinteto de metales (y percusión optativa). La partitura indica 9,45 min; el PDF del festival, 10''.
Carpeta original: https://drive.google.com/drive/folders/1uXqB7TRCeKhFkrAqY2lkMqJic5letfJk',
      audios = '[{"url":"https://drive.google.com/file/d/1FS8YBqtnN4VNX5r-_0EBDJEY5L_lXV0Z/view?usp=drivesdk","name":"AUDIO - Llaxsay (suite) - D''Antona, E.mp3","label":"Llaxsay (suite) - D''Antona, E","drive_file_id":"1FS8YBqtnN4VNX5r-_0EBDJEY5L_lXV0Z"}]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Corno', 'Percusión', 'SCORE', 'Trombón', 'Trompeta 1', 'Trompeta 2', 'Tuba');
    UPDATE obras_particellas SET id_instrumento = '09', url_archivo = '[{"url":"https://drive.google.com/file/d/1V1g0Lm63csq2zAciNAGtaO3DvbxfA6vh/view?usp=drivesdk","description":"Corno - Llaxsay (suite) - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Corno';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1V1g0Lm63csq2zAciNAGtaO3DvbxfA6vh/view?usp=drivesdk","description":"Corno - Llaxsay (suite) - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '13', url_archivo = '[{"url":"https://drive.google.com/file/d/1aiAOmoEts5ADJmQOt4dprnOzkrsdN_pK/view?usp=drivesdk","description":"Percusión - Llaxsay (suite) - D''Antona, E.pdf"}]', nota_organico = 'Optativa: cajón y ton de pie', es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Percusión';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '13', 'Percusión', '[{"url":"https://drive.google.com/file/d/1aiAOmoEts5ADJmQOt4dprnOzkrsdN_pK/view?usp=drivesdk","description":"Percusión - Llaxsay (suite) - D''Antona, E.pdf"}]', 'Optativa: cajón y ton de pie', false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1BbDoMZrLV_QGpcKf3Fx4sBoqhmDNw-Ra/view?usp=drivesdk","description":"SCORE - Llaxsay (suite) - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1BbDoMZrLV_QGpcKf3Fx4sBoqhmDNw-Ra/view?usp=drivesdk","description":"SCORE - Llaxsay (suite) - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '11', url_archivo = '[{"url":"https://drive.google.com/file/d/14ZfVPm39cLPTe_OJKDGwTtXXRhMgAlOB/view?usp=drivesdk","description":"Trombón - Llaxsay (suite) - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Trombón';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '11', 'Trombón', '[{"url":"https://drive.google.com/file/d/14ZfVPm39cLPTe_OJKDGwTtXXRhMgAlOB/view?usp=drivesdk","description":"Trombón - Llaxsay (suite) - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '10', url_archivo = '[{"url":"https://drive.google.com/file/d/19D2PI3ZXQPWp_GWW3GihbQVUg0eNnJ6K/view?usp=drivesdk","description":"Trompeta 1 - Llaxsay (suite) - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Trompeta 1';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '10', 'Trompeta 1', '[{"url":"https://drive.google.com/file/d/19D2PI3ZXQPWp_GWW3GihbQVUg0eNnJ6K/view?usp=drivesdk","description":"Trompeta 1 - Llaxsay (suite) - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '10', url_archivo = '[{"url":"https://drive.google.com/file/d/1FRioxngdu819z-AdhWugKmlwLgZYesYc/view?usp=drivesdk","description":"Trompeta 2 - Llaxsay (suite) - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Trompeta 2';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '10', 'Trompeta 2', '[{"url":"https://drive.google.com/file/d/1FRioxngdu819z-AdhWugKmlwLgZYesYc/view?usp=drivesdk","description":"Trompeta 2 - Llaxsay (suite) - D''Antona, E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '12', url_archivo = '[{"url":"https://drive.google.com/file/d/1oOdaKlON1OTIq7iyUU0UvMB6LxcE_qQd/view?usp=drivesdk","description":"Tuba - Llaxsay (suite) - D''Antona, E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Tuba';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1oOdaKlON1OTIq7iyUU0UvMB6LxcE_qQd/view?usp=drivesdk","description":"Tuba - Llaxsay (suite) - D''Antona, E.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== metales-08 · Fiorentino, C. - Tríptico ========
  -- POSIBLE DUPLICADO: obra 3948 «Tríptico» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [metales-08]') LIMIT 1;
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
      '<p>Tríptico</p><div>&nbsp; I. Humorada</div><div>&nbsp; II. Reflexión</div><div>&nbsp; III. Festejo</div>',
      420,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      'Ciclo Cámara NMA [metales-08]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», metales n.º 8 (carpeta de FAC).
Observación del PDF: Para cuarteto de metales
Duración: PDF «6'' a 7''» (aproximada).
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/drive/folders/1luLRwXa3c9W8RcPQBp6hhl1PP1lbKO9S',
      '0.0.0.0 - 1.1.1.1',
      'https://drive.google.com/drive/folders/1gpW-FYaePUr4xkQwrvAwVEbj_O09nM_0',
      '[{"url":"https://drive.google.com/file/d/1szsqpMWuoCSzmzSuFUCdcfb-6HZxgg9S/view?usp=drivesdk","name":"AUDIO - I. Humorada.mp3","label":"I. Humorada","drive_file_id":"1szsqpMWuoCSzmzSuFUCdcfb-6HZxgg9S"},{"url":"https://drive.google.com/file/d/1tdRn2Q-MhSiFdhywizz-96ByJ8cP9dJ6/view?usp=drivesdk","name":"AUDIO - II Reflexión.mp3","label":"II Reflexión","drive_file_id":"1tdRn2Q-MhSiFdhywizz-96ByJ8cP9dJ6"},{"url":"https://drive.google.com/file/d/1lNu125Gr1q048zzX0YcFfE42T0sV-5c-/view?usp=drivesdk","name":"AUDIO - III Festejo.mp3","label":"III Festejo","drive_file_id":"1lNu125Gr1q048zzX0YcFfE42T0sV-5c-"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1h4ELYeBXa7gGOinxclDk_xst_SDJFwDd/view?usp=drivesdk","description":"Corno - Tríptico - Fiorentino, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1pctXU7mOr0xyUrFlnPfE4vkGHr-SYA3O/view?usp=drivesdk","description":"SCORE - Tríptico - Fiorentino, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '11', 'Trombón', '[{"url":"https://drive.google.com/file/d/1e4rX3PO4U_-Gb-MgjqEISSg3Ldh4Iy7x/view?usp=drivesdk","description":"Trombón - Tríptico - Fiorentino, C.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '10', 'Trompeta', '[{"url":"https://drive.google.com/file/d/1-xZ7Q2dKKUE0QBukHXMVQq2ZdIKc5OB2/view?usp=drivesdk","description":"Trompeta - Tríptico - Fiorentino, C.pdf"}]', 'En Do', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1yJt4XY_A-ZzxdfAzfP9ggqicB9WV9vg0/view?usp=drivesdk","description":"Tuba - Tríptico - Fiorentino, C.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): metales-08 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Tríptico</p><div>&nbsp; I. Humorada</div><div>&nbsp; II. Reflexión</div><div>&nbsp; III. Festejo</div>',
      duracion_segundos = 420,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      comentarios = 'Ciclo Cámara NMA [metales-08]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», metales n.º 8 (carpeta de FAC).
Observación del PDF: Para cuarteto de metales
Duración: PDF «6'' a 7''» (aproximada).
Instrumentación: override.formacion.
Carpeta original: https://drive.google.com/drive/folders/1luLRwXa3c9W8RcPQBp6hhl1PP1lbKO9S',
      audios = '[{"url":"https://drive.google.com/file/d/1szsqpMWuoCSzmzSuFUCdcfb-6HZxgg9S/view?usp=drivesdk","name":"AUDIO - I. Humorada.mp3","label":"I. Humorada","drive_file_id":"1szsqpMWuoCSzmzSuFUCdcfb-6HZxgg9S"},{"url":"https://drive.google.com/file/d/1tdRn2Q-MhSiFdhywizz-96ByJ8cP9dJ6/view?usp=drivesdk","name":"AUDIO - II Reflexión.mp3","label":"II Reflexión","drive_file_id":"1tdRn2Q-MhSiFdhywizz-96ByJ8cP9dJ6"},{"url":"https://drive.google.com/file/d/1lNu125Gr1q048zzX0YcFfE42T0sV-5c-/view?usp=drivesdk","name":"AUDIO - III Festejo.mp3","label":"III Festejo","drive_file_id":"1lNu125Gr1q048zzX0YcFfE42T0sV-5c-"}]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Corno', 'SCORE', 'Trombón', 'Trompeta', 'Tuba');
    UPDATE obras_particellas SET id_instrumento = '09', url_archivo = '[{"url":"https://drive.google.com/file/d/1h4ELYeBXa7gGOinxclDk_xst_SDJFwDd/view?usp=drivesdk","description":"Corno - Tríptico - Fiorentino, C.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Corno';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1h4ELYeBXa7gGOinxclDk_xst_SDJFwDd/view?usp=drivesdk","description":"Corno - Tríptico - Fiorentino, C.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1pctXU7mOr0xyUrFlnPfE4vkGHr-SYA3O/view?usp=drivesdk","description":"SCORE - Tríptico - Fiorentino, C.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1pctXU7mOr0xyUrFlnPfE4vkGHr-SYA3O/view?usp=drivesdk","description":"SCORE - Tríptico - Fiorentino, C.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '11', url_archivo = '[{"url":"https://drive.google.com/file/d/1e4rX3PO4U_-Gb-MgjqEISSg3Ldh4Iy7x/view?usp=drivesdk","description":"Trombón - Tríptico - Fiorentino, C.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Trombón';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '11', 'Trombón', '[{"url":"https://drive.google.com/file/d/1e4rX3PO4U_-Gb-MgjqEISSg3Ldh4Iy7x/view?usp=drivesdk","description":"Trombón - Tríptico - Fiorentino, C.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '10', url_archivo = '[{"url":"https://drive.google.com/file/d/1-xZ7Q2dKKUE0QBukHXMVQq2ZdIKc5OB2/view?usp=drivesdk","description":"Trompeta - Tríptico - Fiorentino, C.pdf"}]', nota_organico = 'En Do', es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Trompeta';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '10', 'Trompeta', '[{"url":"https://drive.google.com/file/d/1-xZ7Q2dKKUE0QBukHXMVQq2ZdIKc5OB2/view?usp=drivesdk","description":"Trompeta - Tríptico - Fiorentino, C.pdf"}]', 'En Do', false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '12', url_archivo = '[{"url":"https://drive.google.com/file/d/1yJt4XY_A-ZzxdfAzfP9ggqicB9WV9vg0/view?usp=drivesdk","description":"Tuba - Tríptico - Fiorentino, C.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Tuba';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1yJt4XY_A-ZzxdfAzfP9ggqicB9WV9vg0/view?usp=drivesdk","description":"Tuba - Tríptico - Fiorentino, C.pdf"}]', NULL, false);
    END IF;
  END IF;

END $$;

-- Ciclo de Cámara Nueva Música Argentina — metales
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Catálogo NMA (tabla ciclo_camara_nma_obras: id_obra, organico, instituciones text[], orden, material_estado, notas).
-- Requiere que las obras ya estén cargadas (seed *_<organico>.sql). Idempotente: INSERT … WHERE NOT EXISTS + UPDATE.

DO $$
DECLARE
  _id_obra bigint;
BEGIN
  -- metales-01
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE id = 3064;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra metales-01 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'metales', ARRAY['AAC']::text[], 1, 'completo', 'Versión para 2 trompetas, corno, trombón y tuba · Obra preexistente reutilizada (obras.id 3064); no se copió la carpeta del PDF · Los «links Youtube» de la carpeta del PDF corresponden a la versión de clarinetes (no a la de metales): no se cargaron'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'metales'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 1, material_estado = 'completo', notas = 'Versión para 2 trompetas, corno, trombón y tuba · Obra preexistente reutilizada (obras.id 3064); no se copió la carpeta del PDF · Los «links Youtube» de la carpeta del PDF corresponden a la versión de clarinetes (no a la de metales): no se cargaron'
     WHERE id_obra = _id_obra AND organico = 'metales';
  END IF;

  -- metales-02
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [metales-02]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra metales-02 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'metales', ARRAY['AAC']::text[], 2, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'metales'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 2, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'metales';
  END IF;

  -- metales-03
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [metales-03]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra metales-03 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'metales', ARRAY['AAC']::text[], 3, 'completo', 'Un solo PDF de 3 págs. (portada + partitura general): sin partes separadas, queda como SCORE'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'metales'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 3, material_estado = 'completo', notas = 'Un solo PDF de 3 págs. (portada + partitura general): sin partes separadas, queda como SCORE'
     WHERE id_obra = _id_obra AND organico = 'metales';
  END IF;

  -- metales-04
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [metales-04]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra metales-04 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'metales', ARRAY['AAC']::text[], 4, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'metales'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 4, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'metales';
  END IF;

  -- metales-05
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [metales-05]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra metales-05 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'metales', ARRAY['FAC', 'AAC']::text[], 5, 'completo', 'Trío: trompeta, corno y tuba · duracion_aproximada · Un solo PDF de 19 págs. (partitura general del trío, sin partes separadas): queda como SCORE'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'metales'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC', 'AAC']::text[], orden = 5, material_estado = 'completo', notas = 'Trío: trompeta, corno y tuba · duracion_aproximada · Un solo PDF de 19 págs. (partitura general del trío, sin partes separadas): queda como SCORE'
     WHERE id_obra = _id_obra AND organico = 'metales';
  END IF;

  -- metales-06
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [metales-06]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra metales-06 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'metales', ARRAY['AAC']::text[], 6, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'metales'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 6, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'metales';
  END IF;

  -- metales-07
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [metales-07]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra metales-07 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'metales', ARRAY['AAC']::text[], 7, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'metales'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['AAC']::text[], orden = 7, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'metales';
  END IF;

  -- metales-08
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [metales-08]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra metales-08 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'metales', ARRAY['FAC']::text[], 8, 'completo', 'Para cuarteto de metales · duracion_aproximada'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'metales'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC']::text[], orden = 8, material_estado = 'completo', notas = 'Para cuarteto de metales · duracion_aproximada'
     WHERE id_obra = _id_obra AND organico = 'metales';
  END IF;

END $$;
