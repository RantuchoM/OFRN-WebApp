-- Carga anual 2027: mail general enviado el viernes 2026-12-04.
-- No hay columna de fecha; el gate de la app es notificacion_inicial_enviada.
UPDATE public.programas
SET notificacion_inicial_enviada = true
WHERE EXTRACT(YEAR FROM fecha_desde) = 2027
  AND notificacion_inicial_enviada IS DISTINCT FROM true;
