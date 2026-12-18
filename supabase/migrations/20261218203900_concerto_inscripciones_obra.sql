-- Vínculo de la inscripción con una obra del catálogo, como los participantes 2026.
-- Lo asocia solo un editor o admin, sin plazo. No crea repertorio_obras ni bloques de gira.
-- El músico no lo edita: sus textos libres (compositor, obra, duración, enlaces) quedan como los escribió.

alter table public.concerto_inscripciones
  add column if not exists id_obra bigint references public.obras (id) on delete set null;

create index if not exists concerto_inscripciones_obra_idx
  on public.concerto_inscripciones (id_obra);

comment on column public.concerto_inscripciones.id_obra is
  'Obra de catálogo asociada por editor o admin. Null hasta que la vinculen.';

create or replace function public._concerto_inscripcion_json(p_id bigint)
returns jsonb
language sql
stable
set search_path = public
as $func$
  select jsonb_build_object(
    'id', ci.id,
    'id_edicion', ci.id_edicion,
    'edicion_nombre', e.nombre,
    'inscripcion_hasta', e.inscripcion_hasta,
    'id_integrante', ci.id_integrante,
    'nombre', i.nombre,
    'apellido', i.apellido,
    'nombre_preferencia', i.nombre_preferencia,
    'apellido_preferencia', i.apellido_preferencia,
    'instrumento', ins.instrumento,
    'compositor', ci.compositor,
    'obra', ci.obra,
    'duracion_segundos', ci.duracion_segundos,
    'enlace_audio', ci.enlace_audio,
    'enlace_partitura', ci.enlace_partitura,
    'id_obra', ci.id_obra,
    'created_at', ci.created_at,
    'updated_at', ci.updated_at
  )
  from public.concerto_inscripciones ci
  join public.concerto_ediciones e on e.id = ci.id_edicion
  join public.integrantes i on i.id = ci.id_integrante
  left join public.instrumentos ins on ins.id = i.id_instr
  where ci.id = p_id;
$func$;

revoke all on function public._concerto_inscripcion_json(bigint) from public, anon, authenticated;

create or replace function public.concerto_inscripcion_vincular_obra(
  p_id_viewer bigint,
  p_id_inscripcion bigint,
  p_id_obra bigint
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $func$
begin
  if not exists (
    select 1
    from public.integrantes i
    cross join lateral unnest(coalesce(i.rol_sistema, '{}'::text[])) as rol(valor)
    where i.id = p_id_viewer
      and lower(rol.valor) in ('admin', 'editor')
  ) then
    return jsonb_build_object('ok', false, 'error', 'No autorizado para vincular obras.');
  end if;

  if p_id_obra is not null and not exists (select 1 from public.obras o where o.id = p_id_obra) then
    return jsonb_build_object('ok', false, 'error', 'La obra no existe.');
  end if;

  update public.concerto_inscripciones
  set id_obra = p_id_obra
  where id = p_id_inscripcion;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'La inscripción no existe.');
  end if;

  return jsonb_build_object('ok', true, 'error', null, 'inscripcion', public._concerto_inscripcion_json(p_id_inscripcion));
end;
$func$;

comment on function public.concerto_inscripcion_vincular_obra(bigint, bigint, bigint) is
  'Editor o admin asocia (o quita, con null) la obra de catálogo de una inscripción. No depende del cierre de inscripción y no toca updated_at del músico.';

revoke all on function public.concerto_inscripcion_vincular_obra(bigint, bigint, bigint) from public;
grant execute on function public.concerto_inscripcion_vincular_obra(bigint, bigint, bigint) to anon, authenticated;

notify pgrst, 'reload schema';
