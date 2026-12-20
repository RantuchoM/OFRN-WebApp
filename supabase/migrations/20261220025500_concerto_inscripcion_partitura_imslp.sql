-- La edición IMSLP elegida (score y partes) pasa a una columna propia y editable.
-- Antes se anotaba como bloque «Selección IMSLP» al final de propuesta_observaciones.
--
-- partitura_imslp:
-- {
--   "ficha_url": "https://imslp.org/wiki/…", "titulo": "…" | null, "completa": bool,
--   "score": { "id", "label", "editor", "anio", "archivos": [{ "nombre", "url" }] } | null,
--   "partes": [{ "grupo_id", "grupo", "id", "label", "editor", "anio", "archivos": [...] }]
-- }
-- Los id de versión son los de la ficha leída (pueden ser null en datos migrados); el label permite reubicarla.

alter table public.concerto_participantes
  add column if not exists partitura_imslp jsonb;

alter table public.concerto_participantes
  drop constraint if exists concerto_participantes_partitura_imslp_objeto;
alter table public.concerto_participantes
  add constraint concerto_participantes_partitura_imslp_objeto
  check (partitura_imslp is null or jsonb_typeof(partitura_imslp) = 'object');

-- ---------------------------------------------------------------------------
-- Migrar los bloques «Selección IMSLP» ya guardados y sacarlos de las observaciones
-- ---------------------------------------------------------------------------

create or replace function public._concerto_imslp_version_desde_linea(p_texto text)
returns jsonb
language sql
immutable
set search_path = public
as $func$
  with partes as (
    select
      btrim(regexp_replace(split_part(p_texto, ' — ', 1), '\s+\(\d+ archivos\)$', '')) as label,
      nullif(btrim(substring(p_texto from ' — (https?://\S+)')), '') as url
  )
  select jsonb_build_object(
    'id', null,
    'label', label,
    'editor', nullif(btrim(split_part(label, ' · ', 1)), ''),
    -- El texto viejo no separa el año (los números del label suelen ser el PMLP de la obra).
    'anio', null,
    'archivos', case when url is null then '[]'::jsonb
                     else jsonb_build_array(jsonb_build_object('nombre', null, 'url', url)) end
  )
  from partes;
$func$;

do $migrar$
declare
  r record;
  v_lineas text[];
  v_linea text;
  v_ficha text;
  v_score jsonb;
  v_partes jsonb;
  v_resto text;
  v_m text[];
begin
  for r in
    select p.id, p.propuesta_observaciones as obs
    from public.concerto_participantes p
    where p.propuesta_observaciones like '%Selección IMSLP%'
      and p.partitura_imslp is null
  loop
    select array_agg(btrim(public._concerto_html_plano(m[1])) order by ord)
    into v_lineas
    from regexp_matches(
      substring(r.obs from position('Selección IMSLP' in r.obs)),
      '<p[^>]*>([^<]*)</p>', 'g'
    ) with ordinality as t(m, ord);

    v_ficha := null;
    v_score := null;
    v_partes := '[]'::jsonb;
    foreach v_linea in array coalesce(v_lineas, array[]::text[]) loop
      if v_linea like 'Ficha:%' then
        v_ficha := nullif(btrim(substring(v_linea from 7)), '');
      elsif v_linea like 'Score:%' then
        v_score := public._concerto_imslp_version_desde_linea(btrim(substring(v_linea from 7)));
      elsif v_linea like 'Partes · %' then
        v_m := regexp_match(v_linea, '^Partes · ([^:]+):\s*(.+)$');
        if v_m is not null then
          v_partes := v_partes || jsonb_build_array(
            jsonb_build_object('grupo_id', null, 'grupo', btrim(v_m[1]))
            || public._concerto_imslp_version_desde_linea(btrim(v_m[2]))
          );
        end if;
      end if;
    end loop;

    v_resto := regexp_replace(r.obs, '<p[^>]*>\s*(?:<[^>]+>\s*)*Selección IMSLP.*$', '', 's');

    update public.concerto_participantes
    set partitura_imslp = jsonb_build_object(
          'ficha_url', v_ficha,
          'titulo', null,
          'completa', v_score is not null or jsonb_array_length(v_partes) > 0,
          'score', v_score,
          'partes', v_partes
        ),
        propuesta_observaciones = public._concerto_observaciones_guardar(v_resto)
    where id = r.id;
  end loop;
end;
$migrar$;

drop function public._concerto_imslp_version_desde_linea(text);

-- ---------------------------------------------------------------------------
-- Validación y JSON del participante
-- ---------------------------------------------------------------------------

create or replace function public._concerto_es_imslp(p_enlace text)
returns boolean
language sql
immutable
set search_path = public
as $func$
  select coalesce(btrim(p_enlace) ~* '^https?://(www\.)?imslp\.org/', false);
$func$;

create or replace function public._concerto_partitura_imslp_error(p_imslp jsonb)
returns text
language sql
immutable
set search_path = public
as $func$
  select case
    when p_imslp is null then null
    when jsonb_typeof(p_imslp) <> 'object' or length(p_imslp::text) > 20000
      then 'La edición de IMSLP no es válida.'
    else null
  end;
$func$;

