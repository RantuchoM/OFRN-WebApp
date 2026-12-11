-- CONSOLIDADO quinteto_cuerdas obras 1-7 (lote A: 1,3,4 · lote B: 5,6,7 · cierre: alias Quipus (02) + reutilizada (03)). Idempotente.
-- Quipus (02) requiere que exista la obra cuarteto_cuerdas-10; si falta, la fila se omite con NOTICE y se reaplica despues.

-- Ciclo de Cámara Nueva Música Argentina — quinteto_cuerdas
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Orgánico: quinteto_cuerdas · 3 fila(s)
-- Idempotente: cada obra se identifica por el marcador «Ciclo Cámara NMA [id]» al comienzo de obras.comentarios.
-- El INSERT en ciclo_camara_nma_obras va al final de este archivo, o en el *_catalogo.sql hermano si la tabla no existía al generar.

DO $$
DECLARE
  _id_obra bigint;
  _id_comp bigint;
BEGIN
  -- ======== quinteto_cuerdas-01 · Sosa Cacace, M.E. - Ríos arcoíris de la serpiente emplumada ========
  -- POSIBLE DUPLICADO: obra 3996 «Ríos arcoíris de la serpiente emplumada» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-01]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Sosa Cacace')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('María Emilia')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Sosa Cacace', 'María Emilia') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Ríos arcoíris de la serpiente emplumada</p>',
      563,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Universidad Nacional de Tres de Febrero (UNTREF)',
      'Ciclo Cámara NMA [quinteto_cuerdas-01]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 1 (carpeta de UNTREF).
Observación del PDF: Quinteto de cuerdas y cinta; instrumentos precolombinos en vivo opcionales
Duración: PDF «sin dato»; valor cargado según audio ffprobe.
Instrumentación: formación por defecto (quinteto_cuerdas), a confirmar.
Quinteto de cuerdas y cinta (instrumentos precolombinos en vivo opcionales). El PDF (45 págs.) trae portada, notas del compositor y la partitura general; no hay partes por silla.
Carpeta original: https://drive.google.com/drive/folders/1SDftaJtCm06hO30QvrMTxGDyCDnesr1O',
      'Str',
      'https://drive.google.com/drive/folders/1kAb2V2dhEUpqYqNWv-zds9S2Ngy2PNi5',
      '[{"url":"https://drive.google.com/file/d/1cEMDOga9VHC9MIlm5NCjTFnPdeMFoqjH/view?usp=drivesdk","name":"AUDIO - Ríos arcoíris de la serpiente emplumada - Sosa Cacace, M.E.wav","label":"Ríos arcoíris de la serpiente emplumada - Sosa Cacace, M.E","drive_file_id":"1cEMDOga9VHC9MIlm5NCjTFnPdeMFoqjH"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1GjK2O5ApOAIJRVbVJ9crGikkFbmMJmKE/view?usp=drivesdk","description":"SCORE - Ríos arcoíris de la serpiente emplumada - Sosa Cacace, M.E.pdf"}]', NULL, false);
    UPDATE obras SET instrumentacion = 'Str' WHERE id = _id_obra;
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): quinteto_cuerdas-01 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Ríos arcoíris de la serpiente emplumada</p>',
      duracion_segundos = 563,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Universidad Nacional de Tres de Febrero (UNTREF)',
      comentarios = 'Ciclo Cámara NMA [quinteto_cuerdas-01]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 1 (carpeta de UNTREF).
