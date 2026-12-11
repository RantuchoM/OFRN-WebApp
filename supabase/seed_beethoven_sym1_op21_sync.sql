-- Beethoven — Sinfonía Nro. 1 en Do mayor, Op. 21 → obra 4033
-- Generado: 2026-12-11 (scripts/imslp-work.mjs generate beethoven-sym1-op21)

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Sinfonía Nro. 1 en Do mayor, Op. 21</p><div>&nbsp; I. Adagio molto - Allegro con brio</div><div>&nbsp; II. Andante cantabile con moto</div><div>&nbsp; III. Menuetto. Allegro molto e vivace - Trio</div><div>&nbsp; IV. Finale. Adagio - Allegro molto e vivace</div>',
    link_drive = 'https://drive.google.com/open?id=1SPEmwmclqVO38yUEJ53Itk0bHkhyXAZR',
    observaciones = 'ORQUESTA — Beethoven, L. - Sinfonía Nro 1, Op. 21. Score #862762 + partes #862763–#862774 (Feduol, PD-EU). Clarinetes, cornos y trompetas en Do. Una hoja por sección (1y2).',
    instrumentacion = '2.2.2.2 - 2.2.0.0 - Timp - Str',
    anio_composicion = 1800,
    duracion_segundos = 1500,
    link_youtube = 'https://www.youtube.com/watch?v=kJ8dNEnrZUw',
    link_imslp = COALESCE(NULLIF(link_imslp, ''), 'https://imslp.org/wiki/Symphony_No.1%2C_Op.21_(Beethoven%2C_Ludwig_van)'),
    estado = 'Oficial'
  WHERE id = 4033;

  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT 4033, c.id, 'compositor'
  FROM compositores c
  WHERE c.apellido = 'Beethoven' AND c.nombre = 'Ludwig van'
  ON CONFLICT (id_obra, id_compositor) DO NOTHING;

  UPDATE imslp_catalog SET
    id_obra_ofrn = 4033,
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = 4033
     OR (imslp_page_title ILIKE '%Symphony No.1,%Op.21%' AND imslp_page_title ILIKE '%Beethoven%');

  DELETE FROM obras_particellas WHERE id_obra = 4033;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '07', 'Clarinete 1', '[{"url":"https://drive.google.com/file/d/1zRp6n2o9eMs8bpFzF-gj-YkePbcrTihz/view?usp=drivesdk","description":"Clarinete C 1y2 - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '07', 'Clarinete 2', '[{"url":"https://drive.google.com/file/d/1zRp6n2o9eMs8bpFzF-gj-YkePbcrTihz/view?usp=drivesdk","description":"Clarinete C 1y2 - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1RasmGKcGV-PanmuGyUZc7TqVmZ-vE-Jg/view?usp=drivesdk","description":"Contrabajo - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '09', 'Corno 1', '[{"url":"https://drive.google.com/file/d/1VS1Fi9OzNtL5ljOgnlqC3fym4KFGWK8J/view?usp=drivesdk","description":"Corno C 1y2 - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '09', 'Corno 2', '[{"url":"https://drive.google.com/file/d/1VS1Fi9OzNtL5ljOgnlqC3fym4KFGWK8J/view?usp=drivesdk","description":"Corno C 1y2 - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '08', 'Fagot 1', '[{"url":"https://drive.google.com/file/d/1yOBW5_4J8GgCIHIb0H9VBs0iSUU-IGUE/view?usp=drivesdk","description":"Fagot 1y2 - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '08', 'Fagot 2', '[{"url":"https://drive.google.com/file/d/1yOBW5_4J8GgCIHIb0H9VBs0iSUU-IGUE/view?usp=drivesdk","description":"Fagot 1y2 - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '05', 'Flauta 1', '[{"url":"https://drive.google.com/file/d/1adpBWNOCDPcULLcRurR1QM5jek7YRSAS/view?usp=drivesdk","description":"Flauta 1y2 - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '05', 'Flauta 2', '[{"url":"https://drive.google.com/file/d/1adpBWNOCDPcULLcRurR1QM5jek7YRSAS/view?usp=drivesdk","description":"Flauta 1y2 - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '06', 'Oboe 1', '[{"url":"https://drive.google.com/file/d/1daTHiA0im73gWghLw-Yn30cqmqYcpkfp/view?usp=drivesdk","description":"Oboe 1y2 - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '06', 'Oboe 2', '[{"url":"https://drive.google.com/file/d/1daTHiA0im73gWghLw-Yn30cqmqYcpkfp/view?usp=drivesdk","description":"Oboe 1y2 - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '13a', 'Perc Timbal', '[{"url":"https://drive.google.com/file/d/1IesBCCYChdmL9GskXzY3JwpwiqOkM4C5/view?usp=drivesdk","description":"Perc Timbal - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1yeXseCZ2DostGEgxbFstaffYei7mfjFg/view?usp=drivesdk","description":"SCORE - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '10', 'Trompeta 1', '[{"url":"https://drive.google.com/file/d/1UtRx2r_EEO84lUSYn0B1WvX41n_-VElI/view?usp=drivesdk","description":"Trompeta C 1y2 - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '10', 'Trompeta 2', '[{"url":"https://drive.google.com/file/d/1UtRx2r_EEO84lUSYn0B1WvX41n_-VElI/view?usp=drivesdk","description":"Trompeta C 1y2 - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1D99-4hvglwEXBM0vJJ7aSvFeaZyHk5cf/view?usp=drivesdk","description":"Viola - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1EDwV9IqWdtVkAD3QX77EZKb-_xUMWLnP/view?usp=drivesdk","description":"Violín 1 - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1EA23LalXycQm7wYhGA4H2YobmhiTl2U4/view?usp=drivesdk","description":"Violín 2 - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4033, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1HWgocHsQI5ukc4_hpU7mU6tUY0LwUiM5/view?usp=drivesdk","description":"Violoncello - Sinfonía Nro 1 - op.21 - Beethoven, L.pdf"}]', false);

END $$;
