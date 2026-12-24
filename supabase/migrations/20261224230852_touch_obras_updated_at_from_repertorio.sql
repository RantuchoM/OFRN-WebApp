-- El cache de Archivo sincroniza obras por obras.updated_at.
-- Altas/bajas en repertorio de gira y cambios de nombre/fechas del programa
-- no tocaban esa columna, así que el delta dejaba «Próxima gira» vieja.

CREATE INDEX IF NOT EXISTS repertorio_obras_id_obra_idx
  ON public.repertorio_obras (id_obra)
  WHERE id_obra IS NOT NULL;

CREATE OR REPLACE FUNCTION public.touch_obras_updated_at_for_cache(p_obra_ids bigint[])
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  IF p_obra_ids IS NULL OR cardinality(p_obra_ids) = 0 THEN
    RETURN;
  END IF;

  UPDATE public.obras
  SET updated_at = now()
  WHERE id = ANY (p_obra_ids);
END;
$$;

COMMENT ON FUNCTION public.touch_obras_updated_at_for_cache(bigint[]) IS
  'Marca obras.updated_at para que el cache local de repertorio vuelva a bajar la fila.';

CREATE OR REPLACE FUNCTION public.trg_repertorio_obras_touch_obra_cache()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  ids bigint[] := ARRAY[]::bigint[];
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.id_obra IS NOT NULL THEN
      ids := array_append(ids, OLD.id_obra);
    END IF;
  ELSIF TG_OP = 'INSERT' THEN
    IF NEW.id_obra IS NOT NULL THEN
      ids := array_append(ids, NEW.id_obra);
    END IF;
  ELSE
    IF OLD.id_obra IS NOT NULL THEN
      ids := array_append(ids, OLD.id_obra);
    END IF;
    IF NEW.id_obra IS NOT NULL AND NEW.id_obra IS DISTINCT FROM OLD.id_obra THEN
      ids := array_append(ids, NEW.id_obra);
    END IF;
  END IF;

  PERFORM public.touch_obras_updated_at_for_cache(ids);

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_programas_repertorios_touch_obra_cache()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  ids bigint[];
BEGIN
  SELECT coalesce(array_agg(DISTINCT ro.id_obra), ARRAY[]::bigint[])
  INTO ids
  FROM public.repertorio_obras ro
  WHERE ro.id_repertorio = NEW.id
    AND ro.id_obra IS NOT NULL;

  PERFORM public.touch_obras_updated_at_for_cache(ids);
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_programas_touch_obra_cache()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  ids bigint[];
BEGIN
  SELECT coalesce(array_agg(DISTINCT ro.id_obra), ARRAY[]::bigint[])
  INTO ids
  FROM public.programas_repertorios pr
  JOIN public.repertorio_obras ro ON ro.id_repertorio = pr.id
  WHERE pr.id_programa = NEW.id
    AND ro.id_obra IS NOT NULL;

  PERFORM public.touch_obras_updated_at_for_cache(ids);
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_obras_repertorios_legacy_touch_obra_cache()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  ids bigint[] := ARRAY[]::bigint[];
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.id_obra IS NOT NULL THEN
      ids := array_append(ids, OLD.id_obra);
    END IF;
  ELSIF TG_OP = 'INSERT' THEN
    IF NEW.id_obra IS NOT NULL THEN
      ids := array_append(ids, NEW.id_obra);
    END IF;
  ELSE
    IF OLD.id_obra IS NOT NULL THEN
      ids := array_append(ids, OLD.id_obra);
    END IF;
    IF NEW.id_obra IS NOT NULL AND NEW.id_obra IS DISTINCT FROM OLD.id_obra THEN
      ids := array_append(ids, NEW.id_obra);
    END IF;
  END IF;

  PERFORM public.touch_obras_updated_at_for_cache(ids);

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.touch_obras_updated_at_for_cache(bigint[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.trg_repertorio_obras_touch_obra_cache() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.trg_programas_repertorios_touch_obra_cache() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.trg_programas_touch_obra_cache() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.trg_obras_repertorios_legacy_touch_obra_cache() FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.touch_obras_updated_at_for_cache(bigint[]) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.trg_repertorio_obras_touch_obra_cache() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.trg_programas_repertorios_touch_obra_cache() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.trg_programas_touch_obra_cache() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.trg_obras_repertorios_legacy_touch_obra_cache() TO anon, authenticated, service_role;

DROP TRIGGER IF EXISTS repertorio_obras_touch_obra_cache ON public.repertorio_obras;
CREATE TRIGGER repertorio_obras_touch_obra_cache
  AFTER INSERT OR DELETE OR UPDATE OF id_obra, id_repertorio
  ON public.repertorio_obras
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_repertorio_obras_touch_obra_cache();

DROP TRIGGER IF EXISTS programas_repertorios_touch_obra_cache ON public.programas_repertorios;
CREATE TRIGGER programas_repertorios_touch_obra_cache
  AFTER UPDATE OF id_programa
  ON public.programas_repertorios
  FOR EACH ROW
  WHEN (OLD.id_programa IS DISTINCT FROM NEW.id_programa)
  EXECUTE FUNCTION public.trg_programas_repertorios_touch_obra_cache();

DROP TRIGGER IF EXISTS programas_touch_obra_cache ON public.programas;
CREATE TRIGGER programas_touch_obra_cache
  AFTER UPDATE OF nombre_gira, nomenclador, fecha_desde, fecha_hasta, estado, tipo
  ON public.programas
  FOR EACH ROW
  WHEN (
    OLD.nombre_gira IS DISTINCT FROM NEW.nombre_gira
    OR OLD.nomenclador IS DISTINCT FROM NEW.nomenclador
    OR OLD.fecha_desde IS DISTINCT FROM NEW.fecha_desde
    OR OLD.fecha_hasta IS DISTINCT FROM NEW.fecha_hasta
    OR OLD.estado IS DISTINCT FROM NEW.estado
    OR OLD.tipo IS DISTINCT FROM NEW.tipo
  )
  EXECUTE FUNCTION public.trg_programas_touch_obra_cache();

DROP TRIGGER IF EXISTS obras_repertorios_legacy_touch_obra_cache ON public.obras_repertorios_legacy;
CREATE TRIGGER obras_repertorios_legacy_touch_obra_cache
  AFTER INSERT OR DELETE OR UPDATE OF
    id_obra, nombre_gira, nomenclador, mes_letra, fecha_desde, fecha_hasta, tipo, zona
  ON public.obras_repertorios_legacy
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_obras_repertorios_legacy_touch_obra_cache();
