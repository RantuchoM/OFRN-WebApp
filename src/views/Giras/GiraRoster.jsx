import React, { useState, useEffect, useLayoutEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  IconUsers,
  IconPlus,
  IconX,
  IconTrash,
  IconLoader,
  IconSearch,
  IconAlertCircle,
  IconAlertTriangle,
  IconCheck,
  IconChevronDown,
  IconMusic,
  IconSettingsWheel,
  IconMap,
  IconUserPlus,
  IconPencil,
  IconCopy,
  IconFilter,
  IconArrowRight,
  IconSend,
  IconBell,
  IconTag,
  IconUpload,
} from "../../components/ui/Icons";
import { useGiraRoster } from "../../hooks/useGiraRosterQuery";
import {
  seatingApellido,
  seatingApellidoNombre,
} from "../../utils/integranteDisplayName";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";
import { deleteVacancyFromGira } from "../../services/giraService";
import { useRosterDropdownData } from "../../hooks/useRosterDropdownData";
import {
  DEFAULT_ROL_ID,
  formatRolGiraLabel,
  inferDefaultTourRole,
  resolveTourRoleOverride,
  buildGiraIntegranteUpsert,
  applyEffectiveGiraInstrument,
  stampRosterActor,
} from "../../utils/giraUtils";
import { bajaGirasIntegrantes } from "../../services/giraRosterAudit";
import {
  buildCoberturaAusenteFields,
  coberturaLabelFromMusician,
  emptyCoberturaFields,
  hasGiraCobertura,
  removeCoberturaCoverPerson,
} from "../../utils/coberturaGira";
import {
  integranteActiveOnProgramRange,
  filterMembershipRowsForProgramDate,
  membershipActiveOnProgramDate,
} from "../../utils/ensembleMembership";
import { registerRosterMailLeaveGuard } from "../../utils/rosterMailLeaveGuard";
import MusicianForm from "../Musicians/MusicianForm";
import {
  AddVacancyModal,
  SwapVacancyModal,
} from "../../components/giras/VacancyTools";
import RosterTableRow from "../../components/giras/RosterTableRow";
import RosterGroupSeparatorRow from "../../components/giras/RosterGroupSeparatorRow";
import RosterMotivoModal from "../../components/giras/RosterMotivoModal";
import RosterBajaModal from "../../components/giras/RosterBajaModal";
import RosterCoberturaResolucionModal from "../../components/giras/RosterCoberturaResolucionModal";
import RosterGroupsModal from "../../components/giras/RosterGroupsModal";
import RosterBulkImportModal from "../../components/giras/RosterBulkImportModal";
import ConvocarModal from "../../components/giras/ConvocarModal";
import RosterRolModal from "../../components/giras/RosterRolModal";
import NotificationQueuePanel from "../../components/giras/NotificationQueuePanel";
import DataIntegrityIndicator, {
  ROSTER_DOC_FIELDS,
} from "../../components/DataIntegrityIndicator";
import {
  buildIntegranteGruposMap,
  fetchGiraGrupos,
  removeIntegranteFromGiraGrupo,
  filterRosterForRepertorioBlock,
  repertorioGruposMetaFromBlock,
} from "../../services/giraGruposService";
import { toast } from "sonner";
import { applyMultiTokenOrIlike, filterAndRankMultiTokenSearch, matchesMultiTokenSearch, scoreMultiTokenSearch } from "../../utils/sanitize";
import {
  funcionGiraRowClass,
  sanitizeFuncionPayload,
} from "../../utils/funcionGira";
import UniversalExporter from "../../components/ui/UniversalExporter";
import InstrumentationBadges, {
  computeRequired,
  computeConvoked,
} from "../../components/instrumentation/InstrumentationBadges";
import {
  aggregateOrganicoFromBlocks,
  mapRepertorioObrasToInstrumentationWorks,
} from "../../utils/instrumentation";
import { useAuth } from "../../context/AuthContext";
import {
  integranteKey,
  integranteIdForDb,
  isForeignKeyViolation,
} from "../../utils/integranteIds";
import { sendConvocatoriaNotificationTasks } from "../../utils/convocatoriaNotificationSend";
import {
  hasNotifiableMail,
  notifiableMailOf,
} from "../../utils/integranteMail";
import { dedupeSeatingStringItems } from "../../utils/seatingStringItemsDedupe";
import { fetchCuerdasDispositionGroups } from "../../utils/seatingCuerdasConfig";
import {
  buildRosterSeatingSortContext,
  compareRosterByInstrument,
  getRosterInstrumentRowSeparator,
  getRosterInstrumentGroupKey,
  getRosterTableColumnCount,
} from "../../utils/rosterInstrumentSort";
import {
  buildRosterHotelColumnMap,
  fetchRosterHotelColumnData,
} from "../../utils/rosterHotelColumn";
import {
  isGiraEligibleForGestionContrataciones,
  isInvitadoNoEstable,
  needsAereoMode,
} from "../../constants/gestionContrataciones";
import {
  getContratacionByGirasIntegrante,
  listContrataciones,
  upsertContratacion,
} from "../../services/gestionContratacionesService";

// --- CONSTANTES ---
// ROLES_GIRA eliminado en favor de DB
const CONDICIONES = [
  "Estable",
  "Contratado",
  "Refuerzo",
  "Invitado",
  "Becario",
];

const ROSTER_SORT_STORAGE_KEY = "gira_roster_sort_by";
const ROSTER_SORT_OPTIONS = new Set([
  "rol",
  "apellido",
  "localidad",
  "region",
  "instrumento",
  "genero",
]);

function readStoredRosterSortBy() {
  if (typeof window === "undefined") return "rol";
  try {
    const stored = localStorage.getItem(ROSTER_SORT_STORAGE_KEY);
    return ROSTER_SORT_OPTIONS.has(stored) ? stored : "rol";
  } catch {
    return "rol";
  }
}

function persistRosterSortBy(sortBy) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ROSTER_SORT_STORAGE_KEY, sortBy);
  } catch {
    /* quota / private mode */
  }
}

// Helper para convertir Hex a RGBA (para fondos suaves)
const hexToRgba = (hex, alpha = 0.1) => {
  if (!hex) return "transparent";
  let c;
  if (/^#([A-Fa-f0-9]{3}){1,2}$/.test(hex)) {
    c = hex.substring(1).split("");
    if (c.length === 3) {
      c = [c[0], c[0], c[1], c[1], c[2], c[2]];
    }
    c = "0x" + c.join("");
    return `rgba(${[(c >> 16) & 255, (c >> 8) & 255, c & 255].join(",")},${alpha})`;
  }
  return hex; // Fallback
};

import MultiSelectDropdown from "../../components/ui/MultiSelectDropdown";

function normalizeEnsembleId(id) {
  if (id == null || id === "") return null;
  const n = Number(id);
  return Number.isFinite(n) ? n : id;
}

/** Clave de selección: integrantes.id puede llegar como number o string. */
function rosterSelectionKey(id) {
  const key = integranteKey(id);
  return key || null;
}

function rosterIdSelected(selectedIds, id) {
  const key = rosterSelectionKey(id);
  if (!key || !selectedIds) return false;
  if (selectedIds.has(key) || selectedIds.has(id)) return true;
  const n = Number(key);
  return Number.isSafeInteger(n) && selectedIds.has(n);
}

function addRosterSelection(selectedIds, id) {
  const key = rosterSelectionKey(id);
  if (key) selectedIds.add(key);
}

function deleteRosterSelection(selectedIds, id) {
  const key = rosterSelectionKey(id);
  if (!key) return;
  selectedIds.delete(key);
  selectedIds.delete(id);
  const n = Number(key);
  if (Number.isSafeInteger(n)) selectedIds.delete(n);
}

