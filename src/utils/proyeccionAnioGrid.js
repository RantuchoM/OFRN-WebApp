/**
 * Helpers de la grilla «Proyección del año» (Coordinación).
 * Tilde permitida: desde el 1/1 del año elegido hasta `fecha_hasta` del programa.
 * Corchete de cierre tras el último ensayo ≤ hasta.
 */

import { getAnioProyeccion } from "./ensambleProyeccionConfig";

/** ISO date YYYY-MM-DD from date-like value. */
export function toIsoDate(value) {
  if (!value) return null;
  const s = String(value).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
}

/**
 * True if the ensayo can be linked to the program in the year grid:
 * yearStart ≤ fecha ≤ fecha_hasta (fecha_desde does not block early months).
 * @param {object} program
 * @param {string} ensayoFecha
 * @param {string} [yearStartIso] default inferred from ensayo year if omitted
 */
export function inProgramWindow(program, ensayoFecha, yearStartIso) {
  const day = toIsoDate(ensayoFecha);
  if (!day) return false;
  const desde =
    toIsoDate(yearStartIso) || `${day.slice(0, 4)}-01-01`;
  const hasta =
    toIsoDate(program?.fecha_hasta) ||
    toIsoDate(program?.fecha_desde);
  if (day < desde) return false;
  if (hasta && day > hasta) return false;
  return true;
}

/**
 * Index of the last ensayo column with fecha ≤ program.fecha_hasta.
 * Corchete visual goes after this column (between it and the next).
 * @returns {number} column index, or -1 if none
 */
export function bracketAfterColumnIndex(ensayos, program) {
  const hasta = toIsoDate(program?.fecha_hasta) || toIsoDate(program?.fecha_desde);
  if (!hasta || !Array.isArray(ensayos) || ensayos.length === 0) return -1;
  let last = -1;
  for (let i = 0; i < ensayos.length; i += 1) {
    const day = toIsoDate(ensayos[i]?.fecha);
    if (day && day <= hasta) last = i;
  }
  return last;
}

/** Group ensayos (already sorted) into month buckets for header rows. */
export function groupEnsayosByMonth(ensayos, locale = "es") {
  const groups = [];
  let currentKey = null;
  let current = null;
  for (const ev of ensayos || []) {
    const day = toIsoDate(ev.fecha);
    if (!day) continue;
    const key = day.slice(0, 7); // YYYY-MM
    if (key !== currentKey) {
      currentKey = key;
      const [y, m] = key.split("-").map(Number);
      const label = new Date(y, m - 1, 1).toLocaleDateString(locale, {
        month: "long",
        year: "numeric",
      });
      current = {
        key,
        label: label.charAt(0).toUpperCase() + label.slice(1),
        ensayos: [],
      };
      groups.push(current);
    }
    current.ensayos.push(ev);
  }
  return groups;
}

/** Year bounds as ISO dates. */
export function yearBoundsIso(anio) {
  const y = Number(anio);
  return {
    start: `${y}-01-01`,
    end: `${y}-12-31`,
  };
}

/** Pair key for Set of associations. */
export function assocKey(idEvento, idPrograma) {
  return `${Number(idEvento)}:${Number(idPrograma)}`;
}

/** Máximo de programas asociados a un mismo ensayo. */
export const MAX_PROGRAMAS_POR_ENSAYO = 2;

/**
 * Map id_evento → Set<id_programa> from association key set (`evento:programa`).
 */
export function programsByEnsayoFromAssoc(associationKeys) {
  const map = new Map();
  for (const key of associationKeys || []) {
    const [ev, prog] = String(key).split(":");
    const idEv = Number(ev);
    const idProg = Number(prog);
    if (!Number.isFinite(idEv) || !Number.isFinite(idProg)) continue;
    if (!map.has(idEv)) map.set(idEv, new Set());
    map.get(idEv).add(idProg);
  }
  return map;
}

/** How many programs are linked to this ensayo. */
export function countProgramsOnEnsayo(programsByEnsayo, idEvento) {
  return programsByEnsayo.get(Number(idEvento))?.size || 0;
}

/**
 * Column index of the first ensayo linked to this program (−1 if none).
 * Cells before this index are shown muted (antes del primer seleccionado).
 */
