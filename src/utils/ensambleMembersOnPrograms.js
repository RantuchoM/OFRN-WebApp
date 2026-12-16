/**
 * ¿Cuántos integrantes de un conjunto (p. ej. un ensamble) están en el roster
 * de cada programa? — sin resolver el roster completo de cada gira.
 *
 * `fetchRosterForGira` arma TODA la nómina (todos los miembros de cada ensamble
 * convocado + todas las estables de cada familia) y recién después filtra. Para
 * contar ≤ N personas conocidas alcanza con 4 queries en bloque (miembros,
 * sus membresías, fuentes y `giras_integrantes`) y la misma regla en memoria.
 *
 * Reglas (espejo de `fetchRosterForGira`, modo lite):
 *  - fila en `giras_integrantes` → está (cuenta si estado ≠ 'ausente').
 *  - si no: base (miembro vigente de un ENSAMBLE convocado, o Estable de una
 *    FAMILIA convocada) y NO miembro vigente de un EXCL_ENSAMBLE, y con legajo
 *    activo en el rango del programa.
 * Vigencia de membresía: fecha_desde del programa (hoy si falta).
 */

import {
  integranteActiveOnProgramRange,
  membershipActiveOnProgramDate,
} from "./ensembleMembership";
import { integranteIdForDb, integranteKey } from "./integranteIds";

const IN_CHUNK = 150;

function chunk(list, size = IN_CHUNK) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

async function selectChunked(buildQuery, values) {
  const parts = await Promise.all(
    chunk(values).map(async (vals) => {
      const { data, error } = await buildQuery(vals);
      if (error) throw error;
      return data || [];
    }),
  );
  return parts.flat();
}

function todayIso() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/**
 * Función pura: arma el conteo a partir de los datos ya traídos.
 * @param {object} p
 * @param {Array<{id:number,fecha_desde?:string,fecha_hasta?:string}>} p.programs
 * @param {Array} p.members integrantes { id, fecha_alta, fecha_baja, condicion, instrumentos }
 * @param {Array} p.memberships integrantes_ensambles { id_integrante, id_ensamble, fecha_desde, fecha_hasta }
 * @param {Map<number,Array>|Record<number,Array>} p.fuentesByGira
 * @param {Array} p.giRows giras_integrantes { id_gira, id_integrante, estado }
 * @returns {Map<number, number>} id_programa → n integrantes (≠ ausente)
 */
export function countMembersOnProgramRosters({
  programs,
  members,
  memberships,
  fuentesByGira,
  giRows,
}) {
  const getFuentes = (pid) =>
    fuentesByGira instanceof Map
      ? fuentesByGira.get(pid) || []
      : fuentesByGira?.[pid] || [];

  const membershipsByMember = new Map();
  for (const row of memberships || []) {
    const k = integranteKey(row.id_integrante);
    if (!k) continue;
    if (!membershipsByMember.has(k)) membershipsByMember.set(k, []);
    membershipsByMember.get(k).push(row);
  }

  const giByProgram = new Map(); // pid → Map<memberKey, estado>
  for (const row of giRows || []) {
    const pid = Number(row.id_gira);
    const k = integranteKey(row.id_integrante);
    if (!Number.isFinite(pid) || !k) continue;
    if (!giByProgram.has(pid)) giByProgram.set(pid, new Map());
    giByProgram.get(pid).set(k, row.estado ?? "confirmado");
  }

  const counts = new Map();
  for (const program of programs || []) {
    const pid = Number(program.id);
    if (!Number.isFinite(pid)) continue;

    const inclEns = new Set();
    const inclFam = new Set();
    const exclEns = new Set();
    for (const f of getFuentes(pid)) {
      if (f.tipo === "ENSAMBLE") inclEns.add(Number(f.valor_id));
      else if (f.tipo === "FAMILIA") inclFam.add(f.valor_texto);
      else if (f.tipo === "EXCL_ENSAMBLE") exclEns.add(Number(f.valor_id));
    }

    const refDesde = program.fecha_desde || todayIso();
    const overrides = giByProgram.get(pid);
    let n = 0;

    for (const m of members || []) {
      const k = integranteKey(m.id);
      if (!k) continue;

      if (overrides?.has(k)) {
        if (overrides.get(k) !== "ausente") n += 1;
        continue;
      }

      const active = (membershipsByMember.get(k) || []).filter((r) =>
        membershipActiveOnProgramDate(r, refDesde),
      );
      if (exclEns.size && active.some((r) => exclEns.has(Number(r.id_ensamble))))
        continue;

      const viaEns =
        inclEns.size > 0 &&
        active.some((r) => inclEns.has(Number(r.id_ensamble)));
      const instr = Array.isArray(m.instrumentos)
        ? m.instrumentos[0]
        : m.instrumentos;
      const viaFam =
        inclFam.size > 0 &&
        m.condicion === "Estable" &&
        inclFam.has(instr?.familia);
      if (!viaEns && !viaFam) continue;

      if (
        integranteActiveOnProgramRange(m, program.fecha_desde, program.fecha_hasta)
      ) {
        n += 1;
      }
    }
    counts.set(pid, n);
  }
  return counts;
}

