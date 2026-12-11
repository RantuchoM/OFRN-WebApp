-- Evita que syncs IMSLP / UI recreen compositores duplicados (carreras find-then-insert).
-- Misma clave que usó la fusión 20261209194530: apellido+nombre plegados (sin tildes, minúsculas, espacios).

CREATE OR REPLACE FUNCTION public.compositores_fold_key(txt text)
RETURNS text
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
SET search_path = public
AS $$
  SELECT lower(public.unaccent('public.unaccent'::regdictionary, regexp_replace(trim(coalesce(txt, '')), '\s+', ' ', 'g')));
$$;

CREATE UNIQUE INDEX IF NOT EXISTS compositores_nombre_fold_uidx
  ON public.compositores (
    public.compositores_fold_key(apellido),
    public.compositores_fold_key(nombre)
  );
