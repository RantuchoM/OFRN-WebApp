-- Cache de distancia para el estimador de combustible (Gestion -> Combustible de ruta).
-- La clave es la secuencia de id_localidad en el orden del viaje:
-- 57,5 (Viedma -> Bariloche) no es lo mismo que 57,60,30,16,5 (con escalas).
-- La intranet usa la clave anon (login contra integrantes, sin Supabase Auth),
-- igual que viaticos_recorridos_plantillas. Por eso anon puede leer y guardar.
-- No hay politica de DELETE.

CREATE TABLE IF NOT EXISTS public.rutas_distancia (
  clave text PRIMARY KEY,
  secuencia bigint[] NOT NULL,
  km numeric(10,1) NOT NULL,
  segundos integer NOT NULL,
  fuente text NOT NULL,
  tramos jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT rutas_distancia_clave_secuencia
    CHECK (clave = array_to_string(secuencia, ',')),
  CONSTRAINT rutas_distancia_secuencia_len
    CHECK (cardinality(secuencia) >= 2),
  CONSTRAINT rutas_distancia_fuente_chk
    CHECK (fuente = ANY (ARRAY['osrm'::text, 'linea-recta'::text, 'manual'::text])),
  CONSTRAINT rutas_distancia_km_pos CHECK (km > 0),
  CONSTRAINT rutas_distancia_segundos_nonneg CHECK (segundos >= 0),
  CONSTRAINT rutas_distancia_tramos_array CHECK (jsonb_typeof(tramos) = 'array')
);

COMMENT ON TABLE public.rutas_distancia IS
  'Cache de km y duracion de un recorrido (secuencia ordenada de localidades) para el estimador de combustible.';
COMMENT ON COLUMN public.rutas_distancia.clave IS
  'Ids de localidad en orden de viaje, separados por coma. Distingue 57,5 de 57,60,30,16,5.';
COMMENT ON COLUMN public.rutas_distancia.secuencia IS
  'Los mismos ids que clave, como bigint[]. Deben existir en localidades.';
COMMENT ON COLUMN public.rutas_distancia.km IS
  'Kilometros del recorrido. Una decimal.';
COMMENT ON COLUMN public.rutas_distancia.segundos IS
  'Duracion del recorrido en segundos.';
COMMENT ON COLUMN public.rutas_distancia.fuente IS
  'osrm = ruta mas rapida de OpenStreetMap; linea-recta = haversine x 1,35; manual = carga a mano.';
COMMENT ON COLUMN public.rutas_distancia.tramos IS
  'Tramos OSRM [{distance, duration}] en metros y segundos, para el desglose de la pantalla.';

CREATE OR REPLACE FUNCTION public.rutas_distancia_valida_secuencia()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM unnest(NEW.secuencia) AS s(id)
    LEFT JOIN public.localidades l ON l.id = s.id
    WHERE l.id IS NULL
  ) THEN
    RAISE EXCEPTION 'rutas_distancia: localidad inexistente en %', NEW.clave;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS rutas_distancia_valida_secuencia ON public.rutas_distancia;
CREATE TRIGGER rutas_distancia_valida_secuencia
  BEFORE INSERT OR UPDATE OF secuencia ON public.rutas_distancia
  FOR EACH ROW
  EXECUTE FUNCTION public.rutas_distancia_valida_secuencia();

ALTER TABLE public.rutas_distancia ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS rutas_distancia_select ON public.rutas_distancia;
CREATE POLICY rutas_distancia_select
  ON public.rutas_distancia
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS rutas_distancia_insert ON public.rutas_distancia;
CREATE POLICY rutas_distancia_insert
  ON public.rutas_distancia
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS rutas_distancia_update ON public.rutas_distancia;
CREATE POLICY rutas_distancia_update
  ON public.rutas_distancia
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

REVOKE ALL ON TABLE public.rutas_distancia FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.rutas_distancia TO anon, authenticated;
GRANT ALL ON TABLE public.rutas_distancia TO service_role;

