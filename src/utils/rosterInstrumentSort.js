import { integranteKey } from "./integranteIds";
import { seatingApellido, seatingNombre } from "./integranteDisplayName";
import { countsTowardInstrumentationConvoked } from "./instrumentation";
import {
  isViolin1ContainerName,
  SEATING_STRING_INSTR_IDS,
} from "./seatingStringsComposition";
import { fetchCuerdasDispositionGroups } from "./seatingCuerdasConfig";
import {
  buildSeatingPartSortOptions,
  resolveSeatingPartRanksForInstrumentGroup,
} from "./seatingWindOrder";
import { getPercussionSeatingFamily } from "./drivePartMatcher";
import {
  buildSeatingContainerRankMap,
  dedupeSeatingStringItems,
  seatingStringItemRankTuple,
} from "./seatingStringItemsDedupe";

const PERCUSSION_INSTRUMENT_ID = "13";

/** Jefe de fila = atril 1, lado 0. Misma matriz que el seating de cuerdas. */
function itemIsJefeSeat(item, index = 0) {
  const fb = Number(index) || 0;
  const hasAtril =
    item?.atril_num != null && !Number.isNaN(Number(item.atril_num));
  const hasLado = item?.lado != null && !Number.isNaN(Number(item.lado));
  let atril;
  let lado;
  if (hasAtril) {
    atril = Number(item.atril_num);
    lado = hasLado ? Number(item.lado) : fb % 2;
  } else if (item?.orden != null && !Number.isNaN(Number(item.orden))) {
    const orden = Math.trunc(Number(item.orden));
    if (orden < 0) return false;
    atril = Math.floor(orden / 2) + 1;
    lado = orden % 2;
  } else {
    atril = Math.floor(fb / 2) + 1;
    lado = fb % 2;
  }
  return atril === 1 && lado === 0;
}

function jefeMusicianId(items = []) {
  for (let i = 0; i < items.length; i += 1) {
    if (itemIsJefeSeat(items[i], i)) return items[i]?.id_musico ?? null;
  }
  return null;
}

const isStringInstrument = (idInstr) =>
  SEATING_STRING_INSTR_IDS.includes(String(idInstr ?? "").trim());

const isPercussionInstrument = (idInstr) =>
  String(idInstr ?? "").trim() === PERCUSSION_INSTRUMENT_ID;

function compareRankTuples(a, b) {
  const len = Math.max(a?.length ?? 0, b?.length ?? 0);
  for (let i = 0; i < len; i += 1) {
    const va = a?.[i] ?? Number.MAX_SAFE_INTEGER;
    const vb = b?.[i] ?? Number.MAX_SAFE_INTEGER;
    const diff = va - vb;
    if (diff !== 0) return diff;
  }
  return 0;
}

function musicianHasPartAssignment(musician, sortOptions) {
  const { obras = [], getPartIdsForObra } = sortOptions || {};
  if (musician?.id == null || typeof getPartIdsForObra !== "function") {
    return false;
  }
  for (const obra of obras) {
    const obraId = obra?.obra_id ?? obra?.id;
    if (obraId == null) continue;
    const ids = getPartIdsForObra(musician.id, obraId) || [];
    if (ids.length) return true;
  }
  return false;
}

/** Familia de percusión solo si sale de una particella asignada. */
function partDerivedPercRank(musician, sortOptions) {
  const { obras = [], getPartIdsForObra, particellas = [] } = sortOptions || {};
  if (typeof getPartIdsForObra !== "function") return null;
  for (const obra of obras) {
    const obraId = obra?.obra_id ?? obra?.id;
    if (obraId == null) continue;
    const partIds = getPartIdsForObra(musician.id, obraId) || [];
    for (const partId of partIds) {
      const part = particellas.find((p) => String(p.id) === String(partId));
      const family = getPercussionSeatingFamily(part);
      if (family === "timp") return 0;
      if (family === "aux") return 1;
    }
  }
  return null;
}