export function firstSelectedEnsayoColumnIndex(
  ensayos,
  programId,
  associationSet,
) {
  const pid = Number(programId);
  if (!Number.isFinite(pid) || !Array.isArray(ensayos)) return -1;
  for (let i = 0; i < ensayos.length; i += 1) {
    const idEv = Number(ensayos[i]?.id);
    if (!Number.isFinite(idEv)) continue;
    if (associationSet.has(assocKey(idEv, pid))) return i;
  }
  return -1;
}

/**
 * For a program row: exclusive ensayos (solo ese programa) count 1;
 * shared (2+ programas en el ensayo) count 0.5 each.
 * @returns {{ exclusive: number, shared: number, label: string, total: number }}
 */
export function programEnsayoShareStats(programId, programsByEnsayo) {
  const pid = Number(programId);
  let exclusive = 0;
  let shared = 0;
  for (const [, progs] of programsByEnsayo) {
    if (!progs.has(pid)) continue;
    if (progs.size >= 2) shared += 1;
    else exclusive += 1;
  }
  const total = exclusive + shared * 0.5;
  return {
    exclusive,
    shared,
    total,
    label: formatProgramEnsayoCounter(exclusive, shared),
  };
}

/** "5 + 3×0.5" | "5" | "3×0.5" | "0" */
export function formatProgramEnsayoCounter(exclusive, shared) {
  const ex = Number(exclusive) || 0;
  const sh = Number(shared) || 0;
  if (ex > 0 && sh > 0) return `${ex} + ${sh}×0.5`;
  if (ex > 0) return String(ex);
  if (sh > 0) return `${sh}×0.5`;
  return "0";
}

/** Tipos de programa «generales» de la vista combinada. */
export const PROGRAMAS_GENERALES_TIPOS = ["Sinfónico", "Camerata Filarmónica"];

/** Número de ensayos legible: 6 → "6", 6.5 → "6.5". */
export function formatEnsayosTotal(n) {
  const v = Number(n) || 0;
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}

/**
 * Matriz ensamble × programa de ensayos de preparación (vista combinada).
 * Misma regla que la fila del ensamble: ensayo con 1 programa = 1;
 * ensayo compartido (2 programas) = 0.5.
 *
 * @param {object} p
 * @param {Array<{id:number}>} p.programs  filas (programas generales)
 * @param {Array<{ idEnsamble:number, idEvento:number, programIds:number[] }>} p.ensayoRows
 * @returns {{
 *   cells: Map<string,{exclusive:number,shared:number,total:number}>,
 *   totalByEnsamble: Map<number,number>,
 *   programasConEnsayoByEnsamble: Map<number,number>,
 *   totalByPrograma: Map<number,number>,
 *   max: number,
 * }}
 */
export function buildPreparacionMatrix({ programs, ensayoRows }) {
  const rowIds = new Set(
    (programs || []).map((p) => Number(p.id)).filter(Number.isFinite),
  );
  const cells = new Map();
  const seen = new Set();
  for (const row of ensayoRows || []) {
    const idEns = Number(row?.idEnsamble);
    const idEv = Number(row?.idEvento);
    if (!Number.isFinite(idEns) || !Number.isFinite(idEv)) continue;
    const dedupe = `${idEns}:${idEv}`;
    if (seen.has(dedupe)) continue;
    seen.add(dedupe);
    const progIds = [
      ...new Set((row.programIds || []).map(Number).filter(Number.isFinite)),
    ];
    const isShared = progIds.length >= 2;
    for (const pid of progIds) {
      if (!rowIds.has(pid)) continue;
      const key = `${idEns}:${pid}`;
      const cell = cells.get(key) || { exclusive: 0, shared: 0, total: 0 };
      if (isShared) cell.shared += 1;
      else cell.exclusive += 1;
      cell.total = cell.exclusive + cell.shared * 0.5;
      cells.set(key, cell);
    }
  }

  const totalByEnsamble = new Map();
  const programasConEnsayoByEnsamble = new Map();
  const totalByPrograma = new Map();
  let max = 0;
  for (const [key, cell] of cells) {
    const [e, p] = key.split(":").map(Number);
    totalByEnsamble.set(e, (totalByEnsamble.get(e) || 0) + cell.total);
    totalByPrograma.set(p, (totalByPrograma.get(p) || 0) + cell.total);
    if (cell.total > 0) {
      programasConEnsayoByEnsamble.set(
        e,
        (programasConEnsayoByEnsamble.get(e) || 0) + 1,
      );
    }
    if (cell.total > max) max = cell.total;
  }
  return {
    cells,
    totalByEnsamble,
    programasConEnsayoByEnsamble,
    totalByPrograma,
    max,
  };
}

