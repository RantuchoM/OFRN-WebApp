-- Boccherini — Quinteto de cuerdas en Re mayor, G. 341 [sin Score] → obra 4035
-- Generado: 2026-12-14 (scripts/imslp-work.mjs generate boccherini-g341)

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Quinteto de cuerdas en Re mayor, G. 341 [sin Score]</p><div>&nbsp; I. Grave assai – A compás de fandango</div><div>&nbsp; II. Minuetto – Trio</div>',
    link_drive = 'https://drive.google.com/open?id=1tvX0R3rmnu1g-xfOtpLgmLC7DII6wdga',
    observaciones = 'CUERDAS — Boccherini, L. - Quinteto de cuerdas en Re mayor, G. 341. Op. 40 Nro. 2. Partes impresas Janet et Cotelle ca.1820 (CH-Bm) #933893–#933898; sin partitura general en IMSLP. Viola 2 = alternativa editorial a Violoncello 1. No se cargaron manuscritos F-Pn #933888–#933892.',
    instrumentacion = 'Str',
    anio_composicion = 1788,
    duracion_segundos = 706,
    link_youtube = 'https://www.youtube.com/watch?v=7QKx1Pv7-Ew',
    link_imslp = COALESCE(NULLIF(link_imslp, ''), 'https://imslp.org/wiki/String_Quintet_in_D_major%2C_G.341_(Boccherini%2C_Luigi)'),
    estado = 'Oficial'
  WHERE id = 4035;

  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT 4035, c.id, 'compositor'
  FROM compositores c
  WHERE c.apellido = 'Boccherini' AND c.nombre = 'Luigi'
  ON CONFLICT (id_obra, id_compositor) DO NOTHING;

  UPDATE imslp_catalog SET
    id_obra_ofrn = 4035,
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = 4035
     OR (imslp_page_title ILIKE '%String Quintet in D major%' AND imslp_page_title ILIKE '%G.341%' AND imslp_page_title ILIKE '%Boccherini%');

  DELETE FROM obras_particellas WHERE id_obra = 4035;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4035, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1pAQb97bMNh1ZViu2hz3yjwBAHkUZFLjq/view?usp=drivesdk","description":"Viola - Quinteto de cuerdas - G.341 - Boccherini, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4035, '02', 'Viola 2', '[{"url":"https://drive.google.com/file/d/1wkC463Q-qmKP-3PEsttw55AmzI5lS6jU/view?usp=drivesdk","description":"Viola 2 - Quinteto de cuerdas - G.341 - Boccherini, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4035, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/10XpJHvMxYOEplql-d_k14HeC5KYNhLGe/view?usp=drivesdk","description":"Violín 1 - Quinteto de cuerdas - G.341 - Boccherini, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4035, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1Rlxi-rlQdZVEwuQGunnqn2R2LVQnASAl/view?usp=drivesdk","description":"Violín 2 - Quinteto de cuerdas - G.341 - Boccherini, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4035, '03', 'Violoncello 1', '[{"url":"https://drive.google.com/file/d/1HNm-Rp4lWXr_NPTdHyYXo9C1iur0nH4o/view?usp=drivesdk","description":"Violoncello 1 - Quinteto de cuerdas - G.341 - Boccherini, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4035, '03', 'Violoncello 2', '[{"url":"https://drive.google.com/file/d/1exw2eRp70mHITd1ektKXDLyTwt1v2WlT/view?usp=drivesdk","description":"Violoncello 2 - Quinteto de cuerdas - G.341 - Boccherini, L.pdf"}]', false);

END $$;