Observación del PDF: Quinteto de cuerdas y cinta; instrumentos precolombinos en vivo opcionales
Duración: PDF «sin dato»; valor cargado según audio ffprobe.
Instrumentación: formación por defecto (quinteto_cuerdas), a confirmar.
Quinteto de cuerdas y cinta (instrumentos precolombinos en vivo opcionales). El PDF (45 págs.) trae portada, notas del compositor y la partitura general; no hay partes por silla.
Carpeta original: https://drive.google.com/drive/folders/1SDftaJtCm06hO30QvrMTxGDyCDnesr1O',
      audios = '[{"url":"https://drive.google.com/file/d/1cEMDOga9VHC9MIlm5NCjTFnPdeMFoqjH/view?usp=drivesdk","name":"AUDIO - Ríos arcoíris de la serpiente emplumada - Sosa Cacace, M.E.wav","label":"Ríos arcoíris de la serpiente emplumada - Sosa Cacace, M.E","drive_file_id":"1cEMDOga9VHC9MIlm5NCjTFnPdeMFoqjH"}]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('SCORE');
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1GjK2O5ApOAIJRVbVJ9crGikkFbmMJmKE/view?usp=drivesdk","description":"SCORE - Ríos arcoíris de la serpiente emplumada - Sosa Cacace, M.E.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1GjK2O5ApOAIJRVbVJ9crGikkFbmMJmKE/view?usp=drivesdk","description":"SCORE - Ríos arcoíris de la serpiente emplumada - Sosa Cacace, M.E.pdf"}]', NULL, false);
    END IF;
    UPDATE obras SET instrumentacion = 'Str' WHERE id = _id_obra;
  END IF;

  -- ======== quinteto_cuerdas-03 · REUTILIZA obra 3853 (Enrique, A. - Cuando la luna descendía a la tierra) ========
  -- REUTILIZA obra 3853: no se pisan link_drive, particellas ni audios existentes
  IF NOT EXISTS (SELECT 1 FROM obras WHERE id = 3853) THEN
    RAISE EXCEPTION 'Obra a reutilizar % no existe (quinteto_cuerdas-03)', 3853;
  END IF;
  UPDATE obras SET
    observaciones = CASE
      WHEN position('Proviene del Ciclo de Cámara Nueva Música Argentina' IN coalesce(observaciones, '')) > 0 THEN observaciones
      WHEN coalesce(btrim(observaciones), '') = '' THEN 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Universidad Nacional de Tres de Febrero (UNTREF)'
      ELSE observaciones || E'\n' || 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Universidad Nacional de Tres de Febrero (UNTREF)'
    END
  WHERE id = 3853;

  -- ======== quinteto_cuerdas-04 · Szewach, J. - Todo era vuelo en nuestra tierra ========
  -- POSIBLE DUPLICADO: obra 3997 «Todo era vuelo en nuestra tierra» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-04]') LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key('Szewach')
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key('Julieta')
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES ('Szewach', 'Julieta') RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      '<p>Todo era vuelo en nuestra tierra</p>',
      450,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Universidad Nacional de Tres de Febrero (UNTREF)',
      'Ciclo Cámara NMA [quinteto_cuerdas-04]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 4 (carpeta de UNTREF).
