-- Yorkscher Marsch Josef Bach — obra 4041
-- Generado: 2026-12-14

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Yorkscher Marsch [quinteto de bronces]</p>',
    link_drive = 'https://drive.google.com/open?id=14_GhXhYqf-jTe2tXWoF0PzEsbtK2tLL_',
    observaciones = 'Para acomodar — Beethoven-Josef - Yorkscher Marsch. Arr. Josef Bach (Astana 2005), quinteto de bronces. PDF original partido SCORE+5.',
    instrumentacion = '0.0.0.0 - 1.2.1.1',
    anio_composicion = 2005,
    duracion_segundos = 90,
    link_youtube = COALESCE(NULLIF(link_youtube, ''), 'https://www.youtube.com/watch?v=zmaN_741m_k'),
    comentarios = CASE
      WHEN comentarios ILIKE '%Bloqueada:%' THEN NULL
      ELSE comentarios
    END,
    estado = 'Oficial'
  WHERE id = 4041;

  DELETE FROM obras_particellas WHERE id_obra = 4041;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4041, '09', 'Corno F', '[{"url":"https://drive.google.com/file/d/1ZBcUOJ9rn9LU1m9ZfiYkG3RKMJIok6NS/view?usp=drivesdk","description":"Corno F - Yorkscher Marsch - Beethoven-Josef.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4041, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1w_LvPRfNnlLTgbmlpD8Dt6fz3n23plvm/view?usp=drivesdk","description":"SCORE - Yorkscher Marsch - Beethoven-Josef.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4041, '11', 'Trombón', '[{"url":"https://drive.google.com/file/d/1qClfbPlv6x-w6M-KhZpXWVJjsgf5alXE/view?usp=drivesdk","description":"Trombón - Yorkscher Marsch - Beethoven-Josef.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4041, '10', 'Trompeta Bb 1', '[{"url":"https://drive.google.com/file/d/1ruZsxs-vxZi0DNCZ4lWNaQtKOx14qGjZ/view?usp=drivesdk","description":"Trompeta Bb 1 - Yorkscher Marsch - Beethoven-Josef.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4041, '10', 'Trompeta Bb 2', '[{"url":"https://drive.google.com/file/d/1XCDOOsLABWei2zWl2YN_u0MFeKO9md7N/view?usp=drivesdk","description":"Trompeta Bb 2 - Yorkscher Marsch - Beethoven-Josef.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4041, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1J8VoJ3OUVBLwseql75QKJ6sMyk8mdIVJ/view?usp=drivesdk","description":"Tuba - Yorkscher Marsch - Beethoven-Josef.pdf"}]', false);
END $$;
