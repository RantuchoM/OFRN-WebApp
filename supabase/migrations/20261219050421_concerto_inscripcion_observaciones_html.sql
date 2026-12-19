-- Otras observaciones de la inscripción: HTML enriquecido (Quill).
-- El texto visible sigue limitado; el HTML puede ser más largo por las marcas.

create or replace function public._concerto_html_plano(p_html text)
returns text
language sql
immutable
set search_path = public
as $func$
  select nullif(
    btrim(
      regexp_replace(
        regexp_replace(coalesce(p_html, ''), '<[^>]+>', ' ', 'g'),
        '\s+',
        ' ',
        'g'
      )
    ),
    ''
  );
$func$;

create or replace function public._concerto_propuesta_error(
  p_compositor text,
  p_obra text,
  p_duracion integer,
  p_audio text,
  p_partitura text,
  p_fragmento_orquesta text,
  p_fragmento_solista text,
  p_observaciones text,
  p_borrador boolean
)
returns text
language plpgsql
immutable
set search_path = public
as $func$
declare
  v_url text := '^https?://[^\s/$.?#][^\s]*$';
  v_compositor text := public._concerto_texto_limpio(p_compositor);
  v_obra text := public._concerto_texto_limpio(p_obra);
  v_audio text := public._concerto_texto_limpio(p_audio);
  v_partitura text := public._concerto_texto_limpio(p_partitura);
  v_orquesta text := public._concerto_texto_limpio(p_fragmento_orquesta);
  v_solista text := public._concerto_texto_limpio(p_fragmento_solista);
  v_obs text := public._concerto_texto_limpio(p_observaciones);
  v_obs_plano text := public._concerto_html_plano(p_observaciones);
  v_borrador boolean := coalesce(p_borrador, false);
begin
  if v_compositor is not null and length(v_compositor) > 200 then
    return 'El compositor es demasiado largo.';
  end if;
  if v_obra is not null and length(v_obra) > 500 then
    return 'La obra es demasiado larga.';
  end if;
  if v_orquesta is not null and length(v_orquesta) > 2000 then
    return 'La audición con orquesta es demasiado larga.';
  end if;
  if v_solista is not null and length(v_solista) > 2000 then
    return 'La audición sin orquesta es demasiado larga.';
  end if;
  if v_obs is not null and length(v_obs) > 8000 then
    return 'Las observaciones son demasiado largas.';
  end if;
  if v_obs_plano is not null and length(v_obs_plano) > 2000 then
    return 'Las observaciones son demasiado largas.';
  end if;
  if p_duracion is not null and (p_duracion < 1 or p_duracion > 14400) then
    return 'Indicá una duración válida.';
  end if;
  if v_audio is not null and (v_audio !~* v_url or length(v_audio) > 1000) then
    return 'El enlace de audio no es una URL válida.';
  end if;
  if v_partitura is not null and (v_partitura !~* v_url or length(v_partitura) > 1000) then
    return 'El enlace de Drive o IMSLP no es una URL válida.';
  end if;

  if v_borrador then
    if v_compositor is null
      and v_obra is null
      and p_duracion is null
      and v_audio is null
      and v_partitura is null
      and v_orquesta is null
      and v_solista is null
      and v_obs_plano is null then
      return 'Cargá al menos un dato para guardar el borrador.';
    end if;
    return null;
  end if;

  if v_compositor is null then return 'Indicá el compositor.'; end if;
  if v_obra is null then return 'Indicá la obra.'; end if;
  if p_duracion is null then return 'Indicá una duración válida.'; end if;
  if v_audio is null then return 'El enlace de audio no es una URL válida.'; end if;
  if v_partitura is null then return 'El enlace de Drive o IMSLP no es una URL válida.'; end if;
  return null;
end;
$func$;

-- Guardar null si el HTML no tiene texto visible.
create or replace function public._concerto_observaciones_guardar(p_html text)
returns text
language sql
immutable
set search_path = public
as $func$
  select case
    when public._concerto_html_plano(p_html) is null then null
    else public._concerto_texto_limpio(p_html)
  end;
$func$;

