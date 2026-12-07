-- Token de acceso a la plantilla (edición del catálogo) para link directo del jefe.

CREATE TABLE IF NOT EXISTS public.gestion_cuestionario_plantilla_tokens (
  token uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL DEFAULT 'Jefe',
  activo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.gestion_cuestionario_plantilla_tokens IS
  'Tokens para editar la plantilla del cuestionario vía HTML /contratacion-plantilla.html?t=…';

ALTER TABLE public.gestion_cuestionario_plantilla_tokens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS gestion_cuestionario_plantilla_tokens_all
  ON public.gestion_cuestionario_plantilla_tokens;
CREATE POLICY gestion_cuestionario_plantilla_tokens_all
  ON public.gestion_cuestionario_plantilla_tokens FOR ALL
  USING (true) WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.gestion_cuestionario_plantilla_tokens
  TO authenticated, service_role;

-- Token fijo inicial (link del jefe). Idempotente.
INSERT INTO public.gestion_cuestionario_plantilla_tokens (token, nombre, activo)
VALUES ('4d3af580-bec0-46df-a291-fade50ff6967'::uuid, 'Jefe producción', true)
ON CONFLICT (token) DO NOTHING;
