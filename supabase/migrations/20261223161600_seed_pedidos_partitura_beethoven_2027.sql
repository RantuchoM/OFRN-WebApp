-- Ejemplos: pedidos de Pablo Sosa (1722676) del presupuesto Beethoven 2027
-- (Ensamble del Alto Bronce, cotización MuseScore 17/12/2026).
-- Idempotente: no duplica si ya existe la obra marcada.

DO $$
DECLARE
  v_sosa bigint := 1722676;
  v_beethoven bigint := 27;
  v_obra bigint;
  v_arr bigint;
  rec record;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.integrantes WHERE id = v_sosa) THEN
    RAISE EXCEPTION 'No está Pablo Sosa (integrantes.id 1722676)';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.compositores WHERE id = v_beethoven) THEN
    RAISE EXCEPTION 'No está Beethoven (compositores.id 27)';
  END IF;

  -- Arregladores (fold unique).
  FOR rec IN
    SELECT * FROM (VALUES
      ('Caputo', 'Bud'),
      ('Thompson', 'Ray'),
      ('Boone', 'Dan'),
      ('Christensen', 'Ryan'),
      ('Bicigo', 'James'),
      ('Lo', 'Jimmy'),
      ('Drumgoole', 'Jordon')
    ) AS t(apellido, nombre)
  LOOP
    IF NOT EXISTS (
      SELECT 1 FROM public.compositores c
      WHERE public.compositores_fold_key(c.apellido) = public.compositores_fold_key(rec.apellido)
        AND public.compositores_fold_key(c.nombre) = public.compositores_fold_key(rec.nombre)
    ) THEN
      INSERT INTO public.compositores (apellido, nombre)
      VALUES (rec.apellido, rec.nombre);
    END IF;
  END LOOP;

  FOR rec IN
    SELECT * FROM (VALUES
      (
        'seed:beethoven-2027:patetica-2',
        'Sonata Patética, 2.º movimiento [quinteto de bronces]',
        'Caputo', 'Bud',
        300,
        'https://musescore.com/user/97106398/scores/17765299',
        43.99, 70405.00,
        'Arr. Bud Caputo · 5:00 · 18 pág. · 4 partes. Hal Leonard / ArrangeMe. Lista US$ 43,99 / $ 70.405; 1.ª vez US$ 24,49. No acepta créditos.'
      ),
      (
        'seed:beethoven-2027:claro-luna-14',
        'Claro de luna, sonata n.º 14 (arreglo completo del quinteto) [quinteto de bronces]',
        'Thompson', 'Ray',
        472,
        'https://musescore.com/user/97106398/scores/16443343',
        23.99, 38027.00,
        'Arr. Ray Thompson · 7:52 · 8 pág. · 5 partes. Hal Leonard / ArrangeMe. Lista US$ 23,99 / $ 38.027; 1.ª vez US$ 1,49. Acepta créditos MuseScore.'
      ),
      (
        'seed:beethoven-2027:claro-luna-2',
        'Claro de luna, 2.º movimiento (tono original, re bemol) [quinteto de bronces]',
        'Boone', 'Dan',
        480,
        'https://musescore.com/user/97106398/scores/17581789',
        23.99, 38027.00,
        'Arr. Dan Boone, ASCAP · 8:00 · 9 pág. Hal Leonard / ArrangeMe. Lista US$ 23,99 / $ 38.027; 1.ª vez US$ 1,49. Acepta créditos MuseScore.'
      ),
      (
        'seed:beethoven-2027:sinfonia-6-1',
        'Sinfonía n.º 6, 1.er movimiento [quinteto de bronces]',
        'Christensen', 'Ryan',
        510,
        'https://musescore.com/user/97106398/scores/17941117',
        31.99, 50978.00,
        'Arr. Ryan Christensen · 8:30 · 65 pág. Hal Leonard / ArrangeMe. Lista US$ 31,99 / $ 50.978; 1.ª vez US$ 17,49. Acepta créditos MuseScore.'
      ),
      (
        'seed:beethoven-2027:ecossaises',
        'Dos Ecossaises para música militar [quinteto de bronces]',
        'Bicigo', 'James',
        240,
        'https://musescore.com/user/97106398/scores/17207434',
        35.99, 57454.00,
        'Arr. James Bicigo · 4:00 · 16 pág. Hal Leonard / ArrangeMe. Lista US$ 35,99 / $ 57.454; 1.ª vez US$ 19,49. No acepta créditos.'
      ),
      (
        'seed:beethoven-2027:marcha-turca',
        'Marcha turca (Ruinas de Atenas, op. 113) [MuseScore Ray Thompson]',
        'Thompson', 'Ray',
        360,
        'https://musescore.com/user/97106398/scores/16442845',
        19.99, 31552.00,
        'Arr. Ray Thompson · 6:00 · 7 pág. Hal Leonard / ArrangeMe. Distinta de Marcha Turca #4040 (Frackenpohl). Lista US$ 19,99 / $ 31.552; 1.ª vez US$ 1,49.'
      ),
      (
        'seed:beethoven-2027:sinfonia-7-2',
        'Sinfonía n.º 7, 2.º movimiento (Allegretto) [quinteto de bronces]',
        'Lo', 'Jimmy',
        420,
        'https://musescore.com/user/23007446/scores/5137687',
        0, 0,
        'Arr. Jimmy Lo · 7:00 · 25 pág. · 5 partes. Comunidad MuseScore, gratis. No es de pago.'
      ),
      (
        'seed:beethoven-2027:oda-alegria',
        'Oda a la alegría [quinteto de bronces MuseScore]',
        NULL, NULL,
        180,
        'https://musescore.com/user/33370838/scores/9083054',
        0, 0,
        'Arreglo de usuario jhonnilber · 3:00 · 9 pág. · 5 partes. Comunidad MuseScore, gratis. Distinta de Ode To Joy #3462 (David R. Thomas).'
      ),
      (
        'seed:beethoven-2027:sinfonia-5-1',
        'Sinfonía n.º 5, 1.er movimiento [MuseScore Drumgoole]',
        'Drumgoole', 'Jordon',
        308,
        'https://musescore.com/user/969426/scores/5913609',
        0, 0,
        'Arr. Jordon Drumgoole · 5:08 · 19 pág. · 5 partes. Comunidad MuseScore, gratis. Distinta de #4038 (Jack Gale).'
      )
    ) AS t(marca, titulo, arr_apellido, arr_nombre, duracion, link, usd, ars, notas)
  LOOP
    SELECT o.id INTO v_obra
    FROM public.obras o
    WHERE o.comentarios = rec.marca
    LIMIT 1;

    IF v_obra IS NULL THEN
      INSERT INTO public.obras (
        titulo, estado, duracion_segundos, comentarios, observaciones,
        instrumentacion, id_usuario_carga
      ) VALUES (
        rec.titulo,
        'Solicitud',
        rec.duracion,
        rec.marca,
        rec.notas,
        '0.0.0.0 - 1.2.1.1',
        v_sosa
      )
      RETURNING id INTO v_obra;

      INSERT INTO public.obras_compositores (id_obra, id_compositor, rol)
      VALUES (v_obra, v_beethoven, 'compositor');

      IF rec.arr_apellido IS NOT NULL THEN
        SELECT c.id INTO v_arr
        FROM public.compositores c
        WHERE public.compositores_fold_key(c.apellido) = public.compositores_fold_key(rec.arr_apellido)
          AND public.compositores_fold_key(c.nombre) = public.compositores_fold_key(rec.arr_nombre)
        LIMIT 1;
        IF v_arr IS NOT NULL THEN
          INSERT INTO public.obras_compositores (id_obra, id_compositor, rol)
          VALUES (v_obra, v_arr, 'arreglador');
          UPDATE public.obras SET id_arreglador = v_arr WHERE id = v_obra;
        END IF;
      END IF;
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM public.gestion_pedidos_partitura p WHERE p.id_obra = v_obra
    ) THEN
      INSERT INTO public.gestion_pedidos_partitura (
        id_obra, id_solicitante, link, presupuesto_usd, presupuesto_ars,
        estado, created_by
      ) VALUES (
        v_obra, v_sosa, rec.link, rec.usd, rec.ars, 'pendiente', v_sosa
      );
    END IF;
  END LOOP;
END $$;