function toEnsembleIdSet(iterable) {
  const s = new Set();
  for (const id of iterable) {
    const key = normalizeEnsembleId(id);
    if (key != null) s.add(key);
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

function toFamilySet(iterable) {
  const s = new Set();
  for (const fam of iterable) {
    const key = String(fam ?? "").trim();
    if (key) s.add(key);
  }
  return s;
}

function memberWouldStayInRoster(member, nextIncl, nextExcl, nextFam) {
  const memberEnsIds = memberEnsembleIds(member);
  // EXCL_ENSAMBLE manda sobre familia e inclusión (misma regla que useGiraRoster / giraService).
  if (memberEnsIds.some((id) => nextExcl.has(id))) return false;
  const wouldStayViaEnsemble = memberEnsIds.some((id) => nextIncl.has(id));
  const memberFamily = member.instrumentos?.familia?.trim();
  const wouldStayViaFamily = memberFamily && nextFam.has(memberFamily);
  return wouldStayViaEnsemble || wouldStayViaFamily;
}

/** Integrantes afectados por destildar o excluir ensambles (incluye convocados manuales del ensamble). */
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
  for (const member of roster) {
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

/** Integrantes afectados por quitar familias de la convocatoria. */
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
  for (const member of roster) {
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
    existing.defaultSelected =
      existing.defaultSelected || item.defaultSelected;
    existing.isAlreadyManual =
      existing.isAlreadyManual || item.isAlreadyManual;
  }
  return [...byId.values()];
}

function getGroupBajaAffected(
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

async function fetchFamilyInclusionAffected(
  supabase,
  addedFamilies,
  currentRoster,
  gira,
) {
  const families = [...toFamilySet(addedFamilies)];
  if (families.length === 0) return [];

  const currentById = new Map(currentRoster.map((m) => [m.id, m]));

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
      !integranteActiveOnProgramRange(
        row,
        gira?.fecha_desde,
        gira?.fecha_hasta,
      )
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
    existing.defaultSelected =
      existing.defaultSelected || item.defaultSelected;
    existing.isAlreadyManual =
      existing.isAlreadyManual || item.isAlreadyManual;
  }
  return [...byId.values()];
}

/** Quienes entran al roster al sumar un ensamble o al sacar su exclusión. */
async function fetchEnsembleInclusionAffected(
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

  const currentById = new Map(currentRoster.map((m) => [m.id, m]));
  const { data: links, error: linksError } = await supabase
    .from("integrantes_ensambles")
    .select("id_integrante, id_ensamble, fecha_desde, fecha_hasta")
    .in("id_ensamble", ids);
  if (linksError) throw linksError;

  const activeLinks = (links || []).filter((link) =>
    membershipActiveOnProgramDate(link, gira?.fecha_desde),
  );
  const personIds = [
    ...new Set(activeLinks.map((link) => link.id_integrante).filter((id) => id != null)),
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
      !integranteActiveOnProgramRange(
        row,
        gira?.fecha_desde,
        gira?.fecha_hasta,
      )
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

/** Menú de toolbar en portal: el overflow-x de la fila móvil recorta los absolute. */
function RosterAnchoredMenu({
  open,
  anchorRef,
  menuKey,
  menuWidth = 288,
  align = "left",
  className = "",
  children,
}) {
  const [style, setStyle] = useState(null);

  useLayoutEffect(() => {
    if (!open) {
      setStyle(null);
      return;
    }
    const update = () => {
      const el = anchorRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const margin = 8;
      const width = Math.min(menuWidth, window.innerWidth - margin * 2);
      let left = align === "right" ? rect.right - width : rect.left;
      left = Math.max(margin, Math.min(left, window.innerWidth - width - margin));
      const top = rect.bottom + 8;
      setStyle({
        position: "fixed",
        top,
        left,
        width,
        maxHeight: Math.max(160, window.innerHeight - top - margin),
        zIndex: 80,
      });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open, anchorRef, menuWidth, align]);

  if (!open || !style || typeof document === "undefined") return null;

  return createPortal(
    <div
      data-roster-anchored-menu={menuKey}
      style={style}
      className={`overflow-y-auto overscroll-contain bg-white border border-slate-200 rounded-lg shadow-xl text-xs ${className}`}
    >
      {children}
    </div>,
    document.body,
  );
}

const MetricBadge = ({ label, items, colorBase, icon }) => {
  const count = items.length;
  if (count === 0) return null;
  return (
    <div className="relative group cursor-help z-30">
      <div
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${colorBase}`}
      >
        {icon}{" "}
        <span>
          {count} {label}
        </span>
      </div>
      <div className="absolute top-full right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-right z-50 overflow-hidden">
        <div className="bg-slate-50 px-3 py-2 border-b border-slate-100 text-[10px] uppercase font-bold text-slate-500">
          Listado de {label}
        </div>
        <div className="max-h-48 overflow-y-auto p-1">
          {items.map((m) => (
            <div
              key={m.id}
              className="px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 rounded flex justify-between"
            >
              <span>
                {seatingApellidoNombre(m)}
              </span>
              <span className="text-[10px] text-slate-400 ml-2 truncate max-w-[60px]">
                {m.instrumentos?.instrumento}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- COMPONENTE PRINCIPAL ---
export default function GiraRoster({
  supabase,
  gira,
  onBack,
  isEditor = true,
  onNotificacionInicialSent,
  onRefreshGira = null,
}) {
  const { confirm, dialog } = useConfirmDialog();
  const { user } = useAuth();
  const navigate = useNavigate();
  const actorId = user?.id ?? null;
  const [rosterHistorial, setRosterHistorial] = useState([]);
  const [contratacionAereoByGi, setContratacionAereoByGi] = useState({});
  const giraContratacionesEligible = isGiraEligibleForGestionContrataciones(
    gira?.fecha_desde,
  );
  const {
    roster: rawRoster,
    loading: hookLoading,
    sources,
    refreshRoster,
  } = useGiraRoster(supabase, gira);
  const {
    ensemblesList,
    instrumentsList,
    familiesList,
    localitiesList,
    rolesList,
  } = useRosterDropdownData(supabase);
  const [localRoster, setLocalRoster] = useState([]);
  const [loadingAction, setLoadingAction] = useState(false);

  const [sendingInitial, setSendingInitial] = useState(false);
  const [pendingNotifications, setPendingNotifications] = useState([]);
  const [notificacionesHabilitadas, setNotificacionesHabilitadas] = useState(
    gira?.notificaciones_habilitadas !== false, // default true
  );
  const [localNotificacionInicialEnviada, setLocalNotificacionInicialEnviada] = useState(
    gira?.notificacion_inicial_enviada === true,
  );

  // Sincronizar estado cuando cambia la gira
  useEffect(() => {
    setNotificacionesHabilitadas(gira?.notificaciones_habilitadas !== false);
    setLocalNotificacionInicialEnviada(gira?.notificacion_inicial_enviada === true);
  }, [gira?.id, gira?.notificaciones_habilitadas, gira?.notificacion_inicial_enviada]);

  // Se refresca al cambiar la nómina (ids), no en cada re-render por referencia nueva.
  const rosterHistorialSyncKey = useMemo(
    () =>
      (rawRoster || [])
        .map((m) => `${m.id}:${m.estado_gira ?? ""}:${m.created_at ?? ""}`)
        .join("|"),
    [rawRoster],
  );

  useEffect(() => {
    if (!supabase || !gira?.id) {
      setRosterHistorial([]);
      return undefined;
    }
    let cancelled = false;
    supabase
      .from("giras_integrantes_historial")
      .select(
        "id, id_integrante, accion, actor_nombre, actor_apellido, integrante_nombre, integrante_apellido, estado, rol, motivo, created_at",
      )
      .eq("id_gira", gira.id)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          console.warn("historial roster:", error.message);
          return;
        }
        setRosterHistorial(data || []);
      });
    return () => {
      cancelled = true;
    };
  }, [supabase, gira?.id, rosterHistorialSyncKey]);

  const linkRepertorio = useMemo(
    () =>
      `${typeof window !== "undefined" ? window.location.origin : ""}${typeof window !== "undefined" ? window.location.pathname : ""}?tab=giras&view=REPERTOIRE&giraId=${gira.id}`,
    [gira?.id],
  );

  const giraMailContext = useMemo(
    () => ({
      nombre_gira: gira.nombre_gira,
      nomenclador: gira.nomenclador,
      fecha_desde: gira.fecha_desde,
      fecha_hasta: gira.fecha_hasta,
      zona: gira.zona,
    }),
    [
      gira?.nombre_gira,
      gira?.nomenclador,
      gira?.fecha_desde,
      gira?.fecha_hasta,
      gira?.zona,
    ],
  );

  const sendNotificationsNow = async (tasks) => {
    if (!tasks?.length) return;
    const toastId = toast.loading(
      tasks.length === 1
        ? "Enviando notificación…"
        : `Enviando ${tasks.length} notificaciones…`,
    );
    const { sent, failed } = await sendConvocatoriaNotificationTasks(
      supabase,
      tasks,
      { gira: giraMailContext, linkRepertorio },
    );
    if (failed === 0) {
      toast.success(
        sent === 1 ? "Notificación enviada" : `${sent} notificaciones enviadas`,
        { id: toastId },
      );
    } else if (sent === 0) {
      toast.error("No se pudieron enviar las notificaciones", { id: toastId });
    } else {
      toast.warning(`${sent} enviadas, ${failed} con error`, { id: toastId });
    }
  };

  // UI States
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState(readStoredRosterSortBy);
  const [showInstrumentSeparators, setShowInstrumentSeparators] = useState(true);
  const [seatingSortCtx, setSeatingSortCtx] = useState(null);

  // Filtros Múltiples
  const [selectedFilterRoles, setSelectedFilterRoles] = useState(new Set());
  const [selectedFilterConditions, setSelectedFilterConditions] = useState(
    new Set(),
  );
  const [selectedFilterEnsemblesList, setSelectedFilterEnsemblesList] =
    useState(new Set());
  const [selectedFilterLocalities, setSelectedFilterLocalities] =
    useState(new Set());
  const [selectedFilterRegions, setSelectedFilterRegions] = useState(
    new Set(),
  );

  // Selección Múltiple (Filas)
  const [selectedIds, setSelectedIds] = useState(new Set());
  /** Índice en `localRoster` del último clic sin Shift (ancla para Shift+clic). */
  const selectionAnchorIndexRef = useRef(null);

  useEffect(() => {
    selectionAnchorIndexRef.current = null;
  }, [gira?.id]);

  useEffect(() => {
    persistRosterSortBy(sortBy);
  }, [sortBy]);

  useEffect(() => {
    setDetailedCreateRoleId(DEFAULT_ROL_ID);
    setPendingDetailedLink(null);
    setConvocarOpen(false);
    setRolEditMusician(null);
  }, [gira?.id]);

  useEffect(() => {
    if (!supabase || gira?.id == null) {
      setSeatingSortCtx(null);
      return;
    }

    let cancelled = false;

    const loadSeatingSort = async () => {
      try {
        const { groups } = await fetchCuerdasDispositionGroups(
          supabase,
          gira.id,
        );
        const containers = (groups[0]?.containers || []).map((c) => ({
          id: c.id,
          nombre: c.nombre,
          orden: c.orden,
        }));
        const items = (groups[0]?.containers || []).flatMap((c) =>
          (c.items || []).map((it) => ({
            id: it.id,
            id_contenedor: it.id_contenedor,
            id_musico: it.id_musico,
            atril_num: it.atril_num,
            lado: it.lado,
            orden: it.orden,
          })),
        );

        if (cancelled) return;

        const dedupedItems = dedupeSeatingStringItems(items, containers || []);

        setSeatingSortCtx(
          buildRosterSeatingSortContext(containers || [], dedupedItems),
        );
      } catch (err) {
        console.warn("GiraRoster seating sort:", err?.message);
        if (!cancelled) setSeatingSortCtx(null);
      }
    };

    loadSeatingSort();
    return () => {
      cancelled = true;
    };
  }, [supabase, gira?.id]);

  const musicianContainerLabelsForStrings = useMemo(() => {
    if (!seatingSortCtx) return null;
    const map = new Map();
    for (const m of rawRoster || []) {
      const cid = seatingSortCtx.getContainerId(m.id);
      if (cid == null) continue;
      const name = seatingSortCtx.getContainerName(cid);
      if (name) map.set(Number(m.id), name);
    }
    return map;
  }, [seatingSortCtx, rawRoster]);

  const [visibleColumns, setVisibleColumns] = useState({
    contacto: true,
    alimentacion: false,
    localidad: true,
    hoteles: false,
    ensambles: true,
    genero: false,
  });
  const [showColumnMenu, setShowColumnMenu] = useState(false);
  const columnMenuRef = useRef(null);
  const [hotelColumnRaw, setHotelColumnRaw] = useState(null);

  useEffect(() => {
    let cancelled = false;
    if (!supabase || gira?.id == null) {
      setHotelColumnRaw(null);
      return undefined;
    }
    fetchRosterHotelColumnData(supabase, gira.id)
      .then((data) => {
        if (!cancelled) setHotelColumnRaw(data);
      })
      .catch((err) => {
        console.warn("GiraRoster hoteles columna:", err?.message || err);
        if (!cancelled) setHotelColumnRaw(null);
      });
    return () => {
      cancelled = true;
    };
  }, [supabase, gira?.id]);

  const [showInstrumentationModal, setShowInstrumentationModal] =
    useState(false);
  const [instrumentationWorks, setInstrumentationWorks] = useState([]);
  const [instrumentationBlocks, setInstrumentationBlocks] = useState([]);

  const [motivoModalMusician, setMotivoModalMusician] = useState(null);
  const [showGruposModal, setShowGruposModal] = useState(false);
  const [giraGrupos, setGiraGrupos] = useState([]);

  const loadGiraGrupos = async () => {
    if (!supabase || gira?.id == null) {
      setGiraGrupos([]);
      return;
    }
    const { grupos, error } = await fetchGiraGrupos(supabase, gira.id);
    if (error) {
      console.warn("GiraRoster grupos:", error.message);
      return;
    }
    setGiraGrupos(grupos);
  };

  useEffect(() => {
    loadGiraGrupos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase, gira?.id]);

  const integranteGruposMap = useMemo(
    () => buildIntegranteGruposMap(giraGrupos, rawRoster),
    [giraGrupos, rawRoster],
  );

  /** Ocupación del roster filtrado (misma lógica que butacas en transportes). */
  const filteredOccupancy = useMemo(() => {
    const people = localRoster.length;
    const instruments = localRoster.filter((m) =>
      Boolean(m.instrumentos?.plaza_extra),
    ).length;
    return {
      people,
      instruments,
      butacas: people + instruments,
    };
  }, [localRoster]);

  /** Personas reales (sin vacantes) para el indicador de documentación. */
  const rosterDocPassengers = useMemo(
    () => (rawRoster || []).filter((m) => !m.es_simulacion),
    [rawRoster],
  );

  const occupancyLabelDesktop =
    filteredOccupancy.instruments > 0
      ? `${filteredOccupancy.people} + ${filteredOccupancy.instruments} ins = ${filteredOccupancy.butacas} butacas`
      : `${filteredOccupancy.people} butacas`;
  const occupancyLabelMobile =
    filteredOccupancy.instruments > 0
      ? `${filteredOccupancy.people}+${filteredOccupancy.instruments}=${filteredOccupancy.butacas}`
      : `${filteredOccupancy.people}`;

  const handleRemoveFromGrupo = async (musician, grupo) => {
    if (!musician?.id || !grupo?.id) return;
    const nombrePersona = seatingApellidoNombre(musician);
    if (
      !(await confirm({
        title: "Quitar del grupo",
        message: `¿Quitar a ${nombrePersona} del grupo "${grupo.nombre}"?`,
        destructive: true,
        confirmText: "Quitar",
      }))
    ) {
      return;
    }
    const { error } = await removeIntegranteFromGiraGrupo(
      supabase,
      grupo.id,
      musician.id,
    );
    if (error) {
      toast.error("No se pudo quitar del grupo: " + error.message);
      return;
    }
    toast.success(`Quitado de ${grupo.nombre}`);
    await loadGiraGrupos();
  };

  const [showOrderMenu, setShowOrderMenu] = useState(false);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [convocarOpen, setConvocarOpen] = useState(false);
  const [rolEditMusician, setRolEditMusician] = useState(null);
  const [savingRol, setSavingRol] = useState(false);
  const orderMenuRef = useRef(null);
  const filterMenuRef = useRef(null);

  // States Modales
  const [isCreatingDetailed, setIsCreatingDetailed] = useState(false);
  const [tempName, setTempName] = useState({ nombre: "", apellido: "" });
  /** Ficha nueva creada: falta elegir rol y vincular a esta gira. */
  const [pendingDetailedLink, setPendingDetailedLink] = useState(null);
  /** Rol para el paso de vincular tras ficha completa. */
  const [detailedCreateRoleId, setDetailedCreateRoleId] = useState(
    DEFAULT_ROL_ID,
  );
  const [isVacancyModalOpen, setIsVacancyModalOpen] = useState(false);
  const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);
  const [swapTarget, setSwapTarget] = useState(null);
  const [editingMusician, setEditingMusician] = useState(null);
  const [showExitConfirmModal, setShowExitConfirmModal] = useState(false);

  // Baja con modal de motivo: ausente o desconvocar. No reordenar ni notificar hasta confirmar.
  const [pendingBaja, setPendingBaja] = useState(null);
  const [reemplazoFlashId, setReemplazoFlashId] = useState(null);
  const [licenciaFlashId, setLicenciaFlashId] = useState(null);

  const notificationQueueRef = useRef(null);

  useEffect(() => {
    const fetchWorks = async () => {
      if (!gira?.id) return;
      try {
        const { data, error } = await supabase
          .from("programas_repertorios")
          .select(
            `
            id, orden, nombre, organico_revisado, organico_comentario,
            programas_repertorios_grupos ( id_grupo, giras_grupos ( id, nombre, color ) ),
            repertorio_obras (
              id, orden, excluir,
              obras (
                id, titulo, instrumentacion,
                obras_compositores (
                  rol,
                  compositores ( apellido )
                ),
                obras_particellas (
                  id,
                  nombre_archivo,
                  nota_organico,
                  es_solista,
                  instrumentos ( instrumento, abreviatura )
                )
              )
            )
          `,
          )
          .eq("id_programa", gira.id)
          .order("orden");
        if (error) throw error;
        setInstrumentationBlocks(data || []);
        const works = [];
        (data || []).forEach((block) => {
          mapRepertorioObrasToInstrumentationWorks(block.repertorio_obras).forEach(
            (work) => works.push(work),
          );
        });
        setInstrumentationWorks(works);
      } catch (err) {
        console.error("Error cargando obras para instrumentación:", err);
      }
    };
    fetchWorks();
  }, [supabase, gira?.id]);

  const organicoAgg = useMemo(
    () => aggregateOrganicoFromBlocks(instrumentationBlocks),
    [instrumentationBlocks],
  );

  const headerConvokedMap = useMemo(() => {
    if (hookLoading && rawRoster.length === 0 && gira?.organico_convocado_map) {
      return gira.organico_convocado_map;
    }
    return computeConvoked(rawRoster);
  }, [hookLoading, rawRoster, gira?.organico_convocado_map]);

  const instrumentationBlockScopes = useMemo(
    () =>
      (instrumentationBlocks || []).map((block) => {
        const works = mapRepertorioObrasToInstrumentationWorks(
          block.repertorio_obras,
        );
        const roster = filterRosterForRepertorioBlock(
          rawRoster,
          giraGrupos,
          block,
        );
        return {
          id: block.id,
          nombre: block.nombre || "Bloque",
          works,
          roster,
          required: computeRequired(works),
          convoked: computeConvoked(roster),
          organico_revisado: !!block.organico_revisado,
          organico_comentario: block.organico_comentario ?? null,
          grupos: repertorioGruposMetaFromBlock(block),
        };
      }),
    [instrumentationBlocks, rawRoster, giraGrupos],
  );

  const renderInstrumentationStandardDiff = (map, otherMap) => {
    const keysOrder = [
      "Fl",
      "Ob",
      "Cl",
      "Fg",
      "Cr",
      "Tp",
      "Tb",
      "Tba",
      "Tim",
      "Perc",
      "Har",
      "Pno",
      "Str",
    ];
    const tokens = [];
    keysOrder.forEach((key) => {
      const val = map[key] || 0;
      if (key === "Tim" || key === "Perc") return;
      if (!val) return;
      tokens.push(`${val} ${key}`);
    });
    const hasTimp = (map.Tim || 0) > 0;
    const percCount = map.Perc || 0;
    if (hasTimp || percCount > 0) {
      const txt = hasTimp
        ? percCount > 0
          ? `Timp.+${percCount}`
          : "Timp"
        : percCount === 1
          ? "Perc"
          : `Perc.x${percCount}`;
      tokens.push(txt);
    }
    if ((map.Har || 0) > 0) {
      const n = map.Har || 0;
      tokens.push(n > 1 ? `${n} Hp` : "Hp");
    }
    if ((map.Pno || 0) > 0) tokens.push("Key");
    if ((map.Str || 0) > 0) tokens.push("Str");
    if (tokens.length === 0) return "s/d";
    return tokens.join(" · ");
  };
  const pendingExitAfterFlushRef = useRef(false);
  const pendingLeaveProceedRef = useRef(null);
  const allowRosterLeaveRef = useRef(false);

  const [selectedEnsembles, setSelectedEnsembles] = useState(new Set());
  const [selectedFamilies, setSelectedFamilies] = useState(new Set());
  const [selectedExclEnsembles, setSelectedExclEnsembles] = useState(new Set());

  // Localidades / regiones disponibles para filtro: de músicos confirmados (localidad efectiva)
  const confirmedLocalityOptions = useMemo(() => {
    if (!rawRoster) return [];
    const map = new Map();
    (rawRoster || []).forEach((m) => {
      if (m.estado_gira !== "confirmado") return;
      const locId =
        m.localidades?.id != null
          ? String(m.localidades.id)
          : m.id_localidad != null
          ? String(m.id_localidad)
          : null;
      const locName = m.localidades?.localidad;
      if (!locId || !locName) return;
      if (!map.has(locId)) map.set(locId, locName);
    });
    return Array.from(map.entries())
      .map(([value, label]) => ({
        value,
        label,
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [rawRoster]);

  const confirmedRegionOptions = useMemo(() => {
    if (!rawRoster) return [];
    const map = new Map();
    (rawRoster || []).forEach((m) => {
      if (m.estado_gira !== "confirmado") return;
      const regId =
        m.localidades?.id_region != null
          ? String(m.localidades.id_region)
          : null;
      const regName = m.localidades?.regiones?.region;
      if (!regId || !regName) return;
      if (!map.has(regId)) map.set(regId, regName);
    });
    return Array.from(map.entries())
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [rawRoster]);

  const sortedRolesList = useMemo(
    () => [...(rolesList || [])].sort((a, b) => a.id.localeCompare(b.id)),
    [rolesList],
  );

  const sortedEnsemblesList = useMemo(
    () =>
      [...(ensemblesList || [])].sort((a, b) =>
        String(a.label || "").localeCompare(String(b.label || "")),
      ),
    [ensemblesList],
  );

  const sortedConditions = useMemo(
    () => [...CONDICIONES].sort((a, b) => a.localeCompare(b)),
    [],
  );

  // --- FILTRADO Y ORDENAMIENTO COMPLETO ---
  useEffect(() => {
    if (rawRoster) {
      let filtered = rawRoster.filter((m) => {
        // Search
        const matchesSearch = matchesMultiTokenSearch(
          [
            m.nombre_completo,
            m.nombre,
            m.apellido,
            m.nombre_preferencia,
            m.apellido_preferencia,
            m.instrumentos?.instrumento,
          ],
          searchTerm,
        );

        // Filtros Múltiples
        const matchesRole =
          selectedFilterRoles.size === 0 ||
          selectedFilterRoles.has(m.rol_gira);
        const matchesCondition =
          selectedFilterConditions.size === 0 ||
          selectedFilterConditions.has(m.condicion);

        // Filtro Ensamble
        let matchesEnsemble = true;
        if (selectedFilterEnsemblesList.size > 0) {
          const musicianEnsembleIds =
            m.integrantes_ensambles?.map((ie) => ie.ensambles?.id) || [];
          matchesEnsemble = musicianEnsembleIds.some((id) =>
            selectedFilterEnsemblesList.has(id),
          );
          if (
            musicianEnsembleIds.length === 0 &&
            selectedFilterEnsemblesList.size > 0
          )
            matchesEnsemble = false;
        }

        // Filtro Región (localidad efectiva)
        let matchesRegion = true;
        if (selectedFilterRegions.size > 0) {
          const regId =
            m.localidades?.id_region != null
              ? String(m.localidades.id_region)
              : null;
          matchesRegion =
            regId != null && selectedFilterRegions.has(regId);
        }

        // Filtro Localidad (residencia)
        let matchesLocality = true;
        if (selectedFilterLocalities.size > 0) {
          const locId =
            m.localidades?.id != null
              ? String(m.localidades.id)
              : m.id_localidad != null
              ? String(m.id_localidad)
              : null;
          matchesLocality =
            locId != null && selectedFilterLocalities.has(String(locId));
        }

        return (
          matchesSearch &&
          matchesRole &&
          matchesCondition &&
          matchesEnsemble &&
          matchesRegion &&
          matchesLocality
        );
      });

      // --- ORDENAMIENTO ---
      const roleOrderMap = {};
      rolesList.forEach((r) => {
        roleOrderMap[r.id] = r.orden;
      });
      const rolePriority = (rol) =>
        roleOrderMap[rol] !== undefined ? roleOrderMap[rol] : 999;

      const sorted = [...filtered].sort((a, b) => {
        // 0. Con búsqueda activa, mejores matches primero
        if (searchTerm.trim()) {
          const parts = (m) => [
            m.nombre_completo,
            m.nombre,
            m.apellido,
            m.nombre_preferencia,
            m.apellido_preferencia,
            m.instrumentos?.instrumento,
          ];
          const scoreDiff =
            scoreMultiTokenSearch(parts(b), searchTerm) -
            scoreMultiTokenSearch(parts(a), searchTerm);
          if (scoreDiff !== 0) return scoreDiff;
        }

        // 1. Ausentes siempre al final
        if (a.estado_gira === "ausente" && b.estado_gira !== "ausente")
          return 1;
        if (a.estado_gira !== "ausente" && b.estado_gira === "ausente")
          return -1;

        switch (sortBy) {
          case "apellido": {
            const nameCmp = (seatingApellido(a) || "").localeCompare(
              seatingApellido(b) || "",
              "es",
              { sensitivity: "base" },
            );
            if (nameCmp !== 0) return nameCmp;
            return String(a.nombre || "").localeCompare(
              String(b.nombre || ""),
              "es",
              { sensitivity: "base" },
            );
          }
          case "localidad": {
            const locA = a.localidades?.localidad || "zzz";
            const locB = b.localidades?.localidad || "zzz";
            return (
              locA.localeCompare(locB) ||
              (seatingApellido(a) || "").localeCompare(seatingApellido(b) || "")
            );
          }
          case "region": {
            const regA = a.localidades?.regiones?.region || "zzz";
            const regB = b.localidades?.regiones?.region || "zzz";
            if (regA !== regB) return regA.localeCompare(regB);
            return (seatingApellido(a) || "").localeCompare(seatingApellido(b) || "");
          }
          case "instrumento":
            return compareRosterByInstrument(
              a,
              b,
              seatingSortCtx,
              rolePriority,
            );
          case "genero": {
            const gA = a.genero || "Z";
            const gB = b.genero || "Z";
            if (gA !== gB) return gA.localeCompare(gB);
            return (seatingApellido(a) || "").localeCompare(seatingApellido(b) || "");
          }
          case "rol":
          default: {
            const pA = rolePriority(a.rol_gira);
            const pB = rolePriority(b.rol_gira);
            if (pA !== pB) return pA - pB;
            return (seatingApellido(a) || "").localeCompare(seatingApellido(b) || "");
          }
        }
      });

      setLocalRoster((prev) => {
        if (
          prev.length === sorted.length &&
          prev.every((row, i) => row === sorted[i])
        ) {
          return prev;
        }
        return sorted;
      });
    }
  }, [
    rawRoster,
    sortBy,
    searchTerm,
    selectedFilterRoles,
    selectedFilterConditions,
    selectedFilterEnsemblesList,
    selectedFilterRegions,
    selectedFilterLocalities,
    rolesList,
    seatingSortCtx,
  ]);

  useEffect(() => {
    const inclEnsembles = new Set();
    const inclFamilies = new Set();
    const exclEnsembles = new Set();
    sources?.forEach((f) => {
      if (f.tipo === "ENSAMBLE") inclEnsembles.add(f.valor_id);
      if (f.tipo === "FAMILIA") inclFamilies.add(f.valor_texto);
      if (f.tipo === "EXCL_ENSAMBLE") exclEnsembles.add(f.valor_id);
    });
    setSelectedEnsembles(inclEnsembles);
    setSelectedFamilies(inclFamilies);
    setSelectedExclEnsembles(exclEnsembles);
  }, [sources]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const inAnchoredMenu = (key) =>
        event.target instanceof Element &&
        !!event.target.closest(`[data-roster-anchored-menu="${key}"]`);
      if (
        columnMenuRef.current &&
        !columnMenuRef.current.contains(event.target)
      ) {
        setShowColumnMenu(false);
      }
      if (
        orderMenuRef.current &&
        !orderMenuRef.current.contains(event.target) &&
        !inAnchoredMenu("order")
      ) {
        setShowOrderMenu(false);
      }
      if (
        filterMenuRef.current &&
        !filterMenuRef.current.contains(event.target) &&
        !inAnchoredMenu("filter")
      ) {
        setShowFilterMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Con mails en cola no se cierra la pestaña ni se navega hasta enviar o cancelar.
  useEffect(() => {
    if (pendingNotifications.length === 0) {
      allowRosterLeaveRef.current = false;
      return undefined;
    }
    const handleBeforeUnload = (e) => {
      if (allowRosterLeaveRef.current) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [pendingNotifications.length]);

  useEffect(() => {
    if (pendingNotifications.length === 0) return undefined;
    return registerRosterMailLeaveGuard((proceed) => {
      pendingLeaveProceedRef.current = proceed;
      setShowExitConfirmModal(true);
      return false;
    });
  }, [pendingNotifications.length]);

  useEffect(() => {
    if (pendingNotifications.length === 0) return undefined;
    const lockedHref = window.location.href;
    const onPop = (event) => {
      if (allowRosterLeaveRef.current) return;
      event.stopImmediatePropagation();
      window.history.pushState(null, "", lockedHref);
      pendingLeaveProceedRef.current = () => {
        allowRosterLeaveRef.current = true;
        window.history.back();
      };
      setShowExitConfirmModal(true);
    };
    window.addEventListener("popstate", onPop, true);
    return () => window.removeEventListener("popstate", onPop, true);
  }, [pendingNotifications.length]);

  /** 23505 = unique_violation (p. ej. ya existe id_gira + id_integrante). */
  const isUniqueViolation = (err) =>
    err?.code === "23505" ||
    (typeof err?.message === "string" &&
      err.message.toLowerCase().includes("duplicate"));

  const handleOpenDetailedCreate = () => {
    const parts = searchTerm.trim().split(" ");
    setTempName({
      nombre: parts[0] || "",
      apellido: parts.slice(1).join(" ") || "",
    });
    setPendingDetailedLink(null);
    setDetailedCreateRoleId(DEFAULT_ROL_ID);
    setIsCreatingDetailed(true);
  };

  // --- SELECCIÓN MÚLTIPLE (EXCLUYENDO AUSENTES EN RANGO; MISMO CRITERIO QUE SELECT ALL) ---
  const selectableRosterKeys = useMemo(() => {
    const keys = [];
    const seen = new Set();
    for (const m of localRoster) {
      if (m.estado_gira === "ausente") continue;
      const key = rosterSelectionKey(m.id);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      keys.push(key);
    }
    return keys;
  }, [localRoster]);

  const visibleSelectedCount = selectableRosterKeys.reduce(
    (count, key) => count + (rosterIdSelected(selectedIds, key) ? 1 : 0),
    0,
  );
  const allVisibleSelected =
    selectableRosterKeys.length > 0 &&
    visibleSelectedCount === selectableRosterKeys.length;
  const headerSelectionIndeterminate =
    visibleSelectedCount > 0 && !allVisibleSelected;

  const selectAllCheckboxRef = useRef(null);
  useLayoutEffect(() => {
    if (selectAllCheckboxRef.current) {
      selectAllCheckboxRef.current.indeterminate = headerSelectionIndeterminate;
    }
  }, [headerSelectionIndeterminate]);

  const handleRowCheckboxClick = (id, index, shiftKey, wantChecked) => {
    if (
      shiftKey &&
      selectionAnchorIndexRef.current !== null &&
      selectionAnchorIndexRef.current !== undefined
    ) {
      const anchor = selectionAnchorIndexRef.current;
      const lo = Math.min(anchor, index);
      const hi = Math.max(anchor, index);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (let i = lo; i <= hi; i++) {
          const row = localRoster[i];
          if (row?.estado_gira !== "ausente") addRosterSelection(next, row.id);
        }
        return next;
      });
      return;
    }

    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (wantChecked) addRosterSelection(next, id);
      else deleteRosterSelection(next, id);
      return next;
    });
    selectionAnchorIndexRef.current = index;
  };

  const toggleAll = (event) => {
    selectionAnchorIndexRef.current = null;
    const wantChecked = event.target.checked;
    const visibleKeys = selectableRosterKeys;
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (wantChecked) {
        visibleKeys.forEach((key) => addRosterSelection(next, key));
      } else {
        visibleKeys.forEach((key) => deleteRosterSelection(next, key));
      }
      return next;
    });
  };

  const instrumentGroupMembers = useMemo(() => {
    const map = new Map();
    if (sortBy !== "instrumento") return map;
    for (const m of localRoster) {
      const key = getRosterInstrumentGroupKey(m, seatingSortCtx);
      if (!key) continue;
      if (!map.has(key)) map.set(key, []);
      const selectionKey = rosterSelectionKey(m.id);
      if (selectionKey) map.get(key).push(selectionKey);
    }
    return map;
  }, [localRoster, sortBy, seatingSortCtx]);

  const toggleInstrumentGroupSelection = (memberIds, wantChecked) => {
    selectionAnchorIndexRef.current = null;
    const selectable = (memberIds || []).filter((id) => {
      const row = localRoster.find(
        (r) => rosterSelectionKey(r.id) === id && r.estado_gira !== "ausente",
      );
      return Boolean(row);
    });
    if (selectable.length === 0) return;

    const shouldSelect =
      typeof wantChecked === "boolean"
        ? wantChecked
        : !selectable.every((id) => rosterIdSelected(selectedIds, id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      selectable.forEach((id) => {
        if (shouldSelect) addRosterSelection(next, id);
        else deleteRosterSelection(next, id);
      });
      return next;
    });
  };

  const getInstrumentGroupSelectionState = (groupKey) => {
    const memberIds = instrumentGroupMembers.get(groupKey) || [];
    const selectable = memberIds.filter((id) => {
      const row = localRoster.find(
        (r) => rosterSelectionKey(r.id) === id && r.estado_gira !== "ausente",
      );
      return Boolean(row);
    });
    if (selectable.length === 0) {
      return { checked: false, indeterminate: false, disabled: true, memberIds };
    }
    const selectedCount = selectable.filter((id) =>
      rosterIdSelected(selectedIds, id),
    ).length;
    return {
      checked: selectedCount === selectable.length,
      indeterminate: selectedCount > 0 && selectedCount < selectable.length,
      disabled: false,
      memberIds: selectable,
    };
  };

  const handleCopyEmails = () => {
    const emails = localRoster
      .filter((m) => rosterIdSelected(selectedIds, m.id))
      .map(notifiableMailOf)
      .filter(Boolean)
      .join(", ");
    if (!emails) {
      return toast.error(
        "No hay correos válidos en la selección (las vacantes no se copian).",
      );
    }
    navigator.clipboard
      .writeText(emails)
      .then(() => toast.success("Correos copiados."));
  };

  // --- CRUD GIRA ---
  const handleDeleteVacancy = async (vacancy) => {
    const etiqueta = vacancy.apellido || "sin etiqueta";
    if (
      !(await confirm({
        title: "Eliminar plaza vacante",
        message: `¿Eliminar la plaza vacante «${etiqueta}»?\n\nNo se borra un músico real: se quita esta plaza simulada del roster y se libera su logística (habitación, seating, grupos, transporte, etc.).`,
        destructive: true,
        confirmText: "Eliminar",
      }))
    )
      return;

    setLoadingAction(true);
    try {
      const result = await deleteVacancyFromGira(
        supabase,
        gira.id,
        vacancy.id,
        actorId,
      );
      if (!result.ok) throw new Error(result.error);

      if (swapTarget?.id === vacancy.id) setSwapTarget(null);
      toast.success("Vacante eliminada.");
      refreshRoster();
    } catch (err) {
      toast.error("Error al eliminar vacante: " + err.message);
    } finally {
      setLoadingAction(false);
    }
  };
  const handleDetailedSave = async (newMusician) => {
    if (!newMusician?.id) return;
    setIsCreatingDetailed(false);
    setPendingDetailedLink(newMusician);
    setDetailedCreateRoleId(inferDefaultTourRole(newMusician));
    toast.success(
      "Ficha creada. Elegí el rol abajo y confirmá para sumarlo a esta gira.",
    );
  };

  const confirmPendingDetailedLink = async () => {
    const newMusician = pendingDetailedLink;
    if (!newMusician?.id) return;

    try {
      const idLink = integranteIdForDb(newMusician.id);
      if (idLink == null) {
        toast.error("ID de integrante inválido al vincular a la gira.");
        return;
      }

      const rolAlta = detailedCreateRoleId || DEFAULT_ROL_ID;
      const { error } = await supabase.from("giras_integrantes").insert([
        stampRosterActor(
          {
            id_gira: gira.id,
            id_integrante: idLink,
            rol: rolAlta,
            estado: "confirmado",
          },
          actorId,
        ),
      ]);

      if (error) {
        if (isUniqueViolation(error)) {
          toast.info("Este integrante ya estaba vinculado a la gira.");
          setPendingDetailedLink(null);
          setSearchTerm("");
          await refreshRoster();
          return;
        }
        if (isForeignKeyViolation(error)) {
          toast.error(
            "No se pudo vincular: la base no reconoce ese integrante. Si acabás de crearlo, recargá la página e intentá de nuevo.",
          );
          return;
        }
        throw error;
      }

      if (
        localNotificacionInicialEnviada &&
        notificacionesHabilitadas &&
        newMusician.mail
      ) {
        const nombreCompleto =
          newMusician.nombre_completo ||
          seatingApellidoNombre(newMusician);
        setPendingNotifications((prev) => [
          ...prev,
          {
            id: `alta-detallada-${newMusician.id}-${Date.now()}`,
            variant: "ALTA",
            plantillaVariant: "ALTA",
            emails: [newMusician.mail],
            nombres: [nombreCompleto],
          },
        ]);
      }

      setPendingDetailedLink(null);
      setDetailedCreateRoleId(DEFAULT_ROL_ID);
      setSearchTerm("");
      await refreshRoster();
      toast.success("Músico vinculado a la gira.");
    } catch (error) {
      console.error(error);
      toast.error("Error al vincular: " + error.message);
    }
  };

  const cancelPendingDetailedLink = () => {
    setPendingDetailedLink(null);
    setDetailedCreateRoleId(DEFAULT_ROL_ID);
    toast.info(
      "El integrante quedó en el padrón. Podés sumarlo a la gira desde Individual cuando quieras.",
    );
  };
  // Actualizar roster tras editar
  const handleEditSave = async () => {
    // NO cerramos el modal (setEditingMusician(null)) aquí.
    // Solo refrescamos los datos para que la tabla de fondo se actualice en tiempo real.
    await refreshRoster();
  };
  const handleCloseModal = (dataFinalDelFormulario) => {
    // 1. Cerramos el modal visualmente
    setEditingMusician(null);
    setIsCreatingDetailed(false);
    setDetailedCreateRoleId(DEFAULT_ROL_ID);

    // 2. Si el formulario nos devolvió datos (porque se cerró con la X o botón Cerrar modificado)
    // actualizamos la tabla localmente sin recargar la BD.
    if (dataFinalDelFormulario && dataFinalDelFormulario.id) {
      setLocalRoster((prev) =>
        prev.map((m) =>
          m.id === dataFinalDelFormulario.id
            ? { ...m, ...dataFinalDelFormulario } // Mezclamos los datos nuevos
            : m,
        ),
      );
    }
  };
  const changeInstrument = async (musician, newInstrId) => {
    const profileId = musician.id_instr_perfil ?? musician.id_instr ?? "";
    const normalizedNew =
      newInstrId != null && String(newInstrId).trim() !== ""
        ? String(newInstrId).trim()
        : null;
    const overrideId =
      normalizedNew && normalizedNew !== String(profileId) ? normalizedNew : null;
    const effectiveId = overrideId ?? profileId ?? null;
    const optimisticMember = applyEffectiveGiraInstrument(
      musician,
      overrideId,
      instrumentsList,
    );

    setLocalRoster((prev) =>
      prev.map((m) => (m.id === musician.id ? optimisticMember : m)),
    );

    await supabase.from("giras_integrantes").upsert(
      buildGiraIntegranteUpsert(
        gira.id,
        musician,
        {
          id_instr: overrideId,
          rol: musician.rol_gira,
          estado: musician.estado_gira,
        },
        actorId,
      ),
      { onConflict: "id_gira, id_integrante" },
    );
    refreshRoster();
  };

  const applyGroupUpdate = async (
    ensembles,
    families,
    exclEnsembles,
    { skipNotifications = false } = {},
  ) => {
    setLoadingAction(true);
    setSelectedEnsembles(toEnsembleIdSet(ensembles));
    setSelectedFamilies(toFamilySet(families));
    setSelectedExclEnsembles(toEnsembleIdSet(exclEnsembles));
    const prevRoster = [...localRoster];
    const prevIds = new Set(prevRoster.map((m) => m.id));
    await supabase.from("giras_fuentes").delete().eq("id_gira", gira.id);
    const inserts = [];
    ensembles.forEach((id) =>
      inserts.push({ id_gira: gira.id, tipo: "ENSAMBLE", valor_id: id }),
    );
    families.forEach((fam) =>
      inserts.push({ id_gira: gira.id, tipo: "FAMILIA", valor_texto: fam }),
    );
    exclEnsembles.forEach((id) =>
      inserts.push({ id_gira: gira.id, tipo: "EXCL_ENSAMBLE", valor_id: id }),
    );
    if (inserts.length > 0)
      await supabase.from("giras_fuentes").insert(inserts);
    const newRoster = await refreshRoster();
    if (
      !skipNotifications &&
      localNotificacionInicialEnviada &&
      notificacionesHabilitadas &&
      Array.isArray(newRoster)
    ) {
      const newIds = new Set(newRoster.map((m) => m.id));
      const added = newRoster.filter(
        (m) =>
          !prevIds.has(m.id) &&
          hasNotifiableMail(m) &&
          m.estado_gira === "confirmado",
      );
      added.forEach((m) => {
        const musicianEnsembleIds =
          m.integrantes_ensambles?.map((ie) => ie.ensambles?.id).filter(Boolean) || [];
        const matchedEnsemble = [...ensembles].find((eid) =>
          musicianEnsembleIds.includes(eid),
        );
        let plantillaVariant = "ALTA";
        let ensambleLabel = "";
        let familiaLabel = "";
        if (matchedEnsemble) {
          ensambleLabel =
            ensemblesList.find((e) => e.value === matchedEnsemble)?.label || "";
          plantillaVariant = "ALTA:inclusion_ensamble";
        } else if (m.instrumentos?.familia && families.has(m.instrumentos.familia)) {
          familiaLabel = m.instrumentos.familia;
          plantillaVariant = "ALTA:inclusion_familia";
        }
        setPendingNotifications((prev) => [
          ...prev,
          {
            id: `alta-groups-${m.id}-${Date.now()}`,
            variant: "ALTA",
            plantillaVariant,
            emails: [m.mail],
            nombres: [m.nombre_completo || seatingApellidoNombre(m)],
            vars: { ensamble: ensambleLabel, familia: familiaLabel },
          },
        ]);
      });
    }
    setLoadingAction(false);
    return newRoster;
  };

  const getSourceSets = () => ({
    prevEnsembles: toEnsembleIdSet(
      (sources || [])
        .filter((s) => s.tipo === "ENSAMBLE")
        .map((s) => s.valor_id),
    ),
    prevExclEnsembles: toEnsembleIdSet(
      (sources || [])
        .filter((s) => s.tipo === "EXCL_ENSAMBLE")
        .map((s) => s.valor_id),
    ),
    prevFamilies: toFamilySet(
      (sources || [])
        .filter((s) => s.tipo === "FAMILIA")
        .map((s) => s.valor_texto),
    ),
  });

  const buildGroupUpdatePayload = (ensembles, families, exclEnsembles) => ({
    selectedEnsembles: toEnsembleIdSet(ensembles),
    selectedFamilies: toFamilySet(families),
    selectedExclEnsembles: toEnsembleIdSet(exclEnsembles),
  });

  const tryOpenGroupChangeModal = async (groupUpdate) => {
    const { prevEnsembles, prevExclEnsembles, prevFamilies } = getSourceSets();
    const { selectedEnsembles, selectedFamilies, selectedExclEnsembles } =
      groupUpdate;

    const bajaAffected = getGroupBajaAffected(
      rawRoster,
      prevEnsembles,
      prevExclEnsembles,
      prevFamilies,
      selectedEnsembles,
      selectedExclEnsembles,
      selectedFamilies,
      ensemblesList,
    );

    const addedFamilies = [...selectedFamilies].filter(
      (f) => !prevFamilies.has(f),
    );
    const nextExcl = toEnsembleIdSet(selectedExclEnsembles);
    const addedEnsembleIds = [...toEnsembleIdSet(selectedEnsembles)].filter(
      (id) => !prevEnsembles.has(id),
    );
    const returnedFromExcl = [...prevExclEnsembles].filter(
      (id) => !nextExcl.has(id),
    );
    const ensembleIdsForAlta = [
      ...new Set([...addedEnsembleIds, ...returnedFromExcl]),
    ];

    let familyAlta = [];
    if (addedFamilies.length > 0) {
      try {
        familyAlta = await fetchFamilyInclusionAffected(
          supabase,
          addedFamilies,
          rawRoster,
          gira,
        );
      } catch (err) {
        toast.error(
          "No se pudo cargar integrantes de la familia: " + err.message,
        );
        return true;
      }
    }

    let ensembleAlta = [];
    if (ensembleIdsForAlta.length > 0) {
      try {
        ensembleAlta = await fetchEnsembleInclusionAffected(
          supabase,
          ensembleIdsForAlta,
          selectedEnsembles,
          selectedExclEnsembles,
          selectedFamilies,
          rawRoster,
          gira,
          ensemblesList,
        );
      } catch (err) {
        toast.error(
          "No se pudo cargar integrantes del ensamble: " + err.message,
        );
        return true;
      }
    }

    const altaAffected = mergeAltaAffected(familyAlta, ensembleAlta);

    if (bajaAffected.length > 0) {
      if (pendingBaja) return true;
      setPendingBaja({
        action: "cambio_grupos_baja",
        affectedMembers: bajaAffected,
        groupUpdate,
        chainedAlta: altaAffected.length > 0 ? altaAffected : null,
      });
      return true;
    }

    if (altaAffected.length > 0) {
      if (pendingBaja) return true;
      setPendingBaja({
        action: "cambio_grupos_alta",
        affectedMembers: altaAffected,
        groupUpdate,
      });
      return true;
    }

    return false;
  };

  const applyGroupChangeWithNotifications = async (
    groupUpdate,
    {
      bajaMembers = [],
      bajaSelectionById = {},
      bajaMotivoText = "",
      bajaMotivoId = "",
      notifyBaja = false,
      altaMembers = [],
      altaSelectionById = {},
      notifyAlta = false,
    },
  ) => {
    const toKeepAsManual = bajaMembers.filter(
      (a) => !a.isAlreadyManual && !bajaSelectionById[a.member.id],
    );
    const toDesconvocate = bajaMembers.filter(
      (a) => bajaSelectionById[a.member.id],
    );

    for (const { member } of toKeepAsManual) {
      await supabase.from("giras_integrantes").upsert(
        buildGiraIntegranteUpsert(
          gira.id,
          member,
          { estado: "confirmado" },
          actorId,
        ),
        { onConflict: "id_gira, id_integrante" },
      );
    }

    await applyGroupUpdate(
      groupUpdate.selectedEnsembles,
      groupUpdate.selectedFamilies,
      groupUpdate.selectedExclEnsembles,
      { skipNotifications: true },
    );

    for (const { member } of toDesconvocate.filter((a) => a.isAlreadyManual)) {
      await bajaGirasIntegrantes(supabase, {
        idGira: gira.id,
        actorId,
        integranteIds: [member.id],
        motivo: bajaMotivoText,
      });
    }

    const shouldNotifyBaja =
      notifyBaja &&
      localNotificacionInicialEnviada &&
      notificacionesHabilitadas;
    const bajaNotificationTasks = [];
    if (shouldNotifyBaja && toDesconvocate.length) {
      toDesconvocate.forEach(({ member, causeLabel, causeKind }) => {
        if (!member?.mail) return;
        const nombreCompleto =
          member.nombre_completo ||
          seatingApellidoNombre(member);
        bajaNotificationTasks.push({
          id: `baja-excl-${member.id}-${Date.now()}`,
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

    const shouldNotifyAlta =
      notifyAlta &&
      localNotificacionInicialEnviada &&
      notificacionesHabilitadas;
    const toNotifyAlta = altaMembers.filter(
      (a) => altaSelectionById[a.member.id],
    );
    const altaNotificationTasks = [];
    if (shouldNotifyAlta && toNotifyAlta.length) {
      toNotifyAlta.forEach((person) => {
        const { member } = person;
        if (!member?.mail) return;
        const nombreCompleto =
          member.nombre_completo ||
          seatingApellidoNombre(member);
        const inclusionKind =
          person?.causeKind === "mixto"
            ? "mixto"
            : person?.causeKind === "ensamble"
              ? "ensamble"
              : "familia";
        altaNotificationTasks.push({
          id: `alta-groups-${member.id}-${Date.now()}`,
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

    await refreshRoster();
    const queued = [...bajaNotificationTasks, ...altaNotificationTasks];
    if (queued.length > 0) {
      setPendingNotifications((prev) => [...prev, ...queued]);
    }
    setConvocarOpen(false);
  };

  const handleConvocarGroups = async (ensSet, famSet, exclSet) => {
    setLoadingAction(true);
    try {
      const groupUpdate = buildGroupUpdatePayload(ensSet, famSet, exclSet);
      if (await tryOpenGroupChangeModal(groupUpdate)) return;
      await applyGroupUpdate(
        groupUpdate.selectedEnsembles,
        groupUpdate.selectedFamilies,
        groupUpdate.selectedExclEnsembles,
      );
      setConvocarOpen(false);
    } finally {
      setLoadingAction(false);
    }
  };

  const handleConvocarPeople = async (rows) => {
    setLoadingAction(true);
    try {
      for (const row of rows) {
        const membership = filterMembershipRowsForProgramDate(
          row.person.integrantes_ensambles || [],
          gira.fecha_desde,
        );
        const musicianData = {
          ...row.person,
          integrantes_ensambles: membership,
          nombre_completo: seatingApellidoNombre(row.person),
        };
        const ok = await addManualMusician(
          row.person.id,
          musicianData,
          true,
          row.rol,
          { funcion: row.funcion, id_cubre_a: row.id_cubre_a },
        );
        if (!ok) return;
      }
      setConvocarOpen(false);
    } finally {
      setLoadingAction(false);
    }
  };

  const handleUpdateGroups = async () => {
    setLoadingAction(true);
    try {
      const groupUpdate = buildGroupUpdatePayload(
        selectedEnsembles,
        selectedFamilies,
        selectedExclEnsembles,
      );
      if (await tryOpenGroupChangeModal(groupUpdate)) return;
      await applyGroupUpdate(
        groupUpdate.selectedEnsembles,
        groupUpdate.selectedFamilies,
        groupUpdate.selectedExclEnsembles,
      );
    } finally {
      setLoadingAction(false);
    }
  };

  const removeSource = async (id, tipo) => {
    const source = sources.find((s) => s.id === id);
    if (!source) return;

    setLoadingAction(true);
    try {
      let groupUpdate = buildGroupUpdatePayload(
        selectedEnsembles,
        selectedFamilies,
        selectedExclEnsembles,
      );

      if (tipo === "ENSAMBLE") {
        groupUpdate.selectedEnsembles.delete(
          normalizeEnsembleId(source.valor_id),
        );
      } else if (tipo === "EXCL_ENSAMBLE") {
        groupUpdate.selectedExclEnsembles.delete(
          normalizeEnsembleId(source.valor_id),
        );
      } else if (tipo === "FAMILIA") {
        groupUpdate.selectedFamilies.delete(
          String(source.valor_texto || "").trim(),
        );
      } else if (
        !(await confirm({
          title: "Quitar fuente",
          message: "¿Quitar fuente?",
          destructive: true,
          confirmText: "Quitar",
        }))
      ) {
        return;
      } else {
        await supabase.from("giras_fuentes").delete().eq("id", id);
        refreshRoster();
        return;
      }

      if (await tryOpenGroupChangeModal(groupUpdate)) return;
      await applyGroupUpdate(
        groupUpdate.selectedEnsembles,
        groupUpdate.selectedFamilies,
        groupUpdate.selectedExclEnsembles,
      );
    } finally {
      setLoadingAction(false);
    }
  };

  /** @returns {Promise<boolean>} true si quedó vinculado o ya estaba en la gira (caso duplicado informado). */
  const addManualMusician = async (
    musicianId,
    musicianData,
    sendNotification = true,
    rol = DEFAULT_ROL_ID,
    funcionInput = null,
  ) => {
    const idLink = integranteIdForDb(musicianId);
    if (idLink == null) {
      toast.error("ID de integrante inválido.");
      return false;
    }
    const rolEfectivo = resolveTourRoleOverride(rol, musicianData);
    const funcionPayload = sanitizeFuncionPayload(
      musicianData,
      rolEfectivo,
      funcionInput?.funcion,
      funcionInput?.id_cubre_a,
    );
    if (
      funcionPayload.funcion === "reemplazo" &&
      funcionPayload.id_cubre_a == null
    ) {
      toast.error("Reemplazo: elegí a quién cubre.");
      return false;
    }
    const { error } = await supabase.from("giras_integrantes").insert(
      stampRosterActor(
        {
          id_gira: gira.id,
          id_integrante: idLink,
          estado: "confirmado",
          rol: rolEfectivo,
          funcion: funcionPayload.funcion,
          id_cubre_a: funcionPayload.id_cubre_a,
        },
        actorId,
      ),
    );
    if (error) {
      if (isUniqueViolation(error)) {
        toast.info("Esta persona ya está convocada en esta gira.");
        setSearchTerm("");
        await refreshRoster();
        scrollToIntegranteInTable(idLink);
        return true;
      }
      if (isForeignKeyViolation(error)) {
        toast.error(
          "No se pudo agregar: el integrante no existe en la base o el ID llegó mal. Si lo creaste recién, recargá e intentá otra vez.",
        );
        return false;
      }
      toast.error("No se pudo agregar a la gira: " + error.message);
      return false;
    }
    if (
      sendNotification &&
      localNotificacionInicialEnviada &&
      notificacionesHabilitadas &&
      musicianData?.mail
    ) {
      const nombreCompleto =
        musicianData.nombre_completo ||
        seatingApellidoNombre(musicianData);
      setPendingNotifications((prev) => [
        ...prev,
        {
          id: `alta-manual-${integranteKey(idLink)}-${Date.now()}`,
          variant: "ALTA",
          plantillaVariant: "ALTA",
          emails: [musicianData.mail],
          nombres: [nombreCompleto],
        },
      ]);
    }
    setSearchTerm("");
    refreshRoster();
    return true;
  };

  const saveRolFuncion = async (musician, { rol, funcion, id_cubre_a }) => {
    const payload = sanitizeFuncionPayload(
      musician,
      rol,
      funcion,
      id_cubre_a,
    );
    if (payload.funcion === "reemplazo" && payload.id_cubre_a == null) {
      toast.error("Reemplazo: elegí a quién cubre.");
      return;
    }
    setSavingRol(true);
    setLocalRoster((prev) =>
      prev.map((m) =>
        m.id === musician.id
          ? {
              ...m,
              rol_gira: rol,
              funcion_gira: payload.funcion,
              id_cubre_a: payload.id_cubre_a,
            }
          : m,
      ),
    );
    const { error } = await supabase.from("giras_integrantes").upsert(
      buildGiraIntegranteUpsert(
        gira.id,
        musician,
        {
          rol,
          funcion: payload.funcion,
          id_cubre_a: payload.id_cubre_a,
          estado: musician.estado_gira || "confirmado",
        },
        actorId,
      ),
      { onConflict: "id_gira, id_integrante" },
    );
    setSavingRol(false);
    if (error) {
      toast.error("No se pudo guardar el rol: " + error.message);
      refreshRoster();
      return;
    }
    setRolEditMusician(null);
    refreshRoster();
  };
  const requestBaja = (musician, action) => {
    if (pendingBaja) return;
    let nextAction = action;
    if (action === "presente") {
      const hasCobertura =
        musician?.cobertura_id_integrante != null ||
        String(musician?.cobertura_nombre || "").trim();
      if (hasCobertura) nextAction = "resolucion_cobertura";
    }
    setPendingBaja({
      integranteId: musician.id,
      action: nextAction,
      musician,
    });
  };

  const cancelBaja = () => {
    setPendingBaja(null);
  };

  const clearMusicianCobertura = async (musician, motivo = "Fin de cobertura") => {
    const prevCoverId = musician?.cobertura_id_integrante;
    if (prevCoverId != null) {
      await removeCoberturaCoverPerson(supabase, {
        idGira: gira.id,
        actorId,
        coverIntegranteId: prevCoverId,
        motivo,
      });
    }
  };

  const resolveIntegranteNotifyInfo = async (integranteId) => {
    const id = Number(integranteId);
    if (!Number.isFinite(id)) return null;
    const fromRoster = (rawRoster || []).find(
      (m) => Number(m.id) === id || String(m.id) === String(integranteId),
    );
    if (fromRoster?.mail) {
      return {
        id,
        mail: fromRoster.mail,
        nombre:
          fromRoster.nombre_completo || seatingApellidoNombre(fromRoster),
      };
    }
    const { data, error } = await supabase
      .from("integrantes")
      .select(
        "id, mail, nombre, apellido, nombre_preferencia, apellido_preferencia",
      )
      .eq("id", id)
      .maybeSingle();
    if (error || !data?.mail) return null;
    return {
      id,
      mail: data.mail,
      nombre: seatingApellidoNombre(data),
    };
  };

  /**
   * Notifica alta al nuevo cubridor y/o baja al anterior (si tienen mail).
   * @returns {{ prevCoverId: number|null, nextCoverId: number|null }}
   */
  const notifyCoberturaCoverChange = async ({
    prevCoverId,
    nextCoverId,
    notify,
    titularLabel = "",
  }) => {
    const prevId =
      prevCoverId != null && Number.isFinite(Number(prevCoverId))
        ? Number(prevCoverId)
        : null;
    const nextId =
      nextCoverId != null && Number.isFinite(Number(nextCoverId))
        ? Number(nextCoverId)
        : null;
    if (!notify) return { prevCoverId: prevId, nextCoverId: nextId };
    if (!localNotificacionInicialEnviada || !notificacionesHabilitadas) {
      return { prevCoverId: prevId, nextCoverId: nextId };
    }

    const tasks = [];
    if (prevId != null && prevId !== nextId) {
      const prev = await resolveIntegranteNotifyInfo(prevId);
      if (prev?.mail) {
        tasks.push({
          id: `cobertura-baja-${prev.id}-${Date.now()}`,
          variant: "BAJA",
          plantillaVariant: "BAJA:cobertura_fin",
          emails: [prev.mail],
          nombres: [prev.nombre],
          titularLabel,
          vars: { titular: titularLabel },
        });
      }
    }
    if (nextId != null && nextId !== prevId) {
      const next = await resolveIntegranteNotifyInfo(nextId);
      if (next?.mail) {
        tasks.push({
          id: `cobertura-alta-${next.id}-${Date.now()}`,
          variant: "ALTA",
          plantillaVariant: "ALTA:cobertura",
          emails: [next.mail],
          nombres: [next.nombre],
          titularLabel,
          vars: { titular: titularLabel },
        });
      }
    }
    if (tasks.length) await sendNotificationsNow(tasks);
    return { prevCoverId: prevId, nextCoverId: nextId };
  };

  const applyCoberturaPair = async (musician, cobertura, motivoPayload = {}) => {
    const prevCoverId = musician?.cobertura_id_integrante;
    const nextId =
      cobertura?.idIntegrante != null ? Number(cobertura.idIntegrante) : null;
    const nextNombre = String(cobertura?.nombre || "").trim();
    const clearing = Boolean(cobertura?.clear) || (!nextId && !nextNombre);

    if (clearing) {
      await clearMusicianCobertura(musician);
      await supabase.from("giras_integrantes").upsert(
        buildGiraIntegranteUpsert(
          gira.id,
          musician,
          {
            estado: "ausente",
            ...emptyCoberturaFields(),
            ...motivoPayload,
          },
          actorId,
        ),
        { onConflict: "id_gira, id_integrante" },
      );
      return { prevCoverId, nextCoverId: null };
    }

    const fields = buildCoberturaAusenteFields({
      coberturaIdIntegrante: nextId,
      coberturaNombre: nextNombre,
    });

    if (
      prevCoverId != null &&
      Number(prevCoverId) !== Number(fields.cobertura_id_integrante)
    ) {
      await removeCoberturaCoverPerson(supabase, {
        idGira: gira.id,
        actorId,
        coverIntegranteId: prevCoverId,
        motivo: "Cambio de cobertura",
      });
    }

    await supabase.from("giras_integrantes").upsert(
      buildGiraIntegranteUpsert(
        gira.id,
        musician,
        {
          estado: "ausente",
          ...fields,
          ...motivoPayload,
        },
        actorId,
      ),
      { onConflict: "id_gira, id_integrante" },
    );

    if (fields.cobertura_id_integrante != null) {
      const coverMusician = { id: fields.cobertura_id_integrante };
      await supabase.from("giras_integrantes").upsert(
        buildGiraIntegranteUpsert(
          gira.id,
          coverMusician,
          {
            estado: "confirmado",
            es_cobertura: true,
            abona_reemplazo: false,
            abona_licencia: false,
            cobertura_id_integrante: null,
            cobertura_nombre: null,
            rol: "musico",
          },
          actorId,
        ),
        { onConflict: "id_gira, id_integrante" },
      );
    }
    return {
      prevCoverId,
      nextCoverId: fields.cobertura_id_integrante ?? null,
    };
  };

  const confirmBaja = async ({
    motivoText,
    motivoId,
    notify,
    abonaReemplazo,
    abonaLicencia,
    cobertura,
    selectionById,
    desconvocateById,
    option: resolucionOption,
  }) => {
    if (!pendingBaja) return;
    const {
      musician,
      action,
      affectedMembers,
      groupUpdate,
      chainedAlta,
      bajaContext,
    } = pendingBaja;
    const toggleById = selectionById || desconvocateById || {};

    if (action === "editar_cobertura") {
      const prevCoverId = musician?.cobertura_id_integrante ?? null;
      const wantsCoberturaEdit = Boolean(cobertura) && !cobertura.clear;
      let nextCoverId = null;
      if (wantsCoberturaEdit) {
        const result = await applyCoberturaPair(musician, cobertura, {});
        nextCoverId = result?.nextCoverId ?? null;
      } else if (abonaReemplazo || abonaLicencia) {
        await clearMusicianCobertura(musician);
        await supabase.from("giras_integrantes").upsert(
          buildGiraIntegranteUpsert(
            gira.id,
            musician,
            {
              estado: "ausente",
              es_cobertura: false,
              cobertura_id_integrante: null,
              cobertura_nombre: null,
              abona_reemplazo: Boolean(abonaReemplazo),
              abona_licencia: Boolean(abonaLicencia) && !abonaReemplazo,
            },
            actorId,
          ),
          { onConflict: "id_gira, id_integrante" },
        );
      } else {
        await applyCoberturaPair(musician, { clear: true }, {});
        await supabase.from("giras_integrantes").upsert(
          buildGiraIntegranteUpsert(
            gira.id,
            musician,
            {
              estado: "ausente",
              es_cobertura: false,
              cobertura_id_integrante: null,
              cobertura_nombre: null,
              abona_reemplazo: false,
              abona_licencia: false,
            },
            actorId,
          ),
          { onConflict: "id_gira, id_integrante" },
        );
      }
      await notifyCoberturaCoverChange({
        prevCoverId,
        nextCoverId: wantsCoberturaEdit ? nextCoverId : null,
        notify,
        titularLabel:
          musician?.nombre_completo || seatingApellidoNombre(musician),
      });
      setPendingBaja(null);
      await refreshRoster();
      return;
    }

    if (action === "cambio_grupos_baja") {
      if (chainedAlta?.length) {
        setPendingBaja({
          action: "cambio_grupos_alta",
          affectedMembers: chainedAlta,
          groupUpdate,
          bajaContext: {
            affectedMembers: affectedMembers || [],
            selectionById: toggleById,
            motivoText,
            motivoId,
            notify,
          },
        });
        return;
      }
      await applyGroupChangeWithNotifications(groupUpdate, {
        bajaMembers: affectedMembers || [],
        bajaSelectionById: toggleById,
        bajaMotivoText: motivoText,
        bajaMotivoId: motivoId,
        notifyBaja: notify,
      });
      setPendingBaja(null);
      return;
    }

    if (action === "cambio_grupos_alta") {
      await applyGroupChangeWithNotifications(groupUpdate, {
        bajaMembers: bajaContext?.affectedMembers || [],
        bajaSelectionById: bajaContext?.selectionById || {},
        bajaMotivoText: bajaContext?.motivoText || "",
        bajaMotivoId: bajaContext?.motivoId || "",
        notifyBaja: bajaContext?.notify,
        altaMembers: affectedMembers || [],
        altaSelectionById: toggleById,
        notifyAlta: notify,
      });
      setPendingBaja(null);
      return;
    }

    if (action === "exclusion_ensamble") {
      await applyGroupChangeWithNotifications(groupUpdate, {
        bajaMembers: affectedMembers || [],
        bajaSelectionById: toggleById,
        bajaMotivoText: motivoText,
        bajaMotivoId: motivoId,
        notifyBaja: notify,
      });
      setPendingBaja(null);
      return;
    }

    const shouldNotify =
      notify &&
      localNotificacionInicialEnviada &&
      notificacionesHabilitadas;

    const nombreCompleto =
      musician.nombre_completo ||
      seatingApellidoNombre(musician);
    const shouldNotifyMusician = shouldNotify && hasNotifiableMail(musician);
    const motivoPayload = {
      motivo_estado: motivoText,
      motivo_estado_actualizado_at: new Date().toISOString(),
    };

    if (action === "resolucion_cobertura") {
      const coverId = musician?.cobertura_id_integrante ?? null;
      const coverLabel = coberturaLabelFromMusician(musician);
      const titularLabel = nombreCompleto;
      const coverInfo =
        coverId != null ? await resolveIntegranteNotifyInfo(coverId) : null;

      if (resolucionOption === "baja_ambos") {
        await clearMusicianCobertura(musician, "Baja: no se requiere el servicio");
        await bajaGirasIntegrantes(supabase, {
          idGira: gira.id,
          actorId,
          integranteIds: [musician.id],
          motivo: "No se requiere el servicio (cobertura)",
        });
        if (shouldNotify) {
          const tasks = [];
          if (musician.mail) {
            tasks.push({
              id: `cob-baja-ambos-titular-${musician.id}-${Date.now()}`,
              variant: "BAJA",
              plantillaVariant: "BAJA:ambos_titular",
              emails: [musician.mail],
              nombres: [titularLabel],
              coverLabel,
              vars: { quien_cubre: coverLabel },
            });
          }
          if (coverInfo?.mail) {
            tasks.push({
              id: `cob-baja-ambos-cubre-${coverInfo.id}-${Date.now()}`,
              variant: "BAJA",
              plantillaVariant: "BAJA:ambos_cubre",
              emails: [coverInfo.mail],
              nombres: [coverInfo.nombre],
              titularLabel,
              vars: { titular: titularLabel },
            });
          }
          if (tasks.length) await sendNotificationsNow(tasks);
        }
      } else {
        // restituir: alta titular + baja quien cubre
        await clearMusicianCobertura(
          musician,
          "Fin de cobertura: titular restituido",
        );
        await supabase.from("giras_integrantes").upsert(
          buildGiraIntegranteUpsert(
            gira.id,
            musician,
            {
              estado: "confirmado",
              abona_reemplazo: false,
              abona_licencia: false,
              es_cobertura: false,
              ...emptyCoberturaFields(),
              motivo_estado: null,
              motivo_estado_actualizado_at: null,
            },
            actorId,
          ),
          { onConflict: "id_gira, id_integrante" },
        );
        if (shouldNotify) {
          const tasks = [];
          if (musician.mail) {
            tasks.push({
              id: `cob-restituir-titular-${musician.id}-${Date.now()}`,
              variant: "ALTA",
              plantillaVariant: "ALTA:restituir_titular",
              emails: [musician.mail],
              nombres: [titularLabel],
              coverLabel,
              vars: { quien_cubre: coverLabel },
            });
          }
          if (coverInfo?.mail) {
            tasks.push({
              id: `cob-restituir-cubre-${coverInfo.id}-${Date.now()}`,
              variant: "BAJA",
              plantillaVariant: "BAJA:restituir_cubre",
              emails: [coverInfo.mail],
              nombres: [coverInfo.nombre],
              titularLabel,
              vars: { titular: titularLabel },
            });
          }
          if (tasks.length) await sendNotificationsNow(tasks);
        }
      }
      setPendingBaja(null);
      await refreshRoster();
      return;
    }

    if (action === "presente") {
      await clearMusicianCobertura(musician);
      await supabase.from("giras_integrantes").upsert(
        buildGiraIntegranteUpsert(
          gira.id,
          musician,
          {
            estado: "confirmado",
            abona_reemplazo: false,
            abona_licencia: false,
            es_cobertura: false,
            ...emptyCoberturaFields(),
            motivo_estado: null,
            motivo_estado_actualizado_at: null,
          },
          actorId,
        ),
        { onConflict: "id_gira, id_integrante" },
      );
      if (shouldNotifyMusician) {
        await sendNotificationsNow([
          {
            id: `presente-${musician.id}-${Date.now()}`,
            variant: "ALTA",
            plantillaVariant: "ALTA:presente",
            emails: [musician.mail],
            nombres: [nombreCompleto],
          },
        ]);
      }
      setPendingBaja(null);
      await refreshRoster();
      return;
    }

    const wantsCobertura = Boolean(cobertura) && !cobertura.clear;
    const wantsAbono =
      !wantsCobertura && (Boolean(abonaReemplazo) || Boolean(abonaLicencia));

    if (action === "ausente") {
      const prevCoverId = musician?.cobertura_id_integrante ?? null;
      let nextCoverId = null;
      if (wantsCobertura) {
        const result = await applyCoberturaPair(
          musician,
          cobertura,
          motivoPayload,
        );
        nextCoverId = result?.nextCoverId ?? null;
      } else {
        await clearMusicianCobertura(musician);
        await supabase.from("giras_integrantes").upsert(
          buildGiraIntegranteUpsert(
            gira.id,
            musician,
            {
              estado: "ausente",
              es_cobertura: false,
              cobertura_id_integrante: null,
              cobertura_nombre: null,
              abona_reemplazo: Boolean(abonaReemplazo),
              abona_licencia: Boolean(abonaLicencia) && !abonaReemplazo,
              ...motivoPayload,
            },
            actorId,
          ),
          { onConflict: "id_gira, id_integrante" },
        );
      }
      if (shouldNotifyMusician) {
        await sendNotificationsNow([
          {
            id: `toggle-${musician.id}-${Date.now()}`,
            variant: "AUSENTE",
            plantillaVariant: "AUSENTE",
            emails: [musician.mail],
            nombres: [nombreCompleto],
            motivoText,
            motivoBajaId: motivoId || undefined,
            vars: { motivo: motivoText },
          },
        ]);
      }
      await notifyCoberturaCoverChange({
        prevCoverId,
        nextCoverId: wantsCobertura ? nextCoverId : null,
        notify,
        titularLabel: nombreCompleto,
      });
    } else {
      if (shouldNotifyMusician) {
        const isBalance =
          motivoId === "balance_orquestal" ||
          /balance\s*orquestal/i.test(String(motivoText || ""));
        await sendNotificationsNow([
          {
            id: `baja-${musician.id}-${Date.now()}`,
            variant: "BAJA",
            plantillaVariant: isBalance ? "BAJA:balance" : "BAJA",
            emails: [musician.mail],
            nombres: [nombreCompleto],
            motivoText,
            motivoBajaId: motivoId || undefined,
            vars: { motivo: motivoText },
          },
        ]);
      }
      const prevCoverId = musician?.cobertura_id_integrante ?? null;
      let nextCoverId = null;
      if (wantsCobertura) {
        const result = await applyCoberturaPair(
          musician,
          cobertura,
          motivoPayload,
        );
        nextCoverId = result?.nextCoverId ?? null;
      } else if (wantsAbono) {
        await clearMusicianCobertura(musician);
        await supabase.from("giras_integrantes").upsert(
          buildGiraIntegranteUpsert(
            gira.id,
            musician,
            {
              estado: "ausente",
              es_cobertura: false,
              cobertura_id_integrante: null,
              cobertura_nombre: null,
              abona_reemplazo: Boolean(abonaReemplazo),
              abona_licencia: Boolean(abonaLicencia) && !abonaReemplazo,
              ...motivoPayload,
            },
            actorId,
          ),
          { onConflict: "id_gira, id_integrante" },
        );
      } else {
        await clearMusicianCobertura(musician);
        await bajaGirasIntegrantes(supabase, {
          idGira: gira.id,
          actorId,
          integranteIds: [musician.id],
          motivo: motivoText,
        });
      }
      if (wantsCobertura || prevCoverId != null) {
        await notifyCoberturaCoverChange({
          prevCoverId,
          nextCoverId: wantsCobertura ? nextCoverId : null,
          notify,
          titularLabel: nombreCompleto,
        });
      }
    }
    setPendingBaja(null);
    await refreshRoster();
  };

  useEffect(() => {
    if (!giraContratacionesEligible || !gira?.id) {
      setContratacionAereoByGi({});
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const rows = await listContrataciones({ idGira: gira.id });
        if (cancelled) return;
        const map = {};
        for (const row of rows || []) {
          map[String(row.id_giras_integrantes)] = row.aereo_modo || null;
        }
        setContratacionAereoByGi(map);
      } catch {
        if (!cancelled) setContratacionAereoByGi({});
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [giraContratacionesEligible, gira?.id, localRoster.length]);

  const openContratacionFromRoster = async (musician) => {
    if (!giraContratacionesEligible || musician?.es_simulacion) return;
    if (!isInvitadoNoEstable(musician)) {
      toast.info("Solo invitados no estables tienen contratación");
      return;
    }
    try {
      let giId = musician.giras_integrantes_id;
      if (!giId) {
        const upsertPayload = buildGiraIntegranteUpsert(
          gira.id,
          musician,
          {
            estado: musician.estado_gira || "confirmado",
            abona_reemplazo: Boolean(musician.abona_reemplazo),
            abona_licencia: Boolean(musician.abona_licencia),
          },
          actorId,
        );
        const { data, error } = await supabase
          .from("giras_integrantes")
          .upsert(upsertPayload, { onConflict: "id_gira, id_integrante" })
          .select("id")
          .single();
        if (error) throw error;
        giId = data.id;
      }
      const existing = await getContratacionByGirasIntegrante(giId);
      if (!existing) {
        await upsertContratacion({
          id_giras_integrantes: giId,
          cachet_usd: 0,
          tasa_cambio: 1,
        });
      }
      navigate(`/management/contrataciones?sub=contrataciones`);
    } catch (err) {
      toast.error(err?.message || "No se pudo abrir la contratación");
    }
  };

  const toggleAbonaReemplazo = async (musician) => {
    if (!isEditor || musician.estado_gira !== "ausente") return;
    const next = !musician.abona_reemplazo;
    if (next && hasGiraCobertura(musician)) {
      await clearMusicianCobertura(musician);
    }
    setLocalRoster((prev) =>
      prev.map((m) =>
        m.id === musician.id
          ? {
              ...m,
              abona_reemplazo: next,
              abona_licencia: next ? false : m.abona_licencia,
              cobertura_id_integrante: next ? null : m.cobertura_id_integrante,
              cobertura_nombre: next ? null : m.cobertura_nombre,
              cobertura_label: next ? "" : m.cobertura_label,
            }
          : m,
      ),
    );
    const { error } = await supabase.from("giras_integrantes").upsert(
      buildGiraIntegranteUpsert(
        gira.id,
        musician,
        {
          estado: "ausente",
          abona_reemplazo: next,
          abona_licencia: false,
          cobertura_id_integrante: next ? null : musician.cobertura_id_integrante ?? null,
          cobertura_nombre: next ? null : musician.cobertura_nombre ?? null,
        },
        actorId,
      ),
      { onConflict: "id_gira, id_integrante" },
    );
    if (error) {
      toast.error("No se pudo actualizar reemplazo: " + error.message);
      await refreshRoster();
      return;
    }
    const nombre =
      musician.nombre_completo ||
      seatingApellidoNombre(musician);
    toast.success(
      next
        ? `${nombre} abona reemplazo`
        : `Se quitó el abono de reemplazo de ${nombre}`,
    );
    setReemplazoFlashId(musician.id);
    window.setTimeout(() => {
      setReemplazoFlashId((current) =>
        current === musician.id ? null : current,
      );
    }, 1800);
    refreshRoster();
  };

  const toggleAbonaLicencia = async (musician) => {
    if (!isEditor || musician.estado_gira !== "ausente") return;
    const next = !musician.abona_licencia;
    if (next && hasGiraCobertura(musician)) {
      await clearMusicianCobertura(musician);
    }
    setLocalRoster((prev) =>
      prev.map((m) =>
        m.id === musician.id
          ? {
              ...m,
              abona_licencia: next,
              abona_reemplazo: next ? false : m.abona_reemplazo,
              cobertura_id_integrante: next ? null : m.cobertura_id_integrante,
              cobertura_nombre: next ? null : m.cobertura_nombre,
              cobertura_label: next ? "" : m.cobertura_label,
            }
          : m,
      ),
    );
    const { error } = await supabase.from("giras_integrantes").upsert(
      buildGiraIntegranteUpsert(
        gira.id,
        musician,
        {
          estado: "ausente",
          abona_licencia: next,
          abona_reemplazo: false,
          cobertura_id_integrante: next ? null : musician.cobertura_id_integrante ?? null,
          cobertura_nombre: next ? null : musician.cobertura_nombre ?? null,
        },
        actorId,
      ),
      { onConflict: "id_gira, id_integrante" },
    );
    if (error) {
      toast.error("No se pudo actualizar licencia: " + error.message);
      await refreshRoster();
      return;
    }
    const nombre =
      musician.nombre_completo ||
      seatingApellidoNombre(musician);
    toast.success(
      next
        ? `${nombre} en licencia`
        : `Se quitó la licencia de ${nombre}`,
    );
    setLicenciaFlashId(musician.id);
    window.setTimeout(() => {
      setLicenciaFlashId((current) =>
        current === musician.id ? null : current,
      );
    }, 1800);
    refreshRoster();
  };

  const notificationsReady =
    Boolean(localNotificacionInicialEnviada) &&
    Boolean(notificacionesHabilitadas);
  const pendingBajaCanNotify =
    notificationsReady &&
    (pendingBaja?.action === "exclusion_ensamble" ||
      pendingBaja?.action === "cambio_grupos_baja" ||
      pendingBaja?.action === "cambio_grupos_alta" ||
      pendingBaja?.action === "editar_cobertura" ||
      pendingBaja?.action === "resolucion_cobertura" ||
      Boolean(pendingBaja?.musician?.mail));

  const saveMotivoFromModal = async (texto) => {
    if (!motivoModalMusician?.id || !gira?.id) return;
    const trimmed = String(texto ?? "").trim();
    const payload = trimmed
      ? {
          motivo_estado: trimmed,
          motivo_estado_actualizado_at: new Date().toISOString(),
        }
      : { motivo_estado: null, motivo_estado_actualizado_at: null };
    const { error } = await supabase
      .from("giras_integrantes")
      .update(payload)
      .eq("id_gira", gira.id)
      .eq("id_integrante", motivoModalMusician.id);
    if (error) {
      toast.error("No se pudo guardar el motivo: " + error.message);
      throw error;
    }
    toast.success("Motivo guardado");
    await refreshRoster();
  };

  const sendNotificacionInicial = async () => {
    const confirmados = localRoster.filter(
      (m) => m.estado_gira === "confirmado" && hasNotifiableMail(m),
    );
    if (confirmados.length === 0) {
      toast.warning("No hay integrantes confirmados con email para notificar.");
      return;
    }
    setSendingInitial(true);
    const toastId = toast.loading("Enviando notificación inicial...");
    try {
      const linkRepertorio = `${window.location.origin}${window.location.pathname}?tab=giras&view=REPERTOIRE&giraId=${gira.id}`;
      const bcc = confirmados.map(notifiableMailOf).filter(Boolean);
      const primero = confirmados[0];
      const { error } = await supabase.functions.invoke("mails_produccion", {
        body: {
          action: "enviar_mail",
          templateId: "convocatoria_gira",
          bcc,
          nombre: primero?.nombre_completo || "Participante",
          gira: gira.nombre_gira,
          detalle: {
            variant: "INITIAL_BROADCAST",
            link_repertorio: linkRepertorio,
            nomenclador: gira.nomenclador || gira.nombre_gira,
            fecha_desde: gira.fecha_desde || "",
            fecha_hasta: gira.fecha_hasta || "",
            zona: gira.zona || "",
            primer_integrante_nombre: primero?.nombre ?? "",
            primer_integrante_apellido: primero?.apellido ?? "",
          },
        },
      });
      if (error) throw error;

      await supabase
        .from("programas")
        .update({ notificacion_inicial_enviada: true })
        .eq("id", gira.id);

      await supabase.from("giras_notificaciones_logs").insert({
        id_gira: gira.id,
        tipo_notificacion: "INITIAL_BROADCAST",
      });

      setLocalNotificacionInicialEnviada(true);
      onNotificacionInicialSent?.();
      toast.success(
        `Notificación inicial enviada a ${bcc.length} integrante(s).`,
        { id: toastId },
      );
      refreshRoster();
    } catch (err) {
      console.error(err);
      const msg = err?.message || "";
      const isFetchError =
        msg.includes("Failed to send") ||
        msg.includes("fetch") ||
        msg.includes("NetworkError");
      const userMsg = isFetchError
        ? "No se pudo conectar con el servidor de correos. Revisá tu conexión o que las Edge Functions estén desplegadas en Supabase."
        : "Error al enviar notificación inicial: " + msg;
      toast.error(userMsg, { id: toastId });
    } finally {
      setSendingInitial(false);
    }
  };

  const bypassNotificaciones = async () => {
    const toastConfirmId = toast.custom(
      (t) => (
        <div className="bg-white border border-slate-200 rounded-lg shadow-xl p-4 min-w-[320px] max-w-md">
          <div className="flex items-start gap-3 mb-4">
            <div className="p-2 bg-amber-50 rounded-lg">
              <IconBell size={20} className="text-amber-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-slate-800 mb-1">
                Desactivar notificaciones
              </h3>
              <p className="text-sm text-slate-600">
                ¿Confirmas que esta gira no requiere envío de mails? Se
                desactivarán las notificaciones automáticas para este programa.
              </p>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => toast.dismiss(t)}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={async () => {
                toast.dismiss(t);
                setSendingInitial(true);
                const toastId = toast.loading("Desactivando notificaciones...");
    try {
      // Actualizar ambos campos en una sola llamada para consistencia
      const { error } = await supabase
        .from("programas")
        .update({
          notificacion_inicial_enviada: true,
          notificaciones_habilitadas: false,
        })
        .eq("id", gira.id);

      if (error) throw error;

      // Actualizar estado local inmediatamente
      setLocalNotificacionInicialEnviada(true);
      setNotificacionesHabilitadas(false);
      // Limpiar cualquier notificación pendiente
      setPendingNotifications([]);

                toast.success("Notificaciones desactivadas para esta gira.", {
                  id: toastId,
                });
                onNotificacionInicialSent?.();
                refreshRoster();
              } catch (err) {
                console.error(err);
                toast.error("Error al desactivar notificaciones: " + err.message, {
                  id: toastId,
                });
              } finally {
                setSendingInitial(false);
              }
            }}
              className="px-4 py-2 text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors"
            >
              Confirmar
            </button>
          </div>
        </div>
      ),
      {
        duration: Infinity,
      },
    );
  };


  const isPlausiblyEmail = (value) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());

  /** Obtiene o crea token en giras_accesos y devuelve URL /share/:token. */
  const ensureGuestAccessUrl = async (integrante, { announceCreate = true } = {}) => {
    const idLink = integranteIdForDb(integrante.id);
    if (idLink == null) throw new Error("ID de integrante inválido.");

    const { data: existingAccess, error: fetchError } = await supabase
      .from("giras_accesos")
      .select("token")
      .eq("id_gira", gira.id)
      .eq("id_integrante", idLink)
      .maybeSingle();
    if (fetchError) throw fetchError;

    let token = existingAccess?.token || null;
    if (!token) {
      const { data: newAccess, error: insertError } = await supabase
        .from("giras_accesos")
        .insert({
          id_gira: gira.id,
          id_integrante: idLink,
        })
        .select("token")
        .single();
      if (insertError) throw insertError;
      token = newAccess.token;
      if (announceCreate) toast.success("Enlace generado correctamente");
    }
    return {
      token,
      url: `${window.location.origin}/share/${token}`,
    };
  };

  /**
   * Asegura mail en integrantes. Si falta, pide cargarlo y lo guarda.
   * @returns {Promise<string|null>} mail usable o null si canceló / inválido
   */
  const ensureIntegranteMailForAccess = async (integrante) => {
    const displayName =
      seatingApellidoNombre(integrante) || integrante.nombre || "esta persona";
    let mail = String(integrante.mail || "").trim();
    if (mail && isPlausiblyEmail(mail)) return mail;

    const entered = window.prompt(
      mail
        ? `El email de ${displayName} no parece válido («${mail}»). Ingresá uno correcto para enviar la bienvenida:`
        : `${displayName} no tiene email cargado. Ingresá uno para enviar el mail de bienvenida:`,
      mail || "",
    );
    if (entered == null) {
      toast.info("Envío cancelado.");
      return null;
    }
    mail = String(entered).trim();
    if (!isPlausiblyEmail(mail)) {
      toast.error("Email inválido.");
      return null;
    }

    const idLink = integranteIdForDb(integrante.id);
    const { error } = await supabase
      .from("integrantes")
      .update({ mail })
      .eq("id", idLink);
    if (error) throw error;

    integrante.mail = mail;
    toast.success(`Email guardado: ${mail}`);
    refreshRoster();
    return mail;
  };

  const sendGuestWelcomeMail = async (integrante, accessUrl) => {
    const mail = await ensureIntegranteMailForAccess(integrante);
    if (!mail) return false;

    const nombreCompleto =
      integrante.nombre_completo || seatingApellidoNombre(integrante);
    const linkAppGeneral = `${window.location.origin}/login`;
    const { sent, failed } = await sendConvocatoriaNotificationTasks(
      supabase,
      [
        {
          variant: "ALTA_ACCESO_PERSONAL",
          emails: [mail],
          nombres: [nombreCompleto || integrante.nombre || "Participante"],
          nombrePrimero: integrante.nombre || "",
          apellidoPrimero: integrante.apellido || "",
          linkAccesoPersonal: accessUrl,
          linkAppGeneral,
        },
      ],
      { gira },
    );
    if (failed || !sent) {
      toast.error("No se pudo enviar el mail de bienvenida.");
      return false;
    }
    toast.success(`Bienvenida enviada a ${mail}`);
    return true;
  };

  const copyGuestLink = async (integrante) => {
    const displayName =
      seatingApellidoNombre(integrante) || integrante.nombre || "esta persona";
    const choice = await confirm({
      title: "Enlace de acceso",
      message: `Enlace personal a esta gira para ${displayName}. Podés copiarlo y/o enviar el mail de bienvenida (útil si al convocarlos aún no tenían email).`,
      confirmText: "Copiar enlace",
      secondaryAction: {
        label: "Enviar bienvenida",
        value: "send",
      },
      tertiaryAction: {
        label: "Copiar y enviar",
        value: "both",
      },
    });
    if (choice === "cancel" || choice === false) return;

    const wantCopy = choice === "confirm" || choice === "both";
    const wantSend = choice === "send" || choice === "both";

    try {
      const { url } = await ensureGuestAccessUrl(integrante, {
        announceCreate: wantCopy || wantSend,
      });

      if (wantCopy) {
        try {
          await navigator.clipboard.writeText(url);
          toast.success("Enlace copiado");
        } catch {
          window.prompt("Copiá este enlace:", url);
        }
      }

      if (wantSend) {
        await sendGuestWelcomeMail(integrante, url);
      }
    } catch (err) {
      console.error(err);
      toast.error("Error gestionando enlace: " + (err?.message || err));
    }
  };

  // Notificación al asignar un titular real a una vacante
  const handleVacancyAssigned = (musicianInfo) => {
    if (
      !musicianInfo ||
      !musicianInfo.id ||
      !musicianInfo.mail ||
      !localNotificacionInicialEnviada ||
      !notificacionesHabilitadas
    )
      return;

    const nombreCompleto =
      musicianInfo.nombre_completo ||
      seatingApellidoNombre(musicianInfo);

    setPendingNotifications((prev) => [
      ...prev,
      {
        id: `alta-swap-${musicianInfo.id}-${Date.now()}`,
        variant: "ALTA",
        emails: [musicianInfo.mail],
        nombres: [nombreCompleto],
        plantillaVariant: "ALTA:titular_vacante",
      },
    ]);
  };

  const scrollToIntegranteInTable = (integranteId) => {
    const el = document.getElementById(`row-integrante-${integranteId}`);
    el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const toggleColumn = (col) =>
    setVisibleColumns((prev) => ({ ...prev, [col]: !prev[col] }));

  const columnMenuLabels = {
    contacto: "Contacto",
    alimentacion: "Alimentación",
    localidad: "Localidad",
    hoteles: "Hoteles",
    ensambles: "Ensambles",
    genero: "Género",
  };

  const sortLabelMap = {
    rol: "Rol",
    apellido: "Apellido",
    localidad: "Localidad",
    region: "Región",
    instrumento: "Instrumento",
    genero: "Género",
  };

  const rosterHotelByIntegrante = useMemo(() => {
    if (!hotelColumnRaw) return new Map();
    return buildRosterHotelColumnMap({
      people: localRoster,
      bookings: hotelColumnRaw.bookings,
      rooms: hotelColumnRaw.rooms,
      excludedIds: hotelColumnRaw.excludedIds,
      segments: hotelColumnRaw.segments,
      segmentRows: hotelColumnRaw.segmentRows,
    });
  }, [hotelColumnRaw, localRoster]);

  const currentSortLabel = sortLabelMap[sortBy] || "Rol";


  // --- OBTENER ESTILOS DE FILA (MODIFICADO PARA DB ROLES) ---
  const getRowStyles = (m, isSelected) => {
    const baseStyle = {
      className: "border-l-4 transition-colors",
      style: {},
    };

    // 1. Estados prioritarios
    if (isSelected) {
      baseStyle.className += " bg-fixed-indigo-50/50 border-l-fixed-indigo-300";
      return baseStyle;
    }

    if (m.estado_gira === "ausente") {
      if (m.abona_reemplazo || m.abona_licencia || hasGiraCobertura(m)) {
        baseStyle.className +=
          " bg-slate-100 text-slate-700 border-l-slate-400";
      } else {
        baseStyle.className += " bg-red-50 text-red-900 border-l-red-300";
      }
      baseStyle.ausenteMuted = true;
      return baseStyle;
    }

    // 2. Sobrescritura de rol "musico" por condición especial (Vacante / Adicional)
    // Asumimos que si no es director, solista etc. (roles especiales), y es vacante, se pinta como vacante.
    // Si el rol es puramente 'musico', las condiciones pesan más.
    if (m.es_simulacion) {
      // Vacante
      baseStyle.className += " bg-amber-100 border-l-amber-400 text-slate-800";
      return baseStyle;
    }

    if (m.es_cobertura) {
      baseStyle.className +=
        " bg-emerald-50/80 border-l-emerald-400 text-slate-800";
      return baseStyle;
    }

    const funcionClass = funcionGiraRowClass(m);
    if (funcionClass) {
      baseStyle.className += funcionClass;
      return baseStyle;
    }

    if (m.es_adicional && m.rol_gira === DEFAULT_ROL_ID) {
      // Adicional (manual) sin rol jerárquico
      baseStyle.className +=
        " bg-orange-100 hover:bg-orange-200 border-l-orange-400";
      return baseStyle;
    }

    // 3. Estilo dinámico basado en DB Roles
    const roleConfig = rolesList.find((r) => r.id === m.rol_gira);
    if (roleConfig && roleConfig.color) {
      baseStyle.style = {
        backgroundColor: hexToRgba(roleConfig.color, 0.15), // Fondo transparente del color
        borderLeftColor: roleConfig.color,
      };
      baseStyle.className += " hover:brightness-95"; // Efecto hover genérico
      return baseStyle;
    }

    // 4. Fallback por condición si no hay color de rol
    switch (m.condicion) {
      case "Estable":
        baseStyle.className += " bg-white hover:bg-slate-50 border-l-slate-200";
        break;
      case "Invitado":
        baseStyle.className +=
          " bg-amber-100 hover:bg-amber-200 border-l-amber-400";
        break;
      case "Refuerzo":
        baseStyle.className +=
          " bg-amber-100 hover:bg-amber-200 border-l-amber-400";
        break;
      default:
        baseStyle.className +=
          " bg-white hover:bg-slate-50 border-l-transparent";
    }

    return baseStyle;
  };

  const rosterTableColumnCount = useMemo(
    () => getRosterTableColumnCount(visibleColumns),
    [visibleColumns],
  );

  const listaAusentes = localRoster.filter((r) => r.estado_gira === "ausente");
  const listaAdicionales = localRoster.filter((r) => r.es_adicional);
  const listaConfirmados = localRoster.filter(
    (r) => r.estado_gira === "confirmado",
  );
  const listaVacantes = localRoster.filter((r) => r.es_simulacion);

  const exportColumnsRoster = useMemo(
    () => [
      { header: "Apellido", key: "apellido", width: 22, type: "text", defaultSelected: true },
      { header: "Nombre", key: "nombre", width: 22, type: "text", defaultSelected: true },
      { header: "DNI", key: "dni", width: 18, type: "text", defaultSelected: true },
      { header: "CUIL", key: "cuil", width: 22, type: "text", defaultSelected: true },
      { header: "Legajo", key: "legajo", width: 18, type: "text", defaultSelected: false },
      { header: "Instrumento", key: "instrumento", width: 22, type: "text", defaultSelected: true },
      { header: "Ensambles", key: "ensambles", width: 30, type: "text", defaultSelected: false },
      { header: "Teléfono", key: "telefono", width: 20, type: "text", defaultSelected: true },
      { header: "Email", key: "mail", width: 26, type: "text", defaultSelected: true },
      { header: "Fecha Nac.", key: "fecha_nac", width: 20, type: "date", defaultSelected: false },
      { header: "Nacionalidad", key: "nacionalidad", width: 22, type: "text", defaultSelected: false },
      { header: "Domicilio", key: "domicilio", width: 26, type: "text", defaultSelected: false },
      { header: "Residencia", key: "residencia", width: 26, type: "text", defaultSelected: false },
      { header: "Viáticos (Loc)", key: "viaticos", width: 26, type: "text", defaultSelected: false },
      {
        header: "Hoteles",
        key: "hoteles",
        width: 28,
        type: "text",
        defaultSelected: false,
      },
      { header: "Dieta", key: "alimentacion", width: 22, type: "text", defaultSelected: false },
      { header: "Cargo", key: "cargo", width: 22, type: "text", defaultSelected: false },
      { header: "Jornada", key: "jornada", width: 22, type: "text", defaultSelected: false },
      { header: "Motivo", key: "motivo", width: 30, type: "text", defaultSelected: false },
      { header: "Condición", key: "condicion", width: 18, type: "text", defaultSelected: true },
      { header: "Estado Gira", key: "estado_gira", width: 18, type: "text", defaultSelected: true },
    ],
    []
  );

  const exportDataRoster = useMemo(
    () =>
      localRoster
        .filter((m) => m.estado_gira !== "ausente")
        .map((m) => ({
          apellido: m.apellido || "",
          nombre: m.nombre || "",
          dni: m.dni || "",
          cuil: m.cuil || "",
          legajo: m.legajo || "",
          instrumento: m.instrumentos?.instrumento || "",
          ensambles: (m.integrantes_ensambles || [])
            .map((ie) => ie.ensambles?.ensamble)
            .filter(Boolean)
            .join(", "),
          telefono: m.telefono || "",
          mail: m.mail || "",
          fecha_nac: m.fecha_nac || "",
          nacionalidad: m.nacionalidad || "",
          domicilio: m.domicilio || "",
          residencia: m._loc_residencia?.localidad || "",
          viaticos: m._loc_viaticos?.localidad || "",
          hoteles:
            rosterHotelByIntegrante.get(integranteKey(m.id))?.text || "",
          alimentacion: m.alimentacion || "",
          cargo: m.cargo || "",
          jornada: m.jornada || "",
          motivo: m.motivo || "",
          condicion: m.condicion || "",
          estado_gira: m.estado_gira || "",
        })),
    [localRoster, rosterHotelByIntegrante]
  );

  const handleExportCuadroFirmasRoster = async (formatOrOptions) => {
    const {
      CUADRO_FIRMAS_ENCARGADO_INTEGRANTE_ID,
      exportDestaquesCuadroFirmasDocx,
      exportDestaquesCuadroFirmasPdf,
      fetchEncargadoCuadroFirmas,
      parseCuadroFirmasExportOptions,
      toCuadroFirmasPerson,
    } = await import("../../utils/destaquesCuadroFirmasPdf");

    const { format, hostDocxFile } =
      parseCuadroFirmasExportOptions(formatOrOptions);

    const people = localRoster
      .filter((m) => m.estado_gira !== "ausente" && !m.es_simulacion)
      .map(toCuadroFirmasPerson)
      .filter(Boolean);

    const fromRoster = (rawRoster || []).find(
      (p) => Number(p.id) === CUADRO_FIRMAS_ENCARGADO_INTEGRANTE_ID,
    );
    const encargado = fromRoster
      ? toCuadroFirmasPerson(fromRoster)
      : await fetchEncargadoCuadroFirmas(supabase);

    if (people.length === 0 && !encargado) {
      toast.error("No hay personas para el cuadro de firmas.");
      throw new Error("No hay personas para el cuadro de firmas.");
    }

    try {
      const exporter =
        format === "docx"
          ? exportDestaquesCuadroFirmasDocx
          : exportDestaquesCuadroFirmasPdf;
      await exporter({
        people,
        encargado,
        giraLabel: gira?.nombre_gira || gira?.nomenclador || "",
        filePrefix: "Roster",
        supabase,
        hostDocxFile,
      });
      toast.success("Cuadro de firmas descargado.");
    } catch (err) {
      toast.error(err?.message || "No se pudo generar el cuadro de firmas.");
      throw err;
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 animate-in fade-in duration-300">
      {dialog}
      {/* HEADER — en móvil se compacta: el padre (GirasView) ya muestra título/tabs */}
      <div className="bg-white px-3 py-2 md:p-4 border-b border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between shrink-0 gap-2 md:gap-4 relative z-50">
        <div className="hidden md:flex items-center gap-4">
          <button
            onClick={() => {
              if (pendingBaja) {
                toast.warning(
                  "Hay una baja pendiente. Confirmala o deshacela en el modal antes de salir.",
                );
                return;
              }
              if (pendingNotifications.length > 0) {
                pendingLeaveProceedRef.current = () => onBack();
                setShowExitConfirmModal(true);
                return;
              }
              onBack();
            }}
            className="text-slate-400 hover:text-fixed-indigo-600 font-medium text-sm flex items-center gap-1"
          >
            ← Volver
          </button>
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <span>{gira.nombre_gira}</span>
              <InstrumentationBadges
                  works={instrumentationWorks}
                  roster={rawRoster}
                  convokedMap={headerConvokedMap}
                  musicianContainerLabels={musicianContainerLabelsForStrings}
                  organicoRevisado={!!organicoAgg.organico_revisado}
                  organicoComentario={organicoAgg.organico_comentario}
                  repertoireBlocks={instrumentationBlockScopes}
                  supabase={supabase}
                  onOrganicoSave={(payload) => {
                    const blockId = payload?.id_repertorio;
                    if (blockId == null) return;
                    setInstrumentationBlocks((prev) =>
                      prev.map((b) =>
                        Number(b.id) === Number(blockId)
                          ? {
                              ...b,
                              organico_revisado: !!payload.organico_revisado,
                              organico_comentario:
                                payload.organico_comentario ?? null,
                            }
                          : b,
                      ),
                    );
                  }}
                  className="hidden md:flex items-center gap-1 ml-2"
                />
            </h2>
            <div className="flex gap-2 mt-1 flex-wrap">
              {sources.map((s) => (
                <span
                  key={s.id}
                  className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wide ${
                    s.tipo === "EXCL_ENSAMBLE"
                      ? "bg-red-50 text-red-700"
                      : "bg-fixed-indigo-50 text-fixed-indigo-700"
                  }`}
                >
                  {s.tipo === "ENSAMBLE" || s.tipo === "EXCL_ENSAMBLE"
                    ? ensemblesList.find((e) => e.value === s.valor_id)?.label
                    : s.valor_texto}
                  <button
                    onClick={() => removeSource(s.id, s.tipo)}
                    className="ml-1 hover:text-black/70"
                  >
                    <IconX size={12} />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>
        {/* Fuentes de convocatoria: visibles también en móvil (sin el título duplicado) */}
        {sources.length > 0 && (
          <div className="flex md:hidden gap-1.5 flex-wrap">
            {sources.map((s) => (
              <span
                key={s.id}
                className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wide ${
                  s.tipo === "EXCL_ENSAMBLE"
                    ? "bg-red-50 text-red-700"
                    : "bg-fixed-indigo-50 text-fixed-indigo-700"
                }`}
              >
                {s.tipo === "ENSAMBLE" || s.tipo === "EXCL_ENSAMBLE"
                  ? ensemblesList.find((e) => e.value === s.valor_id)?.label
                  : s.valor_texto}
                <button
                  onClick={() => removeSource(s.id, s.tipo)}
                  className="ml-1 hover:text-black/70"
                >
                  <IconX size={12} />
                </button>
              </span>
            ))}
          </div>
        )}
        <div className="flex gap-2 md:gap-3 items-center overflow-x-auto no-scrollbar min-w-0 pb-0.5 md:pb-0 md:overflow-visible">
          <MetricBadge
            label="Vacantes"
            items={listaVacantes}
            colorBase="bg-amber-100 text-amber-800 border-amber-300 shadow-sm"
            icon={<IconAlertCircle size={14} />}
          />
          <MetricBadge
            label="Confirmados"
            items={listaConfirmados}
            colorBase="bg-emerald-50 text-emerald-700 border-emerald-100"
            icon={<IconCheck size={14} />}
          />
          <MetricBadge
            label="Ausentes"
            items={listaAusentes}
            colorBase="bg-red-50 text-red-700 border-red-100"
            icon={<IconX size={14} />}
          />
          <MetricBadge
            label="Manuales"
            items={listaAdicionales}
            colorBase="bg-amber-50 text-amber-700 border-amber-100"
            icon={<span className="text-xs">+</span>}
          />
          <div className="shrink-0">
            <UniversalExporter
              data={exportDataRoster}
              columns={exportColumnsRoster}
              fileName={gira?.nomenclador || gira?.nombre_gira || "gira_roster"}
              orientation="l"
              onExportCuadroFirmas={handleExportCuadroFirmasRoster}
              cuadroFirmasHint="Usa la nómina visible, sin ausentes ni vacantes. El encargado va primero."
            />
          </div>
        </div>
      </div>

      {/* BANNER NOTIFICACIÓN INICIAL */}
      {pendingDetailedLink && (
        <div className="mx-4 mt-3 p-3 bg-fixed-indigo-50 border border-fixed-indigo-200 rounded-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
            <p className="text-sm text-slate-800">
              <span className="font-bold">Listo para convocar:</span>{" "}
              <span className="font-semibold text-fixed-indigo-900">
                {pendingDetailedLink.nombre_completo ||
                  seatingApellidoNombre(pendingDetailedLink)}
              </span>
            </p>
            <label
              htmlFor="gira-roster-pending-detailed-rol"
              className="text-[10px] font-bold uppercase text-slate-500 shrink-0"
            >
              Rol
            </label>
            <select
              id="gira-roster-pending-detailed-rol"
              value={detailedCreateRoleId}
              onChange={(e) => setDetailedCreateRoleId(e.target.value)}
              className="border border-slate-300 rounded-lg px-2 py-1.5 text-xs bg-white text-slate-800 font-semibold focus:ring-2 focus:ring-fixed-indigo-500 outline-none shrink-0"
            >
              {(rolesList.length > 0
                ? rolesList
                : [{ id: DEFAULT_ROL_ID }]
              ).map((r) => (
                <option key={r.id} value={r.id}>
                  {formatRolGiraLabel(r.id)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={cancelPendingDetailedLink}
              className="px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-100"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={confirmPendingDetailedLink}
              className="px-3 py-1.5 text-xs font-bold text-white bg-fixed-indigo-600 rounded-lg hover:bg-fixed-indigo-700"
            >
              Vincular a la gira
            </button>
          </div>
        </div>
      )}

      {!localNotificacionInicialEnviada && (
        <div className="mx-4 mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-amber-800 font-medium flex-1 min-w-0">
            La notificación inicial de esta gira aún no ha sido enviada. Los cambios en la nómina no generarán mails hasta que la envíes.
          </p>
          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={sendNotificacionInicial}
              disabled={sendingInitial || listaConfirmados.length === 0}
              className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-lg shadow-sm transition-colors"
            >
              {sendingInitial ? (
                <IconLoader size={16} className="animate-spin" />
              ) : (
                <IconSend size={16} />
              )}
              Notificar a todos ahora
            </button>
            <button
              type="button"
              onClick={bypassNotificaciones}
              disabled={sendingInitial}
              className="flex items-center gap-1.5 px-3 py-2 text-amber-700 hover:text-amber-900 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium underline decoration-amber-400 hover:decoration-amber-600 transition-colors"
              title="Marcar esta gira como que no requiere notificaciones"
            >
              <IconX size={14} />
              No requiere notificaciones
            </button>
          </div>
        </div>
      )}

      {/* TOOLBAR — en móvil fila scrolleable para no perder Grupos fuera de viewport */}
      <div className="px-3 md:px-4 py-2 bg-white border-b border-slate-100 flex items-center justify-between gap-2 md:gap-4 z-40 relative sticky top-0 md:static shadow-sm md:shadow-none">
        <div className="flex items-center gap-2 flex-nowrap md:flex-wrap overflow-x-auto no-scrollbar min-w-0 flex-1 pb-0.5 md:pb-0 md:overflow-visible">
          {/* ORDEN */}
          <div className="inline-flex items-stretch rounded-lg border border-slate-200 bg-white shadow-sm shrink-0">
            <div className="relative" ref={orderMenuRef}>
              <button
                type="button"
                onClick={() => setShowOrderMenu((v) => !v)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-600 bg-slate-50 hover:bg-slate-100 ${
                  sortBy === "instrumento"
                    ? "rounded-l-lg rounded-r-none"
                    : "rounded-lg"
                }`}
              >
                Orden: {currentSortLabel}
                <IconChevronDown size={12} />
              </button>
              <RosterAnchoredMenu
                open={showOrderMenu}
                anchorRef={orderMenuRef}
                menuKey="order"
                menuWidth={176}
              >
                  {["rol", "apellido", "localidad", "region", "instrumento", "genero"].map(
                    (crit) => (
                      <button
                        key={crit}
                        type="button"
                        onClick={() => {
                          setSortBy(crit);
                          setShowOrderMenu(false);
                        }}
                        className={`w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center justify-between ${
                          sortBy === crit ? "font-bold text-fixed-indigo-700" : ""
                        }`}
                      >
                        <span>{sortLabelMap[crit]}</span>
                        {sortBy === crit && (
                          <IconArrowRight size={10} className="rotate-90" />
                        )}
                      </button>
                    ),
                  )}
              </RosterAnchoredMenu>
            </div>
            {sortBy === "instrumento" && (
              <label
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 border-l border-slate-200 rounded-r-lg cursor-pointer select-none shrink-0"
                title="Mostrar separadores por contenedor o instrumento"
              >
                <input
                  type="checkbox"
                  checked={showInstrumentSeparators}
                  onChange={(e) =>
                    setShowInstrumentSeparators(e.target.checked)
                  }
                  className="rounded border-slate-300 text-fixed-indigo-600 focus:ring-fixed-indigo-500 cursor-pointer"
                />
                Separadores
              </label>
            )}
          </div>

          {/* FILTROS */}
          <div className="relative" ref={filterMenuRef}>
            <button
              type="button"
              onClick={() => setShowFilterMenu((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 border rounded-lg text-xs font-bold bg-white text-slate-600 hover:bg-slate-50"
            >
              <IconFilter size={12} />
              <span className="hidden sm:inline">Filtros</span>
            </button>
            <RosterAnchoredMenu
              open={showFilterMenu}
              anchorRef={filterMenuRef}
              menuKey="filter"
              menuWidth={288}
              className="p-3 space-y-2"
            >
                <div className="font-bold text-slate-500 uppercase text-[10px]">
                  Rol
                  {selectedFilterRoles.size > 0 &&
                    ` (${selectedFilterRoles.size})`}
                </div>
                <MultiSelectDropdown
                  compact
                  label=""
                  placeholder="Todos"
                  options={sortedRolesList.map((r) => ({
                    value: r.id,
                    label: formatRolGiraLabel(r.id),
                  }))}
                  value={Array.from(selectedFilterRoles)}
                  onChange={(arr) => setSelectedFilterRoles(new Set(arr))}
                />
                {selectedFilterRoles.size > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {sortedRolesList
                      .filter((r) => selectedFilterRoles.has(r.id))
                      .map((r) => (
                        <span
                          key={r.id}
                          className="relative pl-2 pr-4 py-0.5 rounded-full bg-indigo-50 text-[10px] font-semibold text-indigo-700 border border-indigo-100"
                        >
                          {formatRolGiraLabel(r.id)}
                          <button
                            type="button"
                            onClick={() => {
                              const next = new Set(selectedFilterRoles);
                              next.delete(r.id);
                              setSelectedFilterRoles(next);
                            }}
                            className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[8px]"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                  </div>
                )}
                <div className="font-bold text-slate-500 uppercase text-[10px] mt-2">
                  Condición
                  {selectedFilterConditions.size > 0 &&
                    ` (${selectedFilterConditions.size})`}
                </div>
                <MultiSelectDropdown
                  compact
                  label=""
                  placeholder="Todas"
                  options={sortedConditions.map((c) => ({
                    value: c,
                    label: c,
                  }))}
                  value={Array.from(selectedFilterConditions)}
                  onChange={(arr) =>
                    setSelectedFilterConditions(new Set(arr))
                  }
                />
                {selectedFilterConditions.size > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {sortedConditions.filter((c) =>
                      selectedFilterConditions.has(c),
                    ).map((c) => (
                      <span
                        key={c}
                        className="relative pl-2 pr-4 py-0.5 rounded-full bg-slate-100 text-[10px] font-semibold text-slate-700 border border-slate-200"
                      >
                        {c}
                        <button
                          type="button"
                          onClick={() => {
                            const next = new Set(selectedFilterConditions);
                            next.delete(c);
                            setSelectedFilterConditions(next);
                          }}
                          className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-slate-500 text-white flex items-center justify-center text-[8px]"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <div className="font-bold text-slate-500 uppercase text-[10px] mt-2">
                  Ensamble
                  {selectedFilterEnsemblesList.size > 0 &&
                    ` (${selectedFilterEnsemblesList.size})`}
                </div>
                <MultiSelectDropdown
                  compact
                  label=""
                  placeholder="Todos"
                  options={sortedEnsemblesList}
                  value={Array.from(selectedFilterEnsemblesList)}
                  onChange={(arr) =>
                    setSelectedFilterEnsemblesList(new Set(arr))
                  }
                />
                {selectedFilterEnsemblesList.size > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {sortedEnsemblesList
                      .filter((e) =>
                        selectedFilterEnsemblesList.has(e.value),
                      )
                      .map((e) => (
                        <span
                          key={e.value}
                          className="relative pl-2 pr-4 py-0.5 rounded-full bg-emerald-50 text-[10px] font-semibold text-emerald-700 border border-emerald-200"
                        >
                          {e.label}
                          <button
                            type="button"
                            onClick={() => {
                              const next = new Set(selectedFilterEnsemblesList);
                              next.delete(e.value);
                              setSelectedFilterEnsemblesList(next);
                            }}
                            className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[8px]"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                  </div>
                )}
                <div className="font-bold text-slate-500 uppercase text-[10px] mt-2">
                  Región
                  {selectedFilterRegions.size > 0 &&
                    ` (${selectedFilterRegions.size})`}
                </div>
                <MultiSelectDropdown
                  compact
                  label=""
                  placeholder="Todas"
                  options={confirmedRegionOptions}
                  value={Array.from(selectedFilterRegions)}
                  onChange={(arr) => setSelectedFilterRegions(new Set(arr))}
                />
                {selectedFilterRegions.size > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {confirmedRegionOptions
                      .filter((r) => selectedFilterRegions.has(r.value))
                      .map((r) => (
                        <span
                          key={r.value}
                          className="relative pl-2 pr-4 py-0.5 rounded-full bg-violet-50 text-[10px] font-semibold text-violet-700 border border-violet-200"
                        >
                          {r.label}
                          <button
                            type="button"
                            onClick={() => {
                              const next = new Set(selectedFilterRegions);
                              next.delete(r.value);
                              setSelectedFilterRegions(next);
                            }}
                            className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-violet-600 text-white flex items-center justify-center text-[8px]"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                  </div>
                )}
                <div className="font-bold text-slate-500 uppercase text-[10px] mt-2">
                  Localidad (residencia)
                  {selectedFilterLocalities.size > 0 &&
                    ` (${selectedFilterLocalities.size})`}
                </div>
                <MultiSelectDropdown
                  compact
                  label=""
                  placeholder="Todas"
                  options={confirmedLocalityOptions}
                  value={Array.from(selectedFilterLocalities)}
                  onChange={(arr) =>
                    setSelectedFilterLocalities(new Set(arr))
                  }
                />
                {selectedFilterLocalities.size > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {confirmedLocalityOptions
                      .filter((l) =>
                        selectedFilterLocalities.has(l.value),
                      )
                      .map((l) => (
                        <span
                          key={l.value}
                          className="relative pl-2 pr-4 py-0.5 rounded-full bg-cyan-50 text-[10px] font-semibold text-cyan-700 border border-cyan-200"
                        >
                          {l.label}
                          <button
                            type="button"
                            onClick={() => {
                              const next = new Set(selectedFilterLocalities);
                              next.delete(l.value);
                              setSelectedFilterLocalities(next);
                            }}
                            className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-cyan-600 text-white flex items-center justify-center text-[8px]"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                  </div>
                )}
            </RosterAnchoredMenu>
          </div>

          <button
            type="button"
            onClick={() => setConvocarOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 border rounded-lg text-xs font-bold bg-white text-slate-600 hover:bg-slate-50"
          >
            <IconUsers size={12} />
            <span className="hidden sm:inline">Convocar</span>
          </button>

          <div className="shrink-0 flex items-center gap-1.5">
            {isEditor && (
              <button
                type="button"
                onClick={() => setShowGruposModal(true)}
                className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-lg text-xs font-bold transition-colors ${
                  giraGrupos.length > 0
                    ? "bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100"
                    : "bg-white text-slate-600 hover:bg-slate-50 border-slate-200"
                }`}
                title="Grupos de convocatoria para ensayos/eventos"
              >
                <IconTag size={12} />
                <span>
                  Grupos
                  {giraGrupos.length > 0 ? ` (${giraGrupos.length})` : ""}
                </span>
              </button>
            )}
            <DataIntegrityIndicator
              passengers={rosterDocPassengers}
              fields={ROSTER_DOC_FIELDS}
              title="Datos de ficha faltantes"
            />
            <span
              className="inline-flex items-center min-h-5 px-2 py-0.5 rounded-md border text-[10px] font-bold tabular-nums leading-tight text-indigo-600 bg-indigo-50 border-indigo-100 max-w-full sm:max-w-none"
              title={`${occupancyLabelDesktop} (personas filtradas del roster)`}
            >
              <span className="sm:hidden truncate">{occupancyLabelMobile}</span>
              <span className="hidden sm:inline whitespace-nowrap">
                {occupancyLabelDesktop}
              </span>
            </span>
          </div>

          {/* BOTÓN COPIAR MAILS (sigue disponible cuando hay selección) */}
          {selectedIds.size > 0 && (
            <button
              type="button"
              onClick={handleCopyEmails}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-fixed-indigo-50 border border-fixed-indigo-200 text-fixed-indigo-700 rounded-lg text-xs font-bold hover:bg-fixed-indigo-100 transition-all"
            >
              <IconCopy size={12} />
              Copiar mails ({selectedIds.size})
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Toggle Notificaciones Automáticas */}
          <button
            type="button"
            onClick={async () => {
              const newValue = !notificacionesHabilitadas;
              setNotificacionesHabilitadas(newValue);
              // Si se desactiva, limpiar cola de notificaciones pendientes
              if (!newValue) {
                setPendingNotifications([]);
              }
              // Actualizar en BD
              await supabase
                .from("programas")
                .update({ notificaciones_habilitadas: newValue })
                .eq("id", gira.id);
            }}
            className={`flex items-center gap-1.5 px-2.5 md:px-3 py-1.5 border rounded text-xs font-bold transition-all ${
              notificacionesHabilitadas
                ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                : "bg-slate-100 border-slate-300 text-slate-500 hover:bg-slate-200"
            }`}
            title={
              notificacionesHabilitadas
                ? "Notificaciones automáticas activadas"
                : "Notificaciones automáticas pausadas"
            }
          >
            <IconBell
              size={14}
              className={notificacionesHabilitadas ? "" : "opacity-50"}
            />
            <span className="hidden sm:inline">
              {notificacionesHabilitadas ? "Notif. ON" : "Notif. OFF"}
            </span>
          </button>

          <div className="relative hidden sm:block" ref={columnMenuRef}>
            <button
              onClick={() => setShowColumnMenu(!showColumnMenu)}
              className={`flex items-center gap-1 px-3 py-1.5 border rounded text-xs font-bold transition-all ${
                showColumnMenu
                  ? "bg-fixed-indigo-50 border-fixed-indigo-200 text-fixed-indigo-700"
                  : "bg-white border-slate-200 text-slate-600"
              }`}
            >
              <IconSettingsWheel size={14} /> Columnas
            </button>
            {showColumnMenu && (
              <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-slate-200 rounded-lg shadow-xl z-50 p-2">
                {Object.keys(visibleColumns).map((col) => (
                  <label
                    key={col}
                    className="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={visibleColumns[col]}
                      onChange={() => toggleColumn(col)}
                      className="rounded text-fixed-indigo-600"
                    />
                    <span className="text-xs text-slate-700">
                      {columnMenuLabels[col] || col}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* TABLA */}
      <div className="flex-1 overflow-y-auto overflow-x-auto p-4 z-10 min-w-0">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden min-w-0">
          <table className="w-full min-w-0 text-left text-sm border-collapse table-fixed" style={{ tableLayout: "fixed" }}>
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold sticky top-0 z-10">
              <tr>
                {/* CHECKBOX HEADER */}
                <th className="py-2 px-1 md:px-3 w-[10%] md:w-10 text-center bg-slate-50 border-r border-slate-100">
                  <input
                    ref={selectAllCheckboxRef}
                    type="checkbox"
                    className="rounded border-slate-300 text-fixed-indigo-600 focus:ring-fixed-indigo-500 cursor-pointer"
                    checked={allVisibleSelected}
                    disabled={selectableRosterKeys.length === 0}
                    onChange={toggleAll}
                  />
                </th>

                <th className="py-2 px-1 md:px-2 w-[25%] md:w-28 md:max-w-[7rem] border-r border-slate-100">
                  Rol / Instr.
                </th>
                <th className="py-2 px-1 md:px-3 bg-slate-50 border-r border-slate-100 w-[30%] md:w-56 md:max-w-[16rem]">
                  Apellido, Nombre
                </th>
                {visibleColumns.genero && (
                  <th className="hidden md:table-cell py-2 px-3 border-r border-slate-100 w-10 text-center">
                    Gén.
                  </th>
                )}
                {visibleColumns.ensambles && (
                <th className="hidden md:table-cell py-2 px-3 border-r border-slate-100">
                  Ensambles
                </th>
                )}
                {visibleColumns.localidad && (
                  <th className="hidden md:table-cell py-2 px-3 border-r border-slate-100">
                    Localidad (res. / viát.)
                  </th>
                )}
                {visibleColumns.hoteles && (
                  <th className="hidden md:table-cell py-2 px-3 border-r border-slate-100">
                    Hoteles
                  </th>
                )}
                {visibleColumns.contacto !== false && (
                  <th className="hidden md:table-cell py-2 px-3 border-r border-slate-100">
                    Contacto
                  </th>
                )}
                {visibleColumns.alimentacion && (
                  <th className="hidden md:table-cell py-2 px-3 border-r border-slate-100">
                    Alim.
                  </th>
                )}
                <th className="py-2 px-1 md:px-3 text-center w-[15%] md:w-16 border-r border-slate-100">
                  Estado
                </th>
                <th className="py-2 px-1 md:px-3 text-right w-[20%] md:w-10"></th>
              </tr>
            </thead>
            <tbody>
              {localRoster.map((m, idx) => {
                const isSelected = rosterIdSelected(selectedIds, m.id);
                const { className: rowClassName, style: rowStyle, ausenteMuted } =
                  getRowStyles(m, isSelected);
                const prev = idx > 0 ? localRoster[idx - 1] : null;
                const groupSeparator =
                  sortBy === "instrumento" &&
                  showInstrumentSeparators &&
                  m.estado_gira !== "ausente"
                    ? getRosterInstrumentRowSeparator(
                        prev,
                        m,
                        seatingSortCtx,
                      )
                    : null;
                const groupSelection = groupSeparator?.groupKey
                  ? getInstrumentGroupSelectionState(groupSeparator.groupKey)
                  : null;
                return (
                  <React.Fragment key={m.id}>
                    {groupSeparator && (
                      <RosterGroupSeparatorRow
                        colSpan={rosterTableColumnCount}
                        label={groupSeparator.label}
                        type={groupSeparator.type}
                        checked={groupSelection?.checked ?? false}
                        indeterminate={groupSelection?.indeterminate ?? false}
                        disabled={groupSelection?.disabled ?? true}
                        onToggle={(wantChecked) =>
                          toggleInstrumentGroupSelection(
                            groupSelection?.memberIds,
                            wantChecked,
                          )
                        }
                      />
                    )}
                    <RosterTableRow
                      musician={m}
                      index={idx}
                      isSelected={isSelected}
                      rowClassName={rowClassName}
                      rowStyle={rowStyle}
                      ausenteMuted={Boolean(ausenteMuted)}
                      isReemplazoFlashing={reemplazoFlashId === m.id}
                      isLicenciaFlashing={licenciaFlashId === m.id}
                      visibleColumns={visibleColumns}
                      isEditor={isEditor}
                      rolesList={rolesList}
                      instrumentsList={instrumentsList}
                      defaultRolId={DEFAULT_ROL_ID}
                      hotelLines={
                        rosterHotelByIntegrante.get(integranteKey(m.id)) || null
                      }
                      grupoTags={integranteGruposMap.get(String(m.id)) || []}
                      onRemoveFromGrupo={
                        isEditor ? handleRemoveFromGrupo : undefined
                      }
                      onToggleSelection={handleRowCheckboxClick}
                      onOpenRol={isEditor ? setRolEditMusician : undefined}
                      onChangeInstrument={changeInstrument}
                      onEdit={setEditingMusician}
                      onSwap={setSwapTarget}
                      onDeleteVacancy={handleDeleteVacancy}
                      onRequestOpcionAusencia={(musician) =>
                        requestBaja(musician, "editar_cobertura")
                      }
                      onRequestBaja={requestBaja}
                      pendingBajaForRow={
                        pendingBaja && pendingBaja.integranteId === m.id
                          ? { action: pendingBaja.action }
                          : null
                      }
                      onCopyLink={copyGuestLink}
                      onOpenMotivoModal={(musician) =>
                        setMotivoModalMusician(musician)
                      }
                      showContratacionButton={
                        giraContratacionesEligible &&
                        !m.es_simulacion &&
                        isInvitadoNoEstable(m)
                      }
                      contratacionMissing={
                        !m.giras_integrantes_id ||
                        !Object.prototype.hasOwnProperty.call(
                          contratacionAereoByGi,
                          String(m.giras_integrantes_id),
                        )
                      }
                      contratacionAereoPending={
                        Boolean(m.giras_integrantes_id) &&
                        Object.prototype.hasOwnProperty.call(
                          contratacionAereoByGi,
                          String(m.giras_integrantes_id),
                        ) &&
                        needsAereoMode({
                          ...m,
                          funcion: m.funcion_gira || m.funcion,
                        }) &&
                        !contratacionAereoByGi[
                          String(m.giras_integrantes_id)
                        ]
                      }
                      onOpenContratacion={openContratacionFromRoster}
                    />
                  </React.Fragment>
                );
              })}
              {localRoster.length === 0 && (
                <tr>
                  <td
                    colSpan={rosterTableColumnCount}
                    className="p-8 text-center text-slate-400 italic"
                  >
                    No se encontraron músicos con los filtros actuales.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="p-2 border-t bg-slate-50 text-[10px] text-slate-400 font-medium text-center">
          Mostrando {localRoster.length} de {rawRoster.length} integrantes
        </div>
      </div>

      {/* --- MODALES --- */}
      <RosterMotivoModal
        musician={motivoModalMusician}
        isEditor={isEditor}
        events={rosterHistorial}
        onClose={() => setMotivoModalMusician(null)}
        onSave={saveMotivoFromModal}
      />

      <RosterBajaModal
        pendingBaja={
          pendingBaja?.action === "resolucion_cobertura" ? null : pendingBaja
        }
        canNotify={pendingBajaCanNotify}
        notificationsReady={notificationsReady}
        isEditor={isEditor}
        onClose={cancelBaja}
        onConfirm={confirmBaja}
        supabase={supabase}
        rosterIds={(rawRoster || []).map((m) => m.id)}
      />

      <RosterCoberturaResolucionModal
        pendingBaja={pendingBaja}
        canNotify={pendingBajaCanNotify}
        isEditor={isEditor}
        onClose={cancelBaja}
        onConfirm={confirmBaja}
      />

      <RosterGroupsModal
        isOpen={showGruposModal}
        onClose={() => setShowGruposModal(false)}
        supabase={supabase}
        giraId={gira?.id}
        roster={rawRoster}
        onChanged={loadGiraGrupos}
      />

      {/* --- MODAL CREACIÓN (DETALLADO) --- */}
      {isCreatingDetailed &&
        createPortal(
          <div
            className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4"
            style={{ zIndex: 99999 }}
          >
            <div className="w-full max-w-2xl animate-in zoom-in-95 duration-200">
              <MusicianForm
                supabase={supabase}
                // Pasamos ID null o undefined para que MusicianForm sepa que es nuevo
                musician={{
                  nombre: tempName.nombre,
                  apellido: tempName.apellido,
                  condicion: "Invitado",
                }}
                onSave={handleDetailedSave}
                onCancel={handleCloseModal}
              />
            </div>
          </div>,
          document.body,
        )}

      {/* --- MODAL EDICIÓN --- */}
      {editingMusician &&
        createPortal(
          <div
            className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4"
            style={{ zIndex: 9999 }}
          >
            <div className="w-full max-w-2xl animate-in zoom-in-95 duration-200 bg-white rounded-xl shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
              <div className="bg-slate-50 border-b border-slate-100 p-3 flex justify-between items-center shrink-0">
                <h3 className="font-bold text-slate-700 flex items-center gap-2">
                  <IconPencil size={16} className="text-fixed-indigo-600" />
                  Editar {editingMusician.es_simulacion ? "Vacante" : "Músico"}
                </h3>
                <button
                  onClick={handleCloseModal} // Usamos el nuevo handler
                  className="text-slate-400 hover:text-red-500"
                >
                  <IconX size={20} />
                </button>
              </div>
              <div className="flex-1 flex flex-col min-h-0">
                <MusicianForm
                  supabase={supabase}
                  musician={editingMusician}
                  onSave={handleEditSave} // Solo refresca, no cierra
                  onCancel={handleCloseModal} // Cierra el modal
                />
              </div>
            </div>
          </div>,
          document.body,
        )}
      <AddVacancyModal
        isOpen={isVacancyModalOpen}
        onClose={() => setIsVacancyModalOpen(false)}
        giraId={gira.id}
        supabase={supabase}
        onRefresh={refreshRoster}
        regions={[]}
        localities={localitiesList}
        instruments={instrumentsList}
        giraNomenclador={gira.nomenclador || gira.nombre_gira.substring(0, 5)}
      />
      <RosterBulkImportModal
        isOpen={isBulkImportOpen}
        onClose={() => setIsBulkImportOpen(false)}
        supabase={supabase}
        giraId={gira.id}
        localNotificacionInicialEnviada={localNotificacionInicialEnviada}
        notificacionesHabilitadas={notificacionesHabilitadas}
        onEnqueueNotifications={(tasks) => {
          if (!tasks?.length) return;
          setPendingNotifications((prev) => [...prev, ...tasks]);
        }}
        onDone={refreshRoster}
      />
      <SwapVacancyModal
        isOpen={!!swapTarget}
        onClose={() => setSwapTarget(null)}
        placeholder={swapTarget}
        giraId={gira.id}
        supabase={supabase}
        onRefresh={refreshRoster}
        onAssigned={handleVacancyAssigned}
        onDelete={isEditor ? handleDeleteVacancy : undefined}
        ausenteIds={listaAusentes.map((r) => r.id)}
        ausentes={listaAusentes.map((r) => ({
          id: r.id,
          label: seatingApellidoNombre(r),
        }))}
      />
      <ConvocarModal
        isOpen={convocarOpen}
        onClose={() => setConvocarOpen(false)}
        supabase={supabase}
        rosterIds={(localRoster || []).map((m) => m.id)}
        rolesList={rolesList}
        ensemblesList={ensemblesList}
        familiesList={familiesList}
        selectedEnsembles={selectedEnsembles}
        selectedFamilies={selectedFamilies}
        selectedExclEnsembles={selectedExclEnsembles}
        ausentes={listaAusentes.map((r) => ({
          id: r.id,
          label: seatingApellidoNombre(r),
        }))}
        loadingAction={loadingAction}
        onUpdateGroups={handleConvocarGroups}
        onAddPeople={handleConvocarPeople}
        onOpenExcel={() => {
          setConvocarOpen(false);
          setIsBulkImportOpen(true);
        }}
        onOpenVacancy={() => {
          setConvocarOpen(false);
          setIsVacancyModalOpen(true);
        }}
        onOpenDetailedCreate={() => {
          setConvocarOpen(false);
          handleOpenDetailedCreate();
        }}
      />
      <RosterRolModal
        musician={rolEditMusician}
        rolesList={rolesList}
        ausentes={listaAusentes.map((r) => ({
          id: r.id,
          label: seatingApellidoNombre(r),
        }))}
        saving={savingRol}
        onClose={() => setRolEditMusician(null)}
        onSave={(payload) => saveRolFuncion(rolEditMusician, payload)}
      />

      {localNotificacionInicialEnviada && (
        <NotificationQueuePanel
          ref={notificationQueueRef}
          pendingTasks={pendingNotifications}
          paused={showExitConfirmModal}
          onFlush={() => {
            setPendingNotifications([]);
            pendingExitAfterFlushRef.current = false;
          }}
          onCancelAll={() => setPendingNotifications([])}
          onRemoveTask={(id) =>
            setPendingNotifications((prev) => prev.filter((t) => t.id !== id))
          }
          supabase={supabase}
          gira={{
            nombre_gira: gira.nombre_gira,
            nomenclador: gira.nomenclador,
            fecha_desde: gira.fecha_desde,
            fecha_hasta: gira.fecha_hasta,
            zona: gira.zona,
          }}
          linkRepertorio={linkRepertorio}
        />
      )}

      {/* Modal de confirmación al salir con notificaciones pendientes */}
      {showExitConfirmModal && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 transform transition-all border border-slate-100">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-amber-100 text-amber-600 rounded-full shrink-0">
                <IconAlertTriangle size={24} />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-800">
                  Notificaciones pendientes
                </h3>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                  Hay correos sin enviar. No se puede salir de esta pantalla ni cerrar la pestaña hasta enviarlos o cancelarlos.
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-2">
              <button
                type="button"
                onClick={async () => {
                  const proceed = pendingLeaveProceedRef.current;
                  pendingLeaveProceedRef.current = null;
                  allowRosterLeaveRef.current = true;
                  await notificationQueueRef.current?.sendAllNow?.();
                  setShowExitConfirmModal(false);
                  proceed?.();
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
              >
                <IconSend size={18} />
                Enviar todo ahora
              </button>
              <button
                type="button"
                onClick={() => {
                  const proceed = pendingLeaveProceedRef.current;
                  pendingLeaveProceedRef.current = null;
                  allowRosterLeaveRef.current = true;
                  notificationQueueRef.current?.cancelAll?.();
                  setShowExitConfirmModal(false);
                  proceed?.();
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                <IconTrash size={16} />
                Cancelar todos y salir
              </button>
              <button
                type="button"
                onClick={() => {
                  pendingLeaveProceedRef.current = null;
                  setShowExitConfirmModal(false);
                }}
                className="w-full px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
              >
                Permanecer aquí
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
