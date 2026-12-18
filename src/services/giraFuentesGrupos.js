import { seatingApellidoNombre } from "../utils/integranteDisplayName";
import {
  filterMembershipRowsForProgramDate,
  integranteActiveOnProgramRange,
  membershipActiveOnProgramDate,
} from "../utils/ensembleMembership";
import { buildGiraIntegranteUpsert } from "../utils/giraUtils";
import { bajaGirasIntegrantes } from "./giraRosterAudit";

function normalizeEnsembleId(id) {
  if (id == null || id === "") return null;
  const n = Number(id);
  return Number.isFinite(n) ? n : id;
}

export function toEnsembleIdSet(iterable) {
  const s = new Set();
  for (const id of iterable || []) {
    const key = normalizeEnsembleId(id);
    if (key != null) s.add(key);
  }
  return s;
}

export function toFamilySet(iterable) {
  const s = new Set();
  for (const fam of iterable || []) {
    const key = String(fam ?? "").trim();
    if (key) s.add(key);
  }
  return s;
}

function memberEnsembleIds(member) {
  const ids = new Set();
  for (const ie of member.integrantes_ensambles ?? []) {
    const id = normalizeEnsembleId(ie.ensambles?.id ?? ie.id_ensamble);
    if (id != null) ids.add(id);
  }
  return [...ids];
}

function memberWouldStayInRoster(member, nextIncl, nextExcl, nextFam) {
  const memberEnsIds = memberEnsembleIds(member);
  if (memberEnsIds.some((id) => nextExcl.has(id))) return false;
  const wouldStayViaEnsemble = memberEnsIds.some((id) => nextIncl.has(id));
  const memberFamily = member.instrumentos?.familia?.trim();
  const wouldStayViaFamily = memberFamily && nextFam.has(memberFamily);
  return wouldStayViaEnsemble || wouldStayViaFamily;
}

function getEnsembleExclusionAffected(
  roster,
  prevIncludedEnsembles,
  prevExclEnsembles,
  nextIncludedEnsembles,
  nextExclEnsembles,
  nextFamilies,
  ensemblesList,
) {
  const prevIncl = toEnsembleIdSet(prevIncludedEnsembles);
  const prevExcl = toEnsembleIdSet(prevExclEnsembles);
  const nextIncl = toEnsembleIdSet(nextIncludedEnsembles);
  const nextExcl = toEnsembleIdSet(nextExclEnsembles);
  const nextFam = toFamilySet(nextFamilies);

  const uncheckedEnsembleIds = [...prevIncl].filter((id) => !nextIncl.has(id));
  const newlyExcludedIds = [...nextExcl].filter((id) => !prevExcl.has(id));
  const causeEnsembleIds = new Set([
    ...uncheckedEnsembleIds,
    ...newlyExcludedIds,
  ]);
  if (causeEnsembleIds.size === 0) return [];

  const affected = [];
  for (const member of roster || []) {
    if (member.es_simulacion) continue;
    const memberEnsIds = memberEnsembleIds(member);
    const excludedEnsembleId = memberEnsIds.find((id) =>
      causeEnsembleIds.has(id),
    );
    if (excludedEnsembleId == null) continue;

    const wouldLeave = !memberWouldStayInRoster(
      member,
      nextIncl,
      nextExcl,
      nextFam,
    );
    const isAlreadyManual = Boolean(member.en_giras_integrantes);
    if (!wouldLeave && !isAlreadyManual) continue;

    const causeLabel =
      ensemblesList.find(
        (e) => normalizeEnsembleId(e.value) === excludedEnsembleId,
      )?.label || "Ensamble";
    affected.push({
      member,
      causeLabel,
      causeKind: "ensamble",
      isAlreadyManual,
      defaultSelected: wouldLeave && !isAlreadyManual,
    });
  }
  return affected;
}

