-- Modelo unificado: cada inscripción es una fila de concerto_participantes de la edición,
-- todavía sin instancia. Asignarla a un concierto = cargar id_instancia.
-- Reemplaza la tabla concerto_inscripciones (20261218203300 / 20261218203900), que quedó vacía.

-- ---------------------------------------------------------------------------
-- Fuera la tabla separada y sus RPCs
-- ---------------------------------------------------------------------------

do $patch$
declare
  src text;
begin
  src := pg_get_functiondef('public.merge_integrantes(bigint, bigint)'::regprocedure);
  if src not like '%concerto_inscripciones%' then
    return;
  end if;
  src := regexp_replace(
    src,
    '\s*PERFORM public\.merge_integrantes_move_scalar_fk\(''concerto_inscripciones''[^;]*;',
    '',
    'g'
  );
  execute src;
end;
$patch$;

drop function if exists public.concerto_inscripcion_vincular_obra(bigint, bigint, bigint);
drop function if exists public.concerto_inscripciones_listado(bigint, bigint);
drop function if exists public.concerto_inscripcion_eliminar(bigint, bigint);
drop function if exists public.concerto_inscripcion_editar(bigint, bigint, text, text, integer, text, text);
drop function if exists public.concerto_inscripcion_alta(bigint, bigint, text, text, integer, text, text);
drop function if exists public.concerto_mi_inscripcion(bigint, bigint);
drop function if exists public.concerto_inscripcion_ediciones(bigint);
drop function if exists public._concerto_inscripcion_json(bigint);
drop function if exists public._concerto_inscripcion_error(text, text, integer, text, text);

do $drop$
begin
  if exists (select 1 from public.concerto_inscripciones) then
    raise exception 'concerto_inscripciones tiene filas: migralas antes de borrar la tabla.';
  end if;
end;
$drop$;

drop table if exists public.concerto_inscripciones;

-- ---------------------------------------------------------------------------
-- concerto_participantes: edición, propuesta y obra de catálogo
-- ---------------------------------------------------------------------------

alter table public.concerto_participantes
  add column if not exists id_edicion bigint references public.concerto_ediciones (id) on delete cascade,
  add column if not exists propuesta_compositor text,
  add column if not exists propuesta_obra text,
  add column if not exists propuesta_duracion integer,
  add column if not exists propuesta_enlace_audio text,
  add column if not exists propuesta_enlace_partitura text,
  add column if not exists id_inscriptor bigint references public.integrantes (id) on delete set null,
  add column if not exists inscripto_en timestamptz,
  add column if not exists id_obra bigint references public.obras (id) on delete set null;

update public.concerto_participantes p
set id_edicion = i.id_edicion
from public.concerto_instancias i
where i.id = p.id_instancia
  and p.id_edicion is null;

alter table public.concerto_participantes
  alter column id_edicion set not null,
  alter column id_instancia drop not null;

alter table public.concerto_participantes
  add constraint concerto_participantes_propuesta_duracion_check
    check (propuesta_duracion is null or propuesta_duracion between 1 and 14400);

create index if not exists concerto_participantes_edicion_idx
  on public.concerto_participantes (id_edicion);

create unique index if not exists concerto_participantes_una_propuesta_por_edicion
  on public.concerto_participantes (id_edicion, id_inscriptor)
  where id_inscriptor is not null;

comment on column public.concerto_participantes.id_instancia is
  'Instancia (concierto) asignada. Null: inscripto todavía sin asignar; no entra en boleta, promedios, ranking ni bloque de gira.';
comment on column public.concerto_participantes.id_edicion is
  'Edición del participante. Si hay id_instancia, coincide con la edición de esa instancia.';
comment on column public.concerto_participantes.id_inscriptor is
  'Integrante que se autoinscribió. Null para filas cargadas por editor. Una propuesta por persona y edición.';
comment on column public.concerto_participantes.id_obra is
  'Obra de catálogo vinculada por editor mientras no hay repertorio_obras. La obra efectiva es la de id_repertorio_obra si existe.';

create or replace function public.concerto_participantes_edicion_consistente()
returns trigger
language plpgsql
set search_path = public
as $func$
declare
  v_edicion bigint;
