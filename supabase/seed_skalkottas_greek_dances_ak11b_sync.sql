-- Skalkottas — Cinco danzas griegas, AK 11b → obra 4075
-- Generado: 2026-12-24 (scripts/imslp-work.mjs generate skalkottas-greek-dances-ak11b)

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Cinco danzas griegas, AK 11b</p><div>&nbsp; I. Epirotikos</div><div>&nbsp; II. Kretikos</div><div>&nbsp; III. Tsamikos</div><div>&nbsp; IV. Arkadikos</div><div>&nbsp; V. Kleftikos</div>',
    link_drive = 'https://drive.google.com/open?id=14SBGRPbjKwicvpTkZIzURdX-BnodHutG',
    observaciones = 'CUERDAS — Skalkottas, N. - Cinco danzas griegas, AK 11b. Arreglo de Walter Goehr para orquesta de cuerdas (Universal Edition 1956). Edición tipografiada Pablo Borzone 2022 (CC BY-NC 4.0) #786805 + partes #786800–#786804. Portada de cada PDF excluida. Temporada 2027 P10 y P17.',
    instrumentacion = 'Str',
    anio_composicion = 1946,
    duracion_segundos = 660,
    link_youtube = 'https://www.youtube.com/watch?v=21-6ZgK4XwQ',
    link_imslp = COALESCE(NULLIF(link_imslp, ''), 'https://imslp.org/wiki/5_Greek_Dances%2C_AK_11b_(Skalkottas%2C_Nikos)'),
    estado = 'Oficial'
  WHERE id = 4075;

  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT 4075, c.id, 'compositor'
  FROM compositores c
  WHERE c.apellido = 'Skalkottas' AND c.nombre = 'Nikos'
  ON CONFLICT (id_obra, id_compositor, rol) DO NOTHING;


  INSERT INTO compositores (apellido, nombre)
  SELECT 'Goehr', 'Walter'
  WHERE NOT EXISTS (
    SELECT 1 FROM compositores WHERE apellido = 'Goehr' AND coalesce(nombre, '') = 'Walter'
  );

  UPDATE obras SET
    id_arreglador = (SELECT id FROM compositores WHERE apellido = 'Goehr' AND nombre = 'Walter' LIMIT 1)
  WHERE id = 4075;

  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT 4075, c.id, 'arreglador'
  FROM compositores c
  WHERE c.apellido = 'Goehr' AND c.nombre = 'Walter'
  ON CONFLICT (id_obra, id_compositor, rol) DO NOTHING;

  UPDATE imslp_catalog SET
    id_obra_ofrn = 4075,
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = 4075
     OR (imslp_page_title ILIKE '%5 Greek Dances%' AND imslp_page_title ILIKE '%AK 11b%' AND imslp_page_title ILIKE '%Skalkottas%');

  DELETE FROM obras_particellas WHERE id_obra = 4075;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4075, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1vpxBEp56VL09_NB9vLiUmPGCaqonCU_c/view?usp=drivesdk","description":"Contrabajo - Cinco danzas griegas - AK 11b - Skalkottas, N.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4075, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/17NHzwy7Fny6x9gnd5o8AM1rhDSQarrib/view?usp=drivesdk","description":"SCORE - Cinco danzas griegas - AK 11b - Skalkottas, N.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4075, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1Ec8ZgZCcHoU1kXGJv2NRiLwNg5eznIfk/view?usp=drivesdk","description":"Viola - Cinco danzas griegas - AK 11b - Skalkottas, N.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4075, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1HNVog8TqB-Y1QrNgTZN3QBYCH5U2p5DW/view?usp=drivesdk","description":"Violín 1 - Cinco danzas griegas - AK 11b - Skalkottas, N.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4075, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1NM3FFu89nsTd6Q9wDL6WK4T6fSYJnhdC/view?usp=drivesdk","description":"Violín 2 - Cinco danzas griegas - AK 11b - Skalkottas, N.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4075, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/13gzQntLuulbzmuKVuhpOivEIFhH_Vuy2/view?usp=drivesdk","description":"Violoncello - Cinco danzas griegas - AK 11b - Skalkottas, N.pdf"}]', false);

END $$;