Duración: PDF «7''30''''».
Instrumentación: partes reales.
La carpeta trae dos partituras generales (A3 y A4): se usó la A4 como SCORE; la A3 no se importó. Partes en PDFs separados por instrumento (ya venían divididos; solo se renombraron).
Carpeta original: https://drive.google.com/drive/folders/1tfqqzvg1TDS8zeewqG8etEsnyGeK9ZBs',
      'Str',
      'https://drive.google.com/drive/folders/1BVdDMuEnZu2_nlhrUVWr2NjoiBDfWpXS',
      '[{"url":"https://drive.google.com/file/d/1exdMB1o771SkcP_RehjiFQ9w-TJulcsf/view?usp=drivesdk","name":"AUDIO - Todo era vuelo en nuestra tierra - Szewach, J.mp3","label":"Todo era vuelo en nuestra tierra - Szewach, J","drive_file_id":"1exdMB1o771SkcP_RehjiFQ9w-TJulcsf"}]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1_-UY92X2o6gRHS1OS5TO8UV1zGWCo9Va/view?usp=drivesdk","description":"Contrabajo - Todo era vuelo en nuestra tierra - Szewach, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1MePcwya0R0Kur0drBMEr7T8LQv3mvV9I/view?usp=drivesdk","description":"SCORE - Todo era vuelo en nuestra tierra - Szewach, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/18dNGScaLFB2iaQbP868UDu9OiLJaZHxQ/view?usp=drivesdk","description":"Viola - Todo era vuelo en nuestra tierra - Szewach, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1GUzrB-0WE3Gzc5lk_pfwISYWyOAk0nLh/view?usp=drivesdk","description":"Violoncello - Todo era vuelo en nuestra tierra - Szewach, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1t94Wio-LRW0GtpqZuRgIGUBd-RhhkMA-/view?usp=drivesdk","description":"Violín 1 - Todo era vuelo en nuestra tierra - Szewach, J.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1S3ZY2-qzKGhMExlBeqa67fNgtMxNxulu/view?usp=drivesdk","description":"Violín 2 - Todo era vuelo en nuestra tierra - Szewach, J.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): quinteto_cuerdas-04 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Todo era vuelo en nuestra tierra</p>',
      duracion_segundos = 450,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Universidad Nacional de Tres de Febrero (UNTREF)',
      comentarios = 'Ciclo Cámara NMA [quinteto_cuerdas-04]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 4 (carpeta de UNTREF).
Duración: PDF «7''30''''».
Instrumentación: partes reales.
La carpeta trae dos partituras generales (A3 y A4): se usó la A4 como SCORE; la A3 no se importó. Partes en PDFs separados por instrumento (ya venían divididos; solo se renombraron).
Carpeta original: https://drive.google.com/drive/folders/1tfqqzvg1TDS8zeewqG8etEsnyGeK9ZBs',
      audios = '[{"url":"https://drive.google.com/file/d/1exdMB1o771SkcP_RehjiFQ9w-TJulcsf/view?usp=drivesdk","name":"AUDIO - Todo era vuelo en nuestra tierra - Szewach, J.mp3","label":"Todo era vuelo en nuestra tierra - Szewach, J","drive_file_id":"1exdMB1o771SkcP_RehjiFQ9w-TJulcsf"}]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Contrabajo', 'SCORE', 'Viola', 'Violoncello', 'Violín 1', 'Violín 2');
    UPDATE obras_particellas SET id_instrumento = '04', url_archivo = '[{"url":"https://drive.google.com/file/d/1_-UY92X2o6gRHS1OS5TO8UV1zGWCo9Va/view?usp=drivesdk","description":"Contrabajo - Todo era vuelo en nuestra tierra - Szewach, J.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Contrabajo';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1_-UY92X2o6gRHS1OS5TO8UV1zGWCo9Va/view?usp=drivesdk","description":"Contrabajo - Todo era vuelo en nuestra tierra - Szewach, J.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1MePcwya0R0Kur0drBMEr7T8LQv3mvV9I/view?usp=drivesdk","description":"SCORE - Todo era vuelo en nuestra tierra - Szewach, J.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1MePcwya0R0Kur0drBMEr7T8LQv3mvV9I/view?usp=drivesdk","description":"SCORE - Todo era vuelo en nuestra tierra - Szewach, J.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '02', url_archivo = '[{"url":"https://drive.google.com/file/d/18dNGScaLFB2iaQbP868UDu9OiLJaZHxQ/view?usp=drivesdk","description":"Viola - Todo era vuelo en nuestra tierra - Szewach, J.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Viola';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/18dNGScaLFB2iaQbP868UDu9OiLJaZHxQ/view?usp=drivesdk","description":"Viola - Todo era vuelo en nuestra tierra - Szewach, J.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '03', url_archivo = '[{"url":"https://drive.google.com/file/d/1GUzrB-0WE3Gzc5lk_pfwISYWyOAk0nLh/view?usp=drivesdk","description":"Violoncello - Todo era vuelo en nuestra tierra - Szewach, J.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violoncello';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1GUzrB-0WE3Gzc5lk_pfwISYWyOAk0nLh/view?usp=drivesdk","description":"Violoncello - Todo era vuelo en nuestra tierra - Szewach, J.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1t94Wio-LRW0GtpqZuRgIGUBd-RhhkMA-/view?usp=drivesdk","description":"Violín 1 - Todo era vuelo en nuestra tierra - Szewach, J.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 1';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1t94Wio-LRW0GtpqZuRgIGUBd-RhhkMA-/view?usp=drivesdk","description":"Violín 1 - Todo era vuelo en nuestra tierra - Szewach, J.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1S3ZY2-qzKGhMExlBeqa67fNgtMxNxulu/view?usp=drivesdk","description":"Violín 2 - Todo era vuelo en nuestra tierra - Szewach, J.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín 2';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1S3ZY2-qzKGhMExlBeqa67fNgtMxNxulu/view?usp=drivesdk","description":"Violín 2 - Todo era vuelo en nuestra tierra - Szewach, J.pdf"}]', NULL, false);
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
  -- quinteto_cuerdas-01
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-01]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra quinteto_cuerdas-01 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['UNTREF']::text[], 1, 'completo', 'Quinteto de cuerdas y cinta; instrumentos precolombinos en vivo opcionales · duracion_aproximada · Partitura general y audio (sin partes por silla) · [interno] SCORE único: el PDF (45 págs.) trae portada, notas del compositor y la partitura general · [interno] duración de 9:23 medida con ffprobe sobre el audio (el PDF dice «sin dato»)'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['UNTREF']::text[], orden = 1, material_estado = 'completo', notas = 'Quinteto de cuerdas y cinta; instrumentos precolombinos en vivo opcionales · duracion_aproximada · Partitura general y audio (sin partes por silla) · [interno] SCORE único: el PDF (45 págs.) trae portada, notas del compositor y la partitura general · [interno] duración de 9:23 medida con ffprobe sobre el audio (el PDF dice «sin dato»)'
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

  -- quinteto_cuerdas-03
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE id = 3853;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra quinteto_cuerdas-03 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['UNTREF']::text[], 3, 'duracion_pendiente', 'Cuarteto de cuerdas y contrabajo · duracion_pendiente · Partitura y partes de las 5 sillas; sin audio · [interno] obra preexistente reutilizada (obras.id 3853, Enrique 2016): no se copió la carpeta del festival ni se archiva · [interno] el PDF nuevo es solo la partitura general (13 págs.); la obra ya tenía SCORE y las 5 partes'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['UNTREF']::text[], orden = 3, material_estado = 'duracion_pendiente', notas = 'Cuarteto de cuerdas y contrabajo · duracion_pendiente · Partitura y partes de las 5 sillas; sin audio · [interno] obra preexistente reutilizada (obras.id 3853, Enrique 2016): no se copió la carpeta del festival ni se archiva · [interno] el PDF nuevo es solo la partitura general (13 págs.); la obra ya tenía SCORE y las 5 partes'
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

  -- quinteto_cuerdas-04
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-04]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra quinteto_cuerdas-04 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['UNTREF']::text[], 4, 'completo', 'Quinteto de cuerdas: 2 violines, viola, violonchelo y contrabajo · Partitura, 5 partes y audio · [interno] la carpeta traía dos partituras generales (A3 y A4): SCORE = A4, la A3 no se importó · [interno] el audio dura 8:08 (ffprobe) y el PDF dice 7''30'''': se cargó la duración del PDF'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['UNTREF']::text[], orden = 4, material_estado = 'completo', notas = 'Quinteto de cuerdas: 2 violines, viola, violonchelo y contrabajo · Partitura, 5 partes y audio · [interno] la carpeta traía dos partituras generales (A3 y A4): SCORE = A4, la A3 no se importó · [interno] el audio dura 8:08 (ffprobe) y el PDF dice 7''30'''': se cargó la duración del PDF'
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

