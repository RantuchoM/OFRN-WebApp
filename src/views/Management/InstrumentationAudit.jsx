import React, { useEffect, useMemo, useState, useRef, useCallback, lazy, Suspense } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  IconLoader,
  IconAlertTriangle,
  IconChevronDown,
  IconUsers,
  IconUserPlus,
  IconEdit,
  IconFolder,
  IconX,
  IconCheckCircle,
  IconInfo,
  IconRefresh,
  IconMusic,
  IconDownload,
  IconFileText,
} from "../../components/ui/Icons";
import {
  countsTowardInstrumentationConvoked,
  getPercComparableTotal,
  formatPercussionLabel,
  buildProgramInstrumentationAudit,
  computeInstrumentationRequiredConsolidated,
  hasInstrumentationDeficit,
  aggregateOrganicoFromBlocks,
} from "../../utils/instrumentation";
import { fetchRosterForGira } from "../../hooks/useGiraRoster";
import { organicoMapForAudit } from "../../utils/organicoConvocado";
import {
  listCurrentOrganicoProgramas,
  persistOrganicoFromRoster,
  refreshOrganicoProgramas,
  touchOrganicoConvocado,
} from "../../services/organicoConvocadoService";
import {
  getProgramStyle,
  buildGiraIntegranteUpsert,
} from "../../utils/giraUtils";
import {
  buildCoberturaAusenteFields,
  emptyCoberturaFields,
  removeCoberturaCoverPerson,
} from "../../utils/coberturaGira";
import { seatingApellidoNombre } from "../../utils/integranteDisplayName";
import { crearVacante } from "../../services/giraService";
import { useAuth } from "../../context/AuthContext";
import DateInput from "../../components/ui/DateInput";
import WorkForm from "../Repertoire/WorkForm";
import NotificationQueuePanel from "../../components/giras/NotificationQueuePanel";
import RosterBajaModal from "../../components/giras/RosterBajaModal";
import StringsCompositionMark, {
  OrganicoConvocadoWithStrings,
} from "../../components/instrumentation/StringsCompositionMark";
import {
  batchFetchMusicianSeatingContainerLabels,
  buildStringsCompositionDetail,
} from "../../utils/seatingStringsComposition";
import {
  normalizeStringsComposition,
} from "../../utils/organicoConvocado";
import {
  exportInstrumentationAuditExcel,
  exportInstrumentationAuditPdf,
} from "../../utils/instrumentationAuditExport";

const InstrumentationSandbox = lazy(
  () => import("./InstrumentationSandbox"),
);

const INSTRUMENT_COLUMNS = [
  { id: "Fl", label: "Fl" },
  { id: "Ob", label: "Ob" },
  { id: "Cl", label: "Cl" },
  { id: "Fg", label: "Fg" },
  { id: "Cr", label: "Cr" },
  { id: "Tp", label: "Tp" },
  { id: "Tb", label: "Tb" },
  { id: "Tba", label: "Tba" },
  { id: "Tim", label: "Tim" },
  { id: "Perc", label: "Perc" },
  { id: "Har", label: "Har" },
  { id: "Pno", label: "Pno" },
];

/** Mismo orden y cantidad de columnas en cada tarjeta (sin Tim) para alinear verticalmente al escanear. */
const AUDIT_GRID_COLUMNS = INSTRUMENT_COLUMNS.filter((c) => c.id !== "Tim");
/** Resumen: mismas columnas de vientos/perc + Str para vacantes de cuerda ya creadas (01–04). */
const AUDIT_SUMMARY_COLUMNS = [...AUDIT_GRID_COLUMNS, { id: "Str", label: "Str" }];
const STRING_INSTR_IDS = new Set(["01", "02", "03", "04"]);

/** Ancho fijo de la columna de etiquetas del resumen (Conv / Req Max / …). Sticky en scroll horizontal móvil. */
const AUDIT_SUMMARY_ROW_LABEL_TH =
  "sticky left-0 z-10 bg-inherit w-[4.75rem] min-w-[4.75rem] max-w-[4.75rem] px-1.5 py-1 box-border text-left font-semibold align-middle shadow-[2px_0_0_0_rgba(226,232,240,1)]";
/** Celdas de instrumento: ancho uniforme en toda la vista. */
const AUDIT_SUMMARY_INST_TH_TD =
  "w-9 min-w-[2.25rem] max-w-[2.25rem] px-0.5 py-1 box-border text-center align-middle";

const AUDIT_CARD_LEFT_META_CLASS =
  "flex flex-col items-start gap-0.5 w-full min-w-0 lg:w-56 lg:flex-none lg:shrink-0";
const AUDIT_CARD_ACTIONS_CLASS =
  "flex flex-row flex-wrap items-center justify-end gap-2 shrink-0 w-full lg:w-[7.5rem] lg:min-w-[7.5rem] lg:flex-none lg:flex-col lg:items-end lg:gap-1.5";

const AUDIT_WORKS_OBRA_COL =
  "w-40 min-w-[10rem] max-w-[10rem] sm:w-64 sm:min-w-[16rem] sm:max-w-[16rem]";
const AUDIT_WORKS_INST_TH_TD =
  "w-9 min-w-[2.25rem] max-w-[2.25rem] px-0.5 py-1.5 box-border text-center align-middle";

const AUDIT_SUMMARY_LABEL_PX = 76;
const AUDIT_SUMMARY_INST_PX = 36;
const AUDIT_SUMMARY_TABLE_MIN_PX =
  AUDIT_SUMMARY_LABEL_PX + AUDIT_SUMMARY_COLUMNS.length * AUDIT_SUMMARY_INST_PX;

const AUDIT_WORKS_TABLE_MIN_PX = 160 + AUDIT_GRID_COLUMNS.length * 36;

