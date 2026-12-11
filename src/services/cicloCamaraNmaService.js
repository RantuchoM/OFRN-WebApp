import { CICLO_NMA_ANIO } from "../utils/cicloCamaraNma";

/**
 * Acceso a datos del Ciclo de Cámara II — Nueva Música Argentina.
 * La elección vive en `repertorio_obras` del programa "Ciclo de Cámara II — <ENSAMBLE>".
 */

const CATALOGO_SELECT = `
  id, id_obra, organico, instituciones, orden, material_estado, notas, ciclo,
  obras (
    id, titulo, duracion_segundos, audios, link_drive, link_youtube, observaciones,
    compositores (id, apellido, nombre),
    obras_compositores (rol, compositores (id, apellido, nombre)),
    obras_particellas (
      id, nombre_archivo, url_archivo, id_instrumento, nota_organico, es_solista,
      instrumentos (instrumento, abreviatura)
    )
  )
`;

/** Filas del catálogo (una por obra+orgánico) con la obra embebida. */
export async function fetchCicloNmaCatalogo(supabase) {
  const { data, error } = await supabase
    .from("ciclo_camara_nma_obras")
    .select(CATALOGO_SELECT)
    .order("orden", { ascending: true })
    .order("id", { ascending: true });
  if (error) throw error;
  return data || [];
}

/**
 * Agrupa filas del catálogo por obra (una obra puede estar en 2 orgánicos, p. ej. Quipus).
 * @returns {Array<{ idObra:number, obra:object, organicos:string[], instituciones:string[], orden:number, materialEstado:string, notas:string }>}
 */
export function groupCicloNmaCatalogo(rows = []) {
  const byObra = new Map();
  for (const row of rows) {
    if (!row?.id_obra) continue;
    const prev = byObra.get(row.id_obra);
    if (!prev) {
      byObra.set(row.id_obra, {
        idObra: row.id_obra,
        obra: row.obras || null,
        organicos: [row.organico],
        instituciones: [...(row.instituciones || [])],
        orden: row.orden ?? 0,
        materialEstado: row.material_estado || "completo",
        notas: row.notas || "",
      });
      continue;
    }
    if (!prev.organicos.includes(row.organico)) prev.organicos.push(row.organico);
    for (const inst of row.instituciones || []) {
      if (!prev.instituciones.includes(inst)) prev.instituciones.push(inst);
    }
    prev.orden = Math.min(prev.orden, row.orden ?? 0);
    if (row.material_estado === "sin_material") prev.materialEstado = "sin_material";
    if (row.notas && !prev.notas.includes(row.notas)) {
      prev.notas = [prev.notas, row.notas].filter(Boolean).join(" · ");
    }
  }
  return [...byObra.values()].sort(
    (a, b) => a.orden - b.orden || a.idObra - b.idObra,
  );
}

/** Todas las elecciones (id_obra, id_ensamble, ensamble, id_programa) de todos los ensambles. */
export async function fetchCicloNmaOcupacion(supabase, anio = CICLO_NMA_ANIO) {
  const { data, error } = await supabase.rpc("ciclo_camara_nma_ocupacion", {
    p_anio: anio,
  });
  if (error) throw error;
  return data || [];
}

/** Map id_obra → [{ id_ensamble, ensamble, id_programa }]. */
export function ocupacionByObra(rows = []) {
  const map = new Map();
  for (const r of rows) {
    const list = map.get(r.id_obra) || [];
    if (!list.some((x) => x.id_ensamble === r.id_ensamble)) {
      list.push({
        id_ensamble: r.id_ensamble,
        ensamble: r.ensamble,
        id_programa: r.id_programa,
      });
    }
    map.set(r.id_obra, list);
  }
  return map;
}

