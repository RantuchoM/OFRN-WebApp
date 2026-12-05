-- Vincula una ejecución de programa (`repertorio_obras`) con el participante
-- ganador del Concerto Competition que la originó.
-- `concerto_participantes.id_repertorio_obra` sigue apuntando a la fila del
-- bloque «Concerto Competition» de la gira de audición; esta columna apunta
-- a la fila de la gira de concierto (ejecución).

alter table public.repertorio_obras
  add column if not exists id_concerto_participante bigint
    references public.concerto_participantes (id)
    on delete set null;

comment on column public.repertorio_obras.id_concerto_participante is
  'Participante del Concerto Competition cuya ejecución de concierto es esta fila. Null si la obra no viene de un ganador del concurso.';

create index if not exists repertorio_obras_concerto_participante_idx
  on public.repertorio_obras (id_concerto_participante)
  where id_concerto_participante is not null;

-- Un ganador → a lo sumo una ejecución programada (por ahora).
create unique index if not exists repertorio_obras_concerto_participante_uidx
  on public.repertorio_obras (id_concerto_participante)
  where id_concerto_participante is not null;

-- Semilla: top 5 Concerto Competition 2026 → repertorio de giras 2027.
-- participante 1 Montoya → Horizontes (ro 754, obra 3649)
-- participante 8 Diaz → Ecos del alma (ro 762, obra 2550)
-- participante 3 Saltrón → El fuego… (ro 764, obra 3645)
-- participante 4 Ibañez → Donde habita… (ro 768, obra 3647)
-- participante 14 Rodriguez → Música para el Encuentro (ro 785, obra 3592)

update public.repertorio_obras
set
  id_concerto_participante = v.participante_id,
  ids_solistas = array[v.id_integrante]::bigint[]
from (
  values
    (754::bigint, 1::bigint, 1767967586835::bigint),
    (762::bigint, 8::bigint, 1767967586860::bigint),
    (764::bigint, 3::bigint, 1767967586854::bigint),
    (768::bigint, 4::bigint, 1767967586852::bigint),
    (785::bigint, 14::bigint, 2325804::bigint)
) as v(repertorio_obra_id, participante_id, id_integrante)
where repertorio_obras.id = v.repertorio_obra_id
  and exists (
    select 1
    from public.concerto_participantes cp
    where cp.id = v.participante_id
  );