-- Incluye los campos de verificación de 20261220024509 / 20261220024803.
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
    'inscriptor_tiene_mail', nullif(btrim(insc.mail), '') is not null,
    'inscripto_en', p.inscripto_en,
    'inscripcion_borrador', p.inscripcion_borrador,
    'propuesta_compositor', p.propuesta_compositor,
    'propuesta_obra', p.propuesta_obra,
    'propuesta_duracion', p.propuesta_duracion,
    'propuesta_enlace_audio', p.propuesta_enlace_audio,
    'propuesta_enlace_partitura', p.propuesta_enlace_partitura,
    'propuesta_acceso_solicitado_en', p.propuesta_acceso_solicitado_en,
    'partitura_verificada_url', p.partitura_verificada_url,
    'partitura_verificada_en', p.partitura_verificada_en,
    'partitura_verificacion_ok', p.partitura_verificacion_ok,
    'partitura_verificacion_error', p.partitura_verificacion_error,
    'propuesta_observaciones', p.propuesta_observaciones,
    'partitura_imslp', p.partitura_imslp,
    'fragmento_orquesta', p.fragmento_orquesta,
    'fragmento_solista', p.fragmento_solista,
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
  left join public.integrantes insc on insc.id = p.id_inscriptor
  where p.id = p_id;
$func$;

-- ---------------------------------------------------------------------------
-- Alta y edición del músico: suman p_partitura_imslp (default null para clientes viejos)
-- ---------------------------------------------------------------------------

drop function if exists public.concerto_inscripcion_alta(bigint, bigint, text, text, integer, text, text, text, text, text, boolean);
drop function if exists public.concerto_inscripcion_editar(bigint, bigint, text, text, integer, text, text, text, text, text, boolean);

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
  p_borrador boolean,
  p_partitura_imslp jsonb default null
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

  v_error := coalesce(
    public._concerto_propuesta_error(
      p_compositor, p_obra, p_duracion, p_enlace_audio, p_enlace_partitura,
      p_fragmento_orquesta, p_fragmento_solista, p_observaciones, v_borrador
    ),
    public._concerto_partitura_imslp_error(p_partitura_imslp)
  );
  if v_error is not null then
    return jsonb_build_object('ok', false, 'error', v_error);
  end if;

  insert into public.concerto_participantes (
    id_edicion, id_instancia, orden, observaciones,
    propuesta_compositor, propuesta_obra, propuesta_duracion,
    propuesta_enlace_audio, propuesta_enlace_partitura, propuesta_observaciones,
    partitura_imslp,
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
    case when public._concerto_es_imslp(p_enlace_partitura) then p_partitura_imslp end,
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
  p_borrador boolean,
  p_partitura_imslp jsonb default null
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

  v_error := coalesce(
    public._concerto_propuesta_error(
      p_compositor, p_obra, p_duracion, p_enlace_audio, p_enlace_partitura,
      p_fragmento_orquesta, p_fragmento_solista, p_observaciones, v_borrador
    ),
    public._concerto_partitura_imslp_error(p_partitura_imslp)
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
      partitura_imslp = case when public._concerto_es_imslp(p_enlace_partitura) then p_partitura_imslp end,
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

-- ---------------------------------------------------------------------------
-- Editor o admin: cambiar la edición IMSLP desde el listado (sin plazo, como vincular obra)
-- ---------------------------------------------------------------------------

create or replace function public.concerto_participante_partitura_imslp(
  p_id_viewer bigint,
  p_id_participante bigint,
  p_partitura_imslp jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $func$
declare
  v_row public.concerto_participantes;
  v_error text;
begin
  if not public._concerto_es_staff(p_id_viewer) then
    return jsonb_build_object('ok', false, 'error', 'No autorizado para cambiar la edición.');
  end if;
  select * into v_row from public.concerto_participantes where id = p_id_participante for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'El participante no existe.');
  end if;
  if not public._concerto_es_imslp(v_row.propuesta_enlace_partitura) then
    return jsonb_build_object('ok', false, 'error', 'La partitura de esta propuesta no es de IMSLP.');
  end if;
  v_error := public._concerto_partitura_imslp_error(p_partitura_imslp);
  if v_error is not null then
    return jsonb_build_object('ok', false, 'error', v_error);
  end if;
  update public.concerto_participantes
  set partitura_imslp = p_partitura_imslp
  where id = v_row.id;
  return jsonb_build_object('ok', true, 'error', null, 'participante', public._concerto_participante_json(v_row.id));
end;
$func$;

revoke all on function public._concerto_es_imslp(text) from public, anon, authenticated;
revoke all on function public._concerto_partitura_imslp_error(jsonb) from public, anon, authenticated;
revoke all on function public._concerto_participante_json(bigint) from public, anon, authenticated;
revoke all on function public.concerto_inscripcion_alta(bigint, bigint, text, text, integer, text, text, text, text, text, boolean, jsonb) from public;
revoke all on function public.concerto_inscripcion_editar(bigint, bigint, text, text, integer, text, text, text, text, text, boolean, jsonb) from public;
revoke all on function public.concerto_participante_partitura_imslp(bigint, bigint, jsonb) from public;
grant execute on function public.concerto_inscripcion_alta(bigint, bigint, text, text, integer, text, text, text, text, text, boolean, jsonb) to anon, authenticated;
grant execute on function public.concerto_inscripcion_editar(bigint, bigint, text, text, integer, text, text, text, text, text, boolean, jsonb) to anon, authenticated;
grant execute on function public.concerto_participante_partitura_imslp(bigint, bigint, jsonb) to anon, authenticated;

notify pgrst, 'reload schema';
