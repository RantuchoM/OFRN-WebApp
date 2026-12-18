-- Inscripción a Concerto Competition: una propuesta previa por integrante y edición.
-- No son participantes de una instancia (`concerto_participantes`).
-- La tabla no tiene privilegios para anon/authenticated: todo pasa por funciones security definer.
-- El cierre vive en `concerto_ediciones.inscripcion_hasta` y cuenta el minuto completo (23:59 inclusive).

alter table public.concerto_ediciones
  add column if not exists inscripcion_hasta timestamptz;

comment on column public.concerto_ediciones.inscripcion_hasta is
  'Cierre de la inscripción (hora Argentina). Null: la edición no abre inscripción. El minuto indicado cuenta completo.';

create table public.concerto_inscripciones (
  id bigint generated always as identity primary key,
  id_edicion bigint not null references public.concerto_ediciones (id) on delete cascade,
  id_integrante bigint not null references public.integrantes (id) on delete cascade,
  compositor text not null check (length(btrim(compositor)) between 1 and 200),
  obra text not null check (length(btrim(obra)) between 1 and 500),
  duracion_segundos integer not null check (duracion_segundos between 1 and 14400),
  enlace_audio text not null check (length(enlace_audio) <= 1000),
  enlace_partitura text not null check (length(enlace_partitura) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint concerto_inscripciones_una_por_edicion unique (id_edicion, id_integrante)
);

create index concerto_inscripciones_integrante_idx
  on public.concerto_inscripciones (id_integrante);

comment on table public.concerto_inscripciones is
  'Propuesta de obra para una edición de Concerto Competition. Una por integrante y edición. Solo se lee y escribe por RPC.';

alter table public.concerto_inscripciones enable row level security;
revoke all on table public.concerto_inscripciones from public, anon, authenticated;
revoke all on sequence public.concerto_inscripciones_id_seq from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Helpers internos
-- ---------------------------------------------------------------------------

create or replace function public._concerto_inscripcion_abierta(p_hasta timestamptz)
returns boolean
language sql
stable
set search_path = public
as $func$
  select p_hasta is not null
     and now() < date_trunc('minute', p_hasta) + interval '1 minute';
$func$;

create or replace function public._concerto_inscripcion_integrante_ok(p_id bigint)
returns boolean
language sql
stable
set search_path = public
as $func$
  select exists (
    select 1 from public.integrantes i
    where i.id = p_id and i.es_simulacion is not true
  );
$func$;

create or replace function public._concerto_inscripcion_error(
  p_compositor text,
  p_obra text,
  p_duracion integer,
  p_audio text,
  p_partitura text
)
returns text
language plpgsql
immutable
set search_path = public
as $func$
declare
  v_url text := '^https?://[^\s/$.?#][^\s]*$';
begin
  if length(btrim(coalesce(p_compositor, ''))) = 0 then return 'Indicá el compositor.'; end if;
  if length(btrim(p_compositor)) > 200 then return 'El compositor es demasiado largo.'; end if;
  if length(btrim(coalesce(p_obra, ''))) = 0 then return 'Indicá la obra.'; end if;
  if length(btrim(p_obra)) > 500 then return 'La obra es demasiado larga.'; end if;
  if p_duracion is null or p_duracion < 1 or p_duracion > 14400 then
    return 'Indicá una duración válida.';
  end if;
  if btrim(coalesce(p_audio, '')) !~* v_url or length(p_audio) > 1000 then
    return 'El enlace de audio no es una URL válida.';
  end if;
  if btrim(coalesce(p_partitura, '')) !~* v_url or length(p_partitura) > 1000 then
    return 'El enlace de Drive o IMSLP no es una URL válida.';
  end if;
  return null;
end;
$func$;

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
    'created_at', ci.created_at,
    'updated_at', ci.updated_at
  )
  from public.concerto_inscripciones ci
  join public.concerto_ediciones e on e.id = ci.id_edicion
  join public.integrantes i on i.id = ci.id_integrante
  left join public.instrumentos ins on ins.id = i.id_instr
  where ci.id = p_id;
$func$;

revoke all on function public._concerto_inscripcion_abierta(timestamptz) from public, anon, authenticated;
revoke all on function public._concerto_inscripcion_integrante_ok(bigint) from public, anon, authenticated;
revoke all on function public._concerto_inscripcion_error(text, text, integer, text, text) from public, anon, authenticated;
revoke all on function public._concerto_inscripcion_json(bigint) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- RPCs
-- ---------------------------------------------------------------------------