END $$;

-- Ciclo de Cámara Nueva Música Argentina — quinteto_cuerdas
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Orgánico: quinteto_cuerdas · 3 fila(s)
-- Idempotente: cada obra se identifica por el marcador «Ciclo Cámara NMA [id]» al comienzo de obras.comentarios.
-- El INSERT en ciclo_camara_nma_obras va al final de este archivo, o en el *_catalogo.sql hermano si la tabla no existía al generar.

DO $$
DECLARE
  _id_obra bigint;
  _id_comp bigint;
BEGIN
  -- ======== quinteto_cuerdas-05 · Otero, L. - Tangueando ========
  -- POSIBLE DUPLICADO: obra 3998 «Tangueando» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-05]') LIMIT 1;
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
      '<p>Tangueando</p>',
      300,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      'Ciclo Cámara NMA [quinteto_cuerdas-05]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 5 (archivo de FAC).
Duración: PDF «5''».
Instrumentación: override.formacion.
PDF «Unificado» dividido por silla (score págs. 1-10; flauta 11-12, clarinete 13-14, fagot 15-16, violín 17-18, viola 19-20, violonchelo 21-22). La formación real es flauta, clarinete, fagot, violín, viola y violonchelo (no es un quinteto de cuerdas).
Carpeta original: https://drive.google.com/file/d/1SqUsvR7A2DI81f3N10QkUWIRN0IJO3rz/view',
      '1.0.1.1 - 0.0.0.0 - Str',
      'https://drive.google.com/drive/folders/1ie65ctC2CWd7v7cZvEumjMx5Wqb0_KsL',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/19unlGeOyFAC0G6xmcOt_qha8AaT8gIAR/view?usp=drivesdk","description":"Clarinete - Tangueando - Otero, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1ZLSyGPp7uyQqc8E2esbvEa-nAJwV5TsP/view?usp=drivesdk","description":"Fagot - Tangueando - Otero, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1IRj6yNcWfSigdynL0mGSlxRu8halpO_5/view?usp=drivesdk","description":"Flauta - Tangueando - Otero, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/11BvXkAw7vZkEyb2qdmle9I0uTeWvQNx1/view?usp=drivesdk","description":"Viola - Tangueando - Otero, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1OnntADpYL0AYXoxF01B96ynRUjMu4wMF/view?usp=drivesdk","description":"Violoncello - Tangueando - Otero, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín', '[{"url":"https://drive.google.com/file/d/1-VtmpbHXhRmtaidOFYgtzs14pZVUF9oi/view?usp=drivesdk","description":"Violín - Tangueando - Otero, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1a9FGB4tMd0SNwImlVvQERf5SS6JjBMKA/view?usp=drivesdk","description":"SCORE - Tangueando - Otero, L.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): quinteto_cuerdas-05 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Tangueando</p>',
      duracion_segundos = 300,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      comentarios = 'Ciclo Cámara NMA [quinteto_cuerdas-05]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 5 (archivo de FAC).
Duración: PDF «5''».
Instrumentación: override.formacion.
PDF «Unificado» dividido por silla (score págs. 1-10; flauta 11-12, clarinete 13-14, fagot 15-16, violín 17-18, viola 19-20, violonchelo 21-22). La formación real es flauta, clarinete, fagot, violín, viola y violonchelo (no es un quinteto de cuerdas).
Carpeta original: https://drive.google.com/file/d/1SqUsvR7A2DI81f3N10QkUWIRN0IJO3rz/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Clarinete', 'Fagot', 'Flauta', 'Viola', 'Violoncello', 'Violín', 'SCORE');
    UPDATE obras_particellas SET id_instrumento = '07', url_archivo = '[{"url":"https://drive.google.com/file/d/19unlGeOyFAC0G6xmcOt_qha8AaT8gIAR/view?usp=drivesdk","description":"Clarinete - Tangueando - Otero, L.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Clarinete';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/19unlGeOyFAC0G6xmcOt_qha8AaT8gIAR/view?usp=drivesdk","description":"Clarinete - Tangueando - Otero, L.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '08', url_archivo = '[{"url":"https://drive.google.com/file/d/1ZLSyGPp7uyQqc8E2esbvEa-nAJwV5TsP/view?usp=drivesdk","description":"Fagot - Tangueando - Otero, L.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Fagot';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1ZLSyGPp7uyQqc8E2esbvEa-nAJwV5TsP/view?usp=drivesdk","description":"Fagot - Tangueando - Otero, L.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '05', url_archivo = '[{"url":"https://drive.google.com/file/d/1IRj6yNcWfSigdynL0mGSlxRu8halpO_5/view?usp=drivesdk","description":"Flauta - Tangueando - Otero, L.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Flauta';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1IRj6yNcWfSigdynL0mGSlxRu8halpO_5/view?usp=drivesdk","description":"Flauta - Tangueando - Otero, L.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '02', url_archivo = '[{"url":"https://drive.google.com/file/d/11BvXkAw7vZkEyb2qdmle9I0uTeWvQNx1/view?usp=drivesdk","description":"Viola - Tangueando - Otero, L.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Viola';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/11BvXkAw7vZkEyb2qdmle9I0uTeWvQNx1/view?usp=drivesdk","description":"Viola - Tangueando - Otero, L.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '03', url_archivo = '[{"url":"https://drive.google.com/file/d/1OnntADpYL0AYXoxF01B96ynRUjMu4wMF/view?usp=drivesdk","description":"Violoncello - Tangueando - Otero, L.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violoncello';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1OnntADpYL0AYXoxF01B96ynRUjMu4wMF/view?usp=drivesdk","description":"Violoncello - Tangueando - Otero, L.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1-VtmpbHXhRmtaidOFYgtzs14pZVUF9oi/view?usp=drivesdk","description":"Violín - Tangueando - Otero, L.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín', '[{"url":"https://drive.google.com/file/d/1-VtmpbHXhRmtaidOFYgtzs14pZVUF9oi/view?usp=drivesdk","description":"Violín - Tangueando - Otero, L.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1a9FGB4tMd0SNwImlVvQERf5SS6JjBMKA/view?usp=drivesdk","description":"SCORE - Tangueando - Otero, L.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1a9FGB4tMd0SNwImlVvQERf5SS6JjBMKA/view?usp=drivesdk","description":"SCORE - Tangueando - Otero, L.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== quinteto_cuerdas-06 · Otero, L. - Nocturno ========
  -- POSIBLE DUPLICADO: obra 3999 «Nocturno» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-06]') LIMIT 1;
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
      '<p>Nocturno</p>',
      480,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      'Ciclo Cámara NMA [quinteto_cuerdas-06]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 6 (archivo de FAC).
Duración: PDF «8''».
Instrumentación: override.formacion.
PDF «Unificado» dividido por silla (score págs. 1-15; flauta 16-18, clarinete 19-21, fagot 22-24, violín 25-27, viola 28-30, violonchelo 31-33, contrabajo 34-36). La formación real es flauta, clarinete, fagot, violín, viola, violonchelo y contrabajo (no es un quinteto de cuerdas).
Carpeta original: https://drive.google.com/file/d/1BiOuaeEE1TwwOHwpOAXNliD-f8ctl4lI/view',
      '1.0.1.1 - 0.0.0.0 - Str',
      'https://drive.google.com/drive/folders/1wI2q28dwAfAgy1Sz7nWw1hD8FA97fO1e',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/1nQCUb-F8oM1lzpXzHSSSsRHXOg6MRF4X/view?usp=drivesdk","description":"Clarinete - Nocturno - Otero, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1S9MSN827BDzh_Xy8Izm7Lg55dAQJo9Vx/view?usp=drivesdk","description":"Contrabajo - Nocturno - Otero, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/133QDDBX2o4JK8J7UqXCx39DiFPffzO8M/view?usp=drivesdk","description":"Fagot - Nocturno - Otero, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1yoQ2FKp5wicwXclkt601-PnIKeJW3Hpc/view?usp=drivesdk","description":"Flauta - Nocturno - Otero, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1OXUC25kOZ5cgPshiTC1UIYjiR-oS89D7/view?usp=drivesdk","description":"Viola - Nocturno - Otero, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1oNcvgPjaqRLs1zm6Vqr-5szVfrIvLEe2/view?usp=drivesdk","description":"Violoncello - Nocturno - Otero, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '01', 'Violín', '[{"url":"https://drive.google.com/file/d/1sSC7cln8gmQnTtsAKdf5E3_DW2CfL6Tu/view?usp=drivesdk","description":"Violín - Nocturno - Otero, L.pdf"}]', NULL, false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1FCjTq6wN32pDmBvgI5m12h05h1nsa2GX/view?usp=drivesdk","description":"SCORE - Nocturno - Otero, L.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): quinteto_cuerdas-06 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Nocturno</p>',
      duracion_segundos = 480,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      comentarios = 'Ciclo Cámara NMA [quinteto_cuerdas-06]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 6 (archivo de FAC).
Duración: PDF «8''».
Instrumentación: override.formacion.
PDF «Unificado» dividido por silla (score págs. 1-15; flauta 16-18, clarinete 19-21, fagot 22-24, violín 25-27, viola 28-30, violonchelo 31-33, contrabajo 34-36). La formación real es flauta, clarinete, fagot, violín, viola, violonchelo y contrabajo (no es un quinteto de cuerdas).
Carpeta original: https://drive.google.com/file/d/1BiOuaeEE1TwwOHwpOAXNliD-f8ctl4lI/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('Clarinete', 'Contrabajo', 'Fagot', 'Flauta', 'Viola', 'Violoncello', 'Violín', 'SCORE');
    UPDATE obras_particellas SET id_instrumento = '07', url_archivo = '[{"url":"https://drive.google.com/file/d/1nQCUb-F8oM1lzpXzHSSSsRHXOg6MRF4X/view?usp=drivesdk","description":"Clarinete - Nocturno - Otero, L.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Clarinete';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '07', 'Clarinete', '[{"url":"https://drive.google.com/file/d/1nQCUb-F8oM1lzpXzHSSSsRHXOg6MRF4X/view?usp=drivesdk","description":"Clarinete - Nocturno - Otero, L.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '04', url_archivo = '[{"url":"https://drive.google.com/file/d/1S9MSN827BDzh_Xy8Izm7Lg55dAQJo9Vx/view?usp=drivesdk","description":"Contrabajo - Nocturno - Otero, L.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Contrabajo';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1S9MSN827BDzh_Xy8Izm7Lg55dAQJo9Vx/view?usp=drivesdk","description":"Contrabajo - Nocturno - Otero, L.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '08', url_archivo = '[{"url":"https://drive.google.com/file/d/133QDDBX2o4JK8J7UqXCx39DiFPffzO8M/view?usp=drivesdk","description":"Fagot - Nocturno - Otero, L.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Fagot';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/133QDDBX2o4JK8J7UqXCx39DiFPffzO8M/view?usp=drivesdk","description":"Fagot - Nocturno - Otero, L.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '05', url_archivo = '[{"url":"https://drive.google.com/file/d/1yoQ2FKp5wicwXclkt601-PnIKeJW3Hpc/view?usp=drivesdk","description":"Flauta - Nocturno - Otero, L.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Flauta';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1yoQ2FKp5wicwXclkt601-PnIKeJW3Hpc/view?usp=drivesdk","description":"Flauta - Nocturno - Otero, L.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '02', url_archivo = '[{"url":"https://drive.google.com/file/d/1OXUC25kOZ5cgPshiTC1UIYjiR-oS89D7/view?usp=drivesdk","description":"Viola - Nocturno - Otero, L.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Viola';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1OXUC25kOZ5cgPshiTC1UIYjiR-oS89D7/view?usp=drivesdk","description":"Viola - Nocturno - Otero, L.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '03', url_archivo = '[{"url":"https://drive.google.com/file/d/1oNcvgPjaqRLs1zm6Vqr-5szVfrIvLEe2/view?usp=drivesdk","description":"Violoncello - Nocturno - Otero, L.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violoncello';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1oNcvgPjaqRLs1zm6Vqr-5szVfrIvLEe2/view?usp=drivesdk","description":"Violoncello - Nocturno - Otero, L.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '01', url_archivo = '[{"url":"https://drive.google.com/file/d/1sSC7cln8gmQnTtsAKdf5E3_DW2CfL6Tu/view?usp=drivesdk","description":"Violín - Nocturno - Otero, L.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'Violín';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '01', 'Violín', '[{"url":"https://drive.google.com/file/d/1sSC7cln8gmQnTtsAKdf5E3_DW2CfL6Tu/view?usp=drivesdk","description":"Violín - Nocturno - Otero, L.pdf"}]', NULL, false);
    END IF;
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/1FCjTq6wN32pDmBvgI5m12h05h1nsa2GX/view?usp=drivesdk","description":"SCORE - Nocturno - Otero, L.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1FCjTq6wN32pDmBvgI5m12h05h1nsa2GX/view?usp=drivesdk","description":"SCORE - Nocturno - Otero, L.pdf"}]', NULL, false);
    END IF;
  END IF;

  -- ======== quinteto_cuerdas-07 · Gentile, M. - Ninfas ========
  -- POSIBLE DUPLICADO: obra 4000 «Ninfas» (revisar antes de aplicar)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-07]') LIMIT 1;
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
      '<p>Ninfas</p>',
      600,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC) y Asociación Argentina de Compositores (AAC)',
      'Ciclo Cámara NMA [quinteto_cuerdas-07]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 7 (archivo de FAC / AAC).
Observación del PDF: El archivo dice «puede adaptarse a quinteto de cuerdas»
Duración: PDF «10''».
Instrumentación: formación por defecto (quinteto_cuerdas), a confirmar.
Portada: «Ninfas, para orquesta de cuerdas» (2020). El nombre del archivo indica que puede adaptarse a quinteto de cuerdas. Un solo PDF de 23 págs. con la partitura general; sin partes por silla.
Carpeta original: https://drive.google.com/file/d/14gLU0N5EI0nHTw-njkzFtjyXort9gxA0/view',
      'Str',
      'https://drive.google.com/drive/folders/1cJd3aiLSWrlXdk4dHmqErWv8VbxU-Qo_',
      '[]'::jsonb,
      NULL
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/15K5QIUMV8Lt9wWr5jd7WUVrpvjBB_pLP/view?usp=drivesdk","description":"SCORE - Ninfas - Gentile, M.pdf"}]', NULL, false);
    UPDATE obras SET instrumentacion = 'Str' WHERE id = _id_obra;
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): quinteto_cuerdas-07 -> id %', _id_obra;
    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = '<p>Ninfas</p>',
      duracion_segundos = 600,
      observaciones = 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC) y Asociación Argentina de Compositores (AAC)',
      comentarios = 'Ciclo Cámara NMA [quinteto_cuerdas-07]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», quinteto cuerdas n.º 7 (archivo de FAC / AAC).
