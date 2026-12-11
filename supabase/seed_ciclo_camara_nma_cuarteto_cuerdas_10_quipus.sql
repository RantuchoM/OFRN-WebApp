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