-- Ediciones con inscripción para este integrante: abiertas, o con propuesta suya mientras la edición es visible.
create or replace function public.concerto_inscripcion_ediciones(p_id_integrante bigint)
returns table (id_edicion bigint, abierta boolean, tiene_propuesta boolean)
language plpgsql
stable
security definer
set search_path = public
as $func$
#variable_conflict use_column
begin
  if not public._concerto_inscripcion_integrante_ok(p_id_integrante) then
    return;
  end if;
  return query
  select
    e.id,
    public._concerto_inscripcion_abierta(e.inscripcion_hasta),
    exists (
      select 1 from public.concerto_inscripciones ci
      where ci.id_edicion = e.id and ci.id_integrante = p_id_integrante
    )
  from public.concerto_ediciones e
  where e.inscripcion_hasta is not null
    and (
      public._concerto_inscripcion_abierta(e.inscripcion_hasta)
      or (
        now() between e.visible_desde and e.visible_hasta
        and exists (
          select 1 from public.concerto_inscripciones ci
          where ci.id_edicion = e.id and ci.id_integrante = p_id_integrante
        )
      )
    );
end;
$func$;

create or replace function public.concerto_mi_inscripcion(p_id_integrante bigint, p_id_edicion bigint)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $func$
declare
  v_id bigint;
begin
  if not public._concerto_inscripcion_integrante_ok(p_id_integrante) then
    return null;
  end if;
  select ci.id into v_id
  from public.concerto_inscripciones ci
  where ci.id_edicion = p_id_edicion and ci.id_integrante = p_id_integrante;
  if v_id is null then
    return null;
  end if;
  return public._concerto_inscripcion_json(v_id);
end;
$func$;

create or replace function public.concerto_inscripcion_alta(
  p_id_integrante bigint,
  p_id_edicion bigint,
  p_compositor text,
  p_obra text,
  p_duracion_segundos integer,
  p_enlace_audio text,
  p_enlace_partitura text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $func$
declare
  v_hasta timestamptz;
  v_error text;
  v_id bigint;
begin
  if not public._concerto_inscripcion_integrante_ok(p_id_integrante) then
    return jsonb_build_object('ok', false, 'error', 'No estás habilitado para inscribirte.');
  end if;

  select e.inscripcion_hasta into v_hasta
  from public.concerto_ediciones e
  where e.id = p_id_edicion;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'La edición no existe.');
  end if;
  if not public._concerto_inscripcion_abierta(v_hasta) then
    return jsonb_build_object('ok', false, 'error', 'La inscripción está cerrada.');
  end if;

  if exists (
    select 1 from public.concerto_inscripciones ci
    where ci.id_edicion = p_id_edicion and ci.id_integrante = p_id_integrante
  ) then
    return jsonb_build_object(
      'ok', false,
      'error', 'Ya tenés una propuesta en esta edición. Editala en lugar de cargar otra.'
    );
  end if;

  v_error := public._concerto_inscripcion_error(
    p_compositor, p_obra, p_duracion_segundos, p_enlace_audio, p_enlace_partitura
  );
  if v_error is not null then
    return jsonb_build_object('ok', false, 'error', v_error);
  end if;

  insert into public.concerto_inscripciones (
    id_edicion, id_integrante, compositor, obra, duracion_segundos, enlace_audio, enlace_partitura
  ) values (
    p_id_edicion, p_id_integrante, btrim(p_compositor), btrim(p_obra), p_duracion_segundos,
    btrim(p_enlace_audio), btrim(p_enlace_partitura)
  )
  returning id into v_id;

  return jsonb_build_object('ok', true, 'error', null, 'inscripcion', public._concerto_inscripcion_json(v_id));
exception
  when unique_violation then
    return jsonb_build_object(
      'ok', false,
      'error', 'Ya tenés una propuesta en esta edición. Editala en lugar de cargar otra.'
    );
  when check_violation then
    return jsonb_build_object('ok', false, 'error', 'Revisá los datos de la propuesta.');
end;
$func$;

