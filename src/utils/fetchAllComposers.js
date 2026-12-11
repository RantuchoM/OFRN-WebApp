const PAGE_SIZE = 1000;

/**
 * Lee TODA la tabla `compositores` paginando con `.range()`.
 * PostgREST corta cada respuesta en 1000 filas (max_rows): con más de 1000 compositores,
 * un `select().order('apellido')` sin paginar deja afuera a los últimos (p. ej. los cargados
 * por el Ciclo de Cámara NMA), y los selectores/chips no encuentran su etiqueta aunque el
 * vínculo `obras_compositores` exista.
 *
 * @param {import("@supabase/supabase-js").SupabaseClient} supabase
 * @param {string} [columns]
 * @returns {Promise<{ data: object[], error: object|null }>}
 */
export async function fetchAllComposers(supabase, columns = "id, apellido, nombre") {
  const all = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("compositores")
      .select(columns)
      .order("apellido")
      .order("id")
      .range(from, from + PAGE_SIZE - 1);
    if (error) return { data: all, error };
    all.push(...(data || []));
    if (!data || data.length < PAGE_SIZE) break;
  }
  return { data: all, error: null };
}
