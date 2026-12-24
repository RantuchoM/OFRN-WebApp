-- Edición IMSLP elegida en WorkForm (score y partes), mismo JSON que la inscripción a Concerto.
--
-- partitura_imslp:
-- {
--   "ficha_url": "https://imslp.org/wiki/…", "titulo": "…" | null, "completa": bool,
--   "score": { "id", "label", "editor", "anio", "archivos": [{ "nombre", "url" }] } | null,
--   "partes": [{ "grupo_id", "grupo", "id", "label", "editor", "anio", "archivos": [...] }]
-- }

alter table public.obras
  add column if not exists partitura_imslp jsonb;

comment on column public.obras.partitura_imslp is
  'Edición IMSLP elegida en WorkForm: ficha, versión de score y de cada grupo de partes.';

alter table public.obras
  drop constraint if exists obras_partitura_imslp_objeto;
alter table public.obras
  add constraint obras_partitura_imslp_objeto
  check (partitura_imslp is null or jsonb_typeof(partitura_imslp) = 'object');