/**
 * Rangos de parte (vientos / percusión / teclado / etc.) para ordenar
 * cada instrumento como en Seating. El primer bloque del repertorio es la fuente.
 */
export function buildRosterPartSeatingRanks(musicians = [], sortOptions = {}) {
  const partRankByMusician = new Map();
  const percRankByMusician = new Map();
  const instrumentsWithPartSeating = new Set();
  const byInstr = new Map();

  for (const musician of musicians || []) {
    if (!musician || musician.estado_gira === "ausente") continue;
    if (!isInstrumentSectionRole(musician.rol_gira)) continue;
    if (isStringInstrument(musician.id_instr)) continue;
    const instr = String(musician.id_instr ?? "").trim() || "999";
    if (!byInstr.has(instr)) byInstr.set(instr, []);
    byInstr.get(instr).push(musician);
  }

  for (const [instr, group] of byInstr) {
    const ranks = resolveSeatingPartRanksForInstrumentGroup(group, sortOptions);
    let hasOrder = ranks.size > 0;
    if (isPercussionInstrument(instr)) {
      const percValues = new Set();
      for (const musician of group) {
        if (!musicianHasPartAssignment(musician, sortOptions)) continue;
        const perc = partDerivedPercRank(musician, sortOptions);
        if (perc == null) continue;
        percRankByMusician.set(integranteKey(musician.id), perc);
        percValues.add(perc);
      }
      if (percValues.size > 1) hasOrder = true;
    }
    if (hasOrder) instrumentsWithPartSeating.add(instr);
    for (const [id, num] of ranks) {
      partRankByMusician.set(integranteKey(id), num);
    }
  }

  return { partRankByMusician, percRankByMusician, instrumentsWithPartSeating };
}

async function fetchRosterPartSortOptions(supabase, programId) {
  const empty = buildSeatingPartSortOptions({
    obras: [],
    musicianAssignments: {},
    particellas: [],
  });
  const { data: blocks, error } = await supabase
    .from("programas_repertorios")
    .select("id, orden, repertorio_obras(id, orden, id_obra)")
    .eq("id_programa", programId)
    .order("orden");
  if (error) throw error;

  const orderedBlocks = [...(blocks || [])].sort(
    (a, b) => (a.orden ?? 0) - (b.orden ?? 0) || Number(a.id) - Number(b.id),
  );
  const obraRows = [...(orderedBlocks[0]?.repertorio_obras || [])].sort(
    (a, b) => (a.orden ?? 0) - (b.orden ?? 0) || Number(a.id) - Number(b.id),
  );
  const obras = [];
  const seen = new Set();
  for (const row of obraRows) {
    const obraId = row?.id_obra;
    if (obraId == null || seen.has(String(obraId))) continue;
    seen.add(String(obraId));
    obras.push({ id: obraId, obra_id: obraId });
  }
  if (!obras.length) return empty;

  const obraIds = obras.map((obra) => obra.obra_id);
  const { data: assigns, error: assignErr } = await supabase
    .from("seating_asignaciones")
    .select("id_obra, id_particella, id_musicos_asignados, id_contenedor")
    .eq("id_programa", programId)
    .in("id_obra", obraIds);
  if (assignErr) throw assignErr;

  const musicianAssignments = {};
  for (const row of assigns || []) {
    if (row.id_contenedor || !Array.isArray(row.id_musicos_asignados)) continue;
    for (const musicianId of row.id_musicos_asignados) {
      const key = `M-${musicianId}-${row.id_obra}`;
      if (!musicianAssignments[key]) musicianAssignments[key] = [];
      if (
        !musicianAssignments[key].some(
          (partId) => String(partId) === String(row.id_particella),
        )
      ) {
        musicianAssignments[key].push(row.id_particella);
      }
    }
  }

  const { data: parts, error: partsErr } = await supabase
    .from("obras_particellas")
    .select("id, nombre_archivo, id_instrumento, instrumentos(instrumento)")
    .in("id_obra", obraIds);
  if (partsErr) throw partsErr;

  return buildSeatingPartSortOptions({
    obras,
    musicianAssignments,
    particellas: parts || [],
  });
}

