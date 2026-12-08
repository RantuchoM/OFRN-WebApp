-- Glinka — Jota Aragonesa → obra 3932
-- Generado: 2026-12-04
-- IMSLP: https://imslp.org/wiki/Jota_Aragonesa_(Glinka,_Mikhail)

DO $$
DECLARE
  _id_obra bigint := 3932;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM obras WHERE id = _id_obra) THEN
    INSERT INTO obras (
      id, titulo, anio_composicion, duracion_segundos, estado,
      observaciones, instrumentacion, link_drive, link_youtube
    ) VALUES (
      _id_obra,
      '<p>Jota Aragonesa en Mib mayor, G. ii3</p>',
      1845,
      540,
      'Oficial',
      'Para acomodar — Glinka, M. - Jota Aragonesa. Kalmus/Belaieff A1489 (Rimsky-Korsakov/Glazunov). Trompetas originales en Mib + alt. Sib; cornos 1y3/2y4 en Mib + alt. Corno F 1/2; Trombón 2 + alt. clave de Fa (Musik1602 CC-BY-SA).',
      '2.2.2.2 - 4.2.3.1 - Timp.+3 - Hp - Str',
      'https://drive.google.com/open?id=1ypg7pqtvdeoip954NzrfSzkggp2YZWDb',
      NULL
    );
  ELSE
    UPDATE obras SET
      titulo = '<p>Jota Aragonesa en Mib mayor, G. ii3</p>',
      link_drive = 'https://drive.google.com/open?id=1ypg7pqtvdeoip954NzrfSzkggp2YZWDb',
      observaciones = 'Para acomodar — Glinka, M. - Jota Aragonesa. Kalmus/Belaieff A1489 (Rimsky-Korsakov/Glazunov). Trompetas originales en Mib + alt. Sib; cornos 1y3/2y4 en Mib + alt. Corno F 1/2; Trombón 2 + alt. clave de Fa (Musik1602 CC-BY-SA).',
      instrumentacion = '2.2.2.2 - 4.2.3.1 - Timp.+3 - Hp - Str',
      anio_composicion = 1845,
      duracion_segundos = 540,
      link_youtube = COALESCE(NULLIF(link_youtube, ''), NULL),
      estado = 'Oficial'
    WHERE id = _id_obra;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM obras_compositores
    WHERE id_obra = _id_obra AND id_compositor = 872 AND rol = 'compositor'
  ) THEN
    INSERT INTO obras_compositores (id_obra, id_compositor, rol)
    VALUES (_id_obra, 872, 'compositor');
  END IF;

  DELETE FROM obras_particellas WHERE id_obra = _id_obra;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '14', 'Arpa', '[{"url":"https://drive.google.com/file/d/1bmjjcnJInw-Oux7quYFd7f2QT_68PAqe/view?usp=drivesdk","description":"Arpa - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '07', 'Clarinete Bb 1', '[{"url":"https://drive.google.com/file/d/1ac4b0YuZ9_9zOKYUu7nQha9ndYM-QRDn/view?usp=drivesdk","description":"Clarinete Bb 1 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '07', 'Clarinete Bb 2', '[{"url":"https://drive.google.com/file/d/1PJzhWZy1z_ia07xvVphVlLOsG-hJN932/view?usp=drivesdk","description":"Clarinete Bb 2 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1WiFf5H9EyDcKuVUermWzV0YOHBTT6kHw/view?usp=drivesdk","description":"Contrabajo - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '09', 'Corno 1', '[{"url":"https://drive.google.com/file/d/1jYSgrVAaBwxc6A45eUoFMN_PYUY8T-oZ/view?usp=drivesdk","description":"Corno Eb 1y3 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"},{"url":"https://drive.google.com/file/d/1xJl3Hs0Li7VQbKGRWk4YdO_vnjnVrs8Z/view?usp=drivesdk","description":"Corno F 1 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '09', 'Corno 3', '[{"url":"https://drive.google.com/file/d/1jYSgrVAaBwxc6A45eUoFMN_PYUY8T-oZ/view?usp=drivesdk","description":"Corno Eb 1y3 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '09', 'Corno 2', '[{"url":"https://drive.google.com/file/d/15jgvm-O5wFssq143umkUO4vs4qBr_C09/view?usp=drivesdk","description":"Corno Eb 2y4 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"},{"url":"https://drive.google.com/file/d/1GVZ93EbfyOrBzz07NYtWlnnAvboigupf/view?usp=drivesdk","description":"Corno F 2 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '09', 'Corno 4', '[{"url":"https://drive.google.com/file/d/15jgvm-O5wFssq143umkUO4vs4qBr_C09/view?usp=drivesdk","description":"Corno Eb 2y4 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '08', 'Fagot 1', '[{"url":"https://drive.google.com/file/d/1DCNyNRFQd8rMK3zK3e9CF7JAiPCUPm0x/view?usp=drivesdk","description":"Fagot 1 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '08', 'Fagot 2', '[{"url":"https://drive.google.com/file/d/1EJ6Z2c3XPDGKAdeAh9YrOhH8qDRoqJCk/view?usp=drivesdk","description":"Fagot 2 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '05', 'Flauta 1', '[{"url":"https://drive.google.com/file/d/1T6SljoBAy-1GFJjLWNQJ-NERUHgYuA4_/view?usp=drivesdk","description":"Flauta 1 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '05', 'Flauta 2', '[{"url":"https://drive.google.com/file/d/1a_jVRA4dKOQG_OIppFZDEKU1_siPZfF-/view?usp=drivesdk","description":"Flauta 2 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '06', 'Oboe 1', '[{"url":"https://drive.google.com/file/d/1D1loObOdqhjmHiXiqfXQLcl6BzBN1lOb/view?usp=drivesdk","description":"Oboe 1 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '06', 'Oboe 2', '[{"url":"https://drive.google.com/file/d/1rH_DaA7tH8AKtiD0WMyk60RwvWM9fIPx/view?usp=drivesdk","description":"Oboe 2 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '13', 'Perc Bombo', '[{"url":"https://drive.google.com/file/d/13WHjAozGu4KQOMaiVnGCqIVOO02yi3rW/view?usp=drivesdk","description":"Perc Bombo - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '13', 'Perc Castañuelas', '[{"url":"https://drive.google.com/file/d/1UmvHxQ27hWJ4i3an_FMEH6s1iiESc79m/view?usp=drivesdk","description":"Perc Castañuelas - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '13', 'Perc Platillo', '[{"url":"https://drive.google.com/file/d/1J7DN4zh_9wpvgJ7h6Zvw0ATLbGvilMt4/view?usp=drivesdk","description":"Perc Platillo - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '13a', 'Perc Timbal', '[{"url":"https://drive.google.com/file/d/1MwFKzmVV1a8fFwtpTPjEPsFGYjWmFC5h/view?usp=drivesdk","description":"Perc Timbal - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1bbDsulcaku-fhBKsgBlvIzrdYMTg6kmW/view?usp=drivesdk","description":"SCORE - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '11', 'Trombón 1', '[{"url":"https://drive.google.com/file/d/1Vh4OuWBGEFfdNKGuzhp7pu_CSL0MY22l/view?usp=drivesdk","description":"Trombón 1 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '11', 'Trombón 2', '[{"url":"https://drive.google.com/file/d/1CvFpoogQmRi-h_EZj9hgxp5vdokBH7zl/view?usp=drivesdk","description":"Trombón 2 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"},{"url":"https://drive.google.com/file/d/1JjqL6uN9bJXv5pkpBcDjgy6K5K3mNy-8/view?usp=drivesdk","description":"Trombón F 2 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '11', 'Trombón 3', '[{"url":"https://drive.google.com/file/d/1faaaOc2odJ9_7De2XoNn5v0ZyxFqKxFc/view?usp=drivesdk","description":"Trombón 3 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '10', 'Trompeta 1', '[{"url":"https://drive.google.com/file/d/173L9oC7InnQvHQcZTlCqe6LL5hXHKT1E/view?usp=drivesdk","description":"Trompeta Bb 1 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"},{"url":"https://drive.google.com/file/d/1qkqCbfBP2Tuuxs0tsIiUWITQQ_hzi0zo/view?usp=drivesdk","description":"Trompeta Eb 1 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '10', 'Trompeta 2', '[{"url":"https://drive.google.com/file/d/1n5ynWmRpDutebWoxcUep2asOo6R9Mw1M/view?usp=drivesdk","description":"Trompeta Bb 2 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"},{"url":"https://drive.google.com/file/d/1WeqgbDf24vCsnu5Jt3F_3Fnje4DMsF2h/view?usp=drivesdk","description":"Trompeta Eb 2 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1A5PDSaNo29m0AVxrbI-bhgsgsHe3v3WZ/view?usp=drivesdk","description":"Tuba - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1z6xTrOX4s-iyqZUuZg7t-vQPglxQb1S6/view?usp=drivesdk","description":"Viola - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1qyGhPnMQKVc4z6tcLfQvsh31aWTQinME/view?usp=drivesdk","description":"Violín 1 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1vSEZSeqB7cmzWn0jaegCMOhphbKxPHYs/view?usp=drivesdk","description":"Violín 2 - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (_id_obra, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1flaE9eEGk313tWa0R2lUjzw30rhg0IDP/view?usp=drivesdk","description":"Violoncello - Jota Aragonesa - G.ii3 - Glinka, M.pdf"}]', false);

  PERFORM setval(pg_get_serial_sequence('obras', 'id'), GREATEST((SELECT MAX(id) FROM obras), _id_obra));
END $$;
