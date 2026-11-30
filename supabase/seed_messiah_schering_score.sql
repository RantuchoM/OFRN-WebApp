-- Score Schering/Soldan (Peters 4500) + Klavierauszug / Coro (Peters 4501)
-- para el Messiah de cuerdas y órgano, y el recorte [3] Chorus en And the Glory.

INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
SELECT 3643, '50', 'SCORE',
  '[{"url":"https://drive.google.com/file/d/1ThGDH3QzdTcKfXdey5e5-kOqwkhIB3eg/view?usp=drivesdk","description":"SCORE - Messiah [cuerdas y órgano] - Händel, G.F.pdf"}]',
  false
WHERE NOT EXISTS (
  SELECT 1 FROM obras_particellas
  WHERE id_obra = 3643 AND id_instrumento = '50'
);

INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
SELECT 3904, '50', 'SCORE',
  '[{"url":"https://drive.google.com/file/d/1mSUIzs_qSYJI1wa2EQbIqqNfSrAUWBhI/view?usp=drivesdk","description":"SCORE - And the Glory of the Lord - HWV 56 - Händel, G.F.pdf"}]',
  false
WHERE NOT EXISTS (
  SELECT 1 FROM obras_particellas
  WHERE id_obra = 3904 AND id_instrumento = '50'
);

INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
SELECT 3643, '23', 'Coro',
  '[{"url":"https://drive.google.com/file/d/1bFgsSoYd6hok_XBrsbyAwq86UP9wQUS8/view?usp=drivesdk","description":"Coro - Messiah [cuerdas y órgano] - Händel, G.F.pdf"}]',
  false
WHERE NOT EXISTS (
  SELECT 1 FROM obras_particellas
  WHERE id_obra = 3643 AND id_instrumento = '23'
);

INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
SELECT 3904, '23', 'Coro',
  '[{"url":"https://drive.google.com/file/d/1Nnq9RnN4tAWtrPZsM9lKEAvpMIlhSxdp/view?usp=drivesdk","description":"Coro - And the Glory of the Lord - HWV 56 - Händel, G.F.pdf"}]',
  false
WHERE NOT EXISTS (
  SELECT 1 FROM obras_particellas
  WHERE id_obra = 3904 AND id_instrumento = '23'
);

UPDATE obras_particellas SET
  url_archivo = '[{"url":"https://drive.google.com/file/d/1bFgsSoYd6hok_XBrsbyAwq86UP9wQUS8/view?usp=drivesdk","description":"Coro - Messiah [cuerdas y órgano] - Händel, G.F.pdf"}]',
  nombre_archivo = 'Coro'
WHERE id_obra = 3643 AND id_instrumento = '23';

UPDATE obras_particellas SET
  url_archivo = '[{"url":"https://drive.google.com/file/d/1Nnq9RnN4tAWtrPZsM9lKEAvpMIlhSxdp/view?usp=drivesdk","description":"Coro - And the Glory of the Lord - HWV 56 - Händel, G.F.pdf"}]',
  nombre_archivo = 'Coro'
WHERE id_obra = 3904 AND id_instrumento = '23';

UPDATE obras SET observaciones =
  'Para acomodar — Händel, G.F. - Messiah. Cuerdas + órgano (Der Messias, Schering/Soldan, Peters 4500). Violoncello y Contrabajo en la misma hoja. Sin partes de vientos. Score Peters 4500 (IMSLP #780570). Coro: Klavierauszug Schering/Soldan, Peters 4501 (IMSLP #882345); una sola silla, sin headcount.'
WHERE id = 3643;

UPDATE obras SET observaciones =
  'Temporada 2027 P17 · Recorte desde el Messiah Schering/Soldan (obra 3643). Score Peters 4500, páginas 17–23 ([3] Chorus). Coro: recorte del Klavierauszug Peters 4501, páginas impresas 10–15 (PDF 20–25). Una sola silla Coro, sin headcount.'
WHERE id = 3904;
