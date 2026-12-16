import { normalizeZonaKey } from "../utils/giraZonas";

/** Catálogo de zonas ordenado (`orden`, luego nombre). */
export async function fetchZonas(supabase) {
  const { data, error } = await supabase
    .from("zonas")
    .select("id, nombre, orden")
    .order("orden", { ascending: true })
    .order("nombre", { ascending: true });
  if (error) throw error;
  return data || [];
}

/**
 * Crea una zona en el catálogo. Si ya existe una equivalente (otra
 * mayúscula, tildes o espacios) devuelve esa y no crea una nueva.
 * @returns {Promise<{ zona: {id:number,nombre:string,orden:number}, created: boolean }>}
 */
export async function createZona(supabase, nombre) {
  const clean = String(nombre || "").trim().replace(/\s+/g, " ");
  if (!clean) throw new Error("Escribí el nombre de la zona.");

  const key = normalizeZonaKey(clean);
  const findExisting = async () => {
    const rows = await fetchZonas(supabase);
    return rows.find((z) => normalizeZonaKey(z.nombre) === key) || null;
  };

  const existing = await findExisting();
  if (existing) return { zona: existing, created: false };

  const { data, error } = await supabase
    .from("zonas")
    .insert({ nombre: clean })
    .select("id, nombre, orden")
    .single();
  if (error) {
    // Carrera con otro usuario: la zona apareció entre el chequeo y el insert.
    if (error.code === "23505") {
      const again = await findExisting();
      if (again) return { zona: again, created: false };
    }
    throw error;
  }
  return { zona: data, created: true };
}