/** Tag de convocatoria parcial (solo integrantes sueltos). */
export function formatIntegrantesConvocadosTag(n) {
  const count = Number(n) || 0;
  if (count === 1) return "1 integrante convocado";
  return `${count} integrantes convocados`;
}

/**
 * Agrupa filas de `giras_fuentes` por id_gira.
 * @returns {Map<number, object[]>}
 */
export function groupFuentesByGiraId(fuentesRows) {
  const map = new Map();
  for (const row of fuentesRows || []) {
    const id = Number(row?.id_gira);
    if (!Number.isFinite(id)) continue;
    if (!map.has(id)) map.set(id, []);
    map.get(id).push(row);
  }
  return map;
}

/** Corte de mitades de proyección (igual que presets del DateRangePicker). */
export const PROYECCION_HALF_CUT_MD = "07-09"; // hasta el 9/7 inclusive = 1ª mitad

/** Cuántos ensayos futuros muestra la grilla en móvil. */
export const MOBILE_PROYECCION_ENSAYOS = 10;

/**
 * Presets del DateRangePicker en Proyección: año objetivo (`getAnioProyeccion`).
 */
export function buildProyeccionDatePresets(today = new Date()) {
  const y = getAnioProyeccion(today);
  return [
    {
      id: "proyeccion_year",
      label: `Año ${y}`,
      range: () => ({
        start: `${y}-01-01`,
        end: `${y}-12-31`,
      }),
    },
    {
      id: "proyeccion_first_half",
      label: `Primera mitad ${y} (hasta el 9 de julio)`,
      range: () => ({
        start: `${y}-01-01`,
        end: `${y}-07-09`,
      }),
    },
    {
      id: "proyeccion_second_half",
      label: `Segunda mitad ${y} (hasta el 31/12)`,
      range: () => ({
        start: `${y}-07-10`,
        end: `${y}-12-31`,
      }),
    },
    {
      id: "custom",
      label: "Rango personalizado",
      range: null,
    },
  ];
}

/**
 * Rango por defecto en escritorio = mitades del **año de proyección**
 * (`getAnioProyeccion`, p. ej. 2027):
 * - hoy ≤ 9/7 de ese año → 1ª mitad
 * - después → 2ª mitad
 * @returns {{ start: string, end: string }}
 */
export function defaultProyeccionDateRange(today = new Date()) {
  const y = getAnioProyeccion(today);
  const iso =
    toIsoDate(
      `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`,
    ) || `${y}-01-01`;
  const cut = `${y}-${PROYECCION_HALF_CUT_MD}`;
  if (iso <= cut) {
    return { start: `${y}-01-01`, end: cut };
  }
  return { start: `${y}-07-10`, end: `${y}-12-31` };
}

/**
 * Primeros `limit` ensayos con fecha ≥ fromIso (ya ordenados).
 */
export function sliceUpcomingEnsayos(ensayos, fromIso, limit = MOBILE_PROYECCION_ENSAYOS) {
  const from = toIsoDate(fromIso) || fromIso;
  const n = Number(limit) || MOBILE_PROYECCION_ENSAYOS;
  const out = [];
  for (const ev of ensayos || []) {
    const day = toIsoDate(ev?.fecha);
    if (!day || day < from) continue;
    out.push(ev);
    if (out.length >= n) break;
  }
  return out;
}


/* ───────────── Vista semanal (Admin): ensambles × semanas lun–dom ───────────── */

const MESES_CORTOS = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];

function isoToLocalDate(iso) {
  const [y, m, d] = String(iso).split("-").map(Number);
  return new Date(y, m - 1, d);
}

function localDateToIso(d) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Lunes (ISO yyyy-mm-dd) de la semana que contiene `iso`. */
export function mondayOfIso(iso) {
  const d = isoToLocalDate(iso);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return localDateToIso(d);
}

/**
 * Semanas lunes–domingo que cubren [startIso, endIso].
 * @returns {Array<{key:string,start:string,end:string,label:string}>} key = lunes
 */