/**
 * Cuerdas (primera config) + opciones de parte del primer bloque.
 * Los rangos de vientos se arman después, con el roster ya resuelto.
 */
export async function loadRosterInstrumentSeatingSource(supabase, programId) {
  const { groups } = await fetchCuerdasDispositionGroups(supabase, programId);
  const rawContainers = groups[0]?.containers || [];
  const containers = rawContainers.map((container) => ({
    id: container.id,
    nombre: container.nombre,
    orden: container.orden,
  }));
  const items = rawContainers.flatMap((container) =>
    (container.items || []).map((item) => ({
      id: item.id,
      id_contenedor: item.id_contenedor ?? container.id,
      id_musico: item.id_musico,
      atril_num: item.atril_num,
      lado: item.lado,
      orden: item.orden,
    })),
  );

  let partSortOptions = buildSeatingPartSortOptions({
    obras: [],
    musicianAssignments: {},
    particellas: [],
  });
  try {
    partSortOptions = await fetchRosterPartSortOptions(supabase, programId);
  } catch (err) {
    console.warn("Roster seating partes:", err?.message || err);
  }

  return { containers, items, partSortOptions };
}

/**
 * Contexto de seating: cuerdas por contenedor y atril; el resto por parte.
 * Jefe de fila (1a): «Concertino» en Violín 1, «Guía» en el resto de cuerdas.
 */
export function buildRosterSeatingSortContext(
  containers = [],
  items = [],
  extras = {},
) {
  const containerRankMap = buildSeatingContainerRankMap(containers);
  const deduped = dedupeSeatingStringItems(items, containers);
  const rankByMusician = new Map();
  const containerByMusician = new Map();

  deduped.forEach((item, index) => {
    const key = integranteKey(item.id_musico);
    if (!key) return;
    rankByMusician.set(
      key,
      seatingStringItemRankTuple(item, containerRankMap, index),
    );
    containerByMusician.set(key, item.id_contenedor);
  });

  const nameByContainerId = new Map();
  (containers || []).forEach((container) => {
    if (container?.id == null) return;
    nameByContainerId.set(
      String(container.id),
      String(container.nombre || "").trim() || "Grupo",
    );
  });

  const itemsByContainer = new Map();
  deduped.forEach((item) => {
    const cid = String(item?.id_contenedor ?? "");
    if (!itemsByContainer.has(cid)) itemsByContainer.set(cid, []);
    itemsByContainer.get(cid).push(item);
  });

  const leadTagByMusician = new Map();
  for (const [cid, list] of itemsByContainer) {
    const key = integranteKey(jefeMusicianId(list));
    if (!key) continue;
    const tag = isViolin1ContainerName(nameByContainerId.get(cid))
      ? "Concertino"
      : "Guía";
    if (leadTagByMusician.get(key) === "Concertino") continue;
    leadTagByMusician.set(key, tag);
  }

  const partRankByMusician = extras.partRankByMusician || new Map();
  const percRankByMusician = extras.percRankByMusician || new Map();
  const instrumentsWithPartSeating =
    extras.instrumentsWithPartSeating || new Set();

  return {
    getRank(musicianId) {
      return rankByMusician.get(integranteKey(musicianId)) ?? null;
    },
    getContainerId(musicianId) {
      const id = containerByMusician.get(integranteKey(musicianId));
      return id == null ? null : id;
    },
    getContainerName(containerId) {
      if (containerId == null) return null;
      return nameByContainerId.get(String(containerId)) ?? null;
    },
    getPartRank(musicianId) {
      const key = integranteKey(musicianId);
      return partRankByMusician.has(key) ? partRankByMusician.get(key) : null;
    },
    getPercRank(musicianId) {
      const key = integranteKey(musicianId);
      return percRankByMusician.has(key) ? percRankByMusician.get(key) : null;
    },
    instrumentHasPartSeating(idInstr) {
      const key = String(idInstr ?? "").trim() || "999";
      return instrumentsWithPartSeating.has(key);
    },
    /** @returns {"Concertino"|"Guía"|null} */
    getStringLeadTag(musicianId) {
      return leadTagByMusician.get(integranteKey(musicianId)) || null;
    },
  };
}

