-- Beethoven — Trío de cuerdas en Sol mayor, Op. 9 Nro. 1 → obra 4063
-- Generado: 2026-12-24 (scripts/imslp-work.mjs generate beethoven-strio-op9n1)

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Trío de cuerdas en Sol mayor, Op. 9 Nro. 1</p><div>&nbsp; I. Adagio - Allegro con brio</div><div>&nbsp; II. Adagio ma non tanto e cantabile</div><div>&nbsp; III. Scherzo. Allegro - Trio</div><div>&nbsp; IV. Presto</div>',
    link_drive = 'https://drive.google.com/open?id=1_sqvfuTm3g55_DwA-3SYW4KNgEUOuzYf',
    observaciones = 'CUERDAS — Beethoven, L. - Trío de cuerdas en Sol mayor, Op. 9 Nro. 1. Score Breitkopf und Härtel 1862 #51934 (D-Mbs) y #974105 (M.kowalski49, 2025). Partes Hofmeister ca.1808 (Sibley, extracto No. 1) #475810–#475812. Ediciones elegidas en la solicitud.',
    instrumentacion = 'Str',
    anio_composicion = 1798,
    duracion_segundos = 1680,
    link_youtube = 'https://www.youtube.com/watch?v=i50HuiophPg',
    link_imslp = COALESCE(NULLIF(link_imslp, ''), 'https://imslp.org/wiki/String_Trio_in_G_major%2C_Op.9_No.1_(Beethoven%2C_Ludwig_van)'),
    estado = 'Oficial'
  WHERE id = 4063;

  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT 4063, c.id, 'compositor'
  FROM compositores c
  WHERE c.apellido = 'Beethoven' AND c.nombre = 'Ludwig van'
  ON CONFLICT (id_obra, id_compositor, rol) DO NOTHING;

  UPDATE imslp_catalog SET
    id_obra_ofrn = 4063,
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = 4063
     OR (imslp_page_title ILIKE '%String Trio in G major%' AND imslp_page_title ILIKE '%Op.9 No.1%' AND imslp_page_title ILIKE '%Beethoven%');

  DELETE FROM obras_particellas WHERE id_obra = 4063;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4063, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1rK0EXFLjLeBiWJGlAnfMk8Kbxh9RC5k5/view?usp=drivesdk","description":"SCORE - Trío de cuerdas - op.9 nro.1 - Beethoven, L (D-Mbs).pdf"},{"url":"https://drive.google.com/file/d/1g5HZrpqb1Ikjr4ymPE3STy_WzVvouGYu/view?usp=drivesdk","description":"SCORE - Trío de cuerdas - op.9 nro.1 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4063, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1QG6D4Fm78_9mSOPqpipINc4uGqYTmwrj/view?usp=drivesdk","description":"Viola - Trío de cuerdas - op.9 nro.1 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4063, '01', 'Violín', '[{"url":"https://drive.google.com/file/d/1U3obnK-WtqVselUULO43DCebK06QmhgM/view?usp=drivesdk","description":"Violín - Trío de cuerdas - op.9 nro.1 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4063, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1cw76wGYmOb9g3gqcwUOFZsqEjh1DVzge/view?usp=drivesdk","description":"Violoncello - Trío de cuerdas - op.9 nro.1 - Beethoven, L.pdf"}]', false);

END $$;
