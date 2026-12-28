-- Consolida lecturas legado PROGRAMA en GIRA, conservando la marca mas reciente.
INSERT INTO public.comentarios_lecturas (user_id, entidad_tipo, entidad_id, last_read_at)
SELECT user_id, 'GIRA', entidad_id, last_read_at
FROM public.comentarios_lecturas
WHERE entidad_tipo = 'PROGRAMA'
ON CONFLICT (user_id, entidad_tipo, entidad_id)
DO UPDATE SET last_read_at = GREATEST(
  public.comentarios_lecturas.last_read_at,
  EXCLUDED.last_read_at
);

DELETE FROM public.comentarios_lecturas
WHERE entidad_tipo = 'PROGRAMA';