create or replace function public.concerto_inscripcion_alta(
  p_id_integrante bigint,
  p_id_edicion bigint,
  p_compositor text,
  p_obra text,
  p_duracion integer,
  p_enlace_audio text,
  p_enlace_partitura text,
  p_fragmento_orquesta text,
  p_fragmento_solista text,
  p_observaciones text,
  p_borrador boolean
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
  v_borrador boolean := coalesce(p_borrador, false);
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

  v_error := public._concerto_propuesta_error(
    p_compositor, p_obra, p_duracion, p_enlace_audio, p_enlace_partitura,
    p_fragmento_orquesta, p_fragmento_solista, p_observaciones, v_borrador
  );
  if v_error is not null then
    return jsonb_build_object('ok', false, 'error', v_error);
  end if;

  insert into public.concerto_participantes (
    id_edicion, id_instancia, orden, observaciones,
    propuesta_compositor, propuesta_obra, propuesta_duracion,
    propuesta_enlace_audio, propuesta_enlace_partitura, propuesta_observaciones,
    fragmento_orquesta, fragmento_solista,
    id_inscriptor, inscripto_en, inscripcion_borrador
  ) values (
    p_id_edicion, null, 0, '',
    public._concerto_texto_limpio(p_compositor),
    public._concerto_texto_limpio(p_obra),
    p_duracion,
    public._concerto_texto_limpio(p_enlace_audio),
    public._concerto_texto_limpio(p_enlace_partitura),
    public._concerto_observaciones_guardar(p_observaciones),
    public._concerto_texto_limpio(p_fragmento_orquesta),
    public._concerto_texto_limpio(p_fragmento_solista),
    p_id_integrante, now(), v_borrador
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
  p_enlace_partitura text,
  p_fragmento_orquesta text,
  p_fragmento_solista text,
  p_observaciones text,
  p_borrador boolean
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
  v_borrador boolean := coalesce(p_borrador, false);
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

  v_error := public._concerto_propuesta_error(
    p_compositor, p_obra, p_duracion, p_enlace_audio, p_enlace_partitura,
    p_fragmento_orquesta, p_fragmento_solista, p_observaciones, v_borrador
  );
  if v_error is not null then
    return jsonb_build_object('ok', false, 'error', v_error);
  end if;

  update public.concerto_participantes
  set propuesta_compositor = public._concerto_texto_limpio(p_compositor),
      propuesta_obra = public._concerto_texto_limpio(p_obra),
      propuesta_duracion = p_duracion,
      propuesta_enlace_audio = public._concerto_texto_limpio(p_enlace_audio),
      propuesta_enlace_partitura = public._concerto_texto_limpio(p_enlace_partitura),
      propuesta_observaciones = public._concerto_observaciones_guardar(p_observaciones),
      fragmento_orquesta = public._concerto_texto_limpio(p_fragmento_orquesta),
      fragmento_solista = public._concerto_texto_limpio(p_fragmento_solista),
      inscripcion_borrador = v_borrador
  where id = v_row.id;

  return jsonb_build_object('ok', true, 'error', null, 'participante', public._concerto_participante_json(v_row.id));
exception
  when check_violation then
    return jsonb_build_object('ok', false, 'error', 'Revisá los datos de la propuesta.');
end;
$func$;

revoke all on function public._concerto_html_plano(text) from public, anon, authenticated;
revoke all on function public._concerto_observaciones_guardar(text) from public, anon, authenticated;
revoke all on function public._concerto_propuesta_error(text, text, integer, text, text, text, text, text, boolean) from public, anon, authenticated;
revoke all on function public.concerto_inscripcion_alta(bigint, bigint, text, text, integer, text, text, text, text, text, boolean) from public;
revoke all on function public.concerto_inscripcion_editar(bigint, bigint, text, text, integer, text, text, text, text, text, boolean) from public;
grant execute on function public.concerto_inscripcion_alta(bigint, bigint, text, text, integer, text, text, text, text, text, boolean) to anon, authenticated;
grant execute on function public.concerto_inscripcion_editar(bigint, bigint, text, text, integer, text, text, text, text, text, boolean) to anon, authenticated;

notify pgrst, 'reload schema';