function getFamilyExclusionAffected(
  roster,
  prevFamilies,
  nextFamilies,
  nextIncludedEnsembles,
  nextExclEnsembles,
) {
  const prevFam = toFamilySet(prevFamilies);
  const nextFam = toFamilySet(nextFamilies);
  const removedFamilies = [...prevFam].filter((f) => !nextFam.has(f));
  if (removedFamilies.length === 0) return [];

  const nextIncl = toEnsembleIdSet(nextIncludedEnsembles);
  const nextExcl = toEnsembleIdSet(nextExclEnsembles);
  const affected = [];
  for (const member of roster || []) {
    if (member.es_simulacion) continue;
    const memberFamily = member.instrumentos?.familia?.trim();
    if (!memberFamily || !removedFamilies.includes(memberFamily)) continue;

    const wouldLeave = !memberWouldStayInRoster(
      member,
      nextIncl,
      nextExcl,
      nextFam,
    );
    const isAlreadyManual = Boolean(member.en_giras_integrantes);
    if (!wouldLeave && !isAlreadyManual) continue;

    affected.push({
      member,
      causeLabel: memberFamily,
      causeKind: "familia",
      isAlreadyManual,
      defaultSelected: wouldLeave && !isAlreadyManual,
    });
  }
  return affected;
}

function mergeGroupAffected(...lists) {
  const byId = new Map();
  for (const item of lists.flat()) {
    const id = item.member?.id;
    if (id == null) continue;
    const existing = byId.get(id);
    if (!existing) {
      byId.set(id, { ...item });
      continue;
    }
    if (
      item.causeLabel &&
      !String(existing.causeLabel).includes(item.causeLabel)
    ) {
      existing.causeLabel = `${existing.causeLabel}, ${item.causeLabel}`;
    }
    existing.defaultSelected = existing.defaultSelected || item.defaultSelected;
    existing.isAlreadyManual = existing.isAlreadyManual || item.isAlreadyManual;
  }
  return [...byId.values()];
}

export function getGroupBajaAffected(
  roster,
  prevEnsembles,
  prevExclEnsembles,
  prevFamilies,
  nextEnsembles,
  nextExclEnsembles,
  nextFamilies,
  ensemblesList,
) {
  return mergeGroupAffected(
    getEnsembleExclusionAffected(
      roster,
      prevEnsembles,
      prevExclEnsembles,
      nextEnsembles,
      nextExclEnsembles,
      nextFamilies,
      ensemblesList,
    ),
    getFamilyExclusionAffected(
      roster,
      prevFamilies,
      nextFamilies,
      nextEnsembles,
      nextExclEnsembles,
    ),
  );
}

export async function fetchFamilyInclusionAffected(
  supabase,
  addedFamilies,
  currentRoster,
  gira,
) {
  const families = [...toFamilySet(addedFamilies)];
  if (families.length === 0) return [];

  const currentById = new Map((currentRoster || []).map((m) => [m.id, m]));
  const { data, error } = await supabase
    .from("integrantes")
    .select(
      `id, nombre, apellido, nombre_preferencia, apellido_preferencia, mail, condicion, es_simulacion, fecha_alta, fecha_baja,
       instrumentos!inner(instrumento, familia),
       integrantes_ensambles(id, id_ensamble, fecha_desde, fecha_hasta, ensambles(id, ensamble))`,
    )
    .eq("condicion", "Estable")
    .in("instrumentos.familia", families);
  if (error) throw error;

  const affected = [];
  for (const row of data || []) {
    if (row.es_simulacion) continue;
    const familia = row.instrumentos?.familia?.trim();
    if (!familia || !families.includes(familia)) continue;

    const member = {
      ...row,
      nombre_completo: seatingApellidoNombre(row),
    };
    const existing = currentById.get(row.id);
    if (existing) {
      if (!existing.en_giras_integrantes) continue;
      affected.push({
        member: existing,
        causeLabel: familia,
        causeKind: "familia",
        isAlreadyManual: true,
        defaultSelected: false,
      });
      continue;
    }

    if (
      !integranteActiveOnProgramRange(row, gira?.fecha_desde, gira?.fecha_hasta)
    ) {
      continue;
    }

    affected.push({
      member,
      causeLabel: familia,
      causeKind: "familia",
      isAlreadyManual: false,
      defaultSelected: true,
    });
  }
  return affected;
}