Observación del PDF: El archivo dice «puede adaptarse a quinteto de cuerdas»
Duración: PDF «10''».
Instrumentación: formación por defecto (quinteto_cuerdas), a confirmar.
Portada: «Ninfas, para orquesta de cuerdas» (2020). El nombre del archivo indica que puede adaptarse a quinteto de cuerdas. Un solo PDF de 23 págs. con la partitura general; sin partes por silla.
Carpeta original: https://drive.google.com/file/d/14gLU0N5EI0nHTw-njkzFtjyXort9gxA0/view',
      audios = '[]'::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra AND nombre_archivo NOT IN ('SCORE');
    UPDATE obras_particellas SET id_instrumento = '50', url_archivo = '[{"url":"https://drive.google.com/file/d/15K5QIUMV8Lt9wWr5jd7WUVrpvjBB_pLP/view?usp=drivesdk","description":"SCORE - Ninfas - Gentile, M.pdf"}]', nota_organico = NULL, es_solista = false
      WHERE id_obra = _id_obra AND nombre_archivo = 'SCORE';
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/15K5QIUMV8Lt9wWr5jd7WUVrpvjBB_pLP/view?usp=drivesdk","description":"SCORE - Ninfas - Gentile, M.pdf"}]', NULL, false);
    END IF;
    UPDATE obras SET instrumentacion = 'Str' WHERE id = _id_obra;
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
  -- quinteto_cuerdas-05
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-05]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra quinteto_cuerdas-05 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['FAC']::text[], 5, 'completo', 'Sexteto: flauta, clarinete, fagot, violín, viola y violonchelo (formación distinta al orgánico) · Partitura y 6 partes; sin audio · [interno] PDF «Unificado» (22 págs.) dividido por silla: score 1-10, partes de 2 págs.; cortes verificados con PNG · [interno] el original se conserva como «ORIGINAL - …» en la carpeta'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC']::text[], orden = 5, material_estado = 'completo', notas = 'Sexteto: flauta, clarinete, fagot, violín, viola y violonchelo (formación distinta al orgánico) · Partitura y 6 partes; sin audio · [interno] PDF «Unificado» (22 págs.) dividido por silla: score 1-10, partes de 2 págs.; cortes verificados con PNG · [interno] el original se conserva como «ORIGINAL - …» en la carpeta'
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

  -- quinteto_cuerdas-06
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-06]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra quinteto_cuerdas-06 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['FAC']::text[], 6, 'completo', 'Septeto: flauta, clarinete, fagot, violín, viola, violonchelo y contrabajo (formación distinta al orgánico) · Partitura y 7 partes; sin audio · [interno] PDF «Unificado» (36 págs.) dividido por silla: score 1-15, partes de 3 págs.; cortes verificados con PNG · [interno] el original se conserva como «ORIGINAL - …» en la carpeta'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC']::text[], orden = 6, material_estado = 'completo', notas = 'Septeto: flauta, clarinete, fagot, violín, viola, violonchelo y contrabajo (formación distinta al orgánico) · Partitura y 7 partes; sin audio · [interno] PDF «Unificado» (36 págs.) dividido por silla: score 1-15, partes de 3 págs.; cortes verificados con PNG · [interno] el original se conserva como «ORIGINAL - …» en la carpeta'
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

  -- quinteto_cuerdas-07
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-07]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra quinteto_cuerdas-07 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['FAC', 'AAC']::text[], 7, 'completo', 'Orquesta de cuerdas; la partitura indica que puede adaptarse a quinteto de cuerdas · Solo partitura general (sin partes por silla); sin audio · [interno] SCORE único: un solo PDF de 23 págs. · [interno] la portada dice «para orquesta de cuerdas»; formación estándar de cuerdas asumida (instrumentación Str)'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['FAC', 'AAC']::text[], orden = 7, material_estado = 'completo', notas = 'Orquesta de cuerdas; la partitura indica que puede adaptarse a quinteto de cuerdas · Solo partitura general (sin partes por silla); sin audio · [interno] SCORE único: un solo PDF de 23 págs. · [interno] la portada dice «para orquesta de cuerdas»; formación estándar de cuerdas asumida (instrumentación Str)'
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

