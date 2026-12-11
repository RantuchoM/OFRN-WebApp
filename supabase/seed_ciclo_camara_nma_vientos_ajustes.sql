-- Ciclo de Cámara Nueva Música Argentina — vientos: ajustes posteriores a la carga (idempotente).
-- 1) Instrumentación de las obras con PDF de partitura única: la BD la recalcula desde las particellas (solo SCORE => NULL);
--    se fija según la partitura / portada (o quinteto estándar con nota donde no hay evidencia).
-- 2) Notas del catálogo: se deja asentado que quedan como SCORE único (no hay partes separadas en el PDF de origen).
-- Se aplica con: npx supabase db query --linked -f supabase/seed_ciclo_camara_nma_vientos_ajustes.sql

DO $$
BEGIN
  -- vientos-13 Mixtures: la partitura rotula Flute, Oboe, Clarinet in Bb, Horn in F, Bassoon
  UPDATE obras SET instrumentacion = '1.1.1.1 - 1.0.0.0'
   WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-13]') AND instrumentacion IS NULL;
  -- vientos-14 Otoño en casa: la portada indica flauta, oboe, clarinete en Sib, fagot y corno francés en Fa
  UPDATE obras SET instrumentacion = '1.1.1.1 - 1.0.0.0'
   WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-14]') AND instrumentacion IS NULL;
  -- vientos-15 Tres por tres: trío de flauta, clarinete y saxo alto (reemplazable por corno)
  UPDATE obras SET instrumentacion = '1.0.1.0 - 0.0.0.0 + Saxofón'
   WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-15]') AND instrumentacion IS NULL;
  -- vientos-16 Música a tres: trío de flauta, oboe y clarinete
  UPDATE obras SET instrumentacion = '1.1.1.0 - 0.0.0.0'
   WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-16]') AND instrumentacion IS NULL;
  -- vientos-18 Danzas mínimas: la partitura trae la hoja «Instrumentación» (flauta, oboe, clarinete, corno, fagot)
  UPDATE obras SET instrumentacion = '1.1.1.1 - 1.0.0.0'
   WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-18]') AND instrumentacion IS NULL;
  -- vientos-27 Suite de danzas (solo parte de flauta): sin evidencia de la formación → quinteto estándar (ya anotado en el catálogo)
  UPDATE obras SET instrumentacion = '1.1.1.1 - 1.0.0.0'
   WHERE starts_with(comentarios, 'Ciclo Cámara NMA [vientos-27]') AND instrumentacion = '1.0.0.0 - 0.0.0.0';

  -- notas del catálogo: PDF único con la partitura general (sin partes separadas)
  UPDATE ciclo_camara_nma_obras c
     SET notas = concat_ws(' · ', nullif(replace(coalesce(c.notas, ''), 'Formación estándar asumida (sin evidencia en el PDF ni en los archivos)', 'Formación tomada de la partitura'), ''),
                           'PDF único con la partitura general (sin partes separadas): queda como SCORE')
    FROM obras o
   WHERE c.id_obra = o.id AND c.organico = 'vientos'
     AND o.comentarios ~ '^Ciclo Cámara NMA \[vientos-(13|14|15|16|18)\]'
     AND coalesce(c.notas, '') NOT LIKE '%queda como SCORE%';
END $$;
