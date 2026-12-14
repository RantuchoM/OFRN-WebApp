-- Farrenc — Obertura Nro. 2 en Mib mayor, Op. 24 → obra 4044
-- Generado: 2026-12-14 (scripts/imslp-work.mjs generate farrenc-ouv2-op24)

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Obertura Nro. 2 en Mib mayor, Op. 24</p>',
    link_drive = 'https://drive.google.com/open?id=1mI0p6puesXttja7HTkbcgdhT6NKuOGIX',
    observaciones = 'ORQUESTA — Farrenc, L. - Obertura Nro 2, Op. 24. Partes Robert Samuel Jones (CC0, 2025) #979325–#979341 + timp/cuerdas. Score tipográfico Renioult #980816 (Versión A, MS–8062 BnF; Jones sin score). Clarinetes Sib; cornos y trompetas Mib. Una hoja por silla.',
    instrumentacion = '2.2.2.2 - 4.2.3.0 - Timp - Str',
    anio_composicion = 1834,
    duracion_segundos = 428,
    link_youtube = 'https://www.youtube.com/watch?v=X46xwsn2T3s',
    link_imslp = COALESCE(NULLIF(link_imslp, ''), 'https://imslp.org/wiki/Ouverture_No.2%2C_Op.24_(Farrenc%2C_Louise)'),
    estado = 'Oficial'
  WHERE id = 4044;

  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT 4044, c.id, 'compositor'
  FROM compositores c
  WHERE c.apellido = 'Farrenc' AND c.nombre = 'Louise'
  ON CONFLICT (id_obra, id_compositor) DO NOTHING;

  UPDATE imslp_catalog SET
    id_obra_ofrn = 4044,
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = 4044
     OR (imslp_page_title ILIKE '%Ouverture No.2%' AND imslp_page_title ILIKE '%Op.24%' AND imslp_page_title ILIKE '%Farrenc%');

  DELETE FROM obras_particellas WHERE id_obra = 4044;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '07', 'Clarinete Bb 1', '[{"url":"https://drive.google.com/file/d/1WOuhjZmnWlErmWCoi1eclkr4mpdj3lXR/view?usp=drivesdk","description":"Clarinete Bb 1 - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '07', 'Clarinete Bb 2', '[{"url":"https://drive.google.com/file/d/1tCMmmjGMdns5cjyyjbVsEYuIPRcA1OUW/view?usp=drivesdk","description":"Clarinete Bb 2 - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/13urcYpbmO3Dz2Blu4MAlpkPOwPTQIOKf/view?usp=drivesdk","description":"Contrabajo - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '09', 'Corno Eb 1', '[{"url":"https://drive.google.com/file/d/1zFdn2NTF_-j0z9t-GLNU9T9BmLOWTg8M/view?usp=drivesdk","description":"Corno Eb 1 - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '09', 'Corno Eb 2', '[{"url":"https://drive.google.com/file/d/1eoZFqdUaIXDmM1zliz4nK2lZkmpT1g5h/view?usp=drivesdk","description":"Corno Eb 2 - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '09', 'Corno Eb 3', '[{"url":"https://drive.google.com/file/d/17hlbkRcR4hqPEBMrCcc6OD9tatTq7ZHF/view?usp=drivesdk","description":"Corno Eb 3 - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '09', 'Corno Eb 4', '[{"url":"https://drive.google.com/file/d/1Pm0EqQj9DStK4sN_vc0KwipZQVSC8WKA/view?usp=drivesdk","description":"Corno Eb 4 - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '08', 'Fagot 1', '[{"url":"https://drive.google.com/file/d/1Qy-vSFenNkxyQEh26Xp6oJTB04TGI2v6/view?usp=drivesdk","description":"Fagot 1 - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '08', 'Fagot 2', '[{"url":"https://drive.google.com/file/d/189bwHLXc3pdnN6eqGdUW1DfX2kHgUjGk/view?usp=drivesdk","description":"Fagot 2 - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '05', 'Flauta 1', '[{"url":"https://drive.google.com/file/d/1mXDGOXsKuyf4_Rpv-46kh6lclu3HqjQl/view?usp=drivesdk","description":"Flauta 1 - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '05', 'Flauta 2', '[{"url":"https://drive.google.com/file/d/1mbFOZqqopeNDzh6Vs7W4bJG35RogBpG9/view?usp=drivesdk","description":"Flauta 2 - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '06', 'Oboe 1', '[{"url":"https://drive.google.com/file/d/1JrsZbBDDLqb304PsM7W17eLBYbsIEl9q/view?usp=drivesdk","description":"Oboe 1 - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '06', 'Oboe 2', '[{"url":"https://drive.google.com/file/d/1WwBtgRLjvapzvLBbpJcXVKYCgXEmyX51/view?usp=drivesdk","description":"Oboe 2 - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '13a', 'Perc Timbal', '[{"url":"https://drive.google.com/file/d/1q5WYODxDL7IUNzmHRoZJ4uqGBXGcyrnX/view?usp=drivesdk","description":"Perc Timbal - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1OZD522HDVc0ePA1M_QjHhtj6vZMBN0Rj/view?usp=drivesdk","description":"SCORE - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '11', 'Trombón 1', '[{"url":"https://drive.google.com/file/d/1_SN2Fyog8ngk0vKYb-TG2w_ZI5T2rkJv/view?usp=drivesdk","description":"Trombón 1 - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '11', 'Trombón 2', '[{"url":"https://drive.google.com/file/d/1DJtdIXYPWltg57MGPSw_BNkFgjiFzOLv/view?usp=drivesdk","description":"Trombón 2 - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '11', 'Trombón Bajo', '[{"url":"https://drive.google.com/file/d/1AXqCO16Ujn590XN4hV7x6IkM-eSM5vfh/view?usp=drivesdk","description":"Trombón Bajo - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '10', 'Trompeta Eb 1', '[{"url":"https://drive.google.com/file/d/15UPsj-HXEGmIE1mlg3ZDDrEZe2RdH5kH/view?usp=drivesdk","description":"Trompeta Eb 1 - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '10', 'Trompeta Eb 2', '[{"url":"https://drive.google.com/file/d/1ZAfZIVP8M_1SZFQYP_2W5vxi2ZFAKflC/view?usp=drivesdk","description":"Trompeta Eb 2 - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1QdZCHjDW519G4555hfOghsjr1wFXGssF/view?usp=drivesdk","description":"Viola - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1kpZsNLzyyeNXcEGb2mF4rLn8gM4VrGJw/view?usp=drivesdk","description":"Violín 1 - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1y-O3LPUMm88PCUrqKyWo2k3HydtUlyrb/view?usp=drivesdk","description":"Violín 2 - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4044, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1kD0-pL5QtO5GzKBCpQhJHD__nBI21cOU/view?usp=drivesdk","description":"Violoncello - Obertura Nro 2 - op.24 - Farrenc, L.pdf"}]', false);

END $$;
