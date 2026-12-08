-- Mapa de decisiones: categorías de logística de gira (transporte / comida / hotelería)
-- además del cuestionario por artista/expediente. Hitos con check + fecha + nota; proveedor.

-- Preguntas: categoría + tipo de respuesta
ALTER TABLE public.gestion_cuestionario_preguntas
  ADD COLUMN IF NOT EXISTS categoria text NOT NULL DEFAULT 'artista';

ALTER TABLE public.gestion_cuestionario_preguntas
  DROP CONSTRAINT IF EXISTS gestion_cuestionario_preguntas_categoria_check;

ALTER TABLE public.gestion_cuestionario_preguntas
  ADD CONSTRAINT gestion_cuestionario_preguntas_categoria_check
  CHECK (categoria = ANY (ARRAY[
    'artista'::text,
    'transporte'::text,
    'comida'::text,
    'hoteleria'::text
  ]));

ALTER TABLE public.gestion_cuestionario_preguntas
  ADD COLUMN IF NOT EXISTS tipo text NOT NULL DEFAULT 'decision';

ALTER TABLE public.gestion_cuestionario_preguntas
  DROP CONSTRAINT IF EXISTS gestion_cuestionario_preguntas_tipo_check;

ALTER TABLE public.gestion_cuestionario_preguntas
  ADD CONSTRAINT gestion_cuestionario_preguntas_tipo_check
  CHECK (tipo = ANY (ARRAY[
    'decision'::text,
    'hito'::text,
    'proveedor'::text
  ]));

COMMENT ON COLUMN public.gestion_cuestionario_preguntas.categoria IS
  'Ámbito del mapa: artista (por contratación/expediente) o logística de gira (transporte/comida/hoteleria).';
COMMENT ON COLUMN public.gestion_cuestionario_preguntas.tipo IS
  'decision = opción/texto (artista); hito = check+fecha+nota; proveedor = texto de proveedor.';

UPDATE public.gestion_cuestionario_preguntas
SET categoria = 'artista', tipo = 'decision'
WHERE categoria IS NULL OR tipo IS NULL
   OR categoria = 'artista';

-- Respuestas: campos de hito / seguimiento
ALTER TABLE public.gestion_cuestionario_respuestas
  ADD COLUMN IF NOT EXISTS hecho boolean NOT NULL DEFAULT false;

ALTER TABLE public.gestion_cuestionario_respuestas
  ADD COLUMN IF NOT EXISTS fecha date;

ALTER TABLE public.gestion_cuestionario_respuestas
  ADD COLUMN IF NOT EXISTS nota text;

COMMENT ON COLUMN public.gestion_cuestionario_respuestas.hecho IS
  'Para hitos de logística: marcado como resuelto.';
COMMENT ON COLUMN public.gestion_cuestionario_respuestas.fecha IS
  'Fecha del hito (enviado / recibido / confirmado) o fecha asociada.';
COMMENT ON COLUMN public.gestion_cuestionario_respuestas.nota IS
  'Nota opcional del hito o seguimiento.';

-- Instancias: también por gira + categoría de logística
ALTER TABLE public.gestion_cuestionario_instancias
  ALTER COLUMN id_contratacion DROP NOT NULL;

ALTER TABLE public.gestion_cuestionario_instancias
  DROP CONSTRAINT IF EXISTS gestion_cuestionario_instancias_id_contratacion_key;

ALTER TABLE public.gestion_cuestionario_instancias
  ADD COLUMN IF NOT EXISTS id_gira bigint
    REFERENCES public.programas (id) ON DELETE CASCADE;

ALTER TABLE public.gestion_cuestionario_instancias
  ADD COLUMN IF NOT EXISTS categoria text NOT NULL DEFAULT 'artista';

ALTER TABLE public.gestion_cuestionario_instancias
  DROP CONSTRAINT IF EXISTS gestion_cuestionario_instancias_categoria_check;

ALTER TABLE public.gestion_cuestionario_instancias
  ADD CONSTRAINT gestion_cuestionario_instancias_categoria_check
  CHECK (categoria = ANY (ARRAY[
    'artista'::text,
    'transporte'::text,
    'comida'::text,
    'hoteleria'::text
  ]));

ALTER TABLE public.gestion_cuestionario_instancias
  DROP CONSTRAINT IF EXISTS gestion_cuestionario_instancias_scope_check;

ALTER TABLE public.gestion_cuestionario_instancias
  ADD CONSTRAINT gestion_cuestionario_instancias_scope_check
  CHECK (
    (
      categoria = 'artista'
      AND id_contratacion IS NOT NULL
      AND id_gira IS NULL
    )
    OR (
      categoria = ANY (ARRAY['transporte'::text, 'comida'::text, 'hoteleria'::text])
      AND id_gira IS NOT NULL
      AND id_contratacion IS NULL
    )
  );