create or replace function public.concerto_inscripcion_editar(
  p_id_integrante bigint,
  p_id_inscripcion bigint,
  p_compositor text,
  p_obra text,
  p_duracion_segundos integer,
  p_enlace_audio text,
  p_enlace_partitura text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $func$
declare
  v_row public.concerto_inscripciones;
  v_hasta timestamptz;
  v_error text;
begin
  select * into v_row
  from public.concerto_inscripciones ci
  where ci.id = p_id_inscripcion
  for update;
  if not found or v_row.id_integrante is distinct from p_id_integrante then
    return jsonb_build_object('ok', false, 'error', 'La propuesta no existe o no es tuya.');
  end if;

  select e.inscripcion_hasta into v_hasta
  from public.concerto_ediciones e
  where e.id = v_row.id_edicion;
  if not public._concerto_inscripcion_abierta(v_hasta) then
    return jsonb_build_object('ok', false, 'error', 'La inscripción está cerrada.');
  end if;

  v_error := public._concerto_inscripcion_error(
    p_compositor, p_obra, p_duracion_segundos, p_enlace_audio, p_enlace_partitura
  );
  if v_error is not null then
    return jsonb_build_object('ok', false, 'error', v_error);
  end if;

  update public.concerto_inscripciones
  set compositor = btrim(p_compositor),
      obra = btrim(p_obra),
      duracion_segundos = p_duracion_segundos,
      enlace_audio = btrim(p_enlace_audio),
      enlace_partitura = btrim(p_enlace_partitura),
      updated_at = now()
  where id = v_row.id;

  return jsonb_build_object('ok', true, 'error', null, 'inscripcion', public._concerto_inscripcion_json(v_row.id));
exception
  when check_violation then
    return jsonb_build_object('ok', false, 'error', 'Revisá los datos de la propuesta.');
end;
$func$;

create or replace function public.concerto_inscripcion_eliminar(
  p_id_integrante bigint,
  p_id_inscripcion bigint
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $func$
declare
  v_row public.concerto_inscripciones;
  v_hasta timestamptz;
  v_json jsonb;
begin
  select * into v_row
  from public.concerto_inscripciones ci
  where ci.id = p_id_inscripcion
  for update;
  if not found or v_row.id_integrante is distinct from p_id_integrante then
    return jsonb_build_object('ok', false, 'error', 'La propuesta no existe o no es tuya.');
  end if;

  select e.inscripcion_hasta into v_hasta
  from public.concerto_ediciones e
  where e.id = v_row.id_edicion;
  if not public._concerto_inscripcion_abierta(v_hasta) then
    return jsonb_build_object('ok', false, 'error', 'La inscripción está cerrada.');
  end if;

  v_json := public._concerto_inscripcion_json(v_row.id);
  delete from public.concerto_inscripciones where id = v_row.id;

  return jsonb_build_object('ok', true, 'error', null, 'inscripcion', v_json);
end;
$func$;

create or replace function public.concerto_inscripciones_listado(p_id_viewer bigint, p_id_edicion bigint)
returns setof jsonb
language plpgsql
stable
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
    raise exception 'No autorizado para ver las inscripciones.'
      using errcode = '42501';
  end if;

  return query
  select public._concerto_inscripcion_json(ci.id)
  from public.concerto_inscripciones ci
  join public.integrantes i on i.id = ci.id_integrante
  where ci.id_edicion = p_id_edicion
  order by
    lower(coalesce(nullif(btrim(i.apellido_preferencia), ''), i.apellido, '')),
    lower(coalesce(nullif(btrim(i.nombre_preferencia), ''), i.nombre, '')),
    ci.id;
end;
$func$;

revoke all on function public.concerto_inscripcion_ediciones(bigint) from public;
revoke all on function public.concerto_mi_inscripcion(bigint, bigint) from public;
revoke all on function public.concerto_inscripcion_alta(bigint, bigint, text, text, integer, text, text) from public;
revoke all on function public.concerto_inscripcion_editar(bigint, bigint, text, text, integer, text, text) from public;
revoke all on function public.concerto_inscripcion_eliminar(bigint, bigint) from public;
revoke all on function public.concerto_inscripciones_listado(bigint, bigint) from public;

grant execute on function public.concerto_inscripcion_ediciones(bigint) to anon, authenticated;
grant execute on function public.concerto_mi_inscripcion(bigint, bigint) to anon, authenticated;
grant execute on function public.concerto_inscripcion_alta(bigint, bigint, text, text, integer, text, text) to anon, authenticated;
grant execute on function public.concerto_inscripcion_editar(bigint, bigint, text, text, integer, text, text) to anon, authenticated;
grant execute on function public.concerto_inscripcion_eliminar(bigint, bigint) to anon, authenticated;
grant execute on function public.concerto_inscripciones_listado(bigint, bigint) to anon, authenticated;

-- Al fusionar fichas, la propuesta sigue a la persona que queda (si ambas tenían, queda la del destino).
do $patch$
declare
  src text;
  marker text := 'DELETE FROM public.integrantes WHERE id = p_source_id;';
  moved text := $sql$PERFORM public.merge_integrantes_move_scalar_fk('concerto_inscripciones', 'id_integrante', p_source_id, p_target_id, ARRAY['id_edicion']);
  DELETE FROM public.integrantes WHERE id = p_source_id;$sql$;
begin
  src := pg_get_functiondef('public.merge_integrantes(bigint, bigint)'::regprocedure);
  if src like '%concerto_inscripciones%' then
    return;
  end if;
  if position(marker in src) = 0 then
    raise exception 'merge_integrantes: no se encontró el DELETE final del integrante';
  end if;
  src := replace(src, marker, moved);
  execute src;
end;
$patch$;

-- Edición 2027/2028, sin instancias: visible e inscripción abiertas desde hoy hasta el 29/03/2027 23:59 (-03).
insert into public.concerto_ediciones (nombre, visible_desde, visible_hasta, inscripcion_hasta)
select
  'Concerto Competition 2027/2028',
  '2026-12-18 00:00:00-03'::timestamptz,
  '2027-03-29 23:59:00-03'::timestamptz,
  '2027-03-29 23:59:00-03'::timestamptz
where not exists (
  select 1 from public.concerto_ediciones where nombre = 'Concerto Competition 2027/2028'
);

notify pgrst, 'reload schema';
