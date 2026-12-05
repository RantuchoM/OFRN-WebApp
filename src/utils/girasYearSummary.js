import { membershipActiveOnProgramDate } from "./ensembleMembership";
import { programOverlapsDateRange, toLocalDateString } from "./giraDateRange";
import { PROGRAM_TYPES, programaExcluidoDeReportes } from "./giraUtils";

const ENSAYO_TIPO_ID = 13;

/** Sinfónico + Camerata Filarmónica: tipos que muestran «(m locales)» en el resumen. */
export const TIPOS_GIRA_LOCALES_RESUMEN = [
  "Sinfónico",
  "Camerata Filarmónica",
];

function localidadIdFromRow(row) {
  const raw = row?.id_localidad ?? row?.localidades?.id;
  if (raw == null || raw === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function programLocalidadIdsForLocales(program) {
  const ids = [];
  for (const row of program?.giras_localidades || []) {
    const id = localidadIdFromRow(row);
    if (id != null) ids.push(id);
  }
  if (ids.length) return [...new Set(ids)];
  const segs = program?.giras_tramo_segmentos?.length
    ? program.giras_tramo_segmentos
    : program?.tramos || [];
  for (const seg of segs) {
    for (const row of seg?.giras_tramo_localidades || []) {
      const id = localidadIdFromRow(row);
      if (id != null) ids.push(id);
    }
    for (const raw of seg?.localidad_ids || []) {
      const id = Number(raw);
      if (Number.isFinite(id) && id > 0) ids.push(id);
    }
  }
  return [...new Set(ids)];
}

/**
 * Casa plena: todas las sedes son la localidad efectiva de la persona.
 * Paridad con `giraTramoPesos` / badge Local (sin import circular).
 */
export function isGiraLocalParaPersona(program, homeLocalidadId) {
  const home =
    homeLocalidadId != null && homeLocalidadId !== ""
      ? Number(homeLocalidadId)
      : null;
  if (!Number.isFinite(home) || home <= 0) return false;
  const locs = programLocalidadIdsForLocales(program);
  if (!locs.length) return false;
  return locs.every((id) => String(id) === String(home));
}

/** Programas en borrador no entran en contadores de UX (resumen anual, etc.). */
export function isProgramBorrador(program) {
  return (program?.estado || "Borrador").trim() === "Borrador";
}

/** Borrador o Cancelada: fuera de reportes / year summary. */
export function isProgramExcludedFromReports(program) {
  return programaExcluidoDeReportes(program);
}

/** Límites de calendario para un año concreto (zona local, YYYY-MM-DD). */
export function yearBounds(year) {
  const y = Number(year);
  const safe = Number.isFinite(y) ? y : new Date().getFullYear();
  return {
    year: safe,
    desde: `${safe}-01-01`,
    hasta: `${safe}-12-31`,
  };
}

export function currentYearBounds(d = new Date()) {
  return yearBounds(d.getFullYear());
}

/**
 * Cuenta programas visibles en el año, agrupados por tipo.
 * Vigente/Pausada van a `counts`; estado `Borrador` va a `draftCounts`.
 * `Cancelada` no cuenta en ningún lado.
 */
export function countProgramsByTypeSplit(programs, { desde, hasta }) {
  const counts = {};
  const draftCounts = {};
  const referenceDate = toLocalDateString();
  for (const program of programs || []) {
    if (
      !programOverlapsDateRange(program, desde, hasta, referenceDate)
    ) {
      continue;
    }
    if (programaExcluidoDeReportes(program) && !isProgramBorrador(program)) {
      continue;
    }
    const tipo = program.tipo || "General";
    if (isProgramBorrador(program)) {
      draftCounts[tipo] = (draftCounts[tipo] || 0) + 1;
      continue;
    }
    counts[tipo] = (counts[tipo] || 0) + 1;
  }
  return { counts, draftCounts };
}

/** Cuenta programas no-borrador visibles en el año, agrupados por tipo. */
export function countProgramsByType(programs, range) {
  return countProgramsByTypeSplit(programs, range).counts;
}

export function orderedProgramTypeEntries(counts, draftCounts = {}) {
  const known = Object.keys(PROGRAM_TYPES).filter((k) => k !== "default");
  const entries = known
    .map((tipo) => ({
      tipo,
      count: counts[tipo] || 0,
      draftCount: draftCounts[tipo] || 0,
    }))
    .filter((row) => row.count > 0 || row.draftCount > 0);

  const knownSet = new Set(known);
  const extraTipos = new Set([
    ...Object.keys(counts || {}),
    ...Object.keys(draftCounts || {}),
  ]);
  for (const tipo of extraTipos) {
    if (knownSet.has(tipo)) continue;
    const count = counts[tipo] || 0;
    const draftCount = draftCounts[tipo] || 0;
    if (count > 0 || draftCount > 0) {
      entries.push({ tipo, count, draftCount });
    }
  }
  return entries;
}

/**
 * ¿El integrante está convocado a este ensayo de ensamble (tipo 13)?
 * Misma lógica base que agenda / reporte de check-in.
 */
export function isIntegranteConvocadoToEnsayo(
  evt,
  integranteId,
  memberships,
  customByEventId,
) {
  if (!evt || evt.is_deleted) return false;
  if (Number(evt.id_tipo_evento) !== ENSAYO_TIPO_ID) return false;
  if (evt.tecnica) return false;

  const custom = customByEventId?.get(evt.id);
  if (custom?.tipo === "ausente") return false;
  if (custom?.tipo === "invitado" || custom?.tipo === "adicional") {
    return true;
  }

  const ensambleIds = (evt.eventos_ensambles || [])
    .map((row) => Number(row.id_ensamble))
    .filter(Number.isFinite);
  if (!ensambleIds.length) return false;

  const uid = Number(integranteId);
  const myMemberships = (memberships || []).filter(
    (m) => Number(m.id_integrante) === uid,
  );

  return ensambleIds.some((ensId) => {
    const mem = myMemberships.find((m) => Number(m.id_ensamble) === ensId);
    if (!mem) return false;
    return membershipActiveOnProgramDate(mem, evt.fecha);
  });
}

export function countConvokedEnsayos(
  events,
  integranteId,
  memberships,
  customRows,
  draftGiraIds,
) {
  const customByEventId = new Map();
  for (const row of customRows || []) {
    customByEventId.set(row.id_evento, row);
  }

  let count = 0;
  let draftCount = 0;
  const drafts = draftGiraIds instanceof Set ? draftGiraIds : new Set();
  for (const evt of events || []) {
    if (
      !isIntegranteConvocadoToEnsayo(
        evt,
        integranteId,
        memberships,
        customByEventId,
      )
    ) {
      continue;
    }
    if (evt.id_gira != null && drafts.has(evt.id_gira)) {
      draftCount += 1;
    } else {
      count += 1;
    }
  }
  return { count, draftCount };
}

/**
 * Giras Sinf/CF locales del resumen personal: casa plena según localidad
 * efectiva de viáticos (fallback residencia). Universo = programas en los
 * que la persona participa (ensamble, familia o individual / nómina).
 * @returns {{ total: number, byTipo: Record<string, number> }}
 */
export function countGirasLocalesPersonales(
  programs,
  homeLocalidadId,
  { desde, hasta } = {},
) {
  const tipos = new Set(TIPOS_GIRA_LOCALES_RESUMEN);
  const referenceDate = toLocalDateString();
  const byTipo = {};
  for (const tipo of TIPOS_GIRA_LOCALES_RESUMEN) byTipo[tipo] = 0;
  let total = 0;

  for (const program of programs || []) {
    const tipo = program?.tipo || "";
    if (!tipos.has(tipo)) continue;
    if (isProgramBorrador(program) || isProgramExcludedFromReports(program)) {
      continue;
    }
    if (
      desde &&
      hasta &&
      !programOverlapsDateRange(program, desde, hasta, referenceDate)
    ) {
      continue;
    }
    if (!isGiraLocalParaPersona(program, homeLocalidadId)) continue;
    byTipo[tipo] = (byTipo[tipo] || 0) + 1;
    total += 1;
  }
  return { total, byTipo };
}
