import React, {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import {
  fetchAsistenciaMatrixBaseData,
  resolveGiraRosterForMatrix,
  TIPOS_PROGRAMA_ASISTENCIA_MATRIZ,
} from "../../services/giraService";
import {
  ASISTENCIA_MATRIX_SUMMARY_HEADER_TITLE,
  buildAsistenciaMatrixEnsambleAggregateRows,
  buildAsistenciaMatrixRowGroups,
  buildAsistenciaMatrixSummaryValues,
  computeAsistenciaMatrixEnsambleTotals,
  computeAsistenciaMatrixRowTotals,
  countMatrixRosterCounted,
  downloadAsistenciaMatrixExcel,
  downloadAsistenciaMatrixPdf,
  getAsistenciaMatrixCellMark,
  getAsistenciaMatrixSummaryHeadLabels,
} from "../../utils/asistenciaMatrixExport";
import {
  buildMatrixIntegranteInstrumentDisplay,
  compareInstrumentIds,
  getProgramStyle,
} from "../../utils/giraUtils";
import { integranteKey } from "../../utils/integranteIds";
import DateInput from "../../components/ui/DateInput";
import {
  IconChevronDown,
  IconDownload,
  IconHistory,
  IconMapPin,
} from "../../components/ui/Icons";
import {
  CONVOCATORIA_ENSAMBLE_VIEW_MODES,
  CONVOCATORIA_VIEW_SECTION_TITLES,
  filterEnsamblesForConvocatoriaView,
  groupRegionalEnsamblesByRegion,
} from "../../utils/convocatoriaEnsambleViews";

function createEmptySelectionByMode() {
  return {
    ensambles: new Set(),
    cameratas: new Set(),
    regiones: new Set(),
  };
}

const normalizeFamily = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const isProductionFamily = (value) => normalizeFamily(value) === "produccion";

function formatProgramDateRangeCompact(start, end) {
  if (!start) return null;
  try {
    const d1 = parseISO(start);
    const d2 = end ? parseISO(end) : d1;
    return {
      d1: format(d1, "dd"),
      m1: format(d1, "MMM", { locale: es }).toUpperCase(),
      d2: format(d2, "dd"),
      m2: format(d2, "MMM", { locale: es }).toUpperCase(),
    };
  } catch {
    return null;
  }
}

function getProgramStyleToken(colorClasses, regex, fallback) {
  return String(colorClasses || "").match(regex)?.[0] || fallback;
}

function buildConvocatoriaChips(girasFuentes = [], ensambleMap) {
  const inclusions = [];
  const exclusions = [];
  for (const s of girasFuentes) {
    if (s.tipo === "FAMILIA" && isProductionFamily(s.valor_texto)) continue;
    const isEnsembleRef =
      s.tipo === "ENSAMBLE" || s.tipo === "EXCL_ENSAMBLE";
    let label = isEnsembleRef
      ? ensambleMap.get(String(s.valor_id)) ||
        `Ensamble ${s.valor_id ?? ""}`
      : s.valor_texto;
    if (label == null || String(label).trim() === "") {
      label = isEnsembleRef ? `Ensamble ${s.valor_id ?? ""}` : "—";
    }
    const excluded = s.tipo === "EXCL_ENSAMBLE";
    const chip = (
      <span
        key={s.id ?? `${s.tipo}-${s.valor_id}-${s.valor_texto}`}
        className={`rounded border border-current bg-white/60 px-1 py-px text-[10px] leading-tight ${
          excluded
            ? "line-through opacity-50 text-slate-600"
            : "font-medium opacity-90"
        }`}
      >
        {label}
      </span>
    );
    if (excluded) exclusions.push(chip);
    else inclusions.push(chip);
  }
  return { inclusions, exclusions };
}

function isoDay(value) {
  if (value == null || value === "") return "";
  const match = String(value).trim().match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : "";
}

/** Cortes del filtro de Convocatorias para el año calendario en curso. */
export function convocatoriaYearDateBounds(now = new Date()) {
  const year = now.getFullYear();
  return {
    year,
    today: format(now, "yyyy-MM-dd"),
    yearStart: `${year}-01-01`,
    yearEnd: `${year}-12-31`,
  };
}

function filterProgramasForMatrix(
  programas,
  { selectedTypes, fechaDesde, fechaHasta },
) {
  const from = isoDay(fechaDesde);
  const to = isoDay(fechaHasta);
  return programas.filter((p) => {
    const tipo = p.tipo;
    if (!tipo || !selectedTypes.has(tipo)) return false;
    const fd = isoDay(p.fecha_desde);
    if (!fd) return false;
    if (from && fd < from) return false;
    if (to && fd > to) return false;
    return true;
  });
}

function sortIntegrantesByInstrument(integrantes) {
  return [...integrantes].sort((a, b) => {
    const cmp = compareInstrumentIds(a.id_instr, b.id_instr);
    if (cmp !== 0) return cmp;
    const na = `${a.apellido || ""} ${a.nombre || ""}`.trim();
    const nb = `${b.apellido || ""} ${b.nombre || ""}`.trim();
    return na.localeCompare(nb, "es");
  });
}

/** Mayor cantidad de servicios primero; empate: instrumento y luego apellido. */
function compareByServiciosDesc(totalA, totalB, a, b) {
  if (totalA !== totalB) return totalB - totalA;
  const cmp = compareInstrumentIds(a.id_instr, b.id_instr);
  if (cmp !== 0) return cmp;
  const na = `${a.apellido || ""} ${a.nombre || ""}`.trim();
  const nb = `${b.apellido || ""} ${b.nombre || ""}`.trim();
  return na.localeCompare(nb, "es");
}

/** Tooltip en portal (fixed) para no quedar recortado por overflow del scroll del panel. */
function ProgramaHeaderTooltip({
  label,
  programa,
  ensambleMap,
  onRepertoire,
  scrollContainerRef,
}) {
  const [open, setOpen] = useState(false);
  const btnRef = useRef(null);
  const popRef = useRef(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  const baseStyle = getProgramStyle(programa.tipo);
  const typeColorClass = getProgramStyleToken(
    baseStyle.color,
    /text-[\w-]+-\d+/,
    "text-slate-700",
  );
  const borderColorClass = getProgramStyleToken(
    baseStyle.color,
    /border-[\w-]+-\d+/,
    "border-slate-300",
  );
  const dateInfo = formatProgramDateRangeCompact(
    programa.fecha_desde,
    programa.fecha_hasta,
  );
  const locs = programa.giras_localidades
    ?.map((l) => l.localidades?.localidad)
    .filter(Boolean)
    .join(", ");
  const { inclusions, exclusions } = buildConvocatoriaChips(
    programa.giras_fuentes,
    ensambleMap,
  );

  const updatePos = useCallback(() => {
    if (!btnRef.current) return;
    const r = btnRef.current.getBoundingClientRect();
    const maxW = 240;
    const left = Math.min(
      Math.max(r.left + r.width / 2, maxW / 2 + 8),
      window.innerWidth - maxW / 2 - 8,
    );
    setPos({ top: r.bottom + 8, left });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updatePos();
  }, [open, updatePos]);

  useEffect(() => {
    if (!open) return;
    const onResize = () => updatePos();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open, updatePos]);

  useEffect(() => {
    if (!open) return;
    const el = scrollContainerRef?.current;
    const close = () => setOpen(false);
    el?.addEventListener("scroll", close, { passive: true });
    window.addEventListener("scroll", close, { passive: true, capture: true });
    return () => {
      el?.removeEventListener("scroll", close);
      window.removeEventListener("scroll", close, { capture: true });
    };
  }, [open, scrollContainerRef]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (btnRef.current?.contains(e.target)) return;
      if (popRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        ref={btnRef}
        onClick={() => setOpen((o) => !o)}
        className="max-w-[5rem] whitespace-normal break-words text-left text-[10px] font-semibold leading-tight text-slate-700 underline decoration-slate-300 decoration-dotted underline-offset-2 hover:text-indigo-700 dark:text-slate-200 dark:hover:text-indigo-300"
      >
        {label}
      </button>
      {open &&
        createPortal(
          <div
            ref={popRef}
            style={{
              position: "fixed",
              top: pos.top,
              left: pos.left,
              transform: "translateX(-50%)",
            }}
            className={`z-[110] w-[15rem] overflow-hidden rounded-xl border text-left shadow-xl ${baseStyle.color} ${borderColorClass}`}
          >
            <div className="flex flex-col gap-1 p-2.5">
              <div className="flex items-center gap-1.5 truncate text-[10px] font-bold uppercase tracking-wide">
                <span className={typeColorClass}>{programa.tipo || "—"}</span>
                {programa.zona ? (
                  <>
                    <span className="opacity-30">|</span>
                    <span className="opacity-60">{programa.zona}</span>
                  </>
                ) : null}
              </div>
              <div className="flex items-center gap-1.5 truncate text-[9px] font-bold uppercase tracking-wide opacity-60">
                {programa.nomenclador ? (
                  <span className={`truncate ${typeColorClass}`}>
                    {programa.nomenclador}
                  </span>
                ) : null}
                {programa.mes_letra ? (
                  <>
                    {programa.nomenclador ? (
                      <span className="opacity-30">|</span>
                    ) : null}
                    <span className={typeColorClass}>{programa.mes_letra}</span>
                  </>
                ) : null}
              </div>

              {dateInfo ? (
                <div className="flex items-baseline justify-center gap-1.5 py-0.5">
                  <div className="text-center">
                    <span
                      className={`text-xl font-black leading-none ${typeColorClass}`}
                    >
                      {dateInfo.d1}
                    </span>
                    {dateInfo.m1 !== dateInfo.m2 ? (
                      <span className="ml-0.5 text-[9px] font-bold opacity-70">
                        {dateInfo.m1}
                      </span>
                    ) : null}
                  </div>
                  <div className="h-px w-3 self-center bg-current opacity-30" />
                  <div className="text-center">
                    <span
                      className={`text-xl font-black leading-none ${typeColorClass}`}
                    >
                      {dateInfo.d2}
                    </span>
                    <span className="ml-0.5 text-[11px] font-bold opacity-70">
                      {dateInfo.m2}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="py-0.5 text-center text-[10px] italic opacity-40">
                  Sin fecha
                </div>
              )}

              {locs ? (
                <div className="flex items-center justify-center gap-1 truncate text-[10px] opacity-60">
                  <IconMapPin size={11} className="shrink-0" />
                  <span className="truncate">{locs}</span>
                </div>
              ) : null}

              {programa.nombre_gira || programa.subtitulo ? (
                <div className="border-t border-black/5 pt-1.5 text-center">
                  {programa.nombre_gira ? (
                    <div
                      className={`text-[11px] font-semibold leading-tight ${typeColorClass}`}
                    >
                      {programa.nombre_gira}
                    </div>
                  ) : null}
                  {programa.subtitulo ? (
                    <div className="mt-0.5 text-[10px] leading-snug opacity-70">
                      {programa.subtitulo}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {inclusions.length > 0 || exclusions.length > 0 ? (
                <div className="space-y-1 border-t border-black/5 pt-1.5">
                  {inclusions.length > 0 ? (
                    <div className="flex items-start gap-1.5">
                      <span className="w-14 shrink-0 pt-0.5 text-[9px] font-bold uppercase opacity-60">
                        Conv.
                      </span>
                      <div className="flex min-w-0 flex-1 flex-wrap gap-0.5">
                        {inclusions}
                      </div>
                    </div>
                  ) : null}
                  {exclusions.length > 0 ? (
                    <div className="flex items-start gap-1.5">
                      <span className="w-14 shrink-0 pt-0.5 text-[9px] font-bold uppercase opacity-60">
                        Excl.
                      </span>
                      <div className="flex min-w-0 flex-1 flex-wrap gap-0.5">
                        {exclusions}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <button
                type="button"
                className="mt-0.5 w-full rounded-md border border-black/10 bg-white/70 py-1 text-center text-[10px] font-semibold text-indigo-700 transition-colors hover:bg-white dark:text-indigo-300"
                onClick={() => {
                  onRepertoire(programa.id);
                  setOpen(false);
                }}
              >
                Ir al repertorio
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

export default function AsistenciaMatrixReport({ supabase }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [programas, setProgramas] = useState([]);
  const [integrantes, setIntegrantes] = useState([]);
  const [ensambles, setEnsambles] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [instrumentCatalog, setInstrumentCatalog] = useState([]);
  const [giraInstrumentOverrideMap, setGiraInstrumentOverrideMap] = useState(
    () => new Map(),
  );

  const [selectedTypes, setSelectedTypes] = useState(
    () => new Set(["Sinfónico", "Camerata Filarmónica"]),
  );
  const [fechaDesde, setFechaDesde] = useState(
    () => convocatoriaYearDateBounds().today,
  );
  const [fechaHasta, setFechaHasta] = useState(
    () => convocatoriaYearDateBounds().yearEnd,
  );
  const [groupByEnsambles, setGroupByEnsambles] = useState(false);
  const [sortByServicios, setSortByServicios] = useState(false);
  const [selectedIntegranteIdsByMode, setSelectedIntegranteIdsByMode] = useState(
    createEmptySelectionByMode,
  );
  const [openEnsambles, setOpenEnsambles] = useState(() => new Set());
  const [ensambleViewMode, setEnsambleViewMode] = useState("ensambles");
  const [openRegions, setOpenRegions] = useState(() => new Set());

  const [rosterByGiraId, setRosterByGiraId] = useState({});
  const [rosterLoading, setRosterLoading] = useState(false);
  /** En móvil el árbol de ensambles arranca cerrado para dejar altura a la matriz. */
  const [filtersOpen, setFiltersOpen] = useState(false);

  const ensambleCheckboxRefs = useRef({});
  const regionCheckboxRefs = useRef({});
  const tableScrollRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setLoadError(null);
      const {
        programas: p,
        integrantes: i,
        ensambles: e,
        memberships: m,
        instrumentCatalog: catalog,
        giraInstrumentOverrideMap: overrideMap,
        error,
      } = await fetchAsistenciaMatrixBaseData(supabase);
      if (cancelled) return;
      if (error) {
        setLoadError(error.message || "Error al cargar datos");
        setLoading(false);
        return;
      }
      setProgramas(p);
      setIntegrantes(i);
      setEnsambles(e);
      setMemberships(m);
      setInstrumentCatalog(catalog || []);
      setGiraInstrumentOverrideMap(overrideMap || new Map());
      setSelectedIntegranteIdsByMode(createEmptySelectionByMode());
      setOpenEnsambles(new Set());
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [supabase]);

  const membershipsByEnsamble = useMemo(() => {
    const map = new Map();
    for (const row of memberships) {
      const eid = Number(row.id_ensamble);
      const iid = integranteKey(row.id_integrante);
      if (!iid) continue;
      if (!map.has(eid)) map.set(eid, []);
      map.get(eid).push(iid);
    }
    return map;
  }, [memberships]);

  const visibleEnsamblesForView = useMemo(
    () => filterEnsamblesForConvocatoriaView(ensambles, ensambleViewMode),
    [ensambles, ensambleViewMode],
  );

  const regionGroups = useMemo(() => {
    if (ensambleViewMode !== "regiones") return [];
    return groupRegionalEnsamblesByRegion(ensambles)
      .map((group) => ({
        ...group,
        ensambles: group.ensambles.filter((en) => {
          const memberIds = membershipsByEnsamble.get(Number(en.id)) || [];
          return memberIds.length > 0;
        }),
      }))
      .filter((group) => group.ensambles.length > 0);
  }, [ensambles, ensambleViewMode, membershipsByEnsamble]);

  const visibleIntegranteIdsForView = useMemo(() => {
    const ids = new Set();
    for (const en of visibleEnsamblesForView) {
      const memberIds = membershipsByEnsamble.get(Number(en.id)) || [];
      if (memberIds.length === 0) continue;
      memberIds.forEach((id) => ids.add(id));
    }
    return ids;
  }, [visibleEnsamblesForView, membershipsByEnsamble]);

  const selectedIntegranteIds = useMemo(
    () => selectedIntegranteIdsByMode[ensambleViewMode] ?? new Set(),
    [selectedIntegranteIdsByMode, ensambleViewMode],
  );

  /** Solo ensambles regionales: la matriz no agrupa por cameratas en vista Ensambles/Regiones. */
  const ensamblesForGrouping = useMemo(
    () => filterEnsamblesForConvocatoriaView(ensambles, "ensambles"),
    [ensambles],
  );

  const ensambleMap = useMemo(() => {
    const map = new Map();
    for (const e of ensambles) map.set(String(e.id), e.ensamble);
    return map;
  }, [ensambles]);

  const integranteById = useMemo(() => {
    const m = new Map();
    for (const it of integrantes) m.set(integranteKey(it.id), it);
    return m;
  }, [integrantes]);

  const integrantesInMatrix = useMemo(() => {
    const ids = new Set(
      memberships.map((x) => integranteKey(x.id_integrante)).filter(Boolean),
    );
    return sortIntegrantesByInstrument(
      integrantes.filter((it) => ids.has(integranteKey(it.id))),
    );
  }, [integrantes, memberships]);

  const yearBounds = useMemo(() => convocatoriaYearDateBounds(), []);
  const todoElAno = fechaDesde === yearBounds.yearStart;

  const handleTodoElAnoChange = useCallback(
    (checked) => {
      setFechaDesde(checked ? yearBounds.yearStart : yearBounds.today);
    },
    [yearBounds.today, yearBounds.yearStart],
  );

  const handleFechaDesdeChange = useCallback((value) => {
    setFechaDesde(value || "");
  }, []);

  const filteredProgramas = useMemo(
    () =>
      filterProgramasForMatrix(programas, {
        selectedTypes,
        fechaDesde,
        fechaHasta,
      }),
    [programas, selectedTypes, fechaDesde, fechaHasta],
  );

  useEffect(() => {
    let cancelled = false;
    const giras = filteredProgramas;
    if (!giras.length || !supabase) {
      setRosterByGiraId({});
      setRosterLoading(false);
      return;
    }
    if (selectedIntegranteIds.size === 0) {
      setRosterByGiraId({});
      setRosterLoading(false);
      return;
    }
    (async () => {
      setRosterLoading(true);
      const entries = await Promise.all(
        giras.map(async (g) => {
          const {
            countedIds,
            preAltaIds,
            reemplazoIds,
            licenciaIds,
            coberturaAusenteIds,
            coberturaCubreIds,
          } = await resolveGiraRosterForMatrix(supabase, g.id);
          return [
            g.id,
            {
              counted: countedIds,
              preAlta: preAltaIds,
              reemplazo: reemplazoIds,
              licencia: licenciaIds,
              coberturaAusente: coberturaAusenteIds,
              coberturaCubre: coberturaCubreIds,
            },
          ];
        }),
      );
      if (cancelled) return;
      setRosterByGiraId(Object.fromEntries(entries));
      setRosterLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [filteredProgramas, supabase, selectedIntegranteIds]);

  const visibleRows = useMemo(
    () =>
      integrantesInMatrix.filter((it) =>
        selectedIntegranteIds.has(integranteKey(it.id)),
      ),
    [integrantesInMatrix, selectedIntegranteIds],
  );

  const visibleRowsEnriched = useMemo(
    () =>
      visibleRows.map((row) =>
        buildMatrixIntegranteInstrumentDisplay(
          row,
          filteredProgramas,
          rosterByGiraId,
          giraInstrumentOverrideMap,
          instrumentCatalog,
        ),
      ),
    [
      visibleRows,
      filteredProgramas,
      rosterByGiraId,
      giraInstrumentOverrideMap,
      instrumentCatalog,
    ],
  );

  const rowGroups = useMemo(() => {
    let groups;
    if (ensambleViewMode === "cameratas") {
      if (visibleRowsEnriched.length === 0) return [];
      groups = [
        {
          key: "cameratas",
          label: null,
          rows: visibleRowsEnriched,
        },
      ];
    } else {
      groups = buildAsistenciaMatrixRowGroups(
        visibleRowsEnriched,
        ensamblesForGrouping,
        membershipsByEnsamble,
        selectedIntegranteIds,
      );
    }
    if (!sortByServicios) return groups;
    const rows = groups.flatMap((group) => group.rows);
    if (rows.length === 0) return [];
    const totalById = new Map(
      rows.map((row) => [
        integranteKey(row.id),
        computeAsistenciaMatrixRowTotals(
          row.id,
          filteredProgramas,
          rosterByGiraId,
          selectedTypes,
        ).total,
      ]),
    );
    rows.sort((a, b) =>
      compareByServiciosDesc(
        totalById.get(integranteKey(a.id)) ?? 0,
        totalById.get(integranteKey(b.id)) ?? 0,
        a,
        b,
      ),
    );
    return [{ key: "por-servicios", label: null, rows }];
  }, [
    ensambleViewMode,
    visibleRowsEnriched,
    ensamblesForGrouping,
    membershipsByEnsamble,
    selectedIntegranteIds,
    sortByServicios,
    filteredProgramas,
    rosterByGiraId,
    selectedTypes,
  ]);

  const ensambleAggregateRows = useMemo(() => {
    let rows;
    if (ensambleViewMode === "cameratas") {
      const memberIds = visibleRowsEnriched
        .map((row) => integranteKey(row.id))
        .filter(Boolean);
      if (memberIds.length === 0) return [];
      rows = [
        {
          key: "cameratas",
          label: "Cameratas",
          visibleMemberIds: memberIds,
        },
      ];
    } else {
      rows = buildAsistenciaMatrixEnsambleAggregateRows(
        visibleRowsEnriched,
        ensamblesForGrouping,
        membershipsByEnsamble,
      );
    }
    if (!sortByServicios || rows.length < 2) return rows;
    const totalByKey = new Map(
      rows.map((row) => [
        row.key,
        computeAsistenciaMatrixEnsambleTotals(
          row.visibleMemberIds,
          filteredProgramas,
          rosterByGiraId,
          selectedTypes,
        ).total,
      ]),
    );
    return [...rows].sort((a, b) => {
      const diff = (totalByKey.get(b.key) ?? 0) - (totalByKey.get(a.key) ?? 0);
      if (diff !== 0) return diff;
      return (a.label || "").localeCompare(b.label || "", "es");
    });
  }, [
    ensambleViewMode,
    visibleRowsEnriched,
    ensamblesForGrouping,
    membershipsByEnsamble,
    sortByServicios,
    filteredProgramas,
    rosterByGiraId,
    selectedTypes,
  ]);

  const summaryHeadLabels = useMemo(
    () => getAsistenciaMatrixSummaryHeadLabels(selectedTypes),
    [selectedTypes],
  );

  const toggleType = useCallback((tipo) => {
    setSelectedTypes((prev) => {
      const next = new Set(prev);
      if (next.has(tipo)) next.delete(tipo);
      else next.add(tipo);
      return next;
    });
  }, []);

  const patchSelectionForMode = useCallback(
    (updater) => {
      setSelectedIntegranteIdsByMode((prev) => {
        const current = new Set(prev[ensambleViewMode] || []);
        const next = updater(current);
        return { ...prev, [ensambleViewMode]: next };
      });
    },
    [ensambleViewMode],
  );

  const toggleIntegrante = useCallback(
    (id) => {
      const n = integranteKey(id);
      if (!n) return;
      patchSelectionForMode((prev) => {
        const next = new Set(prev);
        if (next.has(n)) next.delete(n);
        else next.add(n);
        return next;
      });
    },
    [patchSelectionForMode],
  );

  const toggleEnsambleMembers = useCallback(
    (_ensambleId, memberIds) => {
      patchSelectionForMode((prev) => {
        const allSelected = memberIds.every((id) => prev.has(id));
        const next = new Set(prev);
        if (allSelected) {
          memberIds.forEach((id) => next.delete(id));
        } else {
          memberIds.forEach((id) => next.add(id));
        }
        return next;
      });
    },
    [patchSelectionForMode],
  );

  const toggleEnsambleOpen = useCallback((id) => {
    setOpenEnsambles((prev) => {
      const next = new Set(prev);
      const n = Number(id);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });
  }, []);

  const toggleRegionOpen = useCallback((key) => {
    setOpenRegions((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  useEffect(() => {
    const ensList =
      ensambleViewMode === "regiones"
        ? regionGroups.flatMap((g) => g.ensambles)
        : visibleEnsamblesForView;
    for (const en of ensList) {
      const eid = Number(en.id);
      const memberIds = membershipsByEnsamble.get(eid) || [];
      const ref = ensambleCheckboxRefs.current[eid];
      if (!ref) continue;
      const selected = memberIds.filter((id) =>
        selectedIntegranteIds.has(id),
      );
      ref.indeterminate =
        selected.length > 0 && selected.length < memberIds.length;
    }
  }, [
    ensambleViewMode,
    regionGroups,
    visibleEnsamblesForView,
    membershipsByEnsamble,
    selectedIntegranteIds,
  ]);

  useEffect(() => {
    if (ensambleViewMode !== "regiones") return;
    for (const group of regionGroups) {
      const allMemberIds = [];
      for (const en of group.ensambles) {
        const eid = Number(en.id);
        const memberIds = membershipsByEnsamble.get(eid) || [];
        allMemberIds.push(...memberIds);
      }
      const ref = regionCheckboxRefs.current[group.key];
      if (!ref || allMemberIds.length === 0) continue;
      const selected = allMemberIds.filter((id) =>
        selectedIntegranteIds.has(id),
      );
      ref.indeterminate =
        selected.length > 0 && selected.length < allMemberIds.length;
    }
  }, [
    ensambleViewMode,
    regionGroups,
    membershipsByEnsamble,
    selectedIntegranteIds,
  ]);

  const headerLabel = useCallback((g) => {
    const n = (g.nomenclador || "").trim();
    const m = (g.mes_letra || "").trim();
    if (n && m) return `${n} ${m}`;
    return n || m || `#${g.id}`;
  }, []);

  const goToRepertoire = (giraId) => {
    navigate(`/?tab=giras&view=REPERTOIRE&giraId=${giraId}`);
  };

  const selectAllIntegrantes = useCallback(() => {
    setSelectedIntegranteIdsByMode((prev) => ({
      ...prev,
      [ensambleViewMode]: new Set(visibleIntegranteIdsForView),
    }));
  }, [ensambleViewMode, visibleIntegranteIdsForView]);

  const clearAllIntegrantes = useCallback(() => {
    setSelectedIntegranteIdsByMode((prev) => ({
      ...prev,
      [ensambleViewMode]: new Set(),
    }));
  }, [ensambleViewMode]);

  const renderEnsambleNode = (en, { nested = false } = {}) => {
    const eid = Number(en.id);
    const memberIds = membershipsByEnsamble.get(eid) || [];
    if (memberIds.length === 0) return null;
    const open = openEnsambles.has(eid);
    const allOn = memberIds.every((id) => selectedIntegranteIds.has(id));
    const selectedCount = memberIds.filter((id) =>
      selectedIntegranteIds.has(id),
    ).length;
    return (
      <div
        key={eid}
        className={`overflow-hidden rounded-lg border border-slate-100 dark:border-slate-800 ${
          nested ? "ml-2" : ""
        }`}
      >
        <div className="flex items-center gap-1 bg-slate-50/80 px-1.5 py-1 dark:bg-slate-800/50">
          <button
            type="button"
            onClick={() => toggleEnsambleOpen(eid)}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-200"
            aria-expanded={open}
            aria-label={
              open
                ? `Contraer ${en.ensamble || eid}`
                : `Expandir ${en.ensamble || eid}`
            }
          >
            <IconChevronDown
              size={14}
              className={`shrink-0 transition-transform duration-200 ${
                open ? "rotate-0" : "-rotate-90"
              }`}
            />
          </button>
          <input
            ref={(el) => {
              ensambleCheckboxRefs.current[eid] = el;
            }}
            type="checkbox"
            checked={allOn}
            onChange={() => toggleEnsambleMembers(eid, memberIds)}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800 dark:text-slate-200">
            {en.ensamble || `Ensamble ${eid}`}
          </span>
          <span className="shrink-0 pr-1 text-[10px] tabular-nums text-slate-400 dark:text-slate-500">
            {selectedCount}/{memberIds.length}
          </span>
        </div>
        {open && (
          <div className="space-y-0.5 border-t border-slate-100 py-1 pl-3 dark:border-slate-800">
            {memberIds.map((iid) => {
              const p = integranteById.get(iid);
              if (!p) return null;
              const label = `${p.nombre || ""} ${p.apellido || ""}`.trim();
              return (
                <label
                  key={`${eid}-${iid}`}
                  className="flex cursor-pointer items-center gap-2.5 rounded-md py-1 pl-6 pr-2 text-sm text-slate-600 transition-colors hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/60"
                >
                  <input
                    type="checkbox"
                    checked={selectedIntegranteIds.has(iid)}
                    onChange={() => toggleIntegrante(iid)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="truncate leading-tight">{label}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const exportDisabled =
    rosterLoading ||
    filteredProgramas.length === 0 ||
    visibleRows.length === 0;

  const handleExportExcel = useCallback(async () => {
    if (exportDisabled) return;
    await downloadAsistenciaMatrixExcel({
      visibleRows: visibleRowsEnriched,
      filteredProgramas,
      rosterByGiraId,
      headerLabel,
      ensambles,
      membershipsByEnsamble,
      selectedIntegranteIds,
      selectedTypes,
      groupByEnsambles,
      rowGroups,
      ensambleAggregateRows,
    });
  }, [
    exportDisabled,
    visibleRowsEnriched,
    filteredProgramas,
    rosterByGiraId,
    headerLabel,
    ensambles,
    membershipsByEnsamble,
    selectedIntegranteIds,
    selectedTypes,
    groupByEnsambles,
    rowGroups,
    ensambleAggregateRows,
  ]);

  const handleExportPdf = useCallback(() => {
    if (exportDisabled) return;
    downloadAsistenciaMatrixPdf({
      visibleRows: visibleRowsEnriched,
      filteredProgramas,
      rosterByGiraId,
      headerLabel,
      ensambles,
      membershipsByEnsamble,
      selectedIntegranteIds,
      selectedTypes,
      groupByEnsambles,
      rowGroups,
      ensambleAggregateRows,
    });
  }, [
    exportDisabled,
    visibleRowsEnriched,
    filteredProgramas,
    rosterByGiraId,
    headerLabel,
    ensambles,
    membershipsByEnsamble,
    selectedIntegranteIds,
    selectedTypes,
    groupByEnsambles,
    rowGroups,
    ensambleAggregateRows,
  ]);

  if (loading) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center p-8 text-slate-500 dark:text-slate-400">
        Cargando matriz de asistencia…
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center p-8 text-center text-red-600 dark:text-red-400">
        {loadError}
      </div>
    );
  }

  const selectedCountLabel = selectedIntegranteIds.size;

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overscroll-y-contain bg-slate-50 pb-8 [-webkit-overflow-scrolling:touch] dark:bg-slate-950 lg:overflow-hidden lg:pb-0">
      <header className="shrink-0 border-b border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 sm:px-4 sm:py-3">
        <h1 className="text-base font-bold text-slate-800 dark:text-slate-100 sm:text-lg">
          Matriz de asistencia
          <span className="hidden sm:inline"> (músicos vs. programas)</span>
        </h1>
        <p className="mt-0.5 hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
          Participación por programa según nómina resuelta.{" "}
          <span className="font-semibold text-slate-600 dark:text-slate-300">X</span>{" "}
          convocado ·{" "}
          <span className="font-semibold text-sky-500">R</span> abona reemplazo ·{" "}
          <span className="font-semibold text-amber-500">L</span> licencia ·{" "}
          <span className="font-semibold text-slate-400">*</span> participó antes del
          alta (no suma en totales).
        </p>
        <p className="mt-0.5 text-[10px] leading-snug text-slate-500 dark:text-slate-400 sm:hidden">
          <span className="font-semibold text-slate-600 dark:text-slate-300">X</span>{" "}
          ·{" "}
          <span className="font-semibold text-sky-500">R</span> ·{" "}
          <span className="font-semibold text-amber-500">L</span> ·{" "}
          <span className="font-semibold text-red-600">C</span> ·{" "}
          <span className="font-semibold text-slate-400">*</span>
          <span className="text-slate-400"> · deslizá la matriz</span>
        </p>
      </header>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 p-2 sm:p-3 lg:flex-row lg:overflow-hidden">
        <aside className="flex w-full shrink-0 flex-col rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:max-w-sm lg:min-h-0 lg:self-stretch lg:overflow-hidden">
          <div className="shrink-0 space-y-3 border-b border-slate-100 p-3 dark:border-slate-800">
            <div>
              <h2 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Tipo de programa
              </h2>
              <div className="flex flex-wrap gap-1 lg:hidden">
                {TIPOS_PROGRAMA_ASISTENCIA_MATRIZ.map((tipo) => {
                  const on = selectedTypes.has(tipo);
                  return (
                    <button
                      key={tipo}
                      type="button"
                      onClick={() => toggleType(tipo)}
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-bold transition-colors ${
                        on
                          ? "border-indigo-300 bg-indigo-50 text-indigo-800"
                          : "border-slate-200 bg-white text-slate-400 hover:border-slate-300"
                      }`}
                      aria-pressed={on}
                    >
                      {tipo}
                    </button>
                  );
                })}
              </div>
              <div className="hidden flex-col gap-0.5 rounded-lg border border-slate-100 bg-slate-50/60 p-1 dark:border-slate-800 dark:bg-slate-800/40 lg:flex">
                {TIPOS_PROGRAMA_ASISTENCIA_MATRIZ.map((tipo) => (
                  <label
                    key={tipo}
                    className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-slate-700 transition-colors hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <input
                      type="checkbox"
                      checked={selectedTypes.has(tipo)}
                      onChange={() => toggleType(tipo)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="leading-tight">{tipo}</span>
                  </label>
                ))}
              </div>
            </div>

            <div
              className="flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800"
              role="tablist"
              aria-label="Vista de ensambles"
            >
              {CONVOCATORIA_ENSAMBLE_VIEW_MODES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  role="tab"
                  aria-selected={ensambleViewMode === mode}
                  onClick={() => setEnsambleViewMode(mode)}
                  className={`flex-1 rounded-md px-2 py-1.5 text-[10px] font-bold capitalize transition-all sm:py-1 ${
                    ensambleViewMode === mode
                      ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400"
                      : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                  }`}
                >
                  {mode === "ensambles"
                    ? "Ensambles"
                    : mode === "cameratas"
                      ? "Cameratas"
                      : "Regiones"}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {CONVOCATORIA_VIEW_SECTION_TITLES[ensambleViewMode]}
                </h2>
                <p className="text-[10px] tabular-nums text-slate-500 dark:text-slate-400 lg:hidden">
                  {selectedCountLabel}{" "}
                  {selectedCountLabel === 1 ? "seleccionado" : "seleccionados"}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => setFiltersOpen((v) => !v)}
                  className="inline-flex min-h-9 items-center rounded-md px-2 text-[11px] font-bold text-indigo-700 dark:text-indigo-400 lg:hidden"
                  aria-expanded={filtersOpen}
                >
                  {filtersOpen ? "Ocultar" : "Mostrar"}
                </button>
                <button
                  type="button"
                  onClick={selectAllIntegrantes}
                  className="min-h-9 rounded-md px-2 text-[11px] font-semibold text-indigo-600 transition-colors hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/50"
                >
                  Todos
                </button>
                <button
                  type="button"
                  onClick={clearAllIntegrantes}
                  className="min-h-9 rounded-md px-2 text-[11px] font-semibold text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  Ninguno
                </button>
              </div>
            </div>
          </div>

          <div
            className={`max-h-[min(40vh,18rem)] space-y-1 overflow-y-auto p-2 [-webkit-overflow-scrolling:touch] lg:max-h-none lg:min-h-0 lg:flex-1 ${
              filtersOpen ? "" : "hidden lg:block"
            }`}
          >
              {ensambleViewMode === "regiones"
                ? regionGroups.map((group) => {
                    const regionOpen = openRegions.has(group.key);
                    const allMemberIds = group.ensambles.flatMap((en) => {
                      const eid = Number(en.id);
                      return membershipsByEnsamble.get(eid) || [];
                    });
                    const allOn = allMemberIds.every((id) =>
                      selectedIntegranteIds.has(id),
                    );
                    const selectedCount = allMemberIds.filter((id) =>
                      selectedIntegranteIds.has(id),
                    ).length;
                    return (
                      <div
                        key={group.key}
                        className="overflow-hidden rounded-lg border border-slate-100 dark:border-slate-800"
                      >
                        <div className="flex items-center gap-1 bg-slate-100/80 px-1.5 py-1 dark:bg-slate-800/70">
                          <button
                            type="button"
                            onClick={() => toggleRegionOpen(group.key)}
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                            aria-expanded={regionOpen}
                            aria-label={
                              regionOpen
                                ? `Contraer ${group.name}`
                                : `Expandir ${group.name}`
                            }
                          >
                            <IconChevronDown
                              size={14}
                              className={`shrink-0 transition-transform duration-200 ${
                                regionOpen ? "rotate-0" : "-rotate-90"
                              }`}
                            />
                          </button>
                          <input
                            ref={(el) => {
                              regionCheckboxRefs.current[group.key] = el;
                            }}
                            type="checkbox"
                            checked={allOn && allMemberIds.length > 0}
                            onChange={() =>
                              toggleEnsambleMembers(group.key, allMemberIds)
                            }
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
                            {group.name}
                          </span>
                          <span className="shrink-0 pr-1 text-[10px] tabular-nums text-slate-400 dark:text-slate-500">
                            {selectedCount}/{allMemberIds.length}
                          </span>
                        </div>
                        {regionOpen && (
                          <div className="space-y-1 border-t border-slate-100 p-1 dark:border-slate-800">
                            {group.ensambles.map((en) =>
                              renderEnsambleNode(en, { nested: true }),
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                : visibleEnsamblesForView.map((en) => renderEnsambleNode(en))}
          </div>
        </aside>

        <section className="flex min-h-[20rem] min-w-0 shrink-0 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:min-h-0 lg:flex-1 lg:shrink">
          <div className="shrink-0 border-b border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-900 lg:static">
            <div className="flex flex-col gap-2 px-3 py-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-2">
              <p className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {filteredProgramas.length}
                </span>{" "}
                {filteredProgramas.length === 1 ? "programa" : "programas"}
                <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {groupByEnsambles
                    ? ensambleAggregateRows.length
                    : visibleRows.length}
                </span>{" "}
                {groupByEnsambles
                  ? ensambleAggregateRows.length === 1
                    ? "ensamble"
                    : "ensambles"
                  : visibleRows.length === 1
                    ? "músico"
                    : "músicos"}
                {rosterLoading ? (
                  <span className="ml-1.5 font-normal text-slate-400">
                    · calculando nóminas…
                  </span>
                ) : null}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <label className="flex min-h-9 cursor-pointer items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={groupByEnsambles}
                    onChange={(e) => setGroupByEnsambles(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  Agrupar por ensambles
                </label>
                <label
                  className="flex min-h-9 cursor-pointer items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                  title="De mayor a menor según la columna Total (X, R, L y C roja). Si también agrupás por ensambles, ordena cada ensamble por la suma de servicios."
                >
                  <input
                    type="checkbox"
                    checked={sortByServicios}
                    onChange={(e) => setSortByServicios(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="sm:hidden">Por servicios</span>
                  <span className="hidden sm:inline">
                    Ordenar por servicios realizados
                  </span>
                </label>
              </div>
              <div className="flex items-center gap-1.5 sm:ml-auto">
                <button
                  type="button"
                  disabled={exportDisabled}
                  onClick={handleExportPdf}
                  className="inline-flex min-h-9 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  title="Descargar PDF"
                >
                  <IconDownload size={14} />
                  PDF
                </button>
                <button
                  type="button"
                  disabled={exportDisabled}
                  onClick={handleExportExcel}
                  className="inline-flex min-h-9 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  title="Descargar Excel"
                >
                  <IconDownload size={14} />
                  Excel
                </button>
              </div>
            </div>
            <div className="flex flex-wrap items-end gap-x-3 gap-y-2 border-t border-slate-100 bg-slate-50/80 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="w-[8.75rem] max-w-[calc(50%-0.4rem)] flex-1 sm:max-w-none sm:flex-none">
                <DateInput
                  label="Desde"
                  value={fechaDesde}
                  onChange={handleFechaDesdeChange}
                  showDayName={false}
                />
              </div>
              <div className="w-[8.75rem] max-w-[calc(50%-0.4rem)] flex-1 sm:max-w-none sm:flex-none">
                <DateInput
                  label="Hasta"
                  value={fechaHasta}
                  onChange={(value) => setFechaHasta(value || "")}
                  showDayName={false}
                />
              </div>
              <label
                className="mb-1 flex min-h-9 cursor-pointer items-center gap-1.5 pb-1 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                title={`Mostrar programas desde el 01/01/${yearBounds.year}`}
              >
                <input
                  type="checkbox"
                  checked={todoElAno}
                  onChange={(e) => handleTodoElAnoChange(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <IconHistory size={14} className="shrink-0 text-slate-500 dark:text-slate-400" />
                Todo el año
              </label>
            </div>
          </div>
          <div
            ref={tableScrollRef}
            className="max-h-[68vh] min-h-[14rem] flex-1 overflow-auto overscroll-contain [-webkit-overflow-scrolling:touch] touch-pan-x lg:max-h-none lg:min-h-0"
          >
            <table className="min-w-max border-collapse text-sm">
              <thead>
                <tr>
                  <th
                    className="sticky left-0 top-0 z-30 min-w-[7rem] max-w-[42vw] border-b border-r border-slate-200 bg-slate-100 px-2 py-2 text-left text-xs font-bold uppercase tracking-wide text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 sm:min-w-[10rem] sm:max-w-none"
                    scope="col"
                  >
                    {groupByEnsambles ? "Ensamble" : "Integrante"}
                  </th>
                  {filteredProgramas.map((g) => (
                    <th
                      key={g.id}
                      scope="col"
                      className="sticky top-0 z-20 min-w-[3.25rem] border-b border-slate-200 bg-slate-100 px-1 py-2 text-center align-bottom dark:border-slate-700 dark:bg-slate-800"
                    >
                      <div className="flex h-full flex-col items-center justify-end">
                        <ProgramaHeaderTooltip
                          label={headerLabel(g)}
                          programa={g}
                          ensambleMap={ensambleMap}
                          onRepertoire={goToRepertoire}
                          scrollContainerRef={tableScrollRef}
                        />
                      </div>
                    </th>
                  ))}
                  {summaryHeadLabels.map((label, si) => {
                    const isTotal = label === "Total";
                    const isFirstSummary = si === 0;
                    return (
                      <th
                        key={`summary-h-${si}-${label}`}
                        scope="col"
                        title={
                          ASISTENCIA_MATRIX_SUMMARY_HEADER_TITLE[label] ?? label
                        }
                        className={`sticky top-0 z-20 min-w-[2.35rem] border-b border-slate-200 bg-slate-200 px-0.5 py-2 text-center align-middle text-[10px] font-bold uppercase leading-none tracking-wide text-slate-700 dark:border-slate-700 dark:bg-slate-700 dark:text-slate-200 ${
                          isFirstSummary
                            ? "border-l-2 border-l-slate-400 dark:border-l-slate-500"
                            : ""
                        } ${isTotal ? "text-indigo-900 dark:text-indigo-100" : ""}`}
                      >
                        {label}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {groupByEnsambles
                  ? ensambleAggregateRows.map((ar) => {
                      const totals = computeAsistenciaMatrixEnsambleTotals(
                        ar.visibleMemberIds,
                        filteredProgramas,
                        rosterByGiraId,
                        selectedTypes,
                      );
                      const summaryVals = buildAsistenciaMatrixSummaryValues(
                        totals,
                        selectedTypes,
                      );
                      return (
                        <tr
                          key={`agg-${ar.key}`}
                          className="border-b border-slate-100 dark:border-slate-800"
                        >
                          <th
                            scope="row"
                            className="sticky left-0 z-10 max-w-[42vw] border-r border-slate-200 bg-white px-2 py-1.5 text-left align-top dark:border-slate-700 dark:bg-slate-900 sm:max-w-none"
                          >
                            <div className="truncate font-medium text-slate-800 dark:text-slate-100">
                              {ar.label}
                            </div>
                            <div className="truncate text-[10px] leading-snug text-slate-500 dark:text-slate-400">
                              {ar.visibleMemberIds.length}{" "}
                              {ar.visibleMemberIds.length === 1
                                ? "músico"
                                : "músicos"}{" "}
                              en selección
                            </div>
                          </th>
                          {filteredProgramas.map((g) => {
                            const entry = rosterByGiraId[g.id];
                            const n = countMatrixRosterCounted(
                              entry,
                              ar.visibleMemberIds,
                            );
                            return (
                              <td
                                key={`${ar.key}-${g.id}`}
                                className="border-l border-slate-100 px-1 py-1 text-center align-middle tabular-nums dark:border-slate-800"
                              >
                                {n > 0 ? (
                                  <span
                                    className="text-sm font-bold text-slate-800 dark:text-slate-200"
                                    title={`${n} convocado(s) de este ensamble en nómina`}
                                  >
                                    {n}
                                  </span>
                                ) : (
                                  <span className="text-slate-300 dark:text-slate-600">
                                    ·
                                  </span>
                                )}
                              </td>
                            );
                          })}
                          {summaryVals.map((val, si) => {
                            const isTotal = si === summaryVals.length - 1;
                            const isFirstSummary = si === 0;
                            return (
                              <td
                                key={`${ar.key}-sum-${si}`}
                                className={`border-l border-slate-200 bg-slate-200 px-1 py-1 text-center align-middle tabular-nums text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-700 dark:text-slate-100 ${
                                  isFirstSummary
                                    ? "border-l-2 border-l-slate-400 dark:border-l-slate-500"
                                    : ""
                                } ${
                                  isTotal
                                    ? "font-bold text-indigo-950 dark:text-indigo-100"
                                    : ""
                                }`}
                              >
                                {val}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })
                  : rowGroups.map((grp) => (
                  <Fragment key={grp.key}>
                    {grp.label ? (
                      <tr className="bg-slate-200/90 dark:bg-slate-800/95">
                        <td
                          colSpan={
                            1 +
                            filteredProgramas.length +
                            summaryHeadLabels.length
                          }
                          className="border-b border-slate-300 px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-800 dark:border-slate-600 dark:text-slate-100"
                        >
                          {grp.label}
                        </td>
                      </tr>
                    ) : null}
                    {grp.rows.map((row) => {
                      const iid = integranteKey(row.id);
                      const inst = row.instrumentos;
                      const instLabel =
                        inst?.instrumento ||
                        inst?.abreviatura ||
                        (row.id_instr ? `#${row.id_instr}` : "—");
                      const ensLabels = ensambles
                        .filter((en) =>
                          (
                            membershipsByEnsamble.get(Number(en.id)) || []
                          ).includes(iid),
                        )
                        .map((en) => en.ensamble)
                        .filter(Boolean);
                      const subLine = [instLabel, ensLabels.join(", ")]
                        .filter(Boolean)
                        .join(" · ");
                      const totals = computeAsistenciaMatrixRowTotals(
                        iid,
                        filteredProgramas,
                        rosterByGiraId,
                        selectedTypes,
                      );
                      const summaryVals = buildAsistenciaMatrixSummaryValues(
                        totals,
                        selectedTypes,
                      );

                      return (
                        <tr
                          key={`${grp.key}-${iid}`}
                          className="border-b border-slate-100 dark:border-slate-800"
                        >
                          <th
                            scope="row"
                            className="sticky left-0 z-10 max-w-[42vw] border-r border-slate-200 bg-white px-2 py-1.5 text-left align-top dark:border-slate-700 dark:bg-slate-900 sm:max-w-none"
                          >
                            <div className="truncate font-medium text-slate-800 dark:text-slate-100">
                              {`${row.nombre || ""} ${row.apellido || ""}`.trim()}
                            </div>
                            <div className="truncate text-[10px] leading-snug text-slate-500 dark:text-slate-400">
                              {subLine}
                            </div>
                          </th>
                          {filteredProgramas.map((g) => {
                            const mark = getAsistenciaMatrixCellMark(
                              rosterByGiraId[g.id],
                              iid,
                            );
                            return (
                              <td
                                key={`${iid}-${g.id}`}
                                className="border-l border-slate-100 px-1 py-1 text-center align-middle dark:border-slate-800"
                              >
                                {mark === "counted" ? (
                                  <span
                                    className="text-base font-bold text-slate-800 dark:text-slate-200"
                                    title="Convocado (cuenta en totales)"
                                  >
                                    X
                                  </span>
                                ) : mark === "reemplazo" ? (
                                  <span
                                    className="text-base font-bold text-sky-500 dark:text-sky-400"
                                    title="Ausente que abona reemplazo (cuenta en totales)"
                                  >
                                    R
                                  </span>
                                ) : mark === "licencia" ? (
                                  <span
                                    className="text-base font-bold text-amber-500 dark:text-amber-400"
                                    title="Ausente en licencia (cuenta en totales)"
                                  >
                                    L
                                  </span>
                                ) : mark === "cobertura_ausente" ? (
                                  <span
                                    className="text-base font-bold text-red-600 dark:text-red-400"
                                    title="Ausente con cobertura (cuenta en totales)"
                                  >
                                    C
                                  </span>
                                ) : mark === "cobertura_cubre" ? (
                                  <span
                                    className="text-base font-bold text-emerald-600 dark:text-emerald-400"
                                    title="Cubre a un ausente (no cuenta en totales)"
                                  >
                                    C
                                  </span>
                                ) : mark === "pre_alta" ? (
                                  <span
                                    className="text-xl font-bold leading-none text-slate-400 dark:text-slate-500"
                                    title="Participó antes del alta en la orquesta (no cuenta en totales)"
                                  >
                                    *
                                  </span>
                                ) : (
                                  <span className="text-slate-300 dark:text-slate-600">
                                    ·
                                  </span>
                                )}
                              </td>
                            );
                          })}
                          {summaryVals.map((val, si) => {
                            const isTotal =
                              si === summaryVals.length - 1;
                            const isFirstSummary = si === 0;
                            return (
                              <td
                                key={`${iid}-sum-${si}`}
                                className={`border-l border-slate-200 bg-slate-200 px-1 py-1 text-center align-middle tabular-nums text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-700 dark:text-slate-100 ${
                                  isFirstSummary
                                    ? "border-l-2 border-l-slate-400 dark:border-l-slate-500"
                                    : ""
                                } ${
                                  isTotal
                                    ? "font-bold text-indigo-950 dark:text-indigo-100"
                                    : ""
                                }`}
                              >
                                {val}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </Fragment>
                ))}
              </tbody>
            </table>
            {visibleRows.length === 0 && (
              <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No hay músicos seleccionados o no hay membresías de ensamble.
              </div>
            )}
            {filteredProgramas.length === 0 && (
              <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No hay programas que cumplan los filtros de tipo y fecha.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
