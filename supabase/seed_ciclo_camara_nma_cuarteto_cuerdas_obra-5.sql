-- Ciclo de Cámara Nueva Música Argentina — cuarteto_cuerdas
-- Generado: 2026-12-10 por scripts/process-ciclo-camara-nma.mjs
-- Orgánico: cuarteto_cuerdas · 1 fila(s)
-- Idempotente: cada obra se identifica por el marcador «Ciclo Cámara NMA [id]» al comienzo de obras.comentarios.
-- NO incluye ciclo_camara_nma_obras (ver *_catalogo.sql, o el bloque final si la tabla ya existía al generar).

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

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios)
    VALUES (
      '<p>Tensiones</p>',
      330,
      'Oficial',
      'Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: Foro Argentino de Compositoras (FAC)',
      'Ciclo Cámara NMA [cuarteto_cuerdas-05]
Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», cuarteto cuerdas n.º 5 (carpeta de FAC).
Duración: PDF «5''30''''».
Instrumentación: formación por defecto (cuarteto_cuerdas), a confirmar.
Carpeta original: https://drive.google.com/drive/folders/1N3WQn7Js0WQC2hr49FFtUFhVgHJSumUf',
      'Str',
      'https://drive.google.com/drive/folders/1Tzx8ojm71LMqH53i3FCOq_wQY-sTrakb',
      '[{"url":"https://drive.google.com/file/d/1MWMOHwtdUrZYd8kS0scF4DFG-_Cs8Jee/view?usp=drivesdk","name":"AUDIO - Tensiones - Sozzi, N.mp3","label":"Tensiones - Sozzi, N","drive_file_id":"1MWMOHwtdUrZYd8kS0scF4DFG-_Cs8Jee"}]'::jsonb
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1MLlWM3oAkiXDp_gPsIC0_s7aorL3eQpx/view?usp=drivesdk","description":"SCORE - Tensiones - Sozzi, N.pdf"}]', NULL, false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): cuarteto_cuerdas-05 -> id %', _id_obra;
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

END $$;