END $$;

-- Ciclo de Cámara Nueva Música Argentina — quinteto_cuerdas
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Orgánico: quinteto_cuerdas · 1 fila(s)
-- Idempotente: cada obra se identifica por el marcador «Ciclo Cámara NMA [id]» al comienzo de obras.comentarios.
-- El INSERT en ciclo_camara_nma_obras va al final de este archivo, o en el *_catalogo.sql hermano si la tabla no existía al generar.

DO $$
DECLARE
  _id_obra bigint;
  _id_comp bigint;
BEGIN
  -- ======== quinteto_cuerdas-03 · REUTILIZA obra 3853 (Enrique, A. - Cuando la luna descendía a la tierra) ========
  -- REUTILIZA obra 3853: no se pisan link_drive, particellas ni audios existentes
  IF NOT EXISTS (SELECT 1 FROM obras WHERE id = 3853) THEN
    RAISE EXCEPTION 'Obra a reutilizar % no existe (quinteto_cuerdas-03)', 3853;
  END IF;
  UPDATE obras SET
    observaciones = CASE
      WHEN position('Proviene del Ciclo de Cámara Nueva Música Argentina' IN coalesce(observaciones, '')) > 0 THEN observaciones
      WHEN coalesce(btrim(observaciones), '') = '' THEN 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Universidad Nacional de Tres de Febrero (UNTREF)'
      ELSE observaciones || E'\n' || 'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Universidad Nacional de Tres de Febrero (UNTREF)'
    END
  WHERE id = 3853;

