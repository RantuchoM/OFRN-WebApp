-- Concerto: último resultado de la verificación del enlace de partitura (Drive o IMSLP).
-- Vale solo mientras `partitura_verificada_url` sea igual a `propuesta_enlace_partitura`.
-- La escribe solo la edge function `concerto-partitura` (service role).

alter table public.concerto_participantes
  add column if not exists partitura_verificada_url text,
  add column if not exists partitura_verificada_en timestamptz,
  add column if not exists partitura_verificacion_ok boolean,
  add column if not exists partitura_verificacion_error text;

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

revoke all on function public._concerto_participante_json(bigint) from public, anon, authenticated;
