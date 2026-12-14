-- Reicha — Quinteto para vientos en Mib mayor, Op. 88 Nro. 2 → obra 4036
-- Generado: 2026-12-14 (scripts/imslp-work.mjs generate reicha-op88n2)

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Quinteto para vientos en Mib mayor, Op. 88 Nro. 2</p><div>&nbsp; I. Lento. Allegro moderato</div><div>&nbsp; II. Menuetto: Allegro</div><div>&nbsp; III. Poco Andante - Grazioso</div><div>&nbsp; IV. Finale: Allegretto</div>',
    link_drive = 'https://drive.google.com/open?id=1kXHrJDrc89G8RY6-NiE32XuNjiZjrO3G',
    observaciones = 'VIENTOS — Reicha, A. - Quinteto para vientos, Op. 88 Nro. 2. Partes 1ª ed. Simrock 1818 (Kalliwoda) #81090–#81094; Corno F tipográfico Savage #279794 (misma silla que Corno Mib). SCORE manuscrito Dauprat #879279.',
    instrumentacion = '1.1.1.1 - 1.0.0.0',
    anio_composicion = 1818,
    duracion_segundos = 1558,
    link_youtube = 'https://www.youtube.com/watch?v=irnTW1kLgPg',
    link_imslp = COALESCE(NULLIF(link_imslp, ''), 'https://imslp.org/wiki/Wind_Quintet%2C_Op.88_No.2_(Reicha%2C_Anton)'),
    estado = 'Oficial'
  WHERE id = 4036;

  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT 4036, c.id, 'compositor'
  FROM compositores c
  WHERE c.apellido = 'Reicha' AND c.nombre = 'Anton'
  ON CONFLICT (id_obra, id_compositor) DO NOTHING;

  UPDATE imslp_catalog SET
    id_obra_ofrn = 4036,
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = 4036
     OR (imslp_page_title ILIKE '%Wind Quintet%' AND imslp_page_title ILIKE '%Op.88_No.2%' AND imslp_page_title ILIKE '%Reicha%');

  DELETE FROM obras_particellas WHERE id_obra = 4036;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4036, '07', 'Clarinete Bb', '[{"url":"https://drive.google.com/file/d/1l9eiKHfBhKQiMO4nNAko6GlAdL9AKUxh/view?usp=drivesdk","description":"Clarinete Bb - Quinteto para vientos - op.88 nro.2 - Reicha, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4036, '09', 'Corno', '[{"url":"https://drive.google.com/file/d/1wRyZg6O5oP43xV2R4k0P1JWobaQ6K_-o/view?usp=drivesdk","description":"Corno Eb - Quinteto para vientos - op.88 nro.2 - Reicha, A.pdf"},{"url":"https://drive.google.com/file/d/1Yb4nZjwzHA3DNFigApit0SrOwy6Yjquz/view?usp=drivesdk","description":"Corno F - Quinteto para vientos - op.88 nro.2 - Reicha, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4036, '08', 'Fagot', '[{"url":"https://drive.google.com/file/d/1BujSNRuantoQDIExEsjbrqgoFHE8ApFD/view?usp=drivesdk","description":"Fagot - Quinteto para vientos - op.88 nro.2 - Reicha, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4036, '05', 'Flauta', '[{"url":"https://drive.google.com/file/d/1MMFzFYrufWQa-mU5o6_H9NmTGWyizwmW/view?usp=drivesdk","description":"Flauta - Quinteto para vientos - op.88 nro.2 - Reicha, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4036, '06', 'Oboe', '[{"url":"https://drive.google.com/file/d/1VjpasVrQoJQVEePZLMlHeq7aJGsNtp2e/view?usp=drivesdk","description":"Oboe - Quinteto para vientos - op.88 nro.2 - Reicha, A.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4036, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1RxxThot0FCQZ7oQM6h9tk6zUpOM9wE7o/view?usp=drivesdk","description":"SCORE - Quinteto para vientos - op.88 nro.2 - Reicha, A.pdf"}]', false);

END $$;
