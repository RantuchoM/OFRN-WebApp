-- La partitura de la inscripción tiene que ser Google Drive o una ficha IMSLP.
-- El acceso de Drive y la elección de versiones IMSLP se revisan antes de guardar.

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
  v_partitura_host text := '^https?://((www\.)?imslp\.org|(drive|docs)\.google\.com)/';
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
    return 'El enlace de partitura tiene que ser de Google Drive o de IMSLP.';
  end if;
  if v_partitura is not null and v_partitura !~* v_partitura_host then
    return 'El enlace de partitura tiene que ser de Google Drive o de IMSLP.';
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
  if v_partitura is null then return 'Indicá el enlace de Google Drive o la ficha de IMSLP.'; end if;
  return null;
end;
$func$;

revoke all on function public._concerto_propuesta_error(text, text, integer, text, text, text, text, text, boolean) from public, anon, authenticated;
