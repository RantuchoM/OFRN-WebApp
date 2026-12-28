/**
 * Fusiona una solicitud de obra en una obra ya existente del archivo.
 * RPC atómico: merge_solicitud_obra (source se elimina; target permanece).
 */

/**
 * @param {import('@supabase/supabase-js').SupabaseClient} supabase
 * @param {number|string} sourceId - solicitud a eliminar
 * @param {number|string} targetId - obra del archivo que permanece
 * @returns {Promise<{ ok: true, summary: string, repertorioMoved: number, repertorioDropped: number } | { ok: false, error: string }>}
 */
export async function mergeSolicitudObra(supabase, sourceId, targetId) {
  const source = Number(sourceId);
  const target = Number(targetId);

  if (!Number.isFinite(source) || !Number.isFinite(target)) {
    return { ok: false, error: "IDs de obra inválidos." };
  }
  if (source === target) {
    return { ok: false, error: "No podés fusionar una obra consigo misma." };
  }

  try {
    const { data, error } = await supabase.rpc("merge_solicitud_obra", {
      p_source_id: source,
      p_target_id: target,
    });
    if (error) return { ok: false, error: error.message };
    const result = data && typeof data === "object" ? data : null;
    if (!result) return { ok: false, error: "Respuesta vacía del servidor." };
    if (result.ok === false) {
      return { ok: false, error: result.error || "No se pudo fusionar." };
    }
    return {
      ok: true,
      summary: result.summary || "Fusión completada.",
      repertorioMoved: Number(result.repertorio_moved) || 0,
      repertorioDropped: Number(result.repertorio_dropped) || 0,
    };
  } catch (err) {
    return { ok: false, error: err?.message || String(err) };
  }
}

const stripHtml = (html) =>
  String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Bloques vivos donde aparece la solicitud (para el aviso previo a fusionar).
 * @param {import('@supabase/supabase-js').SupabaseClient} supabase
 * @param {number|string} obraId
 */
export async function fetchSolicitudRepertorioPreview(supabase, obraId) {
  const id = Number(obraId);
  if (!supabase || !Number.isFinite(id)) return [];

  const { data, error } = await supabase
    .from("repertorio_obras")
    .select(
      "id, orden, id_repertorio, programas_repertorios(id, nombre, id_programa, programas(id, nombre_gira, nomenclador))",
    )
    .eq("id_obra", id)
    .order("id", { ascending: true });
  if (error) throw error;

  return (data || []).map((row) => {
    const bloque = row.programas_repertorios;
    const programa = bloque?.programas;
    const nomenclador = String(programa?.nomenclador || "").trim();
    const gira = String(programa?.nombre_gira || "").trim();
    const programaLabel = [nomenclador, gira].filter(Boolean).join(" · ") || `Programa #${bloque?.id_programa ?? "?"}`;
    const bloqueLabel = String(bloque?.nombre || "").trim() || `Bloque #${row.id_repertorio}`;
    return {
      id: row.id,
      idRepertorio: row.id_repertorio,
      idPrograma: programa?.id ?? bloque?.id_programa ?? null,
      label: `${programaLabel} — ${bloqueLabel}`,
    };
  });
}

export function obraPlainTitle(obra) {
  return stripHtml(obra?.titulo) || (obra?.id != null ? `Obra #${obra.id}` : "Obra");
}