-- Semilla medida el 2026-12-18.
-- 57,5 es la ruta mas rapida OSRM ya medida (824,8 km / 38036 s, ~825 km y 10:34 h por Los Menucos).
-- No es la recomendada de Ruta0 por el valle (982 km).
-- El resto: pares de eventos de giras desde 2025 con al menos 5 saltos,
-- mas las secuencias completas de viaticos_recorridos_plantillas.
INSERT INTO public.rutas_distancia (clave, secuencia, km, segundos, fuente, tramos)
VALUES
  ('57,5', ARRAY[57,5]::bigint[], 824.8, 38036, 'osrm', '[{"distance":824800,"duration":38036}]'::jsonb),
  ('5,57', ARRAY[5,57]::bigint[], 824.5, 38014, 'osrm', '[{"distance":824509,"duration":38014}]'::jsonb),
  ('16,60', ARRAY[16,60]::bigint[], 85.9, 4563, 'osrm', '[{"distance":85906,"duration":4563}]'::jsonb),
  ('30,16', ARRAY[30,16]::bigint[], 42.8, 2516, 'osrm', '[{"distance":42808,"duration":2516}]'::jsonb),
  ('57,60', ARRAY[57,60]::bigint[], 466.7, 20446, 'osrm', '[{"distance":466735,"duration":20446}]'::jsonb),
  ('60,30', ARRAY[60,30]::bigint[], 45.6, 2277, 'osrm', '[{"distance":45555,"duration":2277}]'::jsonb),
  ('60,57', ARRAY[60,57]::bigint[], 466.4, 20328, 'osrm', '[{"distance":466351,"duration":20328}]'::jsonb),
  ('60,5', ARRAY[60,5]::bigint[], 527.2, 25188, 'osrm', '[{"distance":527188,"duration":25188}]'::jsonb),
  ('45,16', ARRAY[45,16]::bigint[], 8.6, 993, 'osrm', '[{"distance":8592,"duration":993}]'::jsonb),
  ('57,16', ARRAY[57,16]::bigint[], 551.8, 24852, 'osrm', '[{"distance":551802,"duration":24852}]'::jsonb),
  ('5,16', ARRAY[5,16]::bigint[], 442.9, 21028, 'osrm', '[{"distance":442928,"duration":21028}]'::jsonb),
  ('5,60', ARRAY[5,60]::bigint[], 527.3, 25218, 'osrm', '[{"distance":527323,"duration":25218}]'::jsonb),
  ('16,30', ARRAY[16,30]::bigint[], 42.9, 2577, 'osrm', '[{"distance":42930,"duration":2577}]'::jsonb),
  ('16,45', ARRAY[16,45]::bigint[], 7.8, 879, 'osrm', '[{"distance":7828,"duration":879}]'::jsonb),
  ('16,57', ARRAY[16,57]::bigint[], 552, 24847, 'osrm', '[{"distance":551950,"duration":24847}]'::jsonb),
  ('57,51', ARRAY[57,51]::bigint[], 183, 8322, 'osrm', '[{"distance":182993,"duration":8322}]'::jsonb),
  ('60,16', ARRAY[60,16]::bigint[], 85.4, 4509, 'osrm', '[{"distance":85442,"duration":4509}]'::jsonb),
  ('16,5', ARRAY[16,5]::bigint[], 442.8, 21002, 'osrm', '[{"distance":442758,"duration":21002}]'::jsonb),
  ('30,60', ARRAY[30,60]::bigint[], 45.6, 2306, 'osrm', '[{"distance":45605,"duration":2306}]'::jsonb),
  ('23,5', ARRAY[23,5]::bigint[], 121.1, 5597, 'osrm', '[{"distance":121121,"duration":5597}]'::jsonb),
  ('5,23', ARRAY[5,23]::bigint[], 121.1, 5601, 'osrm', '[{"distance":121106,"duration":5601}]'::jsonb),
  ('51,57', ARRAY[51,57]::bigint[], 182.5, 8301, 'osrm', '[{"distance":182475,"duration":8301}]'::jsonb),
  ('57,71', ARRAY[57,71]::bigint[], 277.3, 13842, 'osrm', '[{"distance":277275,"duration":13842}]'::jsonb),
  ('30,57', ARRAY[30,57]::bigint[], 511.6, 22590, 'osrm', '[{"distance":511649,"duration":22590}]'::jsonb),
  ('48,45', ARRAY[48,45]::bigint[], 16.3, 1434, 'osrm', '[{"distance":16282,"duration":1434}]'::jsonb),
  ('71,57', ARRAY[71,57]::bigint[], 474, 21120, 'osrm', '[{"distance":474024,"duration":21120}]'::jsonb),
  ('5,30', ARRAY[5,30]::bigint[], 484.3, 23233, 'osrm', '[{"distance":484347,"duration":23233}]'::jsonb),
  ('29,30', ARRAY[29,30]::bigint[], 36.6, 2143, 'osrm', '[{"distance":36597,"duration":2143}]'::jsonb),
  ('30,29', ARRAY[30,29]::bigint[], 37, 2132, 'osrm', '[{"distance":36988,"duration":2132}]'::jsonb),
  ('45,48', ARRAY[45,48]::bigint[], 15.7, 1331, 'osrm', '[{"distance":15672,"duration":1331}]'::jsonb),
  ('45,57', ARRAY[45,57]::bigint[], 556.6, 25207, 'osrm', '[{"distance":556571,"duration":25207}]'::jsonb),
  ('51,60', ARRAY[51,60]::bigint[], 329.8, 14873, 'osrm', '[{"distance":329787,"duration":14873}]'::jsonb),
  ('5,51', ARRAY[5,51]::bigint[], 657.8, 30935, 'osrm', '[{"distance":657755,"duration":30935}]'::jsonb),
  ('16,51', ARRAY[16,51]::bigint[], 414.7, 19193, 'osrm', '[{"distance":414722,"duration":19193}]'::jsonb),
  ('51,5', ARRAY[51,5]::bigint[], 658, 30992, 'osrm', '[{"distance":658043,"duration":30992}]'::jsonb),
  ('5,45', ARRAY[5,45]::bigint[], 438.8, 20800, 'osrm', '[{"distance":438756,"duration":20800}]'::jsonb),
  ('5,48', ARRAY[5,48]::bigint[], 416.1, 19578, 'osrm', '[{"distance":416053,"duration":19578}]'::jsonb),
  ('30,5', ARRAY[30,5]::bigint[], 484.6, 23195, 'osrm', '[{"distance":484553,"duration":23195}]'::jsonb),
  ('36,51', ARRAY[36,51]::bigint[], 61.3, 3733, 'osrm', '[{"distance":61264,"duration":3733}]'::jsonb),
  ('45,5', ARRAY[45,5]::bigint[], 430.7, 20694, 'osrm', '[{"distance":430722,"duration":20694}]'::jsonb),
  ('48,5', ARRAY[48,5]::bigint[], 415.9, 19501, 'osrm', '[{"distance":415906,"duration":19501}]'::jsonb),
  ('51,36', ARRAY[51,36]::bigint[], 61.9, 3819, 'osrm', '[{"distance":61876,"duration":3819}]'::jsonb),
  ('57,30', ARRAY[57,30]::bigint[], 511.9, 22620, 'osrm', '[{"distance":511914,"duration":22620}]'::jsonb),
  ('57,36', ARRAY[57,36]::bigint[], 228.6, 10864, 'osrm', '[{"distance":228649,"duration":10864}]'::jsonb),
  ('57,60,30,16,5', ARRAY[57,60,30,16,5]::bigint[], 997.9, 46241, 'osrm', '[{"distance":466735,"duration":20446},{"distance":45555,"duration":2277},{"distance":42808,"duration":2516},{"distance":442758,"duration":21002}]'::jsonb),
  ('57,60,30,16,5,23', ARRAY[57,60,30,16,5,23]::bigint[], 1119, 51842, 'osrm', '[{"distance":466735,"duration":20446},{"distance":45555,"duration":2277},{"distance":42808,"duration":2516},{"distance":442758,"duration":21002},{"distance":121106,"duration":5601}]'::jsonb),
  ('23,5,16,30,60,57', ARRAY[23,5,16,30,60,57]::bigint[], 1118.9, 51835, 'osrm', '[{"distance":121121,"duration":5597},{"distance":442928,"duration":21028},{"distance":42930,"duration":2577},{"distance":45605,"duration":2306},{"distance":466351,"duration":20328}]'::jsonb),
  ('23,5,16', ARRAY[23,5,16]::bigint[], 564, 26624, 'osrm', '[{"distance":121121,"duration":5597},{"distance":442928,"duration":21028}]'::jsonb),
  ('57,60,30,16', ARRAY[57,60,30,16]::bigint[], 555.1, 25239, 'osrm', '[{"distance":466735,"duration":20446},{"distance":45555,"duration":2277},{"distance":42808,"duration":2516}]'::jsonb),
  ('5,48,45,16,29,30,60', ARRAY[5,48,45,16,29,30,60]::bigint[], 530.9, 27220, 'osrm', '[{"distance":415899,"duration":19593},{"distance":16282,"duration":1434},{"distance":8592,"duration":993},{"distance":7893,"duration":752},{"distance":36597,"duration":2143},{"distance":45605,"duration":2306}]'::jsonb)
ON CONFLICT (clave) DO UPDATE
SET secuencia = EXCLUDED.secuencia,
    km = EXCLUDED.km,
    segundos = EXCLUDED.segundos,
    fuente = EXCLUDED.fuente,
    tramos = EXCLUDED.tramos,
    updated_at = now();
