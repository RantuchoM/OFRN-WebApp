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

