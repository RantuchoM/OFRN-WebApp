import { toast } from "sonner";
import { toIsoDateString } from "../utils/ensembleMembership";

export const ENSEMBLE_MEMBERSHIP_COLUMNS =
  "id, id_ensamble, fecha_desde, fecha_hasta";

function toastMembershipError(error, fallback) {
  toast.error(error?.message || fallback);
}

export async function fetchEnsembleMembershipRows(supabase, idIntegrante) {
  if (!idIntegrante || !supabase) return { ok: false, data: [] };
  const { data, error } = await supabase
    .from("integrantes_ensambles")
    .select(ENSEMBLE_MEMBERSHIP_COLUMNS)
    .eq("id_integrante", idIntegrante)
    .order("id_ensamble", { ascending: true })
    .order("id", { ascending: true });
  if (error) return { ok: false, error, data: [] };
  return { ok: true, data: data || [] };
}

export async function insertEnsembleMembership(
  supabase,
  { idIntegrante, idEnsamble, fechaDesde },
) {
  if (!idIntegrante || !supabase) return { ok: false, reason: "missing_musician" };
  const { error } = await supabase.from("integrantes_ensambles").insert({
    id_integrante: idIntegrante,
    id_ensamble: Number(idEnsamble),
    fecha_desde: fechaDesde,
    fecha_hasta: null,
  });
  if (error) {
    toastMembershipError(error, "No se pudo agregar el ensamble.");
    return { ok: false, error };
  }
  return { ok: true };
}

export async function updateEnsembleMembership(
  supabase,
  { idIntegrante, rowId, patch, fallbackFechaDesde },
) {
  if (!idIntegrante || !supabase) return { ok: false, reason: "missing_musician" };
  const payload = {};
  if (patch.fecha_desde !== undefined) {
    payload.fecha_desde = patch.fecha_desde || fallbackFechaDesde;
  }
  if (patch.fecha_hasta !== undefined) {
    payload.fecha_hasta = patch.fecha_hasta;
  }
  const { error } = await supabase
    .from("integrantes_ensambles")
    .update(payload)
    .eq("id", rowId)
    .eq("id_integrante", idIntegrante);
  if (error) {
    toastMembershipError(error, "No se pudo actualizar el ensamble.");
    return { ok: false, error };
  }
  return { ok: true };
}

export async function deleteEnsembleMembership(
  supabase,
  { idIntegrante, rowId },
) {
  if (!idIntegrante || !supabase) return { ok: false, reason: "missing_musician" };
  const { error } = await supabase
    .from("integrantes_ensambles")
    .delete()
    .eq("id", rowId)
    .eq("id_integrante", idIntegrante);
  if (error) {
    toastMembershipError(error, "No se pudo eliminar el tramo.");
    return { ok: false, error };
  }
  return { ok: true };
}

/**
 * Cierra los tramos abiertos del integrante con la misma fecha de baja del legajo.
 */
export async function closeOpenEnsembleMemberships(
  supabase,
  { idIntegrante, fechaHasta, rows, labelForEnsemble },
) {
  if (!idIntegrante || !supabase || !fechaHasta) {
    return { ok: false, reason: "missing_musician" };
  }

  const openRows = (rows || []).filter(
    (row) => row.fecha_hasta == null || row.fecha_hasta === "",
  );
  if (openRows.length === 0) return { ok: true, closed: 0 };

  const invalidRow = openRows.find((row) => {
    const desde = toIsoDateString(row.fecha_desde);
    return desde && fechaHasta < desde;
  });
  if (invalidRow) {
    const ensembleLabel =
      labelForEnsemble?.(invalidRow.id_ensamble) ||
      `Ensamble #${invalidRow.id_ensamble}`;
    toast.error(
      `La baja no puede ser anterior al alta en «${ensembleLabel}».`,
    );
    return { ok: false, reason: "baja_before_alta" };
  }

  const { error } = await supabase
    .from("integrantes_ensambles")
    .update({ fecha_hasta: fechaHasta })
    .eq("id_integrante", idIntegrante)
    .in(
      "id",
      openRows.map((row) => row.id),
    );
  if (error) {
    toastMembershipError(
      error,
      "No se pudieron cerrar las membresías de ensamble.",
    );
    return { ok: false, error };
  }
  return { ok: true, closed: openRows.length };
}