function mergeAltaAffected(...lists) {
  const byId = new Map();
  for (const item of lists.flat()) {
    const id = item.member?.id;
    if (id == null) continue;
    const existing = byId.get(id);
    if (!existing) {
      byId.set(id, {
        ...item,
        ensambleLabel: item.causeKind === "ensamble" ? item.causeLabel : "",
        familiaLabel: item.causeKind === "familia" ? item.causeLabel : "",
      });
      continue;
    }
    if (
      item.causeKind === "ensamble" &&
      item.causeLabel &&
      !String(existing.ensambleLabel || "").includes(item.causeLabel)
    ) {
      existing.ensambleLabel = existing.ensambleLabel
        ? `${existing.ensambleLabel}, ${item.causeLabel}`
        : item.causeLabel;
    }
    if (
      item.causeKind === "familia" &&
      item.causeLabel &&
      !String(existing.familiaLabel || "").includes(item.causeLabel)
    ) {
      existing.familiaLabel = existing.familiaLabel
        ? `${existing.familiaLabel}, ${item.causeLabel}`
        : item.causeLabel;
    }
    if (existing.ensambleLabel && existing.familiaLabel) {
      existing.causeKind = "mixto";
    }
    existing.causeLabel = [existing.ensambleLabel, existing.familiaLabel]
      .filter(Boolean)
      .join(", ");
    existing.defaultSelected = existing.defaultSelected || item.defaultSelected;
    existing.isAlreadyManual = existing.isAlreadyManual || item.isAlreadyManual;
  }
  return [...byId.values()];
}

export async function fetchEnsembleInclusionAffected(
  supabase,
  ensembleIds,
  nextIncludedEnsembles,
  nextExclEnsembles,
  nextFamilies,
  currentRoster,
  gira,
  ensemblesList,
) {
  const ids = [...toEnsembleIdSet(ensembleIds)];
  if (ids.length === 0) return [];

  const currentById = new Map((currentRoster || []).map((m) => [m.id, m]));
  const { data: links, error: linksError } = await supabase
    .from("integrantes_ensambles")
    .select("id_integrante, id_ensamble, fecha_desde, fecha_hasta")
    .in("id_ensamble", ids);
  if (linksError) throw linksError;

  const activeLinks = (links || []).filter((link) =>
    membershipActiveOnProgramDate(link, gira?.fecha_desde),
  );
  const personIds = [
    ...new Set(
      activeLinks.map((link) => link.id_integrante).filter((id) => id != null),
    ),
  ];
  if (personIds.length === 0) return [];

  const { data: people, error: peopleError } = await supabase
    .from("integrantes")
    .select(
      `id, nombre, apellido, nombre_preferencia, apellido_preferencia, mail, condicion, es_simulacion, fecha_alta, fecha_baja,
       instrumentos(instrumento, familia),
       integrantes_ensambles(id, id_ensamble, fecha_desde, fecha_hasta, ensambles(id, ensamble))`,
    )
    .in("id", personIds);
  if (peopleError) throw peopleError;

  const linkByPerson = new Map();
  for (const link of activeLinks) {
    if (!linkByPerson.has(link.id_integrante)) {
      linkByPerson.set(link.id_integrante, link);
    }
  }

  const nextIncl = toEnsembleIdSet(nextIncludedEnsembles);
  const nextExcl = toEnsembleIdSet(nextExclEnsembles);
  const nextFam = toFamilySet(nextFamilies);
  const causeIds = toEnsembleIdSet(ids);
  const affected = [];
  const seen = new Set();

  for (const row of people || []) {
    const link = linkByPerson.get(row.id);
    if (!link || row.es_simulacion || seen.has(row.id)) continue;

    const member = {
      ...row,
      nombre_completo: seatingApellidoNombre(row),
      integrantes_ensambles: filterMembershipRowsForProgramDate(
        row.integrantes_ensambles || [],
        gira?.fecha_desde,
      ),
    };
    if (!memberWouldStayInRoster(member, nextIncl, nextExcl, nextFam)) continue;
    if (
      !integranteActiveOnProgramRange(row, gira?.fecha_desde, gira?.fecha_hasta)
    ) {
      continue;
    }

    const causeId =
      memberEnsembleIds(member).find((id) => causeIds.has(id)) ??
      normalizeEnsembleId(link.id_ensamble);
    const causeLabel =
      ensemblesList.find((e) => normalizeEnsembleId(e.value) === causeId)
        ?.label || "Ensamble";

    const existing = currentById.get(row.id);
    if (existing) {
      if (existing.estado_gira === "ausente") continue;
      if (!existing.en_giras_integrantes) continue;
      seen.add(row.id);
      affected.push({
        member: existing,
        causeLabel,
        causeKind: "ensamble",
        isAlreadyManual: true,
        defaultSelected: false,
      });
      continue;
    }

    seen.add(row.id);
    affected.push({
      member,
      causeLabel,
      causeKind: "ensamble",
      isAlreadyManual: false,
      defaultSelected: true,
    });
  }
  return affected;
}

