-- Categorías dinámicas del mapa (el jefe puede agregar nuevas desde la plantilla).

CREATE TABLE IF NOT EXISTS public.gestion_cuestionario_categorias (
  codigo text PRIMARY KEY,
  etiqueta text NOT NULL,
  hint text,
  orden integer NOT NULL DEFAULT 0,
  activa boolean NOT NULL DEFAULT true,
  ambito text NOT NULL DEFAULT 'gira'
    CHECK (ambito = ANY (ARRAY['artista'::text, 'gira'::text])),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.gestion_cuestionario_categorias IS
  'Categorías del mapa de decisiones. ambito=artista (por contratación) o gira (seguimiento orquesta).';
COMMENT ON COLUMN public.gestion_cuestionario_categorias.ambito IS
  'artista = una instancia por contratación; gira = una instancia por gira+categoría.';

INSERT INTO public.gestion_cuestionario_categorias
  (codigo, etiqueta, hint, orden, ambito)
VALUES
  ('artista', 'Artista / expediente',
   'Decisiones por artista invitado (link público por contratación).', 10, 'artista'),
  ('transporte', 'Transporte',
   'Pedido y confirmación del transporte de la orquesta para la gira.', 20, 'gira'),
  ('comida', 'Comida',
   'Pedido y confirmación de comidas de la orquesta para la gira.', 30, 'gira'),
  ('hoteleria', 'Hotelería',
   'Pedido y confirmación de hotelería de la orquesta para la gira.', 40, 'gira')
ON CONFLICT (codigo) DO UPDATE SET
  etiqueta = EXCLUDED.etiqueta,
  hint = EXCLUDED.hint,
  orden = EXCLUDED.orden,
  ambito = EXCLUDED.ambito,
  updated_at = now();

ALTER TABLE public.gestion_cuestionario_preguntas
  DROP CONSTRAINT IF EXISTS gestion_cuestionario_preguntas_categoria_check;

ALTER TABLE public.gestion_cuestionario_instancias
  DROP CONSTRAINT IF EXISTS gestion_cuestionario_instancias_categoria_check;

ALTER TABLE public.gestion_cuestionario_instancias
  DROP CONSTRAINT IF EXISTS gestion_cuestionario_instancias_scope_check;

-- FK a catálogo de categorías
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'gestion_cuestionario_preguntas_categoria_fkey'
  ) THEN
    ALTER TABLE public.gestion_cuestionario_preguntas
      ADD CONSTRAINT gestion_cuestionario_preguntas_categoria_fkey
      FOREIGN KEY (categoria)
      REFERENCES public.gestion_cuestionario_categorias (codigo)
      ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'gestion_cuestionario_instancias_categoria_fkey'
  ) THEN
    ALTER TABLE public.gestion_cuestionario_instancias
      ADD CONSTRAINT gestion_cuestionario_instancias_categoria_fkey
      FOREIGN KEY (categoria)
      REFERENCES public.gestion_cuestionario_categorias (codigo)
      ON UPDATE CASCADE;
  END IF;
END $$;

-- Scope: artista ↔ contratación; cualquier categoría de ámbito gira ↔ id_gira
ALTER TABLE public.gestion_cuestionario_instancias
  ADD CONSTRAINT gestion_cuestionario_instancias_scope_check
  CHECK (
    (
      categoria = 'artista'
      AND id_contratacion IS NOT NULL
      AND id_gira IS NULL
    )
    OR (
      categoria <> 'artista'
      AND id_gira IS NOT NULL
      AND id_contratacion IS NULL
    )
  );

DROP INDEX IF EXISTS public.gestion_cuestionario_instancias_gira_cat_uidx;
CREATE UNIQUE INDEX gestion_cuestionario_instancias_gira_cat_uidx
  ON public.gestion_cuestionario_instancias (id_gira, categoria)
  WHERE id_gira IS NOT NULL AND categoria <> 'artista';

ALTER TABLE public.gestion_cuestionario_categorias ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS gestion_cuestionario_categorias_all
  ON public.gestion_cuestionario_categorias;
CREATE POLICY gestion_cuestionario_categorias_all
  ON public.gestion_cuestionario_categorias FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.gestion_cuestionario_categorias
  TO authenticated, service_role;
GRANT SELECT ON public.gestion_cuestionario_categorias TO anon;