const SPECIAL_GIRA_ROLES = new Set(["director", "solista"]);

function isSpecialGiraRole(rol) {
  return SPECIAL_GIRA_ROLES.has(String(rol || "").toLowerCase());
}

/** `musico` y `mus_prod` van en separadores de instrumento; producción/staff/etc. abajo. */
function isInstrumentSectionRole(rol) {
  return countsTowardInstrumentationConvoked(rol);
}

function compareByApellido(a, b) {
  const last = (seatingApellido(a) || "").localeCompare(
    seatingApellido(b) || "",
    "es",
    { sensitivity: "base" },
  );
  if (last !== 0) return last;
  return (seatingNombre(a) || "").localeCompare(seatingNombre(b) || "", "es", {
    sensitivity: "base",
  });
}

function compareByRoleThenApellido(a, b, rolePriority) {
  const pA = rolePriority(a.rol_gira);
  const pB = rolePriority(b.rol_gira);
  if (pA !== pB) return pA - pB;
  return compareByApellido(a, b);
}

function compareStringSeats(a, b, seatingCtx) {
  const rankA = seatingCtx?.getRank?.(a.id) || null;
  const rankB = seatingCtx?.getRank?.(b.id) || null;
  if (Boolean(rankA) !== Boolean(rankB)) return rankA ? -1 : 1;
  if (rankA && rankB) {
    const cmp = compareRankTuples(rankA, rankB);
    if (cmp !== 0) return cmp;
  }
  return 0;
}

function comparePartSeats(a, b, seatingCtx) {
  const percA = seatingCtx?.getPercRank?.(a.id);
  const percB = seatingCtx?.getPercRank?.(b.id);
  if (percA != null || percB != null) {
    const diff = (percA ?? 99) - (percB ?? 99);
    if (diff !== 0) return diff;
  }
  const rankA = seatingCtx?.getPartRank?.(a.id);
  const rankB = seatingCtx?.getPartRank?.(b.id);
  if ((rankA == null) !== (rankB == null)) return rankA == null ? 1 : -1;
  if (rankA != null && rankB != null && rankA !== rankB) return rankA - rankB;
  return 0;
}

/**
 * Comparador para «Orden: Instrumento».
 * 1) Director/solista arriba (sin separador).
 * 2) `musico` + `mus_prod` por instrumento. Dentro de cada uno, el orden del Seating
 *    (cuerdas: contenedor y atril; resto: número de parte). Sin seating, por apellido.
 * 3) Producción y demás roles abajo, por `roles.orden`.
 */
export function compareRosterByInstrument(a, b, seatingCtx, rolePriority) {
  const specialA = isSpecialGiraRole(a.rol_gira);
  const specialB = isSpecialGiraRole(b.rol_gira);
  if (specialA !== specialB) return specialA ? -1 : 1;
  if (specialA && specialB) {
    return compareByRoleThenApellido(a, b, rolePriority);
  }

  const sectionA = isInstrumentSectionRole(a.rol_gira);
  const sectionB = isInstrumentSectionRole(b.rol_gira);
  if (sectionA !== sectionB) return sectionA ? -1 : 1;
  if (!sectionA && !sectionB) {
    return compareByRoleThenApellido(a, b, rolePriority);
  }

  const instA = String(a.id_instr || "999");
  const instB = String(b.id_instr || "999");
  if (instA !== instB) {
    return instA.localeCompare(instB, undefined, { numeric: true });
  }

  if (isStringInstrument(a.id_instr)) {
    const cmp = compareStringSeats(a, b, seatingCtx);
    if (cmp !== 0) return cmp;
    return compareByApellido(a, b);
  }

  if (seatingCtx?.instrumentHasPartSeating?.(a.id_instr)) {
    const cmp = comparePartSeats(a, b, seatingCtx);
    if (cmp !== 0) return cmp;
  }
  return compareByApellido(a, b);
}

