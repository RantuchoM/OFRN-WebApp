/**
 * Convocatoria en «Proyección del año» — dos criterios, sin mezclar:
 *
 * 1) Grupo (fila plena vs tenue):
 *    ENSAMBLE / FAMILIA / camerata CF − EXCL_ENSAMBLE
 *    → `classifyProgramaEnsambleConvocatoria` (mismo motor que conflicto/Agenda).
 *
 * 2) Tag «n integrantes convocados» (solo si NO hay convocatoria de grupo):
 *    integrantes del ensamble en el roster de seating (`fetchRosterForGira` lite).
 *    Hace falta el roster: muchas giras no tienen filas en `giras_integrantes`
 *    (entran solo por ENSAMBLE/FAMILIA de otro grupo).
 */

import { fetchRosterForGira } from "../hooks/useGiraRoster";
import { integranteKey } from "./integranteIds";
import { classifyProgramaEnsambleConvocatoria } from "./serviciosEnsambleReport";

const ROSTER_CHUNK = 6;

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
 * Cuenta miembros del ensamble presentes en un roster de seating (≠ ausente).
 */
export function countEnsambleMembersOnRoster(roster, memberKeys) {
  const members =
    memberKeys instanceof Set
      ? memberKeys
      : new Set((memberKeys || []).map(integranteKey).filter(Boolean));
  if (!members.size) return 0;
  let n = 0;
  for (const row of roster || []) {
    if (row?.estado_gira === "ausente") continue;
    const mk = integranteKey(row.id);
    if (mk && members.has(mk)) n += 1;
  }
  return n;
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

  for (let i = 0; i < partialPrograms.length; i += ROSTER_CHUNK) {
    const chunk = partialPrograms.slice(i, i + ROSTER_CHUNK);
    await Promise.all(
      chunk.map(async (program) => {
        const fuentes = program.giras_fuentes || [];
        const { roster } = await fetchRosterForGira(supabase, program, {
          lite: true,
          fuentesOverride: fuentes,
        });
        const entry = map.get(Number(program.id));
        if (!entry) return;
        map.set(Number(program.id), {
          ...entry,
          count: countEnsambleMembersOnRoster(roster, members),
        });
      }),
    );
  }

  return map;
}
