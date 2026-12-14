-- Solicitudes Natalia González 2026-12-14 — Para acomodar
-- Generado: 2026-12-14
-- Acomodada: Turkish March Frackenpohl (#4040). Duplicados: #4038→#2462, #4042→#2467.


-- Beethoven-Frackenpohl - Marcha Turca [quinteto de bronces] → obra 4040
DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Marcha Turca [quinteto de bronces]</p>',
    link_drive = 'https://drive.google.com/open?id=1_49QTHH2FgLyPS4kjmLonjep1T9cQpjP',
    observaciones = 'Para acomodar — Beethoven-Frackenpohl - Marcha Turca [quinteto de bronces]. Arr. Arthur Frackenpohl (Canadian Brass quintet). Distinta de Marcha Turca orquestal #2470.',
    instrumentacion = '0.0.0.0 - 1.2.1.1',
    anio_composicion = 1986,
    duracion_segundos = 180,
    link_youtube = COALESCE(NULLIF(link_youtube, ''), 'https://www.youtube.com/watch?v=1NbGEnEkRkA'),
    estado = 'Oficial'
  WHERE id = 4040;

  DELETE FROM obras_particellas WHERE id_obra = 4040;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4040, '09', 'Corno F', '[{"url":"https://drive.google.com/file/d/148vTbVF6k1XP-BzApkN3TvfXO790USdU/view?usp=drivesdk","description":"Corno F - Marcha Turca - Beethoven-Frackenpohl.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4040, '11', 'Trombón', '[{"url":"https://drive.google.com/file/d/1R2LCFf2AHXQpuipZd4TKG_x1ABwS4Up7/view?usp=drivesdk","description":"Trombón - Marcha Turca - Beethoven-Frackenpohl.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4040, '10', 'Trompeta Bb 1', '[{"url":"https://drive.google.com/file/d/1qmxbVxNfMVCAisjCkDLxEPLrpaqKMvIz/view?usp=drivesdk","description":"Trompeta Bb 1 - Marcha Turca - Beethoven-Frackenpohl.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4040, '10', 'Trompeta Bb 2', '[{"url":"https://drive.google.com/file/d/1I0PnDHrArcLIwRMx5SHcbJO3QQvY0K1r/view?usp=drivesdk","description":"Trompeta Bb 2 - Marcha Turca - Beethoven-Frackenpohl.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4040, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1VTHFCk6fFpwSv8epwYc51HbcD9XknXr1/view?usp=drivesdk","description":"Tuba - Marcha Turca - Beethoven-Frackenpohl.pdf"}]', false);
END $$;

-- Duplicados Natalia → oficiales existentes (Informativo)

UPDATE obras SET
  estado = 'Informativo',
  comentarios = CASE
    WHEN COALESCE(comentarios, '') = '' THEN 'Duplicado de oficial #2462 (orquesta completa ya archivada con SCORE + partes). La solicitud pedía solo Mov. 1. Usar obra oficial #2462.'
    ELSE comentarios || E'\n' || 'Duplicado de oficial #2462 (orquesta completa ya archivada con SCORE + partes). La solicitud pedía solo Mov. 1. Usar obra oficial #2462.'
  END,
  observaciones = CASE
    WHEN COALESCE(observaciones, '') = '' THEN 'Duplicado de #2462'
    ELSE observaciones
  END
WHERE id = 4038 AND estado = 'Solicitud';

UPDATE obras SET
  estado = 'Informativo',
  comentarios = CASE
    WHEN COALESCE(comentarios, '') = '' THEN 'Duplicado de oficial #2467 (orquesta completa ya archivada con SCORE + partes). Comentario de la solicitud: solo tenían el score. Usar obra oficial #2467.'
    ELSE comentarios || E'\n' || 'Duplicado de oficial #2467 (orquesta completa ya archivada con SCORE + partes). Comentario de la solicitud: solo tenían el score. Usar obra oficial #2467.'
  END,
  observaciones = CASE
    WHEN COALESCE(observaciones, '') = '' THEN 'Duplicado de #2467'
    ELSE observaciones
  END
WHERE id = 4042 AND estado = 'Solicitud';
