import {
  serializeModeloFilaForSave,
  serializeModeloPackForSave,
} from "../utils/logisticaReglasModelos";

const PACKS = "logistica_reglas_modelos";
const FILAS = "logistica_reglas_modelos_filas";

/** Packs con filas anidadas, ordenados por zona/hora. */
export async function listLogisticaReglasModelos(supabase) {
  const [{ data: packs, error: pErr }, { data: filas, error: fErr }] =
    await Promise.all([
      supabase
        .from(PACKS)
        .select("*")
        .order("orden", { ascending: true })
        .order("id", { ascending: true }),
      supabase
        .from(FILAS)
        .select("*")
        .order("orden", { ascending: true })
        .order("id", { ascending: true }),
    ]);
  if (pErr) throw pErr;
  if (fErr) throw fErr;

  const byPack = new Map();
  (filas || []).forEach((f) => {
    const key = Number(f.id_modelo);
    if (!byPack.has(key)) byPack.set(key, []);
    byPack.get(key).push(f);
  });

  return (packs || []).map((p) => ({
    ...p,
    filas: byPack.get(Number(p.id)) || [],
  }));
}

export async function insertLogisticaReglaModelo(supabase, row) {
  const payload = serializeModeloPackForSave(row);
  const { data, error } = await supabase
    .from(PACKS)
    .insert([payload])
    .select("*")
    .single();
  if (error) throw error;
  return { ...data, filas: [] };
}

export async function updateLogisticaReglaModelo(supabase, id, row) {
  const payload = serializeModeloPackForSave(row);
  const { data, error } = await supabase
    .from(PACKS)
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function deleteLogisticaReglaModelo(supabase, id) {
  const { error } = await supabase.from(PACKS).delete().eq("id", id);
  if (error) throw error;
}

export async function insertLogisticaReglaModeloFila(supabase, row) {
  const payload = serializeModeloFilaForSave(row);
  const { data, error } = await supabase
    .from(FILAS)
    .insert([payload])
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function updateLogisticaReglaModeloFila(supabase, id, row) {
  const payload = serializeModeloFilaForSave(row);
  delete payload.id_modelo;
  const { data, error } = await supabase
    .from(FILAS)
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function deleteLogisticaReglaModeloFila(supabase, id) {
  const { error } = await supabase.from(FILAS).delete().eq("id", id);
  if (error) throw error;
}