/** Chips legibles en móvil: faltantes (naranja) y excesos (azul) sin depender del scroll de la matriz. */
function InstrumentationGapChips({ required, convoked }) {
  const chips = [];
  AUDIT_GRID_COLUMNS.forEach((col) => {
    const req =
      col.id === "Perc"
        ? getPercComparableTotal(required || {})
        : required?.[col.id] || 0;
    const conv =
      col.id === "Perc"
        ? getPercComparableTotal(convoked || {})
        : convoked?.[col.id] || 0;
    const delta = req - conv;
    if (delta === 0) return;
    chips.push({
      id: col.id,
      label: delta > 0 ? `${col.label} +${delta}` : `${col.label} ${delta}`,
      kind: delta > 0 ? "deficit" : "excess",
    });
  });
  if (chips.length === 0) {
    return (
      <div className="lg:hidden mt-1 text-[10px] font-medium text-emerald-700">
        Sin brechas Req/Conv
      </div>
    );
  }
  return (
    <div className="lg:hidden mt-1.5 flex flex-wrap gap-1">
      {chips.map((c) => (
        <span
          key={c.id}
          className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
            c.kind === "deficit"
              ? "bg-orange-500 text-white"
              : "bg-blue-100 text-blue-800 border border-blue-300"
          }`}
        >
          {c.label}
        </span>
      ))}
    </div>
  );
}

const RichTextPreview = ({ content, className = "" }) => {
  if (!content) return null;
  return (
    <div
      className={`whitespace-pre-wrap [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4 [&_li]:ml-1 leading-tight ${className}`}
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
};

function createEmptyInstrumentationMap() {
  return {
    Fl: 0,
    Ob: 0,
    Cl: 0,
    Fg: 0,
    Cr: 0,
    Tp: 0,
    Tb: 0,
    Tba: 0,
    Tim: 0,
    Perc: 0,
    Har: 0,
    Pno: 0,
    Str: 0,
  };
}

function classifyAuditColumn(m) {
  const idInstr = String(m.id_instr || "");
  const name = (m.instrumentos?.instrumento || "").toLowerCase();
  const familia = (m.instrumentos?.familia || "").toLowerCase();

  if (STRING_INSTR_IDS.has(idInstr)) return "Str";
  if (name.includes("flaut") || name.includes("picc")) return "Fl";
  if (name.includes("oboe") || name.includes("corno ing")) return "Ob";
  if (
    name.includes("clarin") ||
    name.includes("requinto") ||
    name.includes("basset")
  ) {
    return "Cl";
  }
  if (name.includes("fagot") || name.includes("contraf")) return "Fg";
  if (name.includes("corno") || name.includes("trompa")) return "Cr";
  if (name.includes("trompet") || name.includes("fliscorno")) return "Tp";
  if (name.includes("trombon") || name.includes("trombón")) return "Tb";
  if (name.includes("tuba") || name.includes("bombard")) return "Tba";
  if (name.includes("timbal")) return "Tim";
  if (
    name.includes("perc") ||
    name.includes("bombo") ||
    name.includes("platillo") ||
    name.includes("caja")
  ) {
    return "Perc";
  }
  if (name.includes("arpa")) return "Har";
  if (
    name.includes("piano") ||
    name.includes("teclado") ||
    name.includes("celesta") ||
    name.includes("órgano") ||
    name.includes("organo")
  ) {
    return "Pno";
  }
  if (familia.includes("cuerd")) return "Str";
  return null;
}

function rosterAuditDisplayName(m) {
  const name = `${m.apellido || ""}, ${m.nombre || ""}`.trim();
  return name && name !== "," ? name : "";
}

/** Chips de giras_fuentes (mismo estilo que el header de GiraRoster), solo lectura. */
function ConvocacionFuentesResumen({ sources, ensambleLabels }) {
  const rows = (sources || []).filter((s) => {
    if (s.tipo === "ENSAMBLE" || s.tipo === "EXCL_ENSAMBLE")
      return s.valor_id != null;
    if (s.tipo === "FAMILIA") return !!s.valor_texto;
    return false;
  });
  if (rows.length === 0) return null;
  return (
    <div className="mt-1.5 w-full min-w-0 max-w-full flex flex-wrap content-start gap-1.5 border-t border-black/10 pt-1.5">
      {rows.map((s, idx) => {
        const label =
          s.tipo === "ENSAMBLE" || s.tipo === "EXCL_ENSAMBLE"
            ? ensambleLabels?.[s.valor_id] || `Ensamble ${s.valor_id}`
            : s.valor_texto;
        const key =
          s.id != null
            ? String(s.id)
            : `${s.tipo}-${s.valor_id ?? ""}-${s.valor_texto ?? ""}-${idx}`;
        return (
          <span
            key={key}
            className={`inline-flex max-w-full min-w-0 items-center px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wide break-words [overflow-wrap:anywhere] leading-snug ${
              s.tipo === "EXCL_ENSAMBLE"
                ? "bg-red-50 text-red-700"
                : "bg-fixed-indigo-50 text-fixed-indigo-700"
            }`}
          >
            {label}
          </span>
        );
      })}
    </div>
  );
}

function computeConvokedForProgram(roster = []) {
  const all = createEmptyInstrumentationMap();
  const real = createEmptyInstrumentationMap();
  const vacants = createEmptyInstrumentationMap();
  if (!roster || roster.length === 0) return { all, real, vacants };

  roster.forEach((m) => {
    if (m.estado_gira === "ausente") return;
    if (!countsTowardInstrumentationConvoked(m.rol_gira)) return;

    const isVacancy = !!m.es_simulacion;
    const col = classifyAuditColumn(m);
    if (!col) return;

    // Conv/Req siguen centrados en vientos/perc; las cuerdas (01–04) solo
    // alimentan la fila Vacantes cuando ya existe una plaza es_simulacion.
    if (col === "Str") {
      if (isVacancy) vacants.Str += 1;
      return;
    }

    all[col] += 1;
    if (isVacancy) vacants[col] += 1;
    else real[col] += 1;
  });

  return { all, real, vacants };
}

/** Mapa columna -> lista "Apellido, Nombre" de convocados confirmados para tooltips. */
function getConvokedNamesByColumn(roster = []) {
  const out = createEmptyInstrumentationMap();
  Object.keys(out).forEach((k) => (out[k] = []));

  const confirmed = (roster || []).filter(
    (m) => String(m.estado_gira || "").toLowerCase() === "confirmado",
  );
  confirmed.forEach((m) => {
    if (!countsTowardInstrumentationConvoked(m.rol_gira)) return;
    const name = rosterAuditDisplayName(m);
    if (!name) return;
    const col = classifyAuditColumn(m);
    if (!col || col === "Str") return;
    out[col].push(name);
  });
  return out;
}

/** Nombres de plazas es_simulacion por columna, incluidas cuerdas (01–04 / familia). */
function getVacantNamesByColumn(roster = []) {
  const out = createEmptyInstrumentationMap();
  Object.keys(out).forEach((k) => (out[k] = []));

  (roster || []).forEach((m) => {
    if (!m.es_simulacion) return;
    if (m.estado_gira === "ausente") return;
    if (!countsTowardInstrumentationConvoked(m.rol_gira)) return;
    const name = rosterAuditDisplayName(m);
    if (!name) return;
    const col = classifyAuditColumn(m);
    if (!col) return;
    out[col].push(name);
  });
  return out;
}

/** Músicos confirmados (no simulación) por columna de resumen; misma clasificación que nombres/tooltip. */
function getConvokedMusiciansByColumn(roster = []) {
  const out = createEmptyInstrumentationMap();
  Object.keys(out).forEach((k) => {
    out[k] = [];
  });
  const pushUnique = (key, m) => {
    const arr = out[key];
    if (!arr.some((x) => x.id === m.id)) arr.push(m);
  };

  const confirmed = (roster || []).filter(
    (m) =>
      String(m.estado_gira || "").toLowerCase() === "confirmado" &&
      !m.es_simulacion,
  );
  confirmed.forEach((m) => {
    if (!countsTowardInstrumentationConvoked(m.rol_gira)) return;
    const col = classifyAuditColumn(m);
    if (!col || col === "Str") return;
    pushUnique(col, m);
  });
  return out;
}

function getMusiciansForExcessColumn(roster, colId) {
  const byCol = getConvokedMusiciansByColumn(roster);
  if (colId === "Perc") {
    const seen = new Set();
    const merged = [];
    for (const m of [...(byCol.Tim || []), ...(byCol.Perc || [])]) {
      if (seen.has(m.id)) continue;
      seen.add(m.id);
      merged.push(m);
    }
    return merged;
  }
  return byCol[colId] || [];
}

function pickInstrumentIdForColumn(colId, instruments = []) {
  const rows = (instruments || []).map((i) => ({
    id: i.id,
    s: (i.instrumento || "").toLowerCase(),
  }));
  const first = (pred) => rows.find((r) => pred(r.s))?.id ?? null;

  switch (colId) {
    case "Fl":
      return first((s) => s.includes("flaut") || s.includes("picc"));
    case "Ob":
      return first((s) => s.includes("oboe") || s.includes("corno ing"));
    case "Cl":
      return first(
        (s) =>
          s.includes("clarin") || s.includes("requinto") || s.includes("basset"),
      );
    case "Fg":
      return first((s) => s.includes("fagot") || s.includes("contraf"));
    case "Cr":
      return first((s) => s.includes("corno") || s.includes("trompa"));
    case "Tp":
      return first((s) => s.includes("trompet") || s.includes("fliscorno"));
    case "Tb":
      return first((s) => s.includes("trombon") || s.includes("trombón"));
    case "Tba":
      return first((s) => s.includes("tuba") || s.includes("bombard"));
    case "Tim":
      return first((s) => s.includes("timbal"));
    case "Perc":
      return (
        first((s) => s.includes("perc") && !s.includes("timbal")) ||
        first((s) => s.includes("bombo")) ||
        first((s) => s.includes("platillo")) ||
        first((s) => s.includes("caja"))
      );
    case "Har":
      return first((s) => s.includes("arpa"));
    case "Pno":
      return first(
        (s) =>
          s.includes("piano") ||
          s.includes("teclado") ||
          s.includes("celesta") ||
          s.includes("órgano") ||
          s.includes("organo"),
      );
    default:
      return null;
  }
}

function computeInstrumentationDeficits(required, convokedAll) {
  const requiredPercTotal = (required.Tim || 0) + (required.Perc || 0);
  const convokedPercTotal = (convokedAll.Tim || 0) + (convokedAll.Perc || 0);
  const deficits = {};
  for (const col of INSTRUMENT_COLUMNS) {
    if (col.id === "Tim" || col.id === "Str") continue;
    if (col.id === "Perc") {
      deficits.Perc = Math.max(0, requiredPercTotal - convokedPercTotal);
    } else {
      deficits[col.id] = Math.max(
        0,
        (required[col.id] || 0) - (convokedAll[col.id] || 0),
      );
    }
  }
  return deficits;
}

function getRequiredCountFromWork(work, colId) {
  const map = work.instrumentation_effective_column_map || {};
  if (colId === "Perc") return getPercComparableTotal(map);
  return map[colId] || 0;
}

function formatInstrumentationStandard(map) {
  const fl = map.Fl || 0;
  const ob = map.Ob || 0;
  const cl = map.Cl || 0;
  const bn = map.Fg || 0;
  const hn = map.Cr || 0;
  const tpt = map.Tp || 0;
  const tbn = map.Tb || 0;
  const tba = map.Tba || 0;

  const percTotal = getPercComparableTotal(map);
  const harpCount = map.Har || 0;
  const keyCount = map.Pno || 0;
  const hasStr = (map.Str || 0) > 0;

  let standardStr = `${fl}.${ob}.${cl}.${bn} - ${hn}.${tpt}.${tbn}.${tba}`;

  const percStr = formatPercussionLabel(percTotal);
  if (percStr) standardStr += ` - ${percStr}`;

  if (harpCount > 0)
    standardStr += ` - ${harpCount > 1 ? harpCount : ""}Hp`;
  if (keyCount > 0) standardStr += ` - Key`;
  if (hasStr) standardStr += " - Str";

  const isStandardEmpty =
    standardStr.startsWith("0.0.0.0 - 0.0.0.0") &&
    percTotal === 0 &&
    !hasStr &&
    harpCount === 0 &&
    keyCount === 0;

  if (isStandardEmpty) return "s/d";

  return standardStr
    .replace("0.0.0.0 - 0.0.0.0 - ", "")
    .replace("0.0.0.0 - 0.0.0.0", "");
}

function buildDriveUrl(linkDrive) {
  const s = (linkDrive || "").trim();
  if (!s) return null;
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  return `https://drive.google.com/drive/folders/${s}`;
}

/** Mismo código de colores que RepertoireManager según estado de la obra. */
function getWorkEstadoCellClasses(estado) {
  if (estado === "Informativo")
    return "border-l-4 border-blue-400 bg-blue-50 hover:bg-blue-100";
  if (estado === "Oficial")
    return "border-l-4 border-emerald-400 bg-emerald-50 hover:bg-emerald-100";
  if (estado)
    return "border-l-4 border-amber-400 bg-amber-50 hover:bg-amber-100";
  return "border-l-2 border-slate-200 bg-white";
}

/** Lazy: solo se monta cuando la gira está expandida. Renderiza el desglose de obras con acciones. */
function ProgramWorksTable({
  program,
  visibleColumns,
  convokedAll,
  requiredPercTotal,
  convokedPercTotal,
  onOpenWorkForm,
}) {
  const works = program._worksAudit || [];

  return (
    <div className="px-3 sm:px-4 pb-4 pt-1 border-t border-slate-100">
      <div className="border border-slate-200 rounded-lg overflow-x-auto overscroll-x-contain touch-pan-x bg-white">
        <table
          className="w-full table-fixed border-collapse text-xs"
          style={{ minWidth: AUDIT_WORKS_TABLE_MIN_PX }}
        >
          <thead>
            <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <th
                className={`sticky left-0 z-10 bg-slate-50 px-3 py-2 text-[10px] font-bold text-left uppercase tracking-wide border-r border-slate-200 box-border ${AUDIT_WORKS_OBRA_COL}`}
              >
                Obra
              </th>
              {visibleColumns.map((col) => (
                <th
                  key={col.id}
                  className={`${AUDIT_WORKS_INST_TH_TD} border-r border-slate-200 text-[10px] font-bold uppercase tracking-wide text-slate-600`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {works.map((w) => (
              <tr key={w.id} className="hover:bg-slate-50/60">
                <td
                  className={`sticky left-0 z-10 px-3 py-1.5 text-[11px] text-slate-800 border-r border-slate-200 box-border ${AUDIT_WORKS_OBRA_COL} ${getWorkEstadoCellClasses(w.estado)}`}
                >
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      {w.composerLabel && (
                        <div className="text-[10px] text-slate-500 truncate">
                          {w.composerLabel}
                        </div>
                      )}
                      <div className="min-w-0 line-clamp-2 overflow-hidden">
                        <RichTextPreview
                          content={w.title}
                          className="text-[11px] font-semibold text-slate-800 [&_strong]:font-bold [&_em]:italic [&_u]:underline"
                        />
                      </div>
                    </div>
                    <span className="flex items-center gap-0.5 shrink-0">
                      {w.obra_id != null && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenWorkForm(w.obra_id);
                          }}
                          className="p-1 rounded text-slate-500 hover:bg-slate-200 hover:text-indigo-700"
                          title="Editar obra"
                          aria-label="Editar obra"
                        >
                          <IconEdit size={14} />
                        </button>
                      )}
                      {w.link_drive && (
                        <a
                          href={buildDriveUrl(w.link_drive)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="p-1 rounded text-slate-500 hover:bg-slate-200 hover:text-green-700"
                          title="Abrir carpeta Drive"
                        >
                          <IconFolder size={14} />
                        </a>
                      )}
                    </span>
                  </div>
                </td>
                {visibleColumns.map((col) => {
                  const requiredCount = getRequiredCountFromWork(w, col.id);
                  const convokedCount =
                    col.id === "Perc"
                      ? convokedPercTotal
                      : convokedAll[col.id] || 0;
                  const isConsolidated = (
                    w.instrumentation_consolidated_families || []
                  ).includes(col.id);
                  const isOmitted = (
                    w.instrumentation_omitted_families || []
                  ).includes(col.id);
                  const requiredAboveConvoked =
                    col.id !== "Str" && requiredCount > convokedCount;
                  const requiredEqualsConvoked =
                    col.id !== "Str" &&
                    requiredCount === convokedCount &&
                    requiredCount > 0;
                  const countClass = requiredAboveConvoked
                    ? "bg-orange-500 text-white rounded px-1"
                    : isOmitted
                      ? "bg-sky-200 text-sky-800 rounded px-1"
                      : requiredEqualsConvoked && isConsolidated
                        ? "bg-violet-200 text-violet-900 rounded px-1"
                        : "text-slate-900";

                  return (
                    <td
                      key={col.id}
                      className={`${AUDIT_WORKS_INST_TH_TD} border-r border-slate-200`}
                    >
                      <span
                        className={`font-mono text-xs font-extrabold ${countClass}`}
                        title={
                          isOmitted
                            ? "Requerido reducido por partes omitidas"
                            : isConsolidated
                              ? "Partes cubiertas con asignación múltiple"
                              : requiredAboveConvoked
                                ? `Requerido: ${requiredCount} · Convocado: ${convokedCount}`
                                : undefined
                        }
                      >
                        {requiredCount || "-"}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function InstrumentationAudit({ supabase }) {
  const { user, isEditor, isManagement } = useAuth();
  const canEditRoster = isEditor || isManagement;
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [programs, setPrograms] = useState([]);
  const [instrumentsCatalog, setInstrumentsCatalog] = useState([]);
  const [programTypeOptions, setProgramTypeOptions] = useState([]);
  const [selectedType, setSelectedType] = useState("Sinfónico");
  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [dateFrom, setDateFrom] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [dateTo, setDateTo] = useState("");
  const [viewMode, setViewMode] = useState("audit");
  const [workFormOpen, setWorkFormOpen] = useState(false);
  const [workFormInitialData, setWorkFormInitialData] = useState({});
  const [pendingNotifications, setPendingNotifications] = useState([]);
  const [generatingVacForId, setGeneratingVacForId] = useState(null);
  const [refreshingOrganicoId, setRefreshingOrganicoId] = useState(null);
  const [organicoBatch, setOrganicoBatch] = useState(null);
  const [excessModal, setExcessModal] = useState(null);
  /** Misma baja que Nómina: `{ program, musician, action: 'ausente' }`. */
  const [pendingBaja, setPendingBaja] = useState(null);
  const [exportingExcel, setExportingExcel] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const notificationQueueRef = useRef(null);

  const navigateToRoster = (giraId) => {
    const next = new URLSearchParams(searchParams);
    next.set("tab", "giras");
    next.set("view", "ROSTER");
    next.set("giraId", String(giraId));
    setSearchParams(next);
  };

  const openWorkForm = (obraId) => {
    setWorkFormInitialData(obraId != null ? { id: obraId } : {});
    setWorkFormOpen(true);
  };
  const closeWorkForm = () => {
    setWorkFormOpen(false);
    setWorkFormInitialData({});
  };

  const organicoSaveTimeoutsRef = useRef({});
  const saveOrganicoValidation = useCallback(
    (blockId, programId, payload) => {
      setPrograms((prev) =>
        prev.map((q) => {
          if (q.id !== programId) return q;
          const blocks = (q._blocks || []).map((b) =>
            Number(b.id) === Number(blockId) ? { ...b, ...payload } : b,
          );
          const agg = aggregateOrganicoFromBlocks(blocks);
          return {
            ...q,
            _blocks: blocks,
            organico_revisado: agg.organico_revisado,
            organico_comentario: agg.organico_comentario,
          };
        }),
      );
      const timeouts = organicoSaveTimeoutsRef.current;
      if (timeouts[blockId]) clearTimeout(timeouts[blockId]);
      timeouts[blockId] = setTimeout(async () => {
        delete timeouts[blockId];
        try {
          await supabase
            .from("programas_repertorios")
            .update(payload)
            .eq("id", blockId);
        } catch (e) {
          console.error("Error guardando validación de orgánico:", e);
        }
      }, 500);
    },
    [supabase],
  );
  useEffect(
    () => () => {
      Object.values(organicoSaveTimeoutsRef.current).forEach((t) =>
        clearTimeout(t),
      );
    },
    [],
  );

  useEffect(() => {
    if (pendingNotifications.length === 0) return;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [pendingNotifications.length]);

  useEffect(() => {
    if (!excessModal) return;
    const onKey = (e) => {
      if (e.key === "Escape") setExcessModal(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [excessModal]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("programas")
        .select("tipo")
        .not("tipo", "is", null);
      if (cancelled) return;
      const tipos = [
        ...new Set((data || []).map((p) => p.tipo).filter(Boolean)),
      ].sort((a, b) => a.localeCompare(b));
      setProgramTypeOptions(tipos);
    })();
    return () => {
      cancelled = true;
    };
  }, [supabase]);

  const fetchProgramsData = useCallback(async () => {
      setLoading(true);
      try {
        const { data: catalogRows } = await supabase
          .from("instrumentos")
          .select("id, instrumento, familia, plaza_extra, rol_gira_default")
          .order("instrumento");
        setInstrumentsCatalog(catalogRows || []);

        let programQuery = supabase
          .from("programas")
          .select(
            "id, nombre_gira, nomenclador, mes_letra, fecha_desde, fecha_hasta, tipo, zona, organico_revisado, organico_comentario, organico_convocado, organico_convocado_map, organico_convocado_at, notificaciones_habilitadas, notificacion_inicial_enviada",
          )
          .order("fecha_desde", { ascending: true });

        if (selectedType) {
          programQuery = programQuery.eq("tipo", selectedType);
        }
        if (dateFrom) {
          programQuery = programQuery.or(
            `fecha_hasta.gte.${dateFrom},fecha_desde.gte.${dateFrom}`,
          );
        }
        if (dateTo) {
          programQuery = programQuery.or(
            `fecha_desde.lte.${dateTo},fecha_hasta.lte.${dateTo}`,
          );
        }

        const { data: programRows, error: progError } = await programQuery;
        if (progError) throw progError;

        const basePrograms = programRows || [];
        const programIds = basePrograms.map((p) => p.id);

        let blocksByProgram = {};
        if (programIds.length > 0) {
          const { data: blocks, error: blocksError } = await supabase
            .from("programas_repertorios")
            .select(
              `id, id_programa, orden, nombre, organico_revisado, organico_comentario,
               repertorio_obras (
                 id, id_obra, orden, excluir, titulo_placeholder, instrumentacion_placeholder,
                 tiene_asignaciones_multiples,
                 obras ( id, titulo, instrumentacion, link_drive, estado, obras_compositores ( rol, compositores ( apellido, nombre ) ) )
               )`,
            )
            .in("id_programa", programIds);
          if (blocksError) throw blocksError;
          (blocks || []).forEach((b) => {
            const pid = b.id_programa;
            if (!pid) return;
            if (!blocksByProgram[pid]) blocksByProgram[pid] = [];
            blocksByProgram[pid].push({
              ...b,
              repertorio_obras: (b.repertorio_obras || [])
                .slice()
                .sort((a, b2) => (a.orden || 0) - (b2.orden || 0)),
            });
          });
        }

        const obraIdSet = new Set();
        Object.values(blocksByProgram).forEach((blocks) => {
          blocks.forEach((b) => {
            (b.repertorio_obras || []).forEach((ro) => {
              if (ro?.obras?.id) obraIdSet.add(ro.obras.id);
            });
          });
        });

        const particellasByObra = {};
        let allParticellas = [];
        const obraIds = [...obraIdSet];
        if (obraIds.length > 0) {
          const chunkSize = 80;
          const chunks = [];
          for (let i = 0; i < obraIds.length; i += chunkSize) {
            chunks.push(obraIds.slice(i, i + chunkSize));
          }
          const particellaResults = await Promise.all(
            chunks.map((chunk) =>
              supabase
                .from("obras_particellas")
                .select(
                  "id, id_obra, nombre_archivo, id_instrumento, instrumentos(id, instrumento, abreviatura)",
                )
                .in("id_obra", chunk),
            ),
          );
          particellaResults.forEach(({ data }) => {
            if (data) allParticellas = [...allParticellas, ...data];
          });
          allParticellas.forEach((part) => {
            const oid = part.id_obra;
            if (!particellasByObra[oid]) particellasByObra[oid] = [];
            particellasByObra[oid].push(part);
          });
        }

        const assignsByProgram = {};
        const containersByProgram = {};
        const omittedByProgram = {};
        if (programIds.length > 0) {
          const { data: assigns } = await supabase
            .from("seating_asignaciones")
            .select("*")
            .in("id_programa", programIds);
          (assigns || []).forEach((row) => {
            if (!assignsByProgram[row.id_programa]) {
              assignsByProgram[row.id_programa] = [];
            }
            assignsByProgram[row.id_programa].push(row);
          });

          const { data: omittedRows } = await supabase
            .from("seating_particellas_omitidas")
            .select("id_programa, id_particella")
            .in("id_programa", programIds);
          (omittedRows || []).forEach((row) => {
            if (!omittedByProgram[row.id_programa]) {
              omittedByProgram[row.id_programa] = new Set();
            }
            omittedByProgram[row.id_programa].add(String(row.id_particella));
          });

          const { data: conts } = await supabase
            .from("seating_contenedores")
            .select("id, id_programa, nombre, orden")
            .in("id_programa", programIds);
          (conts || []).forEach((c) => {
            if (!containersByProgram[c.id_programa]) {
              containersByProgram[c.id_programa] = [];
            }
            containersByProgram[c.id_programa].push(c);
          });
        }

        const rosterByProgram = {};
        const sourcesByProgram = {};
        if (basePrograms.length > 0) {
          const rosterOptions = {
            instrumentCatalog: catalogRows || [],
            lite: true,
          };

          const results = await Promise.all(
            basePrograms.map(async (prog) => {
              try {
                const { roster, sources } = await fetchRosterForGira(
                  supabase,
                  prog,
                  rosterOptions,
                );
                return {
                  id: prog.id,
                  roster: roster || [],
                  sources: sources || [],
                };
              } catch (e) {
                console.error(
                  "Error cargando roster para programa en auditoría:",
                  prog.id,
                  e,
                );
                return { id: prog.id, roster: [], sources: [] };
              }
            }),
          );
          results.forEach(({ id, roster, sources }) => {
            rosterByProgram[id] = roster;
            sourcesByProgram[id] = sources || [];
          });
        }

        const allEnsIds = new Set();
        Object.values(sourcesByProgram).forEach((srcs) => {
          (srcs || []).forEach((s) => {
            if (
              (s.tipo === "ENSAMBLE" || s.tipo === "EXCL_ENSAMBLE") &&
              s.valor_id != null
            ) {
              allEnsIds.add(s.valor_id);
            }
          });
        });

        let ensambleLabelById = {};
        if (allEnsIds.size > 0) {
          const { data: ensRows, error: ensErr } = await supabase
            .from("ensambles")
            .select("id, ensamble")
            .in("id", [...allEnsIds]);
          if (!ensErr && ensRows) {
            ensambleLabelById = Object.fromEntries(
              ensRows.map((e) => [e.id, e.ensamble || `Ensamble ${e.id}`]),
            );
          }
        }

        let stringsLabelsByProgram = new Map();
        try {
          stringsLabelsByProgram =
            await batchFetchMusicianSeatingContainerLabels(
              supabase,
              programIds,
            );
        } catch (err) {
          console.warn("strings composition labels:", err?.message || err);
        }

        const enriched = basePrograms.map((p) => {
          const blocks = (blocksByProgram[p.id] || []).slice().sort(
            (a, b) => (a.orden || 0) - (b.orden || 0),
          );
          const roster = rosterByProgram[p.id] || [];
          const { all, vacants } = computeConvokedForProgram(roster);
          const storedConvoked = organicoMapForAudit(p.organico_convocado_map);
          if (!storedConvoked) {
            persistOrganicoFromRoster(supabase, p.id, roster).catch((err) => {
              console.warn("organico_convocado:", err?.message || err);
            });
          }
          const convokedForMatrix = storedConvoked || all;
          const seatingContext = {
            assigns: assignsByProgram[p.id] || [],
            containers: containersByProgram[p.id] || [],
            particellasByObra,
            particellas: allParticellas,
            omittedPartIds: omittedByProgram[p.id] || new Set(),
          };
          const { required, workRows, partsMax, omittedFamilies } =
            buildProgramInstrumentationAudit(blocks, seatingContext);
          const consolidated = computeInstrumentationRequiredConsolidated(
            required,
            convokedForMatrix,
            partsMax,
          );
          const organicoAgg = aggregateOrganicoFromBlocks(blocks);
          const stringsDetail =
            normalizeStringsComposition(p.organico_convocado_map) ||
            buildStringsCompositionDetail(
              roster,
              stringsLabelsByProgram.get(Number(p.id)) || new Map(),
            );
          return {
            ...p,
            organico_revisado: organicoAgg.organico_revisado,
            organico_comentario: organicoAgg.organico_comentario,
            _blocks: blocks,
            _worksAudit: workRows,
            _roster: roster,
            _stringsDetail: stringsDetail,
            _convocacionSources: sourcesByProgram[p.id] || [],
            _ensambleLabels: ensambleLabelById,
            instrumentationRequired: required,
            instrumentationPartsMax: partsMax,
            instrumentationRequiredConsolidated: consolidated,
            instrumentationRequiredOmitted: omittedFamilies || {},
            instrumentationConvoked: convokedForMatrix,
            instrumentationVacants: vacants,
          };
        });

        setPrograms(enriched);
      } catch (err) {
        console.error(
          "Error cargando datos para InstrumentationAudit:",
          err,
        );
        // Fallback suave: dejamos la UI vacía pero no bloqueamos el módulo
      } finally {
        setLoading(false);
      }
  }, [supabase, selectedType, dateFrom, dateTo]);

  useEffect(() => {
    fetchProgramsData();
  }, [fetchProgramsData]);

  const handleRefreshOrganico = useCallback(
    async (program) => {
      if (!program?.id || organicoBatch) return;
      setRefreshingOrganicoId(program.id);
      try {
        await touchOrganicoConvocado(supabase, program.id);
        toast.success("Orgánico recalculado");
        await fetchProgramsData();
      } catch (err) {
        toast.error(err?.message || "No se pudo recalcular el orgánico");
      } finally {
        setRefreshingOrganicoId(null);
      }
    },
    [supabase, organicoBatch, fetchProgramsData],
  );

  const handleRefreshOrganicoVigentes = useCallback(async () => {
    if (organicoBatch) return;
    setOrganicoBatch({ done: 0, total: 0 });
    try {
      const rows = await listCurrentOrganicoProgramas(supabase);
      if (rows.length === 0) {
        toast.info("No hay programas vigentes o futuros para recalcular.");
        return;
      }
      setOrganicoBatch({ done: 0, total: rows.length });
      const result = await refreshOrganicoProgramas(supabase, rows, {
        onProgress: (progress) => setOrganicoBatch(progress),
      });
      const failed = result.failed.length;
      toast.success(
        failed
          ? `Recalculados ${result.updated.length}. ${failed} no se pudieron actualizar.`
          : `Orgánicos recalculados: ${result.updated.length}.`,
      );
      await fetchProgramsData();
    } catch (err) {
      toast.error(err?.message || "No se pudo recalcular la tanda");
    } finally {
      setOrganicoBatch(null);
    }
  }, [supabase, organicoBatch, fetchProgramsData]);

  const notifGiraContext = useCallback((program) => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const path = typeof window !== "undefined" ? window.location.pathname : "";
    return {
      giraContext: {
        nombre_gira: program.nombre_gira || "",
        nomenclador: program.nomenclador || program.nombre_gira || "",
        fecha_desde: program.fecha_desde || "",
        fecha_hasta: program.fecha_hasta || "",
        zona: program.zona || "",
      },
      linkRepertorio: `${origin}${path}?tab=giras&view=REPERTOIRE&giraId=${program.id}`,
    };
  }, []);

  const requestAusenteFromAudit = useCallback((program, musician) => {
    if (!canEditRoster || pendingBaja) return;
    setPendingBaja({
      integranteId: musician.id,
      action: "ausente",
      musician,
      program,
    });
  }, [canEditRoster, pendingBaja]);

  const cancelBajaFromAudit = useCallback(() => {
    setPendingBaja(null);
  }, []);

  const resolveIntegranteNotifyInfo = useCallback(
    async (integranteId, roster = []) => {
      const id = Number(integranteId);
      if (!Number.isFinite(id)) return null;
      const fromRoster = (roster || []).find(
        (m) => Number(m.id) === id || String(m.id) === String(integranteId),
      );
      if (fromRoster?.mail) {
        return {
          id,
          mail: fromRoster.mail,
          nombre:
            fromRoster.nombre_completo ||
            seatingApellidoNombre(fromRoster) ||
            `ID ${id}`,
        };
      }
      const { data, error } = await supabase
        .from("integrantes")
        .select("id, nombre, apellido, nombre_preferencia, apellido_preferencia, mail")
        .eq("id", id)
        .maybeSingle();
      if (error || !data?.mail) return null;
      return {
        id,
        mail: data.mail,
        nombre: seatingApellidoNombre(data) || `ID ${id}`,
      };
    },
    [supabase],
  );

  const applyCoberturaPairFromAudit = useCallback(
    async (program, musician, cobertura, motivoPayload = {}) => {
      const giraId = program.id;
      const actorId = user?.id;
      const prevCoverId = musician?.cobertura_id_integrante;
      const nextId =
        cobertura?.idIntegrante != null ? Number(cobertura.idIntegrante) : null;
      const nextNombre = String(cobertura?.nombre || "").trim();
      const clearing = Boolean(cobertura?.clear) || (!nextId && !nextNombre);

      if (clearing) {
        if (prevCoverId != null) {
          await removeCoberturaCoverPerson(supabase, {
            idGira: giraId,
            actorId,
            coverIntegranteId: prevCoverId,
            motivo: "Fin de cobertura",
          });
        }
        const { error } = await supabase.from("giras_integrantes").upsert(
          buildGiraIntegranteUpsert(
            giraId,
            musician,
            {
              estado: "ausente",
              es_cobertura: false,
              ...emptyCoberturaFields(),
              ...motivoPayload,
            },
            actorId,
          ),
          { onConflict: "id_gira, id_integrante" },
        );
        if (error) throw error;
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
          idGira: giraId,
          actorId,
          coverIntegranteId: prevCoverId,
          motivo: "Cambio de cobertura",
        });
      }

      const { error } = await supabase.from("giras_integrantes").upsert(
        buildGiraIntegranteUpsert(
          giraId,
          musician,
          {
            estado: "ausente",
            es_cobertura: false,
            ...fields,
            ...motivoPayload,
          },
          actorId,
        ),
        { onConflict: "id_gira, id_integrante" },
      );
      if (error) throw error;

      if (fields.cobertura_id_integrante != null) {
        const { error: coverErr } = await supabase
          .from("giras_integrantes")
          .upsert(
            buildGiraIntegranteUpsert(
              giraId,
              { id: fields.cobertura_id_integrante },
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
        if (coverErr) throw coverErr;
      }

      return {
        prevCoverId,
        nextCoverId: fields.cobertura_id_integrante ?? null,
      };
    },
    [supabase, user?.id],
  );

  const confirmBajaFromAudit = useCallback(
    async ({
      motivoText,
      motivoId,
      notify,
      abonaReemplazo,
      abonaLicencia,
      cobertura,
    }) => {
      if (!pendingBaja?.program || !pendingBaja?.musician) return;
      const { program, musician } = pendingBaja;
      const giraId = program.id;
      const actorId = user?.id;
      const roster = program._roster || [];
      const notificationsReady =
        program.notificacion_inicial_enviada === true &&
        program.notificaciones_habilitadas !== false;
      const shouldNotify = Boolean(notify) && notificationsReady;
      const nombreCompleto =
        musician.nombre_completo || seatingApellidoNombre(musician);
      const shouldNotifyMusician = shouldNotify && musician.mail;
      const motivoPayload = {
        motivo_estado: motivoText,
        motivo_estado_actualizado_at: new Date().toISOString(),
      };
      const wantsCobertura = Boolean(cobertura) && !cobertura.clear;
      const ctx = notifGiraContext(program);
      const queued = [];

      try {
        const prevCoverId = musician?.cobertura_id_integrante ?? null;
        let nextCoverId = null;

        if (wantsCobertura) {
          const result = await applyCoberturaPairFromAudit(
            program,
            musician,
            cobertura,
            motivoPayload,
          );
          nextCoverId = result?.nextCoverId ?? null;
        } else {
          if (prevCoverId != null) {
            await removeCoberturaCoverPerson(supabase, {
              idGira: giraId,
              actorId,
              coverIntegranteId: prevCoverId,
              motivo: "Fin de cobertura",
            });
          }
          const { error } = await supabase.from("giras_integrantes").upsert(
            buildGiraIntegranteUpsert(
              giraId,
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
          if (error) throw error;
        }

        if (shouldNotifyMusician) {
          queued.push({
            id: `audit-ausente-${musician.id}-${Date.now()}`,
            variant: "AUSENTE",
            plantillaVariant: "AUSENTE",
            emails: [musician.mail],
            nombres: [nombreCompleto],
            motivoText,
            motivoBajaId: motivoId || undefined,
            vars: { motivo: motivoText },
            ...ctx,
          });
        }

        if (shouldNotify) {
          const prevId =
            prevCoverId != null && Number.isFinite(Number(prevCoverId))
              ? Number(prevCoverId)
              : null;
          const nextId =
            nextCoverId != null && Number.isFinite(Number(nextCoverId))
              ? Number(nextCoverId)
              : null;
          if (prevId != null && prevId !== nextId) {
            const prev = await resolveIntegranteNotifyInfo(prevId, roster);
            if (prev?.mail) {
              queued.push({
                id: `audit-cobertura-baja-${prev.id}-${Date.now()}`,
                variant: "BAJA",
                plantillaVariant: "BAJA:cobertura_fin",
                emails: [prev.mail],
                nombres: [prev.nombre],
                titularLabel: nombreCompleto,
                vars: { titular: nombreCompleto },
                ...ctx,
              });
            }
          }
          if (nextId != null && nextId !== prevId) {
            const next = await resolveIntegranteNotifyInfo(nextId, roster);
            if (next?.mail) {
              queued.push({
                id: `audit-cobertura-alta-${next.id}-${Date.now()}`,
                variant: "ALTA",
                plantillaVariant: "ALTA:cobertura",
                emails: [next.mail],
                nombres: [next.nombre],
                titularLabel: nombreCompleto,
                vars: { titular: nombreCompleto },
                ...ctx,
              });
            }
          }
        }

        if (queued.length) {
          setPendingNotifications((prev) => [...prev, ...queued]);
        }

        toast.success(
          queued.length
            ? "Ausente guardado. La notificación quedó en cola."
            : "Marcado como ausente.",
        );
        setPendingBaja(null);
        setExcessModal(null);
        try {
          await touchOrganicoConvocado(supabase, giraId);
        } catch (err) {
          console.warn("organico_convocado:", err?.message || err);
        }
        await fetchProgramsData();
      } catch (err) {
        toast.error(
          "No se pudo marcar ausente: " + (err?.message || String(err)),
        );
      }
    },
    [
      pendingBaja,
      user?.id,
      supabase,
      notifGiraContext,
      applyCoberturaPairFromAudit,
      resolveIntegranteNotifyInfo,
      fetchProgramsData,
    ],
  );

  const pendingBajaProgram = pendingBaja?.program;
  const pendingBajaNotificationsReady =
    pendingBajaProgram?.notificacion_inicial_enviada === true &&
    pendingBajaProgram?.notificaciones_habilitadas !== false;
  const pendingBajaCanNotify =
    pendingBajaNotificationsReady && Boolean(pendingBaja?.musician?.mail);

  const handleGenerateAutoVacancies = useCallback(
    async (program) => {
      const required =
        program.instrumentationRequired || createEmptyInstrumentationMap();
      const convokedAll =
        program.instrumentationConvoked || createEmptyInstrumentationMap();
      const deficits = computeInstrumentationDeficits(required, convokedAll);
      const totalDeficit = Object.values(deficits).reduce((a, b) => a + b, 0);
      if (totalDeficit <= 0) {
        toast.info("No hay faltantes respecto al requerido máximo.");
        return;
      }

      const { data: locRow, error: locErr } = await supabase
        .from("giras_localidades")
        .select("id_localidad")
        .eq("id_gira", program.id)
        .limit(1)
        .maybeSingle();

      if (locErr || !locRow?.id_localidad) {
        toast.error(
          "La gira no tiene localidades asignadas. Agregá al menos una en la ficha del programa antes de crear vacantes.",
        );
        return;
      }

      const nomenclador =
        program.nomenclador ||
        (program.nombre_gira || "").slice(0, 12) ||
        String(program.id);
      const etiquetaGira = nomenclador ? `(${nomenclador})` : "";

      setGeneratingVacForId(program.id);
      let created = 0;
      try {
        for (const col of INSTRUMENT_COLUMNS) {
          if (col.id === "Tim" || col.id === "Str") continue;
          const n = deficits[col.id] || 0;
          if (n <= 0) continue;

          const idInstr = pickInstrumentIdForColumn(
            col.id,
            instrumentsCatalog,
          );

          const existingVacLabels = new Set(
            (program._roster || [])
              .filter((m) => m.es_simulacion && String(m.id_instr || "") === String(idInstr || ""))
              .map((m) => String(m.apellido || "").trim().toLowerCase()),
          );

          for (let i = 0; i < n; i++) {
            const rol = `${col.label} vacante${n > 1 ? ` ${i + 1}` : ""}`;
            const apellidoCompuesto = `${rol} ${etiquetaGira}`.trim();
            if (existingVacLabels.has(apellidoCompuesto.toLowerCase())) continue;

            const result = await crearVacante(supabase, {
              giraId: program.id,
              etiqueta: rol,
              idLocalidad: locRow.id_localidad,
              idInstr: idInstr || null,
              genero: null,
              nomenclador: nomenclador,
              actorId: user?.id,
            });
            if (!result.ok) throw new Error(result.error);
            created += 1;
            existingVacLabels.add(apellidoCompuesto.toLowerCase());
          }
        }

        toast.success(
          created === 1
            ? "Se creó 1 vacante automática."
            : `Se crearon ${created} vacantes automáticas.`,
        );
        try {
          await touchOrganicoConvocado(supabase, program.id);
        } catch (err) {
          console.warn("organico_convocado:", err?.message || err);
        }
        await fetchProgramsData();
      } catch (e) {
        console.error(e);
        toast.error(
          created > 0
            ? `Se crearon ${created} vacantes y falló el resto: ${e.message}`
            : "Error al generar vacantes: " + (e.message || String(e)),
        );
        if (created > 0) await fetchProgramsData();
      } finally {
        setGeneratingVacForId(null);
      }
    },
    [supabase, instrumentsCatalog, fetchProgramsData, user?.id],
  );

  const programTypeSelectOptions = useMemo(
    () =>
      programTypeOptions.map((tipo) => ({
        id: tipo,
        label: tipo,
      })),
    [programTypeOptions],
  );

  const filteredPrograms = useMemo(() => {
    return programs.filter((p) => {
      const progFrom = p.fecha_desde || p.fecha_hasta || null;
      const progTo = p.fecha_hasta || p.fecha_desde || null;

      if (dateFrom && progTo && progTo < dateFrom) return false;
      if (dateTo && progFrom && progFrom > dateTo) return false;

      return true;
    });
  }, [programs, dateFrom, dateTo]);

  const toggleExpanded = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allWorksExpanded =
    filteredPrograms.length > 0 &&
    filteredPrograms.every((p) => expandedIds.has(p.id));

  const toggleExpandAllWorks = () => {
    if (allWorksExpanded) {
      setExpandedIds(new Set());
      return;
    }
    setExpandedIds(new Set(filteredPrograms.map((p) => p.id)));
  };

  const hasAnyMismatch = useMemo(
    () =>
      filteredPrograms.some((p) =>
        hasInstrumentationDeficit(
          p.instrumentationRequired || createEmptyInstrumentationMap(),
          p.instrumentationConvoked || createEmptyInstrumentationMap(),
        ),
      ),
    [filteredPrograms],
  );

  const exportMeta = () => ({
    tipo: selectedType,
    dateFrom,
    dateTo,
  });

  const handleExportExcel = async () => {
    if (filteredPrograms.length === 0 || exportingExcel || exportingPdf) return;
    setExportingExcel(true);
    try {
      await exportInstrumentationAuditExcel(filteredPrograms, exportMeta());
      toast.success("Excel de instrumentación descargado");
    } catch (err) {
      console.error("Error exportando instrumentación:", err);
      toast.error("No se pudo generar el Excel de instrumentación");
    } finally {
      setExportingExcel(false);
    }
  };

  const handleExportPdf = async () => {
    if (filteredPrograms.length === 0 || exportingPdf || exportingExcel) return;
    setExportingPdf(true);
    try {
      await exportInstrumentationAuditPdf(filteredPrograms, exportMeta());
      toast.success("PDF de instrumentación descargado");
    } catch (err) {
      console.error("Error exportando PDF de instrumentación:", err);
      toast.error("No se pudo generar el PDF de instrumentación");
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 h-full min-w-0">
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
          <h3 className="text-sm font-bold text-slate-800 shrink-0">
            {viewMode === "sandbox"
              ? "Sandbox de Instrumentación"
              : "Auditoría de Instrumentación"}
          </h3>
          <div className="flex rounded-lg border border-slate-200 p-0.5 shrink-0 bg-slate-50">
            <button
              type="button"
              onClick={() => setViewMode("audit")}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-colors ${
                viewMode === "audit"
                  ? "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Auditoría
            </button>
            <button
              type="button"
              onClick={() => setViewMode("sandbox")}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-colors ${
                viewMode === "sandbox"
                  ? "bg-violet-600 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Sandbox
            </button>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10px] font-medium text-slate-500 uppercase">Desde</span>
            <DateInput
              label=""
              value={dateFrom}
              onChange={setDateFrom}
              className="w-28"
            />
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10px] font-medium text-slate-500 uppercase">Hasta</span>
            <DateInput
              label=""
              value={dateTo}
              onChange={setDateTo}
              className="w-28"
            />
          </div>
          <label className="sr-only">Tipo de programa</label>
          <select
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white w-44 shrink-0"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
          >
            {programTypeSelectOptions.length === 0 && (
              <option value="Sinfónico">Sinfónico</option>
            )}
            {programTypeSelectOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
          {hasAnyMismatch && (
            <div className="flex items-center gap-1 text-[11px] text-orange-600 shrink-0">
              <IconAlertTriangle size={12} className="shrink-0" />
              <span>Diferencias Req/Conv.</span>
            </div>
          )}
          {viewMode === "audit" && (
            <>
              <button
                type="button"
                onClick={toggleExpandAllWorks}
                disabled={filteredPrograms.length === 0 || loading}
                className={`inline-flex items-center justify-center shrink-0 rounded-lg border p-1.5 disabled:opacity-50 ${
                  allWorksExpanded
                    ? "border-violet-400 bg-violet-100 text-violet-800 hover:bg-violet-200"
                    : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50 hover:text-violet-700"
                }`}
                title={
                  allWorksExpanded
                    ? "Ocultar obras de todos los programas"
                    : "Mostrar obras de todos los programas"
                }
                aria-label={
                  allWorksExpanded
                    ? "Ocultar obras de todos los programas"
                    : "Mostrar obras de todos los programas"
                }
                aria-pressed={allWorksExpanded}
              >
                <IconMusic size={16} />
              </button>
              <button
                type="button"
                disabled={
                  filteredPrograms.length === 0 ||
                  loading ||
                  exportingExcel ||
                  exportingPdf
                }
                onClick={handleExportExcel}
                className="inline-flex items-center gap-1 shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                title="Descargar Excel del informe filtrado (Resumen, Brechas y Obras)"
              >
                {exportingExcel ? (
                  <IconLoader size={12} className="animate-spin shrink-0" />
                ) : (
                  <IconDownload size={12} className="shrink-0" />
                )}
                <span>Excel</span>
              </button>
              <button
                type="button"
                disabled={
                  filteredPrograms.length === 0 ||
                  loading ||
                  exportingExcel ||
                  exportingPdf
                }
                onClick={handleExportPdf}
                className="inline-flex items-center gap-1 shrink-0 rounded-lg border border-violet-300 bg-violet-50 px-2.5 py-1.5 text-[11px] font-bold text-violet-800 hover:bg-violet-100 disabled:opacity-50"
                title="Descargar PDF del informe filtrado (brechas, matriz por programa y obras)"
              >
                {exportingPdf ? (
                  <IconLoader size={12} className="animate-spin shrink-0" />
                ) : (
                  <IconFileText size={12} className="shrink-0" />
                )}
                <span>PDF</span>
              </button>
              <button
                type="button"
                disabled={!!organicoBatch || loading}
                onClick={handleRefreshOrganicoVigentes}
                className="inline-flex items-center gap-1 shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                title="Recalcula el orgánico convocado de todos los programas vigentes o futuros"
              >
                {organicoBatch ? (
                  <IconLoader size={12} className="animate-spin shrink-0" />
                ) : (
                  <IconRefresh size={12} className="shrink-0" />
                )}
                <span className="hidden sm:inline">
                  {organicoBatch && organicoBatch.total > 0
                    ? `Recalculando ${organicoBatch.done}/${organicoBatch.total}`
                    : "Recalcular vigentes"}
                </span>
                <span className="sm:hidden">
                  {organicoBatch && organicoBatch.total > 0
                    ? `${organicoBatch.done}/${organicoBatch.total}`
                    : "Recalc."}
                </span>
              </button>
            </>
          )}
          {loading && (
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 shrink-0 sm:ml-auto">
              <IconLoader className="animate-spin" size={14} />
              Cargando...
            </span>
          )}
        </div>
        {viewMode === "audit" && (
          <p className="mt-2 text-[10px] text-slate-500 lg:hidden">
            En móvil: las brechas salen en chips; deslizá la matriz o descargá Excel/PDF.
          </p>
        )}
      </div>

      {viewMode === "sandbox" ? (
        <Suspense
          fallback={
            <div className="flex items-center justify-center py-12 text-sm text-slate-400">
              <IconLoader className="animate-spin mr-2" size={18} />
              Cargando sandbox…
            </div>
          }
        >
          <InstrumentationSandbox
            supabase={supabase}
            dateFrom={dateFrom}
            dateTo={dateTo}
            selectedType={selectedType}
          />
        </Suspense>
      ) : (
      <>
      <div className="flex-1 space-y-3 overflow-y-auto pb-2">
        {filteredPrograms.length === 0 && !loading && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 text-xs text-slate-500 flex items-center gap-2">
            <IconAlertTriangle size={14} className="text-slate-400" />
            <span>
              No hay programas que coincidan con el filtro seleccionado.
            </span>
          </div>
        )}

        {filteredPrograms.map((p) => {
          const required =
            p.instrumentationRequired || createEmptyInstrumentationMap();
          const convokedAll =
            p.instrumentationConvoked || createEmptyInstrumentationMap();
          const vacants =
            p.instrumentationVacants || createEmptyInstrumentationMap();
          const isOpen = expandedIds.has(p.id);
          const requiredConsolidated =
            p.instrumentationRequiredConsolidated || {};
          const requiredOmitted = p.instrumentationRequiredOmitted || {};

          const fechaDesde = p.fecha_desde || "";
          const fechaHasta = p.fecha_hasta || "";

          const requiredPercTotal =
            (required.Tim || 0) + (required.Perc || 0);
          const convokedPercTotal =
            (convokedAll.Tim || 0) + (convokedAll.Perc || 0);

          const convokedNamesByColumn = getConvokedNamesByColumn(p._roster || []);
          const vacantNamesByColumn = getVacantNamesByColumn(p._roster || []);
          const deficits = computeInstrumentationDeficits(required, convokedAll);
          const autoVacanciesTotal = Object.values(deficits).reduce(
            (a, b) => a + b,
            0,
          );
          const programStyle = getProgramStyle(p.tipo);
          const cardClasses = programStyle?.color
            ? programStyle.color
            : "bg-white text-slate-800 border border-slate-200";

          return (
            <div
              key={p.id}
              className={`rounded-xl shadow-sm overflow-hidden border min-w-0 ${cardClasses}`}
            >
              <button
                type="button"
                onClick={() => toggleExpanded(p.id)}
                className="w-full flex flex-col gap-3 px-3 py-3 hover:opacity-95 transition-opacity text-left sm:px-4 lg:flex-row lg:items-stretch lg:gap-3"
              >
                <div className={AUDIT_CARD_LEFT_META_CLASS}>
                  <span className="text-xs font-bold break-words max-w-full">
                    {p.mes_letra
                      ? `${p.mes_letra} | ${p.nomenclador || ""}. ${
                          p.nombre_gira || ""
                        }`
                      : `${p.nomenclador || ""}. ${p.nombre_gira || ""}`}
                  </span>
                  <span className="text-[11px] opacity-80 max-w-full break-words">
                    {fechaDesde || "s/d"}{" "}
                    {fechaHasta && fechaHasta !== fechaDesde
                      ? `→ ${fechaHasta}`
                      : ""}
                    {p.zona ? ` · ${p.zona}` : ""}
                    {p.organico_convocado ? (
                      <>
                        {" · "}
                        <OrganicoConvocadoWithStrings
                          text={p.organico_convocado}
                          detail={p._stringsDetail}
                          organicoMap={p.organico_convocado_map}
                          className="text-[11px]"
                        />
                      </>
                    ) : null}
                  </span>
                  <ConvocacionFuentesResumen
                    sources={p._convocacionSources}
                    ensambleLabels={p._ensambleLabels}
                  />
                  <InstrumentationGapChips
                    required={required}
                    convoked={convokedAll}
                  />
                </div>

                <div className="flex w-full min-w-0 flex-col gap-2 lg:flex-1 lg:flex-row lg:items-stretch lg:gap-3">
                  <div className="w-full min-w-0 border border-slate-200 rounded-lg overflow-x-auto overscroll-x-contain bg-slate-50/60 -mx-0 touch-pan-x">
                    <table
                      className="w-full table-fixed border-collapse text-[10px]"
                      style={{ minWidth: AUDIT_SUMMARY_TABLE_MIN_PX }}
                    >
                      <thead>
                        <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                          <th
                            className={`${AUDIT_SUMMARY_ROW_LABEL_TH} bg-slate-100 text-slate-600 font-semibold`}
                          >
                            Resumen
                          </th>
                          {AUDIT_SUMMARY_COLUMNS.map((col) => (
                            <th
                              key={col.id}
                              className={`${AUDIT_SUMMARY_INST_TH_TD} font-semibold text-slate-600 ${
                                col.id === "Str" ? "min-w-[4.5rem] max-w-none w-auto" : ""
                              }`}
                            >
                              {col.id === "Str" && p._stringsDetail ? (
                                <span className="inline-flex flex-col items-center gap-0 leading-tight">
                                  <span>Str</span>
                                  <StringsCompositionMark
                                    detail={p._stringsDetail}
                                    className="text-[7px] font-semibold text-slate-500 normal-case"
                                  />
                                </span>
                              ) : (
                                col.label
                              )}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="bg-slate-50">
                          <td className={`${AUDIT_SUMMARY_ROW_LABEL_TH} bg-slate-50`}>
                            Conv
                          </td>
                          {AUDIT_SUMMARY_COLUMNS.map((col) => {
                            if (col.id === "Str") {
                              return (
                                <td
                                  key={col.id}
                                  className={`${AUDIT_SUMMARY_INST_TH_TD} font-mono text-slate-300`}
                                  title="Cuerdas no entran en Conv; las plazas creadas se ven en Vacantes"
                                >
                                  ·
                                </td>
                              );
                            }
                            const convVal =
                              col.id === "Perc"
                                ? convokedPercTotal
                                : convokedAll[col.id] || 0;
                            const reqVal =
                              col.id === "Perc"
                                ? requiredPercTotal
                                : required[col.id] || 0;
                            const highlight = convVal > reqVal;
                            const namesList =
                              col.id === "Perc"
                                ? [
                                    ...(convokedNamesByColumn.Tim || []),
                                    ...(convokedNamesByColumn.Perc || []),
                                  ]
                                : convokedNamesByColumn[col.id] || [];
                            const tooltipText =
                              namesList.length > 0
                                ? namesList.join("\n")
                                : null;

                            const mismatchStyle = p.organico_revisado
                              ? "bg-blue-100 text-blue-700 border border-blue-300 font-bold rounded"
                              : "bg-orange-500 text-white font-bold rounded";
                            return (
                              <td
                                key={col.id}
                                title={tooltipText ?? undefined}
                                className={`${AUDIT_SUMMARY_INST_TH_TD} font-mono`}
                              >
                                {highlight ? (
                                  <button
                                    type="button"
                                    className={`min-w-[1.5rem] px-1 py-0.5 font-mono ${mismatchStyle} hover:brightness-95 cursor-pointer`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setExcessModal({ program: p, colId: col.id });
                                    }}
                                    title="Ver músicos y marcar ausente"
                                  >
                                    {convVal}
                                  </button>
                                ) : (
                                  <span className="text-slate-800 cursor-default">
                                    {convVal}
                                  </span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                        <tr className="bg-white">
                          <td className={`${AUDIT_SUMMARY_ROW_LABEL_TH} bg-white`}>
                            Req Max
                          </td>
                          {AUDIT_SUMMARY_COLUMNS.map((col) => {
                            if (col.id === "Str") {
                              return (
                                <td
                                  key={col.id}
                                  className={`${AUDIT_SUMMARY_INST_TH_TD} font-mono text-slate-300`}
                                >
                                  ·
                                </td>
                              );
                            }
                            const convVal =
                              col.id === "Perc"
                                ? convokedPercTotal
                                : convokedAll[col.id] || 0;
                            const reqVal =
                              col.id === "Perc"
                                ? requiredPercTotal
                                : required[col.id] || 0;
                            const highlightDeficit = reqVal > convVal;
                            const highlightOmitted =
                              !highlightDeficit && !!requiredOmitted[col.id];
                            const highlightConsolidated =
                              !highlightDeficit &&
                              !highlightOmitted &&
                              reqVal === convVal &&
                              reqVal > 0 &&
                              requiredConsolidated[col.id];
                            const reqMismatchStyle = p.organico_revisado
                              ? "bg-blue-100 text-blue-700 border border-blue-300 font-bold rounded"
                              : "bg-orange-500 text-white font-bold rounded";
                            const reqOmittedStyle =
                              "bg-sky-200 text-sky-800 font-bold rounded";
                            const reqConsolidatedStyle =
                              "bg-violet-200 text-violet-900 font-bold rounded";

                            return (
                              <td
                                key={col.id}
                                className={`${AUDIT_SUMMARY_INST_TH_TD} font-mono ${
                                  highlightDeficit
                                    ? reqMismatchStyle
                                    : highlightOmitted
                                      ? reqOmittedStyle
                                      : highlightConsolidated
                                        ? reqConsolidatedStyle
                                        : "text-slate-800"
                                }`}
                                title={
                                  highlightOmitted
                                    ? "Requerido reducido por partes omitidas"
                                    : undefined
                                }
                              >
                                {reqVal}
                              </td>
                            );
                          })}
                        </tr>
                        <tr className="bg-slate-50">
                          <td className={`${AUDIT_SUMMARY_ROW_LABEL_TH} bg-slate-50`}>
                            Sug.
                          </td>
                          {AUDIT_SUMMARY_COLUMNS.map((col) => {
                            if (col.id === "Str") {
                              return (
                                <td
                                  key={col.id}
                                  className={`${AUDIT_SUMMARY_INST_TH_TD} font-mono text-slate-300`}
                                >
                                  ·
                                </td>
                              );
                            }
                            let delta;
                            if (col.id === "Perc") {
                              delta = requiredPercTotal - convokedPercTotal;
                            } else {
                              delta =
                                (required[col.id] || 0) -
                                (convokedAll[col.id] || 0);
                            }
                            const label =
                              delta > 0
                                ? `+${delta}`
                                : delta < 0
                                ? `${delta}`
                                : "·";
                            const isActive = delta > 0 && col.id !== "Str";
                            return (
                              <td
                                key={col.id}
                                className={`${AUDIT_SUMMARY_INST_TH_TD} font-mono`}
                              >
                                <span
                                  className={
                                    isActive
                                      ? "font-semibold text-orange-700"
                                      : "text-slate-300"
                                  }
                                >
                                  {label}
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                        <tr className="bg-white">
                          <td className={`${AUDIT_SUMMARY_ROW_LABEL_TH} bg-white`}>
                            Vacantes
                          </td>
                          {AUDIT_SUMMARY_COLUMNS.map((col) => {
                            const v =
                              col.id === "Perc"
                                ? (vacants.Tim || 0) + (vacants.Perc || 0)
                                : vacants[col.id] || 0;
                            const namesList =
                              col.id === "Perc"
                                ? [
                                    ...(vacantNamesByColumn.Tim || []),
                                    ...(vacantNamesByColumn.Perc || []),
                                  ]
                                : vacantNamesByColumn[col.id] || [];
                            const tooltipText =
                              namesList.length > 0
                                ? namesList.join("\n")
                                : undefined;
                            return (
                              <td
                                key={col.id}
                                title={tooltipText}
                                className={`${AUDIT_SUMMARY_INST_TH_TD} font-mono ${
                                  v > 0
                                    ? "bg-amber-200 text-black font-semibold rounded"
                                    : "text-slate-300"
                                }`}
                              >
                                {v > 0 ? v : "·"}
                              </td>
                            );
                          })}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className={AUDIT_CARD_ACTIONS_CLASS}>
                    <button
                      type="button"
                      disabled={
                        autoVacanciesTotal <= 0 || generatingVacForId === p.id
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        handleGenerateAutoVacancies(p);
                      }}
                      className="text-[9px] font-bold uppercase px-2 py-1 rounded-md border border-current opacity-85 hover:opacity-100 disabled:opacity-35 disabled:cursor-not-allowed leading-tight text-center max-w-[8.5rem] flex items-center justify-center gap-1"
                      title="Crea vacantes (integrantes simulación) según faltantes vs. requerido máximo. Requiere al menos una localidad en la gira."
                    >
                      {generatingVacForId === p.id ? (
                        <>
                          <IconLoader size={12} className="animate-spin shrink-0" />
                          Generando…
                        </>
                      ) : (
                        <>
                          <IconUserPlus size={12} className="shrink-0" />
                          Vacantes auto
                        </>
                      )}
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={
                          refreshingOrganicoId === p.id || !!organicoBatch
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRefreshOrganico(p);
                        }}
                        className="p-2 rounded-lg border border-current opacity-70 hover:opacity-100 transition-opacity disabled:opacity-40"
                        title="Recalcular el orgánico convocado de este programa"
                      >
                        {refreshingOrganicoId === p.id ? (
                          <IconLoader size={16} className="animate-spin" />
                        ) : (
                          <IconRefresh size={16} />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigateToRoster(p.id);
                        }}
                        className="p-2 rounded-lg border border-current opacity-70 hover:opacity-100 transition-opacity"
                        title="Ir a Nómina / Staff"
                      >
                        <IconUsers size={16} />
                      </button>
                      <IconChevronDown
                        size={16}
                        className={`opacity-70 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </button>

              {isOpen && (
                <>
                  <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/50">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[10px] font-bold uppercase text-slate-500">
                        Validación de Orgánico
                      </span>
                      {p.organico_revisado && (
                        <IconCheckCircle
                          size={14}
                          className="text-blue-600 shrink-0"
                          title="Todos los bloques validados"
                        />
                      )}
                      {p.organico_comentario && (
                        <span
                          className="text-blue-600 cursor-help"
                          title={p.organico_comentario}
                        >
                          <IconInfo size={14} />
                        </span>
                      )}
                    </div>
                    <div className="flex flex-col gap-3">
                      {(p._blocks || []).map((block) => (
                        <div
                          key={block.id}
                          className="flex flex-col sm:flex-row gap-3"
                        >
                          <label className="flex items-center gap-2 cursor-pointer sm:min-w-[16rem]">
                            <input
                              type="checkbox"
                              checked={!!block.organico_revisado}
                              onChange={(e) =>
                                saveOrganicoValidation(block.id, p.id, {
                                  organico_revisado: e.target.checked,
                                  organico_comentario:
                                    block.organico_comentario ?? null,
                                })
                              }
                              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            <span className="text-xs font-medium text-slate-700">
                              {(p._blocks || []).length > 1
                                ? `${block.nombre || "Bloque"}: revisado`
                                : "Orgánico revisado (adaptación validada)"}
                            </span>
                          </label>
                          <div className="flex-1 min-w-0">
                            <textarea
                              placeholder="Comentario sobre adaptaciones artísticas (opcional)"
                              value={block.organico_comentario ?? ""}
                              onChange={(e) =>
                                saveOrganicoValidation(block.id, p.id, {
                                  organico_revisado:
                                    block.organico_revisado ?? false,
                                  organico_comentario:
                                    e.target.value.trim() || null,
                                })
                              }
                              className="w-full text-xs border border-slate-300 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                              rows={2}
                            />
                          </div>
                        </div>
                      ))}
                      {(p._blocks || []).length === 0 && (
                        <p className="text-xs text-slate-500">
                          No hay bloques de repertorio para validar.
                        </p>
                      )}
                    </div>
                  </div>
                  <ProgramWorksTable
                    program={p}
                    visibleColumns={AUDIT_GRID_COLUMNS}
                    convokedAll={convokedAll}
                    requiredPercTotal={requiredPercTotal}
                    convokedPercTotal={convokedPercTotal}
                    onOpenWorkForm={openWorkForm}
                  />
                </>
              )}
            </div>
          );
        })}
      </div>

      {workFormOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-1.5 sm:p-2">
          <div className="relative my-4 flex w-full max-w-4xl flex-col rounded-xl border border-slate-200 bg-white shadow-xl sm:my-6 max-h-[92vh]">
            <div className="flex items-center justify-between shrink-0 px-3 py-2.5 border-b border-slate-200 bg-slate-50 rounded-t-xl">
              <h3 className="text-sm font-bold text-slate-700">
                {workFormInitialData?.id ? "Editar obra" : "Nueva obra"}
              </h3>
              <button
                type="button"
                onClick={closeWorkForm}
                className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
                aria-label="Cerrar"
              >
                <IconX size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2 sm:p-3 min-h-0 w-full">
              <WorkForm
                key={`workform-audit-${workFormInitialData?.id ?? "new"}`}
                supabase={supabase}
                formData={workFormInitialData}
                setFormData={(fn) => {
                  if (typeof fn === "function")
                    setWorkFormInitialData((prev) => fn(prev));
                }}
                onSave={(savedId, shouldClose) => {
                  if (shouldClose !== false) closeWorkForm();
                }}
                onCancel={closeWorkForm}
                isNew={!workFormInitialData?.id}
                catalogoInstrumentos={[]}
                context="archive"
              />
            </div>
          </div>
        </div>
      )}

      {excessModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40 p-4"
            onClick={() => setExcessModal(null)}
            role="presentation"
          >
            <div
              className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-sm p-4"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="audit-excess-title"
            >
              <div className="flex justify-between items-start gap-2 mb-2">
                <h4
                  id="audit-excess-title"
                  className="text-sm font-bold text-slate-800"
                >
                  Convocados:{" "}
                  {INSTRUMENT_COLUMNS.find((c) => c.id === excessModal.colId)
                    ?.label || excessModal.colId}
                </h4>
                <button
                  type="button"
                  onClick={() => setExcessModal(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
                  aria-label="Cerrar"
                >
                  <IconX size={18} />
                </button>
              </div>
              <p className="text-[11px] text-slate-500 mb-3">
                Ausente abre el mismo modal de motivo de baja que Nómina
                (cobertura / R / L). Si la convocatoria inicial ya se envió y
                las notificaciones están activas, el aviso queda en cola.
              </p>
              {(() => {
                const mus = getMusiciansForExcessColumn(
                  excessModal.program._roster || [],
                  excessModal.colId,
                );
                if (mus.length === 0) {
                  return (
                    <p className="text-xs text-slate-600">
                      No hay músicos confirmados en esta columna (el exceso
                      puede deberse a vacantes simuladas u otra clasificación).
                    </p>
                  );
                }
                return (
                  <ul className="space-y-2 max-h-64 overflow-y-auto">
                    {mus.map((m) => (
                      <li
                        key={m.id}
                        className="flex items-center justify-between gap-2 text-xs border border-slate-100 rounded-lg px-2 py-1.5"
                      >
                        <span className="truncate min-w-0">
                          {m.nombre_completo ||
                            `${m.apellido || ""}, ${m.nombre || ""}`.trim()}
                        </span>
                        <button
                          type="button"
                          disabled={!canEditRoster || !!pendingBaja}
                          className="shrink-0 text-[10px] font-bold uppercase text-red-700 border border-red-200 rounded px-2 py-0.5 hover:bg-red-50 disabled:opacity-50"
                          onClick={() =>
                            requestAusenteFromAudit(excessModal.program, m)
                          }
                        >
                          Ausente
                        </button>
                      </li>
                    ))}
                  </ul>
                );
              })()}
            </div>
          </div>,
          document.body,
        )}

      <RosterBajaModal
        pendingBaja={pendingBaja}
        canNotify={pendingBajaCanNotify}
        notificationsReady={pendingBajaNotificationsReady}
        isEditor={canEditRoster}
        onClose={cancelBajaFromAudit}
        onConfirm={confirmBajaFromAudit}
        supabase={supabase}
        rosterIds={(pendingBaja?.program?._roster || []).map((m) => m.id)}
      />

      {pendingNotifications.length > 0 && (
        <NotificationQueuePanel
          ref={notificationQueueRef}
          pendingTasks={pendingNotifications}
          onFlush={() => setPendingNotifications([])}
          onCancelAll={() => setPendingNotifications([])}
          onRemoveTask={(id) =>
            setPendingNotifications((prev) => prev.filter((t) => t.id !== id))
          }
          supabase={supabase}
          gira={{
            nombre_gira: "",
            nomenclador: "",
            fecha_desde: "",
            fecha_hasta: "",
            zona: "",
          }}
          linkRepertorio=""
        />
      )}
      </>
      )}
    </div>
  );
}