export function fuentesToSets(fuentes) {
  const ensembles = new Set();
  const exclEnsembles = new Set();
  const families = new Set();
  for (const source of fuentes || []) {
    if (source?.tipo === "ENSAMBLE") {
      const id = normalizeEnsembleId(source.valor_id);
      if (id != null) ensembles.add(id);
    } else if (source?.tipo === "EXCL_ENSAMBLE") {
      const id = normalizeEnsembleId(source.valor_id);
      if (id != null) exclEnsembles.add(id);
    } else if (source?.tipo === "FAMILIA") {
      const key = String(source.valor_texto ?? "").trim();
      if (key) families.add(key);
    }
  }
  return { ensembles, exclEnsembles, families };
}

export async function previewGroupSourceChange({
  supabase,
  gira,
  roster,
  ensemblesList,
  prevEnsembles,
  prevExclEnsembles,
  prevFamilies,
  nextEnsembles,
  nextExclEnsembles,
  nextFamilies,
}) {
  const bajaAffected = getGroupBajaAffected(
    roster,
    prevEnsembles,
    prevExclEnsembles,
    prevFamilies,
    nextEnsembles,
    nextExclEnsembles,
    nextFamilies,
    ensemblesList,
  );

  const prevFam = toFamilySet(prevFamilies);
  const nextFam = toFamilySet(nextFamilies);
  const addedFamilies = [...nextFam].filter((f) => !prevFam.has(f));
  const prevExcl = toEnsembleIdSet(prevExclEnsembles);
  const nextExcl = toEnsembleIdSet(nextExclEnsembles);
  const prevIncl = toEnsembleIdSet(prevEnsembles);
  const nextIncl = toEnsembleIdSet(nextEnsembles);
  const addedEnsembleIds = [...nextIncl].filter((id) => !prevIncl.has(id));
  const returnedFromExcl = [...prevExcl].filter((id) => !nextExcl.has(id));
  const ensembleIdsForAlta = [
    ...new Set([...addedEnsembleIds, ...returnedFromExcl]),
  ];

  const familyAlta =
    addedFamilies.length > 0
      ? await fetchFamilyInclusionAffected(
          supabase,
          addedFamilies,
          roster,
          gira,
        )
      : [];
  const ensembleAlta =
    ensembleIdsForAlta.length > 0
      ? await fetchEnsembleInclusionAffected(
          supabase,
          ensembleIdsForAlta,
          nextIncl,
          nextExcl,
          nextFam,
          roster,
          gira,
          ensemblesList,
        )
      : [];

  return {
    bajaAffected,
    altaAffected: mergeAltaAffected(familyAlta, ensembleAlta),
  };
}

export async function replaceGiraGroupFuentes(
  supabase,
  giraId,
  ensembles,
  families,
  exclEnsembles,
) {
  const ens = [...toEnsembleIdSet(ensembles)];
  const fam = [...toFamilySet(families)];
  const excl = [...toEnsembleIdSet(exclEnsembles)];
  const { error: delError } = await supabase
    .from("giras_fuentes")
    .delete()
    .eq("id_gira", giraId);
  if (delError) throw delError;

  const inserts = [
    ...ens.map((id) => ({ id_gira: giraId, tipo: "ENSAMBLE", valor_id: id })),
    ...fam.map((valor) => ({
      id_gira: giraId,
      tipo: "FAMILIA",
      valor_texto: valor,
    })),
    ...excl.map((id) => ({
      id_gira: giraId,
      tipo: "EXCL_ENSAMBLE",
      valor_id: id,
    })),
  ];
  if (inserts.length === 0) return [];
  const { data, error } = await supabase
    .from("giras_fuentes")
    .insert(inserts)
    .select("*");
  if (error) throw error;
  return data || inserts;
}

