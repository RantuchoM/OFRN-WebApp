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
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['UNTREF']::text[], 1, 'completo', 'Quinteto de cuerdas y cinta; instrumentos precolombinos en vivo opcionales · duracion_aproximada · Formación estándar asumida (sin evidencia en el PDF ni en los archivos) · Solo SCORE: el PDF trae únicamente la partitura general (sin partes por silla) · Quinteto de cuerdas y cinta; instrumentos precolombinos en vivo opcionales'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['UNTREF']::text[], orden = 1, material_estado = 'completo', notas = 'Quinteto de cuerdas y cinta; instrumentos precolombinos en vivo opcionales · duracion_aproximada · Formación estándar asumida (sin evidencia en el PDF ni en los archivos) · Solo SCORE: el PDF trae únicamente la partitura general (sin partes por silla) · Quinteto de cuerdas y cinta; instrumentos precolombinos en vivo opcionales'
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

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
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['UNTREF']::text[], 3, 'duracion_pendiente', 'Cuarteto de cuerdas y contrabajo · Obra preexistente reutilizada (obras.id 3853); no se copió la carpeta del PDF · Misma obra que obras.id 3853 (Anabella Enrique, 2016; mismas 5 sillas ya cargadas). Duración sin dato en el PDF y sin audio'
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['UNTREF']::text[], orden = 3, material_estado = 'duracion_pendiente', notas = 'Cuarteto de cuerdas y contrabajo · Obra preexistente reutilizada (obras.id 3853); no se copió la carpeta del PDF · Misma obra que obras.id 3853 (Anabella Enrique, 2016; mismas 5 sillas ya cargadas). Duración sin dato en el PDF y sin audio'
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

  -- quinteto_cuerdas-04
  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, 'Ciclo Cámara NMA [quinteto_cuerdas-04]') LIMIT 1;
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra quinteto_cuerdas-04 (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, 'quinteto_cuerdas', ARRAY['UNTREF']::text[], 4, 'completo', NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas'
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ARRAY['UNTREF']::text[], orden = 4, material_estado = 'completo', notas = NULL
     WHERE id_obra = _id_obra AND organico = 'quinteto_cuerdas';
  END IF;

END $$;