begin
  if new.id_instancia is null then
    if new.id_edicion is null then
      raise exception 'El participante necesita una edición.';
    end if;
    return new;
  end if;
  select i.id_edicion into v_edicion
  from public.concerto_instancias i
  where i.id = new.id_instancia;
  if new.id_edicion is null then
    new.id_edicion := v_edicion;
  elsif new.id_edicion is distinct from v_edicion then
    raise exception 'La instancia pertenece a otra edición.';
  end if;
  return new;
end;
$func$;

revoke all on function public.concerto_participantes_edicion_consistente() from public, anon, authenticated;

drop trigger if exists concerto_participantes_edicion on public.concerto_participantes;
create trigger concerto_participantes_edicion
  before insert or update of id_instancia, id_edicion
  on public.concerto_participantes
  for each row
  execute function public.concerto_participantes_edicion_consistente();

-- Al fusionar fichas, la propuesta sigue a la persona que queda; si ambas tenían en la misma edición,
-- la del origen queda como fila de editor (sin inscriptor) para no perder votos ni repertorio.
do $patch$
declare
  src text;
  marker text := 'DELETE FROM public.integrantes WHERE id = p_source_id;';
  moved text := $sql$UPDATE public.concerto_participantes s SET id_inscriptor = NULL
    WHERE s.id_inscriptor = p_source_id
      AND EXISTS (SELECT 1 FROM public.concerto_participantes t WHERE t.id_inscriptor = p_target_id AND t.id_edicion = s.id_edicion);
  UPDATE public.concerto_participantes SET id_inscriptor = p_target_id WHERE id_inscriptor = p_source_id;
  DELETE FROM public.integrantes WHERE id = p_source_id;$sql$;
begin
  src := pg_get_functiondef('public.merge_integrantes(bigint, bigint)'::regprocedure);
  if src like '%id_inscriptor%' then
    return;
  end if;
  if position(marker in src) = 0 then
    raise exception 'merge_integrantes: no se encontró el DELETE final del integrante';
  end if;
  src := replace(src, marker, moved);
  execute src;
end;
$patch$;

-- ---------------------------------------------------------------------------
-- Helpers internos
-- ---------------------------------------------------------------------------

create or replace function public._concerto_es_staff(p_id bigint)
returns boolean
language sql
stable
set search_path = public
as $func$
  select exists (
    select 1
    from public.integrantes i
    cross join lateral unnest(coalesce(i.rol_sistema, '{}'::text[])) as rol(valor)
    where i.id = p_id and lower(rol.valor) in ('admin', 'editor')
  );
$func$;

create or replace function public._concerto_propuesta_error(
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

create or replace function public._concerto_participante_json(p_id bigint)
returns jsonb
language sql
stable
set search_path = public
as $func$
  select jsonb_build_object(
    'id', p.id,
    'id_edicion', p.id_edicion,
    'edicion_nombre', e.nombre,
    'inscripcion_hasta', e.inscripcion_hasta,
    'id_instancia', p.id_instancia,
    'instancia_titulo', ins.titulo,
    'id_inscriptor', p.id_inscriptor,
    'inscripto_en', p.inscripto_en,
    'propuesta_compositor', p.propuesta_compositor,
    'propuesta_obra', p.propuesta_obra,
    'propuesta_duracion', p.propuesta_duracion,
    'propuesta_enlace_audio', p.propuesta_enlace_audio,
    'propuesta_enlace_partitura', p.propuesta_enlace_partitura,
    'id_obra', p.id_obra,
    'id_repertorio_obra', p.id_repertorio_obra,
    'id_obra_efectiva', coalesce(ro.id_obra, p.id_obra),
    'orden', p.orden,
    'integrantes', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', i.id,
          'nombre', i.nombre,
          'apellido', i.apellido,
          'nombre_preferencia', i.nombre_preferencia,
          'apellido_preferencia', i.apellido_preferencia,
          'instrumentos', case when instr.id is null then null
                               else jsonb_build_object('instrumento', instr.instrumento) end
        )
        order by i.id
      )
      from public.concerto_participante_integrantes pi
      join public.integrantes i on i.id = pi.id_integrante
      left join public.instrumentos instr on instr.id = i.id_instr
      where pi.id_participante = p.id
    ), '[]'::jsonb)
  )
  from public.concerto_participantes p
  join public.concerto_ediciones e on e.id = p.id_edicion
  left join public.concerto_instancias ins on ins.id = p.id_instancia
  left join public.repertorio_obras ro on ro.id = p.id_repertorio_obra
  where p.id = p_id;