export function buildGroupNotificationTasks({
  canNotify,
  notifyBaja,
  notifyAlta,
  toDesconvocate = [],
  bajaMotivoText = "",
  bajaMotivoId = "",
  altaMembers = [],
  altaSelectionById = {},
}) {
  const tasks = [];
  if (canNotify && notifyBaja) {
    toDesconvocate.forEach(({ member, causeLabel, causeKind }) => {
      if (!member?.mail) return;
      const nombreCompleto =
        member.nombre_completo || seatingApellidoNombre(member);
      tasks.push({
        id: `baja-excl-${member.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        variant: "BAJA",
        plantillaVariant:
          causeKind === "familia"
            ? "BAJA:exclusion_familia"
            : "BAJA:exclusion_ensamble",
        emails: [member.mail],
        nombres: [nombreCompleto],
        motivoText: bajaMotivoText,
        motivoBajaId: bajaMotivoId || undefined,
        exclusionKind: causeKind === "familia" ? "familia" : "ensamble",
        ensambleLabel: causeKind === "ensamble" ? causeLabel : undefined,
        familiaLabel: causeKind === "familia" ? causeLabel : undefined,
        vars: {
          motivo: bajaMotivoText,
          ensamble: causeKind === "ensamble" ? causeLabel : "",
          familia: causeKind === "familia" ? causeLabel : "",
        },
      });
    });
  }

  if (canNotify && notifyAlta) {
    altaMembers
      .filter((person) => altaSelectionById[person.member.id])
      .forEach((person) => {
        const { member } = person;
        if (!member?.mail) return;
        const nombreCompleto =
          member.nombre_completo || seatingApellidoNombre(member);
        const inclusionKind =
          person?.causeKind === "mixto"
            ? "mixto"
            : person?.causeKind === "ensamble"
              ? "ensamble"
              : "familia";
        tasks.push({
          id: `alta-groups-${member.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          variant: "ALTA",
          plantillaVariant:
            inclusionKind === "mixto"
              ? "ALTA:inclusion_mixta"
              : inclusionKind === "ensamble"
                ? "ALTA:inclusion_ensamble"
                : "ALTA:inclusion_familia",
          emails: [member.mail],
          nombres: [nombreCompleto],
          inclusionKind,
          ensambleLabel: person?.ensambleLabel || "",
          familiaLabel: person?.familiaLabel || "",
          vars: {
            ensamble: person?.ensambleLabel || person?.causeLabel || "",
            familia: person?.familiaLabel || person?.causeLabel || "",
          },
        });
      });
  }
  return tasks;
}

export async function commitGroupSourceChange(
  supabase,
  {
    giraId,
    actorId,
    ensembles,
    families,
    exclEnsembles,
    bajaMembers = [],
    bajaSelectionById = {},
    bajaMotivoText = "",
    bajaMotivoId = "",
    notifyBaja = false,
    altaMembers = [],
    altaSelectionById = {},
    notifyAlta = false,
    canNotify = false,
  },
) {
  const toKeepAsManual = bajaMembers.filter(
    (item) => !item.isAlreadyManual && !bajaSelectionById[item.member.id],
  );
  const toDesconvocate = bajaMembers.filter(
    (item) => bajaSelectionById[item.member.id],
  );

  for (const { member } of toKeepAsManual) {
    const { error } = await supabase.from("giras_integrantes").upsert(
      buildGiraIntegranteUpsert(giraId, member, { estado: "confirmado" }, actorId),
      { onConflict: "id_gira, id_integrante" },
    );
    if (error) throw error;
  }

  const fuentes = await replaceGiraGroupFuentes(
    supabase,
    giraId,
    ensembles,
    families,
    exclEnsembles,
  );

  for (const { member } of toDesconvocate.filter((item) => item.isAlreadyManual)) {
    await bajaGirasIntegrantes(supabase, {
      idGira: giraId,
      actorId,
      integranteIds: [member.id],
      motivo: bajaMotivoText,
    });
  }

  const tasks = buildGroupNotificationTasks({
    canNotify,
    notifyBaja,
    notifyAlta,
    toDesconvocate,
    bajaMotivoText,
    bajaMotivoId,
    altaMembers,
    altaSelectionById,
  });

  return { fuentes, tasks };
}
