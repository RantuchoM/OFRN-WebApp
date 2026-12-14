-- Liszt — Orpheus, S. 98 → obra 4043
-- Generado: 2026-12-14 (scripts/imslp-work.mjs generate liszt-orpheus-s98)

DO $$
BEGIN
  UPDATE obras SET
    titulo = '<p>Orpheus, S. 98</p>',
    link_drive = 'https://drive.google.com/open?id=1cGEyO1mx2ls72XVaynXcVXX2vOXANC80',
    observaciones = 'ORQUESTA — Liszt, F. - Orpheus, S. 98. Score #60495 (Liszt-Stiftung / Breitkopf 1908) + partes Serenissima #695705–#695718 (misma edición). Clarinetes en La; cornos F 1/3/4 y C 2; trompetas en Sib. Combinados divididos a sillas.',
    instrumentacion = '3(Picc).3(EH).2.2 - 4.2.3.1 - Timp - 2Hp - Str',
    anio_composicion = 1854,
    duracion_segundos = 659,
    link_youtube = 'https://www.youtube.com/watch?v=budSyYjt5cw',
    link_imslp = COALESCE(NULLIF(link_imslp, ''), 'https://imslp.org/wiki/Orpheus%2C_S.98_(Liszt%2C_Franz)'),
    estado = 'Oficial'
  WHERE id = 4043;

  INSERT INTO obras_compositores (id_obra, id_compositor, rol)
  SELECT 4043, c.id, 'compositor'
  FROM compositores c
  WHERE c.apellido = 'Liszt' AND c.nombre = 'Franz'
  ON CONFLICT (id_obra, id_compositor) DO NOTHING;

  UPDATE imslp_catalog SET
    id_obra_ofrn = 4043,
    id_obra_solicitada = NULL,
    updated_at = now()
  WHERE id_obra_solicitada = 4043
     OR (imslp_page_title ILIKE '%Orpheus%S.98%' AND imslp_page_title ILIKE '%Liszt%');

  DELETE FROM obras_particellas WHERE id_obra = 4043;

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '14', 'Arpa 1', '[{"url":"https://drive.google.com/file/d/1MxqgxgI-UBs2Jb35dj9vOKExWVDBrB0X/view?usp=drivesdk","description":"Arpa 1 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '14', 'Arpa 2', '[{"url":"https://drive.google.com/file/d/1qLy6UrGuQLVxmhlOb9eI2MtQgsskmq3h/view?usp=drivesdk","description":"Arpa 2 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '07', 'Clarinete A 1', '[{"url":"https://drive.google.com/file/d/1HpdNqc6QXwvsST34S71etk74JjCwWMUO/view?usp=drivesdk","description":"Clarinete A 1 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '07', 'Clarinete A 2', '[{"url":"https://drive.google.com/file/d/15BmiOYUZni8UBj0_3mihTXZUMSaFpVmz/view?usp=drivesdk","description":"Clarinete A 2 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '04', 'Contrabajo', '[{"url":"https://drive.google.com/file/d/1oOpWYkRb4N6sSKLfMRDFNRBSdBrehRi4/view?usp=drivesdk","description":"Contrabajo - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '09', 'Corno C 2', '[{"url":"https://drive.google.com/file/d/105FWps0NcpS68vDiP4N8yXNEWU9Ls87b/view?usp=drivesdk","description":"Corno C 2 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '09', 'Corno F 1', '[{"url":"https://drive.google.com/file/d/1ghKh_ityMOBykw5y0SL_Jp0vWeoxQSLR/view?usp=drivesdk","description":"Corno F 1 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '09', 'Corno F 3', '[{"url":"https://drive.google.com/file/d/11xDxBZarGJYMusU1JNpJP78FugbaAud4/view?usp=drivesdk","description":"Corno F 3 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '09', 'Corno F 4', '[{"url":"https://drive.google.com/file/d/1LfsPLdwngnnkFjARksMOZC1OTo9wdzrC/view?usp=drivesdk","description":"Corno F 4 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '08', 'Fagot 1', '[{"url":"https://drive.google.com/file/d/1deSv5CR4ipu-JKGYbNGrgtM8aIc9B8ML/view?usp=drivesdk","description":"Fagot 1 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '08', 'Fagot 2', '[{"url":"https://drive.google.com/file/d/1VT709E75FlNPW8JAI8AroieXE8cUODcf/view?usp=drivesdk","description":"Fagot 2 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '05', 'Fl Piccolo', '[{"url":"https://drive.google.com/file/d/1PnA0BSXi-7TvOc09tT7EbdbNUye6G2DZ/view?usp=drivesdk","description":"Fl Piccolo - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '05', 'Flauta 1', '[{"url":"https://drive.google.com/file/d/1fuaICHQ4tuK5Uzn0LqNhuMMIONHGeDrm/view?usp=drivesdk","description":"Flauta 1 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '05', 'Flauta 2', '[{"url":"https://drive.google.com/file/d/1-uofenUIogahGeYtFNbn-Z3RBUP7CHnZ/view?usp=drivesdk","description":"Flauta 2 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '06a-b', 'Ob EH', '[{"url":"https://drive.google.com/file/d/1LF0KHnLuwPDB0qQT1nTQcI87t3Ws1GV5/view?usp=drivesdk","description":"Ob EH - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '06', 'Oboe 1', '[{"url":"https://drive.google.com/file/d/1Rk1PLwV5ZEt9Si4uOT1zLA_dQFtF5AzK/view?usp=drivesdk","description":"Oboe 1 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '06', 'Oboe 2', '[{"url":"https://drive.google.com/file/d/1pF53oxOov41bcT74vtbMaOz_79agRK04/view?usp=drivesdk","description":"Oboe 2 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '13a', 'Perc Timbal', '[{"url":"https://drive.google.com/file/d/1hSDsr5ip2H945dBBNIYF7M6EPfxIlXIj/view?usp=drivesdk","description":"Perc Timbal - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '50', 'SCORE', '[{"url":"https://drive.google.com/file/d/1M0j75RFEhjsRa3Q3dDFM4S2UberoafPk/view?usp=drivesdk","description":"SCORE - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '11', 'Trombón 1', '[{"url":"https://drive.google.com/file/d/1ek1jHgohmwu8GeposBpIWUCvakXtIG3C/view?usp=drivesdk","description":"Trombón 1 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '11', 'Trombón 2', '[{"url":"https://drive.google.com/file/d/1kc79LTebffUBA8--StPCR8urFz4XJCgN/view?usp=drivesdk","description":"Trombón 2 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '11', 'Trombón Bajo', '[{"url":"https://drive.google.com/file/d/1VKIRPaKousT_713982rFxcaYO3swkZq2/view?usp=drivesdk","description":"Trombón Bajo - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '10', 'Trompeta Bb 1', '[{"url":"https://drive.google.com/file/d/1fWBULH_gzP6K7zZv6BfE_RSGnnh1t0mC/view?usp=drivesdk","description":"Trompeta Bb 1 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '10', 'Trompeta Bb 2', '[{"url":"https://drive.google.com/file/d/19npCiGNLimWJwYp-IxQbGUBKbGXBT9ZE/view?usp=drivesdk","description":"Trompeta Bb 2 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '12', 'Tuba', '[{"url":"https://drive.google.com/file/d/1h-BRKOsv1eXFFmgNBzS9RPK-frIh24k9/view?usp=drivesdk","description":"Tuba - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '02', 'Viola', '[{"url":"https://drive.google.com/file/d/1OpgUbKyuP566f7ljxXUBET-Jc9SQKz8w/view?usp=drivesdk","description":"Viola - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '01', 'Violín 1', '[{"url":"https://drive.google.com/file/d/1PNDsV90NgrWfX3x_-BDun8ujRFs3mADC/view?usp=drivesdk","description":"Violín 1 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '01', 'Violín 2', '[{"url":"https://drive.google.com/file/d/1ZBTHUdJLHz5bIzsR5juazeuECgBM9iih/view?usp=drivesdk","description":"Violín 2 - Orpheus - S.98 - Liszt, F.pdf"}]', false);

  INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, es_solista)
  VALUES (4043, '03', 'Violoncello', '[{"url":"https://drive.google.com/file/d/1xWqV_HPNTHRXio1IpEggMZ3KNoLjcKns/view?usp=drivesdk","description":"Violoncello - Orpheus - S.98 - Liszt, F.pdf"}]', false);

END $$;
