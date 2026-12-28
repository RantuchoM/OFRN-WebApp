-- Auditoria de resolucion y lecturas mas frecuentes de pendientes.
ALTER TABLE public.sistema_comentarios
  ADD COLUMN IF NOT EXISTS resuelto_por bigint REFERENCES public.integrantes(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS sistema_comentarios_abiertos_idx
  ON public.sistema_comentarios (entidad_tipo, entidad_id, created_at)
  WHERE resuelto = false AND deleted = false;

CREATE INDEX IF NOT EXISTS sistema_comentarios_parent_id_idx
  ON public.sistema_comentarios (parent_id)
  WHERE parent_id IS NOT NULL;
