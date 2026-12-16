/**
 * Convocatoria en «Proyección del año» — dos criterios, sin mezclar:
 *
 * 1) Grupo (fila plena vs tenue):
 *    ENSAMBLE / FAMILIA / camerata CF − EXCL_ENSAMBLE
 *    → `classifyProgramaEnsambleConvocatoria` (mismo motor que conflicto/Agenda).
 *
 * 2) Tag «n integrantes convocados» (solo si NO hay convocatoria de grupo):
 *    integrantes del ensamble que están en el roster del programa. Se calcula en
 *    bloque (`ensambleMembersOnPrograms.js`, misma regla que `fetchRosterForGira`
 *    pero solo para esas personas): muchas giras no tienen filas en
 *    `giras_integrantes` (entran por ENSAMBLE/FAMILIA de otro grupo).
 */

import { fetchMembersOnProgramRosters } from "./ensambleMembersOnPrograms";
import { integranteKey } from "./integranteIds";
import { classifyProgramaEnsambleConvocatoria } from "./serviciosEnsambleReport";

/**
 * ¿El ensamble está convocado como grupo a este programa?
 * @returns {{ isGrupo: boolean, via: string|null, status: string }}
 */
export function proyeccionGrupoConvocatoria(programWithFuentes, ensamble) {
  const cls = classifyProgramaEnsambleConvocatoria(
    programWithFuentes,
    ensamble,
  );
  return {
    isGrupo: cls.status === "convocado",
    via: cls.via,
    status: cls.status,
  };
}

/**
 * Arma el mapa por programa para la grilla.
 * - isPartial / via ← criterio grupo (fuentes)
 * - count ← roster seating ∩ miembros del ensamble (solo si isPartial)
 *
 * @returns {Promise<Map<number, { isPartial: boolean, via: string|null, count: number }>>}
 */
export async function buildProyeccionConvocatoriaMap({
  supabase,
  programs,
  ensamble,
  fuentesByGira,
  memberKeys,
}) {
  const members =
    memberKeys instanceof Set
      ? memberKeys
      : new Set((memberKeys || []).map(integranteKey).filter(Boolean));

  const map = new Map();
  const partialPrograms = [];

  for (const p of programs || []) {
    const pid = Number(p.id);
    if (!Number.isFinite(pid)) continue;
    const fuentes = fuentesByGira?.get(pid) || p.giras_fuentes || [];
    const withFuentes = { ...p, giras_fuentes: fuentes };
    const grupo = proyeccionGrupoConvocatoria(withFuentes, ensamble);
    if (grupo.isGrupo) {
      map.set(pid, { isPartial: false, via: grupo.via, count: 0 });
    } else {
      map.set(pid, { isPartial: true, via: grupo.via, count: 0 });
      partialPrograms.push({ ...withFuentes, id: pid });
    }
  }

  if (!supabase || !members.size || partialPrograms.length === 0) {
    return map;
  }

  // 4 queries en bloque (miembros, membresías, giras_integrantes; fuentes ya
  // las tenemos) en vez de un roster completo por programa.
  const counts = await fetchMembersOnProgramRosters(supabase, {
    programs: partialPrograms,
    memberKeys: members,
    fuentesByGira,
  });
  for (const program of partialPrograms) {
    const pid = Number(program.id);
    const entry = map.get(pid);
    if (entry) map.set(pid, { ...entry, count: counts.get(pid) || 0 });
  }

  return map;
}
