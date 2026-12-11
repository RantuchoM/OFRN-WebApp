-- Ciclo de Cámara I 2027: todas las ventanas (por ensamble) terminan el 2027-05-09.
-- Solo se toca fecha_hasta de los programas "Ciclo de Cámara I — <ENSAMBLE>" de 2027.
-- No se modifica fecha_desde ni conciertos/eventos.
-- (El sync de Sheets `sync-conciertos-sheet` solo lee eventos y escribe en Google Sheets;
--  no escribe programas.fecha_hasta, por lo que no pisa este valor.)

UPDATE public.programas
SET fecha_hasta = DATE '2027-05-09'
WHERE nombre_gira LIKE 'Ciclo de Cámara I — %'
  AND fecha_desde >= DATE '2027-01-01'
  AND fecha_desde <  DATE '2028-01-01'
  AND fecha_hasta IS DISTINCT FROM DATE '2027-05-09';