/**
 * Trae en bloque lo necesario y devuelve id_programa → n integrantes.
 * @param {object} supabase
 * @param {object} p
 * @param {Array} p.programs  con id, fecha_desde, fecha_hasta
 * @param {Iterable<string|number>} p.memberKeys ids de integrantes a contar
 * @param {Map<number,Array>} [p.fuentesByGira] si ya las tenés (evita 1 query)
 */
export async function fetchMembersOnProgramRosters(
  supabase,
  { programs, memberKeys, fuentesByGira = null },
) {
  const progIds = [
    ...new Set((programs || []).map((p) => Number(p.id)).filter(Number.isFinite)),
  ];
  const memberDbIds = [
    ...new Set(
      [...(memberKeys || [])]
        .map(integranteIdForDb)
        .filter((id) => id != null),
    ),
  ];
  if (!supabase || !progIds.length || !memberDbIds.length) return new Map();

  const fuentesPromise = fuentesByGira
    ? Promise.resolve(fuentesByGira)
    : selectChunked(
        (ids) =>
          supabase
            .from("giras_fuentes")
            .select("id_gira, tipo, valor_id, valor_texto")
            .in("id_gira", ids),
        progIds,
      ).then((rows) => {
        const map = new Map();
        for (const r of rows) {
          const id = Number(r.id_gira);
          if (!map.has(id)) map.set(id, []);
          map.get(id).push(r);
        }
        return map;
      });

  const [members, memberships, giRows, fuentes] = await Promise.all([
    selectChunked(
      (ids) =>
        supabase
          .from("integrantes")
          .select("id, fecha_alta, fecha_baja, condicion, instrumentos(familia)")
          .in("id", ids),
      memberDbIds,
    ),
    selectChunked(
      (ids) =>
        supabase
          .from("integrantes_ensambles")
          .select("id_integrante, id_ensamble, fecha_desde, fecha_hasta")
          .in("id_integrante", ids),
      memberDbIds,
    ),
    // giras_integrantes: por programa (chunk) y luego ∩ miembros en el query.
    Promise.all(
      chunk(progIds).map(async (ids) => {
        const rows = [];
        for (const mIds of chunk(memberDbIds)) {
          const { data, error } = await supabase
            .from("giras_integrantes")
            .select("id_gira, id_integrante, estado")
            .in("id_gira", ids)
            .in("id_integrante", mIds);
          if (error) throw error;
          rows.push(...(data || []));
        }
        return rows;
      }),
    ).then((parts) => parts.flat()),
    fuentesPromise,
  ]);

  return countMembersOnProgramRosters({
    programs,
    members,
    memberships,
    fuentesByGira: fuentes,
    giRows,
  });
}