/** id del programa "Ciclo de Cámara II — <ENSAMBLE>" (null si no existe). */
export async function fetchCicloNmaProgramaId(
  supabase,
  idEnsamble,
  anio = CICLO_NMA_ANIO,
) {
  if (idEnsamble == null) return null;
  const { data, error } = await supabase.rpc("ciclo_camara_nma_programa_ensamble", {
    p_id_ensamble: Number(idEnsamble),
    p_anio: anio,
  });
  if (error) throw error;
  return data ?? null;
}

/** Elige / quita una obra del programa Ciclo II del ensamble (valida permisos y cupo en servidor). */
export async function toggleCicloNmaObra(
  supabase,
  { idObra, idEnsamble, seleccionar, idIntegrante, forzar = false, anio = CICLO_NMA_ANIO },
) {
  const { data, error } = await supabase.rpc("ciclo_camara_nma_toggle", {
    p_id_obra: Number(idObra),
    p_id_ensamble: Number(idEnsamble),
    p_seleccionar: !!seleccionar,
    p_id_integrante: idIntegrante != null ? Number(idIntegrante) : null,
    p_forzar: !!forzar,
    p_anio: anio,
  });
  if (error) throw error;
  return data;
}

/**
 * Obras del catálogo entre los ids dados (consulta en lote, sin N+1).
 * @returns {Promise<Map<number, { instituciones: string[], organicos: string[] }>>}
 */
export async function fetchCicloNmaByObraIds(supabase, obraIds = []) {
  const ids = [
    ...new Set(
      (obraIds || [])
        .map((id) => Number(id))
        .filter((id) => Number.isFinite(id) && id > 0),
    ),
  ];
  const map = new Map();
  if (!supabase || ids.length === 0) return map;
  const { data, error } = await supabase
    .from("ciclo_camara_nma_obras")
    .select("id_obra, organico, instituciones")
    .in("id_obra", ids);
  if (error) {
    // Tabla aún no desplegada: no tumbar listados de repertorio.
    if (error.code !== "42P01" && error.code !== "PGRST205") {
      console.warn("ciclo_camara_nma_obras:", error);
    }
    return map;
  }
  for (const row of data || []) {
    const entry = map.get(row.id_obra) || { instituciones: [], organicos: [] };
    for (const inst of row.instituciones || []) {
      if (!entry.instituciones.includes(inst)) entry.instituciones.push(inst);
    }
    if (!entry.organicos.includes(row.organico)) entry.organicos.push(row.organico);
    map.set(row.id_obra, entry);
  }
  return map;
}

/** Mapa id_ensamble → id del programa Ciclo II (null si el ensamble no tiene). */
export async function fetchCicloNmaProgramasPorEnsamble(
  supabase,
  idsEnsamble = [],
  anio = CICLO_NMA_ANIO,
) {
  const ids = [...new Set((idsEnsamble || []).map(Number).filter(Number.isFinite))];
  const entries = await Promise.all(
    ids.map(async (id) => [id, await fetchCicloNmaProgramaId(supabase, id, anio)]),
  );
  return new Map(entries);
}

/**
 * Elige / quita y sincroniza shortcuts de Drive del programa (best-effort, igual que RepertoireManager).
 * Si el servidor rechaza (permiso, cupo 2/2), lanza el error con el mensaje del servidor.
 */
export async function toggleCicloNmaObraConDrive(supabase, params) {
  const { idObra, seleccionar, idPrograma } = params;
  if (!seleccionar && idPrograma != null) {
    try {
      await supabase.functions.invoke("manage-drive", {
        body: { action: "delete_work_shortcuts", programId: idPrograma, obraId: idObra },
      });
    } catch {
      /* limpieza de shortcuts best-effort */
    }
  }
  const result = await toggleCicloNmaObra(supabase, params);
  if (seleccionar && (result?.id_programa ?? idPrograma) != null) {
    Promise.resolve(
      supabase.functions.invoke("manage-drive", {
        body: {
          action: "sync_repertoire_shortcuts",
          programId: result?.id_programa ?? idPrograma,
        },
      }),
    ).catch(() => {});
  }
  return result;
}