function musicianInstrumentLabel(musician) {
  return (
    musician?.instrumentos?.instrumento?.trim() ||
    (musician?.id_instr ? `Instrumento ${musician.id_instr}` : "Instrumento")
  );
}

function separatorForMusician(musician, seatingCtx) {
  const groupKey = getRosterInstrumentGroupKey(musician, seatingCtx);
  if (isStringInstrument(musician.id_instr)) {
    const containerId = seatingCtx?.getContainerId?.(musician.id);
    if (containerId != null) {
      return {
        type: "container",
        label: seatingCtx?.getContainerName?.(containerId) || "Grupo",
        byApellido: false,
        groupKey,
      };
    }
    return {
      type: "container",
      label: musicianInstrumentLabel(musician),
      byApellido: true,
      groupKey,
    };
  }

  const hasSeating = Boolean(
    seatingCtx?.instrumentHasPartSeating?.(musician.id_instr),
  );
  return {
    type: "instrument",
    label: musicianInstrumentLabel(musician),
    byApellido: !hasSeating,
    groupKey,
  };
}

/** Clave estable del grupo para selección masiva (orden por instrumento). */
export function getRosterInstrumentGroupKey(musician, seatingCtx) {
  if (!musician || !isInstrumentSectionRole(musician.rol_gira)) return null;

  if (isStringInstrument(musician.id_instr)) {
    const containerId = seatingCtx?.getContainerId?.(musician.id);
    if (containerId != null) return `container:${containerId}`;
    return `container:unassigned:${String(musician.id_instr || "")}`;
  }

  return `instrument:${String(musician.id_instr || "")}`;
}

/**
 * Columnas visibles de la tabla del roster (debe coincidir con thead / RosterTableRow).
 */
export function getRosterTableColumnCount(visibleColumns = {}) {
  // Fijas: checkbox, rol/instr, nombre, estado, acciones
  let count = 5;
  if (visibleColumns.genero) count += 1;
  if (visibleColumns.ensambles) count += 1;
  if (visibleColumns.localidad) count += 1;
  if (visibleColumns.hoteles) count += 1;
  if (visibleColumns.contacto !== false) count += 1;
  if (visibleColumns.alimentacion) count += 1;
  return count;
}

/**
 * Separador visual del roster (solo orden por instrumento).
 * `byApellido` cuando ese instrumento (o el resto de cuerdas sin contenedor)
 * no tiene seating armado.
 * @returns {{ type: 'container' | 'instrument', label: string, byApellido?: boolean, groupKey?: string } | null}
 */
export function getRosterInstrumentRowSeparator(prev, curr, seatingCtx) {
  if (!curr || !isInstrumentSectionRole(curr.rol_gira)) return null;
  if (curr.estado_gira === "ausente") return null;

  const currIsString = isStringInstrument(curr.id_instr);
  const prevInSection =
    !!prev &&
    prev.estado_gira !== "ausente" &&
    isInstrumentSectionRole(prev.rol_gira);
  const prevIsString = prevInSection && isStringInstrument(prev.id_instr);

  if (currIsString) {
    const prevContainer = prevIsString
      ? (seatingCtx?.getContainerId?.(prev.id) ?? null)
      : null;
    const currContainer = seatingCtx?.getContainerId?.(curr.id) ?? null;

    if (prevIsString) {
      const sameContainer =
        String(prevContainer ?? "") === String(currContainer ?? "");
      const sameUnassignedGroup =
        prevContainer == null &&
        currContainer == null &&
        String(prev.id_instr || "") === String(curr.id_instr || "");
      if (sameContainer && (prevContainer != null || sameUnassignedGroup)) {
        return null;
      }
    }

    return separatorForMusician(curr, seatingCtx);
  }

  if (
    prevInSection &&
    String(prev.id_instr || "") === String(curr.id_instr || "")
  ) {
    return null;
  }

  return separatorForMusician(curr, seatingCtx);
}
