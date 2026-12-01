-- Quita el espejo legacy BEFORE/AFTER que coexistía con el espejo AFTER
-- (hoteles_mirror_to_locacion / locaciones_mirror_to_hotel) y provocaba
-- ERROR 27000 al editar hoteles.direccion en Datos:
-- "tuple to be updated was already modified by an operation triggered by the current command".

drop trigger if exists trigger_sync_hotel_locacion on public.hoteles;
drop trigger if exists trigger_sync_locacion_hotel on public.locaciones;

drop function if exists public.sync_hotel_to_location();
drop function if exists public.sync_location_to_hotel();

-- Asegurar que el espejo canónico AFTER sigue instalado.
drop trigger if exists hoteles_mirror_to_locacion_ai on public.hoteles;
create trigger hoteles_mirror_to_locacion_ai
  after insert or update on public.hoteles
  for each row
  execute function public.hoteles_mirror_to_locacion();

drop trigger if exists locaciones_mirror_to_hotel_au on public.locaciones;
create trigger locaciones_mirror_to_hotel_au
  after update on public.locaciones
  for each row
  execute function public.locaciones_mirror_to_hotel();