CREATE UNIQUE INDEX IF NOT EXISTS gestion_cuestionario_instancias_contratacion_uidx
  ON public.gestion_cuestionario_instancias (id_contratacion)
  WHERE id_contratacion IS NOT NULL AND categoria = 'artista';

CREATE UNIQUE INDEX IF NOT EXISTS gestion_cuestionario_instancias_gira_cat_uidx
  ON public.gestion_cuestionario_instancias (id_gira, categoria)
  WHERE id_gira IS NOT NULL
    AND categoria = ANY (ARRAY['transporte'::text, 'comida'::text, 'hoteleria'::text]);

COMMENT ON COLUMN public.gestion_cuestionario_instancias.categoria IS
  'Misma taxonomía que preguntas: artista (1 por contratación) o logística (1 por gira+categoría).';

-- Seeds logística (idempotentes por codigo)
INSERT INTO public.gestion_cuestionario_preguntas
  (codigo, titulo, enunciado, orden, dias_antes, permite_texto, categoria, tipo)
VALUES
  ('transporte_pedido_enviado', 'Enviado el pedido',
   '¿Se envió el pedido de transporte de la orquesta para la gira?',
   210, NULL, false, 'transporte', 'hito'),
  ('transporte_pedido_recibido', 'Recibido el pedido',
   '¿El proveedor recibió / acusó el pedido de transporte?',
   220, NULL, false, 'transporte', 'hito'),
  ('transporte_confirmado', 'Confirmado',
   '¿El transporte de la orquesta quedó confirmado?',
   230, NULL, false, 'transporte', 'hito'),
  ('transporte_proveedor', 'Proveedor',
   'Proveedor de transporte de la orquesta para la gira.',
   240, NULL, true, 'transporte', 'proveedor'),

  ('comida_pedido_enviado', 'Enviado el pedido',
   '¿Se envió el pedido de comidas de la orquesta para la gira?',
   310, NULL, false, 'comida', 'hito'),
  ('comida_pedido_recibido', 'Recibido el pedido',
   '¿El proveedor recibió / acusó el pedido de comidas?',
   320, NULL, false, 'comida', 'hito'),
  ('comida_confirmado', 'Confirmado',
   '¿Las comidas de la orquesta quedaron confirmadas?',
   330, NULL, false, 'comida', 'hito'),
  ('comida_proveedor', 'Proveedor',
   'Proveedor de comidas de la orquesta para la gira.',
   340, NULL, true, 'comida', 'proveedor'),

  ('hoteleria_pedido_enviado', 'Enviado el pedido',
   '¿Se envió el pedido de hotelería de la orquesta para la gira?',
   410, NULL, false, 'hoteleria', 'hito'),
  ('hoteleria_pedido_recibido', 'Recibido el pedido',
   '¿El proveedor recibió / acusó el pedido de hotelería?',
   420, NULL, false, 'hoteleria', 'hito'),
  ('hoteleria_confirmado', 'Confirmado',
   '¿La hotelería de la orquesta quedó confirmada?',
   430, NULL, false, 'hoteleria', 'hito'),
  ('hoteleria_proveedor', 'Proveedor',
   'Proveedor de hotelería de la orquesta para la gira.',
   440, NULL, true, 'hoteleria', 'proveedor')
ON CONFLICT (codigo) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  enunciado = EXCLUDED.enunciado,
  orden = EXCLUDED.orden,
  dias_antes = EXCLUDED.dias_antes,
  permite_texto = EXCLUDED.permite_texto,
  categoria = EXCLUDED.categoria,
  tipo = EXCLUDED.tipo,
  updated_at = now();

