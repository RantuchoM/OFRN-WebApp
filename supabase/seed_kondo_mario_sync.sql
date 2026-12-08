-- Kondo Super Mario Theme Song [cuarteto de vientos] (Para acomodar)
-- Generado: 2026-12-08

DO $$
DECLARE
  _id_obra bigint;
  _id_comp_Kondo_Koji bigint;
BEGIN
  SELECT id INTO _id_comp_Kondo_Koji FROM compositores WHERE apellido = 'Kondo' AND (nombre = 'Koji' OR (nombre IS NULL AND 'Koji' IS NULL)) LIMIT 1;
  IF _id_comp_Kondo_Koji IS NULL THEN
    INSERT INTO compositores (apellido, nombre) VALUES ('Kondo', 'Koji') RETURNING id INTO _id_comp_Kondo_Koji;
  END IF;

  -- Super Mario Theme Song [cuarteto de vientos]
  IF NOT EXISTS (
    SELECT 1 FROM obras o
        WHERE o.titulo = 'Super Mario Theme Song [cuarteto de vientos]'
      AND o.observaciones = 'Para acomodar — Kondo, K. - Super Mario Theme Song [cuarteto de vientos]. Cuarteto de maderas (Flauta, Oboe, Clarinete Bb, Fagot) + SCORE. MuseScore (.mscz) incluido.'
  ) THEN
    INSERT INTO obras (titulo, id_arreglador, anio_composicion, duracion_segundos, estado, observaciones, instrumentacion, link_drive)
    VALUES (
      'Super Mario Theme Song [cuarteto de vientos]',
      NULL,
      1985,
      NULL,
      'Oficial',
      'Para acomodar — Kondo, K. - Super Mario Theme Song [cuarteto de vientos]. Cuarteto de maderas (Flauta, Oboe, Clarinete Bb, Fagot) + SCORE. MuseScore (.mscz) incluido.',
      '1.1.1.1 - 0.0.0.0',
      'https://drive.google.com/open?id=1fOz1Z021_8BPFFz50QJHmNNbedORU4Y1'
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp_Kondo_Koji, 'compositor');
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '07', 'Clarinete Bb', '[{"url":"https://drive.google.com/file/d/152Tf2WcYnQTF3-jMHlF-7Nwjf5Fk98yq/view?usp=drivesdk","description":"Clarinete Bb - Super Mario Theme Song [cuarteto de vientos] - Kondo, K.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1bzaJRRmSO8xZVikWSXpOLoRS_gYhE1d_/view?usp=drivesdk","description":"Fagot - Super Mario Theme Song [cuarteto de vientos] - Kondo, K.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1dR0NOJr-hVZaoTE3kDA7k4fUII6dV4cy/view?usp=drivesdk","description":"Flauta - Super Mario Theme Song [cuarteto de vientos] - Kondo, K.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/15U5Yq814fPRuAFL5ZnTUX-Ah9Wu_0Is6/view?usp=drivesdk","description":"Oboe - Super Mario Theme Song [cuarteto de vientos] - Kondo, K.pdf"}]', false);
    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
    VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1c4C4KxvvUolY36WaNr2l06PeF-koWwqX/view?usp=drivesdk","description":"SCORE - Super Mario Theme Song [cuarteto de vientos] - Kondo, K.pdf"}]', false);
  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): Super Mario Theme Song [cuarteto de vientos]';
  END IF;

END $$;