$func$;

revoke all on function public._concerto_es_staff(bigint) from public, anon, authenticated;
revoke all on function public._concerto_propuesta_error(text, text, integer, text, text) from public, anon, authenticated;
revoke all on function public._concerto_participante_json(bigint) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- RPCs del músico
-- ---------------------------------------------------------------------------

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
      select 1 from public.concerto_participantes p
      where p.id_edicion = e.id and p.id_inscriptor = p_id_integrante
    )
  from public.concerto_ediciones e
  where e.inscripcion_hasta is not null
    and (
      public._concerto_inscripcion_abierta(e.inscripcion_hasta)
      or (
        now() between e.visible_desde and e.visible_hasta
        and exists (
          select 1 from public.concerto_participantes p
          where p.id_edicion = e.id and p.id_inscriptor = p_id_integrante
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
  select p.id into v_id
  from public.concerto_participantes p
  where p.id_edicion = p_id_edicion and p.id_inscriptor = p_id_integrante;
  if v_id is null then
    return null;
  end if;
  return public._concerto_participante_json(v_id);
end;
$func$;

create or replace function public.concerto_inscripcion_alta(
  p_id_integrante bigint,
  p_id_edicion bigint,
  p_compositor text,
  p_obra text,
  p_duracion integer,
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
  v_msg_dup text := 'Ya tenés una propuesta en esta edición. Editala en lugar de cargar otra.';
begin
  if not public._concerto_inscripcion_integrante_ok(p_id_integrante) then
    return jsonb_build_object('ok', false, 'error', 'No estás habilitado para inscribirte.');
  end if;

  select e.inscripcion_hasta into v_hasta
  from public.concerto_ediciones e
  where e.id = p_id_edicion
  for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'La edición no existe.');
  end if;
  if not public._concerto_inscripcion_abierta(v_hasta) then
    return jsonb_build_object('ok', false, 'error', 'La inscripción está cerrada.');
  end if;

  if exists (
    select 1 from public.concerto_participantes p
    where p.id_edicion = p_id_edicion and p.id_inscriptor = p_id_integrante
  ) then
    return jsonb_build_object('ok', false, 'error', v_msg_dup);
  end if;

  v_error := public._concerto_propuesta_error(p_compositor, p_obra, p_duracion, p_enlace_audio, p_enlace_partitura);
  if v_error is not null then
    return jsonb_build_object('ok', false, 'error', v_error);
  end if;

  insert into public.concerto_participantes (
    id_edicion, id_instancia, orden, observaciones,
    propuesta_compositor, propuesta_obra, propuesta_duracion,
    propuesta_enlace_audio, propuesta_enlace_partitura,
    id_inscriptor, inscripto_en
  ) values (
    p_id_edicion, null, 0, '',
    btrim(p_compositor), btrim(p_obra), p_duracion,
    btrim(p_enlace_audio), btrim(p_enlace_partitura),
    p_id_integrante, now()
  )
  returning id into v_id;

  insert into public.concerto_participante_integrantes (id_participante, id_integrante)
  values (v_id, p_id_integrante);

  return jsonb_build_object('ok', true, 'error', null, 'participante', public._concerto_participante_json(v_id));
exception
  when unique_violation then
    return jsonb_build_object('ok', false, 'error', v_msg_dup);
  when check_violation then
    return jsonb_build_object('ok', false, 'error', 'Revisá los datos de la propuesta.');
end;
$func$;

create or replace function public.concerto_inscripcion_editar(
  p_id_integrante bigint,
  p_id_participante bigint,
  p_compositor text,
  p_obra text,
  p_duracion integer,
  p_enlace_audio text,
  p_enlace_partitura text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $func$
declare
  v_row public.concerto_participantes;
  v_hasta timestamptz;
  v_error text;
begin
  select * into v_row
  from public.concerto_participantes p
  where p.id = p_id_participante
  for update;
  if not found or v_row.id_inscriptor is distinct from p_id_integrante then
    return jsonb_build_object('ok', false, 'error', 'La propuesta no existe o no es tuya.');
  end if;
  if v_row.id_instancia is not null then
    return jsonb_build_object('ok', false, 'error', 'Tu propuesta ya está asignada a un concierto y no se puede modificar.');
  end if;

  select e.inscripcion_hasta into v_hasta
  from public.concerto_ediciones e
  where e.id = v_row.id_edicion;
  if not public._concerto_inscripcion_abierta(v_hasta) then
    return jsonb_build_object('ok', false, 'error', 'La inscripción está cerrada.');
  end if;

  v_error := public._concerto_propuesta_error(p_compositor, p_obra, p_duracion, p_enlace_audio, p_enlace_partitura);
  if v_error is not null then
    return jsonb_build_object('ok', false, 'error', v_error);
  end if;

  update public.concerto_participantes
  set propuesta_compositor = btrim(p_compositor),
      propuesta_obra = btrim(p_obra),
      propuesta_duracion = p_duracion,
      propuesta_enlace_audio = btrim(p_enlace_audio),
      propuesta_enlace_partitura = btrim(p_enlace_partitura)
  where id = v_row.id;

  return jsonb_build_object('ok', true, 'error', null, 'participante', public._concerto_participante_json(v_row.id));
exception
  when check_violation then
    return jsonb_build_object('ok', false, 'error', 'Revisá los datos de la propuesta.');
end;
$func$;

create or replace function public.concerto_inscripcion_eliminar(
  p_id_integrante bigint,
  p_id_participante bigint
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $func$
declare
  v_row public.concerto_participantes;
  v_hasta timestamptz;
  v_json jsonb;
begin
  select * into v_row
  from public.concerto_participantes p
  where p.id = p_id_participante
  for update;
  if not found or v_row.id_inscriptor is distinct from p_id_integrante then
    return jsonb_build_object('ok', false, 'error', 'La propuesta no existe o no es tuya.');
  end if;
  if v_row.id_instancia is not null then
    return jsonb_build_object('ok', false, 'error', 'Tu propuesta ya está asignada a un concierto y no se puede eliminar.');
  end if;

  select e.inscripcion_hasta into v_hasta
  from public.concerto_ediciones e
  where e.id = v_row.id_edicion;
  if not public._concerto_inscripcion_abierta(v_hasta) then
    return jsonb_build_object('ok', false, 'error', 'La inscripción está cerrada.');
  end if;

  v_json := public._concerto_participante_json(v_row.id);
  delete from public.concerto_participante_integrantes where id_participante = v_row.id;
  delete from public.concerto_participantes where id = v_row.id;

  return jsonb_build_object('ok', true, 'error', null, 'participante', v_json);
end;
$func$;

-- ---------------------------------------------------------------------------
-- RPCs de editor / admin
-- ---------------------------------------------------------------------------

-- Inscriptos de la edición: autoinscriptos (asignados o no) y filas de editor todavía sin instancia.
create or replace function public.concerto_inscripciones_listado(p_id_viewer bigint, p_id_edicion bigint)
returns setof jsonb
language plpgsql
stable
security definer
set search_path = public
as $func$
begin
  if not public._concerto_es_staff(p_id_viewer) then
    raise exception 'No autorizado para ver las inscripciones.' using errcode = '42501';
  end if;
  return query
  select public._concerto_participante_json(p.id)
  from public.concerto_participantes p
  where p.id_edicion = p_id_edicion
    and (p.id_inscriptor is not null or p.id_instancia is null)
  order by p.inscripto_en nulls last, p.id;
end;
$func$;

create or replace function public.concerto_participante_vincular_obra(
  p_id_viewer bigint,
  p_id_participante bigint,
  p_id_obra bigint
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $func$
begin
  if not public._concerto_es_staff(p_id_viewer) then
    return jsonb_build_object('ok', false, 'error', 'No autorizado para vincular obras.');
  end if;
  if p_id_obra is not null and not exists (select 1 from public.obras o where o.id = p_id_obra) then
    return jsonb_build_object('ok', false, 'error', 'La obra no existe.');
  end if;
  update public.concerto_participantes
  set id_obra = p_id_obra
  where id = p_id_participante;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'El participante no existe.');
  end if;
  return jsonb_build_object('ok', true, 'error', null, 'participante', public._concerto_participante_json(p_id_participante));
end;
$func$;

-- Asignar (o quitar, con null) la instancia. Al quitar, la obra de repertorio pasa a id_obra y la fila del
-- bloque queda huérfana: la reconciliación del cliente la borra junto con los atajos de Drive.
create or replace function public.concerto_participante_asignar_instancia(
  p_id_viewer bigint,
  p_id_participante bigint,
  p_id_instancia bigint
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $func$
declare
  v_row public.concerto_participantes;
  v_inst public.concerto_instancias;
  v_orden integer;
begin
  if not public._concerto_es_staff(p_id_viewer) then
    return jsonb_build_object('ok', false, 'error', 'No autorizado para asignar instancias.');
  end if;

  select * into v_row from public.concerto_participantes where id = p_id_participante for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'El participante no existe.');
  end if;

  if p_id_instancia is null then
    if v_row.id_instancia is null then
      return jsonb_build_object('ok', true, 'error', null, 'participante', public._concerto_participante_json(v_row.id));
    end if;
    if exists (select 1 from public.concerto_votos v where v.id_participante = v_row.id) then
      return jsonb_build_object('ok', false, 'error', 'Ya tiene puntajes en esa instancia; no se puede quitar.');
    end if;
    update public.concerto_participantes p
    set id_obra = coalesce((select ro.id_obra from public.repertorio_obras ro where ro.id = p.id_repertorio_obra), p.id_obra),
        id_instancia = null,
        id_repertorio_obra = null,
        orden = 0
    where p.id = v_row.id;
    return jsonb_build_object(
      'ok', true, 'error', null,
      'id_gira_anterior', (select i.id_gira from public.concerto_instancias i where i.id = v_row.id_instancia),
      'participante', public._concerto_participante_json(v_row.id)
    );
  end if;

  select * into v_inst from public.concerto_instancias where id = p_id_instancia;
  if not found or v_inst.id_edicion is distinct from v_row.id_edicion then
    return jsonb_build_object('ok', false, 'error', 'La instancia no es de esta edición.');
  end if;
  if v_row.id_instancia is not null then
    return jsonb_build_object('ok', false, 'error', 'Ya está asignado a una instancia. Usá «Mover» desde la instancia.');
  end if;

  select coalesce(max(p.orden), 0) + 1 into v_orden
  from public.concerto_participantes p
  where p.id_instancia = p_id_instancia;

  update public.concerto_participantes
  set id_instancia = p_id_instancia,
      orden = v_orden
  where id = v_row.id;

  return jsonb_build_object('ok', true, 'error', null, 'participante', public._concerto_participante_json(v_row.id));
end;
$func$;

revoke all on function public.concerto_inscripcion_ediciones(bigint) from public;
revoke all on function public.concerto_mi_inscripcion(bigint, bigint) from public;
revoke all on function public.concerto_inscripcion_alta(bigint, bigint, text, text, integer, text, text) from public;
revoke all on function public.concerto_inscripcion_editar(bigint, bigint, text, text, integer, text, text) from public;
revoke all on function public.concerto_inscripcion_eliminar(bigint, bigint) from public;
revoke all on function public.concerto_inscripciones_listado(bigint, bigint) from public;
revoke all on function public.concerto_participante_vincular_obra(bigint, bigint, bigint) from public;
revoke all on function public.concerto_participante_asignar_instancia(bigint, bigint, bigint) from public;

grant execute on function public.concerto_inscripcion_ediciones(bigint) to anon, authenticated;
grant execute on function public.concerto_mi_inscripcion(bigint, bigint) to anon, authenticated;
grant execute on function public.concerto_inscripcion_alta(bigint, bigint, text, text, integer, text, text) to anon, authenticated;
grant execute on function public.concerto_inscripcion_editar(bigint, bigint, text, text, integer, text, text) to anon, authenticated;
grant execute on function public.concerto_inscripcion_eliminar(bigint, bigint) to anon, authenticated;
grant execute on function public.concerto_inscripciones_listado(bigint, bigint) to anon, authenticated;
grant execute on function public.concerto_participante_vincular_obra(bigint, bigint, bigint) to anon, authenticated;
grant execute on function public.concerto_participante_asignar_instancia(bigint, bigint, bigint) to anon, authenticated;

notify pgrst, 'reload schema';