-- Público: solo preguntas de artista (no logística de gira)
CREATE OR REPLACE FUNCTION public.gestion_cuestionario_public_get(p_token uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inst public.gestion_cuestionario_instancias%ROWTYPE;
  v_artista text;
  v_gira text;
  v_result jsonb;
BEGIN
  IF p_token IS NULL THEN
    RAISE EXCEPTION 'token requerido';
  END IF;

  SELECT * INTO v_inst
  FROM public.gestion_cuestionario_instancias
  WHERE token = p_token;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_found');
  END IF;

  IF v_inst.categoria IS DISTINCT FROM 'artista' OR v_inst.id_contratacion IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_artist_form');
  END IF;

  SELECT trim(both FROM concat_ws(' ',
      nullif(i.apellido, ''),
      nullif(i.nombre, '')
    ))
    INTO v_artista
  FROM public.gestion_contrataciones c
  JOIN public.giras_integrantes gi ON gi.id = c.id_giras_integrantes
  JOIN public.integrantes i ON i.id = gi.id_integrante
  WHERE c.id = v_inst.id_contratacion;

  SELECT coalesce(nullif(trim(p.nomenclador), ''), nullif(trim(p.nombre_gira), ''), 'Gira')
    INTO v_gira
  FROM public.gestion_contrataciones c
  JOIN public.giras_integrantes gi ON gi.id = c.id_giras_integrantes
  JOIN public.programas p ON p.id = gi.id_gira
  WHERE c.id = v_inst.id_contratacion;

  SELECT jsonb_build_object(
    'ok', true,
    'instancia', jsonb_build_object(
      'id', v_inst.id,
      'token', v_inst.token,
      'estado', v_inst.estado,
      'fecha_referencia', v_inst.fecha_referencia,
      'respondido_at', v_inst.respondido_at,
      'artista', v_artista,
      'gira', v_gira,
      'categoria', v_inst.categoria
    ),
    'preguntas', coalesce((
      SELECT jsonb_agg(
        jsonb_build_object(
          'id', q.id,
          'codigo', q.codigo,
          'titulo', q.titulo,
          'enunciado', q.enunciado,
          'orden', q.orden,
          'dias_antes', q.dias_antes,
          'fecha_limite', (v_inst.fecha_referencia - q.dias_antes),
          'permite_texto', q.permite_texto,
          'categoria', q.categoria,
          'tipo', q.tipo,
          'opciones', coalesce((
            SELECT jsonb_agg(
              jsonb_build_object(
                'id', o.id,
                'etiqueta', o.etiqueta,
                'orden', o.orden
              )
              ORDER BY o.orden, o.id
            )
            FROM public.gestion_cuestionario_opciones o
            WHERE o.id_pregunta = q.id AND o.activa
          ), '[]'::jsonb),
          'respuesta', (
            SELECT jsonb_build_object(
              'id_opcion', r.id_opcion,
              'texto', r.texto,
              'hecho', r.hecho,
              'fecha', r.fecha,
              'nota', r.nota,
              'respondido_at', r.respondido_at
            )
            FROM public.gestion_cuestionario_respuestas r
            WHERE r.id_instancia = v_inst.id AND r.id_pregunta = q.id
          )
        )
        ORDER BY q.orden, q.id
      )
      FROM public.gestion_cuestionario_preguntas q
      WHERE q.activa AND q.categoria = 'artista'
    ), '[]'::jsonb)
  ) INTO v_result;

  RETURN v_result;
END;
$$;

CREATE OR REPLACE FUNCTION public.gestion_cuestionario_public_save(
  p_token uuid,
  p_respuestas jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inst public.gestion_cuestionario_instancias%ROWTYPE;
  v_item jsonb;
  v_pregunta_id bigint;
  v_opcion_id bigint;
  v_texto text;
  v_opcion_ok boolean;
BEGIN
  IF p_token IS NULL THEN
    RAISE EXCEPTION 'token requerido';
  END IF;

  SELECT * INTO v_inst
  FROM public.gestion_cuestionario_instancias
  WHERE token = p_token;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_found');
  END IF;

  IF v_inst.categoria IS DISTINCT FROM 'artista' OR v_inst.id_contratacion IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_artist_form');
  END IF;

  IF v_inst.estado = 'cerrado' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'cerrado');
  END IF;

  IF p_respuestas IS NULL OR jsonb_typeof(p_respuestas) <> 'array' THEN
    RAISE EXCEPTION 'respuestas debe ser un array';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_respuestas)
  LOOP
    v_pregunta_id := NULLIF(v_item->>'id_pregunta', '')::bigint;
    v_opcion_id := NULLIF(v_item->>'id_opcion', '')::bigint;
    v_texto := NULLIF(trim(v_item->>'texto'), '');

    IF v_pregunta_id IS NULL THEN
      CONTINUE;
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM public.gestion_cuestionario_preguntas q
      WHERE q.id = v_pregunta_id AND q.activa AND q.categoria = 'artista'
    ) THEN
      CONTINUE;
    END IF;

    IF v_opcion_id IS NOT NULL THEN
      SELECT EXISTS (
        SELECT 1 FROM public.gestion_cuestionario_opciones o
        WHERE o.id = v_opcion_id AND o.id_pregunta = v_pregunta_id AND o.activa
      ) INTO v_opcion_ok;
      IF NOT v_opcion_ok THEN
        v_opcion_id := NULL;
      END IF;
    END IF;

    INSERT INTO public.gestion_cuestionario_respuestas
      (id_instancia, id_pregunta, id_opcion, texto, respondido_at)
    VALUES
      (v_inst.id, v_pregunta_id, v_opcion_id, v_texto, now())
    ON CONFLICT (id_instancia, id_pregunta) DO UPDATE SET
      id_opcion = EXCLUDED.id_opcion,
      texto = EXCLUDED.texto,
      respondido_at = now();
  END LOOP;

  UPDATE public.gestion_cuestionario_instancias
  SET estado = 'respondido',
      respondido_at = coalesce(respondido_at, now()),
      updated_at = now()
  WHERE id = v_inst.id;

  RETURN public.gestion_cuestionario_public_get(p_token);
END;
$$;