END $$;

-- Ciclo de Cámara Nueva Música Argentina — quinteto_cuerdas
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Catálogo NMA (tabla ciclo_camara_nma_obras: id_obra, organico, instituciones text[], orden, material_estado, notas).
-- Requiere que las obras ya estén cargadas (seed *_<organico>.sql). Idempotente: INSERT … WHERE NOT EXISTS + UPDATE.

DO $$
DECLARE
  _id_obra bigint;
BEGIN
  -- quinteto_cuerdas-02 (misma obra que cuarteto_cuerdas-10)
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [cuarteto_cuerdas-10]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra cuarteto_cuerdas-10 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['UNTREF']::text[], 2, 'completo', 'La partitura indica cuarteto de cuerdas amplificado; mismos archivos que en Cuarteto · Misma obra y materiales que cuarteto_cuerdas-10'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['UNTREF']::text[], orden = 2, material_estado = 'completo', notas = 'La partitura indica cuarteto de cuerdas amplificado; mismos archivos que en Cuarteto · Misma obra y materiales que cuarteto_cuerdas-10'
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

  -- quinteto_cuerdas-03
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE id = 3853;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra quinteto_cuerdas-03 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['UNTREF']::text[], 3, 'duracion_pendiente', 'Cuarteto de cuerdas y contrabajo · duracion_pendiente · Partitura y partes de las 5 sillas; sin audio · [interno] obra preexistente reutilizada (obras.id 3853, Enrique 2016): no se copió la carpeta del festival ni se archiva · [interno] el PDF nuevo es solo la partitura general (13 págs.); la obra ya tenía SCORE y las 5 partes'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['UNTREF']::text[], orden = 3, material_estado = 'duracion_pendiente', notas = 'Cuarteto de cuerdas y contrabajo · duracion_pendiente · Partitura y partes de las 5 sillas; sin audio · [interno] obra preexistente reutilizada (obras.id 3853, Enrique 2016): no se copió la carpeta del festival ni se archiva · [interno] el PDF nuevo es solo la partitura general (13 págs.); la obra ya tenía SCORE y las 5 partes'
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

END $$;