export function buildWeeksRange(startIso, endIso) {
  const s = toIsoDate(startIso);
  const e = toIsoDate(endIso) || s;
  if (!s || !e) return [];
  const weeks = [];
  const cur = isoToLocalDate(mondayOfIso(s));
  const last = isoToLocalDate(e);
  while (cur <= last && weeks.length < 120) {
    const start = localDateToIso(cur);
    const endD = new Date(cur);
    endD.setDate(endD.getDate() + 6);
    weeks.push({
      key: start,
      start,
      end: localDateToIso(endD),
      label: formatWeekLabel(cur, endD),
    });
    cur.setDate(cur.getDate() + 7);
  }
  return weeks;
}

/** "14–20/12" o, si cruza de mes, "28/12–3/01". */
export function formatWeekLabel(startDate, endDate) {
  const pad = (n) => String(n).padStart(2, "0");
  const a = `${startDate.getDate()}`;
  const b = `${endDate.getDate()}`;
  if (startDate.getMonth() === endDate.getMonth()) {
    return `${a}–${b}/${pad(endDate.getMonth() + 1)}`;
  }
  return `${a}/${pad(startDate.getMonth() + 1)}–${b}/${pad(endDate.getMonth() + 1)}`;
}

/** Mes corto para agrupar encabezados de semana ("dic"). */
export function weekMonthShort(weekStartIso) {
  return MESES_CORTOS[isoToLocalDate(weekStartIso).getMonth()];
}

/** Etiqueta de programa: "mes_letra | nomenclador" (fallback nombre_gira). */
export function formatProgramaMesNomenclador(program) {
  const label = [program?.mes_letra, program?.nomenclador]
    .map((x) => String(x ?? "").trim())
    .filter(Boolean)
    .join(" | ");
  return label || program?.nombre_gira || `#${program?.id}`;
}

/**
 * Matriz ensamble × semana. Cada celda = lista de { programId, total, exclusive,
 * shared } por programa (regla 1 exclusivo / 0.5 compartido). Los ensayos sin
 * programa visible se omiten.
 *
 * @param {object} p
 * @param {Array<{id:number}>} p.programs programas visibles (solo se cuentan esos)
 * @param {Array<{idEnsamble:number,idEvento:number,fecha:string,programIds:number[]}>} p.ensayoRows
 * @param {Array<{key:string,start:string,end:string}>} p.weeks
 * @returns {{ cells: Map<string, Array>, totalByEnsamble: Map<number,number> }}
 */
export function buildSemanasMatrix({ programs, ensayoRows, weeks }) {
  const rowIds = new Set((programs || []).map((p) => Number(p.id)));
  const weekKeys = new Set((weeks || []).map((w) => w.key));
  const cells = new Map(); // `${ens}:${weekKey}` → Map(programId|null → entry)
  const totalByEnsamble = new Map();
  const seen = new Set();

  for (const row of ensayoRows || []) {
    const idEns = Number(row?.idEnsamble);
    const idEv = Number(row?.idEvento);
    const fecha = toIsoDate(row?.fecha);
    if (!Number.isFinite(idEns) || !Number.isFinite(idEv) || !fecha) continue;
    const dedupe = `${idEns}:${idEv}`;
    if (seen.has(dedupe)) continue;
    seen.add(dedupe);

    const weekKey = mondayOfIso(fecha);
    if (!weekKeys.has(weekKey)) continue;

    const progIds = [
      ...new Set((row.programIds || []).map(Number).filter(Number.isFinite)),
    ];
    // Sin programa, o solo con programas no visibles (p. ej. Jazz): se omite.
    if (!progIds.some((id) => rowIds.has(id))) continue;
    const isShared = progIds.length >= 2;
    const targets = progIds.filter((id) => rowIds.has(id));

    const ck = `${idEns}:${weekKey}`;
    const cell = cells.get(ck) || new Map();
    for (const pid of targets) {
      const entry = cell.get(pid) || { programId: pid, exclusive: 0, shared: 0, total: 0 };
      if (isShared) entry.shared += 1;
      else entry.exclusive += 1;
      entry.total = entry.exclusive + entry.shared * 0.5;
      cell.set(pid, entry);
      if (pid != null) {
        totalByEnsamble.set(idEns, (totalByEnsamble.get(idEns) || 0) + (isShared ? 0.5 : 1));
      }
    }
    cells.set(ck, cell);
  }

  const out = new Map();
  for (const [k, map] of cells) out.set(k, [...map.values()]);
  return { cells: out, totalByEnsamble };
}
