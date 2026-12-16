import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useLayoutEffect,
  useCallback,
} from "react";
import { createPortal } from "react-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  IconPlus,
  IconClock,
  IconLoader,
  IconArrowLeft,
  IconDrive,
  IconUsers,
  IconCalendar,
  IconMusic,
  IconSettingsWheel,
  IconSettings,
  IconMegaphone,
  IconUtensils,
  IconLayoutDashboard,
  IconEdit,
  IconChevronRight,
} from "../../components/ui/Icons";
import { useAuth } from "../../context/AuthContext";
import {
  stampRosterActor,
  isMusicianExcludedDraftProgram,
  MUSICIAN_EXCLUDED_DRAFT_PROGRAM_TYPES,
  GIRA_ESTADOS,
  GIRA_ESTADOS_DEFAULT_STAFF,
  GIRA_ESTADOS_DEFAULT_PERSONAL,
  giraPuedeNotificarMasivo,
  giraMuestraOpcionNotificar,
  isGiraCancelada,
  normalizeGiraEstado,
} from "../../utils/giraUtils";
import { bajaGirasIntegrantes } from "../../services/giraRosterAudit";
import { useSearchParams } from "react-router-dom";
import AppNavLink from "../../components/ui/AppNavLink";
import {
  isSeatingSearch,
  requestSeatingLeave,
} from "../../utils/seatingLateMailLeaveGuard";
import { requestRosterMailLeave } from "../../utils/rosterMailLeaveGuard";
import { fetchGiraRosterCached } from "../../hooks/useGiraRosterQuery";
import { fetchProgramsByIds, useGirasList } from "../../hooks/useGirasList";
import { useGirasYearSummary } from "../../hooks/useGirasYearSummary";
import GirasYearSummaryBar from "../../components/giras/GirasYearSummaryBar";
import {
  compareProgramsForList,
  endOfCurrentYearLocal,
  endOfNextYearLocal,
  indexOfLastProgramInCalendarYear,
  programOverlapsDateRange,
  shouldShowYearSummaryForYear,
  shouldSuggestExtendToNextYear,
  toLocalDateString,
} from "../../utils/giraDateRange";
import { useLogistics } from "../../hooks/useLogistics";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";
import ManualTrigger from "../../components/manual/ManualTrigger";

// Sub-vistas
import GiraForm from "./GiraForm";
import GiraRoster from "./GiraRoster";
import GiraAgenda from "./GiraAgenda";
import ProgramRepertoire from "./ProgramRepertoire";
import LogisticsDashboard from "./LogisticsDashboard";
import AgendaGeneral from "./AgendaGeneral";
import MusicianCalendar from "./MusicianCalendar";
import WeeklyCalendar from "./WeeklyCalendar";
import MealsAttendancePersonal from "./MealsAttendancePersonal";
import ProgramSeating from "./ProgramSeating";
import CommentsManager from "../../components/comments/CommentsManager";
import GlobalCommentsViewer from "../../components/comments/GlobalCommentsViewer";
import CommentButton from "../../components/comments/CommentButton";
import GiraDifusion from "./GiraDifusion";
import SectionStatusControl from "../../components/giras/SectionStatusControl";
import GiraGruposFilterControl from "../../components/giras/GiraGruposFilterControl";
import { useGiraGruposFilter } from "../../hooks/useGiraGruposFilter";
import { toast } from "sonner";

// Componentes Modularizados
import GirasListControls from "./GirasListControls";
import GirasTableList from "./GirasTableList";
import GiraCard from "./GiraCard";
import {
  MoveGiraModal,
  DuplicateGiraModal,
} from "../../components/giras/GiraManipulationModals";
import { moveGira, duplicateGira } from "../../services/giraActions";
import { notifyGiraMoveByEmail } from "../../services/giraMoveNotify";
import {
  hasNotifiableMail,
  notifiableMailOf,
} from "../../utils/integranteMail";
import { touchOrganicoConvocado } from "../../services/organicoConvocadoService";
import {
  attachEnsambleCfIds,
  classifyProgramaEnsambleConvocatoria,
} from "../../utils/serviciosEnsambleReport";
import {
  filterEnsamblesForConvocatoriaView,
  isEnsamblePruebaLabel,
} from "../../utils/convocatoriaEnsambleViews";
import { addDays, differenceInCalendarDays, format, parseISO, subMonths } from "date-fns";
import { es } from "date-fns/locale";

function readCachedGirasVista() {
  try {
    localStorage.removeItem("ofrn-giras-list-layout");
    const raw = localStorage.getItem("app_user");
    const vista = raw ? JSON.parse(raw)?.giras_vista_lista : null;
    return vista === "table" ? "table" : "cards";
  } catch {
    return "cards";
  }
}

function rememberCachedGirasVista(vista) {
  try {
    const raw = localStorage.getItem("app_user");
    if (!raw) return;
    const parsed = JSON.parse(raw);
    parsed.giras_vista_lista = vista;
    localStorage.setItem("app_user", JSON.stringify(parsed));
  } catch {
    /* la preferencia queda en la base aunque el caché local falle */
  }
}

const GIRAS_PROGRAM_TYPES = [
  "Sinfónico",
  "Camerata Filarmónica",
  "Ensamble",
  "Jazz Band",
  "Comisión",
];
const GIRAS_PROGRAM_STATUSES = GIRA_ESTADOS;

function girasListFiltersKey(userId) {
  if (userId == null || userId === "") return null;
  return `ofrn-giras-list-filters:${userId}`;
}

function readGirasListFilters(userId) {
  const key = girasListFiltersKey(userId);
  if (!key) return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed?.types) || !Array.isArray(parsed?.statuses)) {
      return null;
    }
    const ensambleRaw = parsed.ensambleId;
    const ensambleId =
      ensambleRaw == null || ensambleRaw === ""
        ? null
        : Number(ensambleRaw);
    return {
      types: parsed.types.filter((type) => GIRAS_PROGRAM_TYPES.includes(type)),
      statuses: parsed.statuses.filter((status) =>
        GIRAS_PROGRAM_STATUSES.includes(status),
      ),
      ensambleId: Number.isFinite(ensambleId) ? ensambleId : null,
    };
  } catch {
    return null;
  }
}

function writeGirasListFilters(userId, types, statuses, ensambleId = null) {
  const key = girasListFiltersKey(userId);
  if (!key) return;
  const eid =
    ensambleId == null || ensambleId === ""
      ? null
      : Number(ensambleId);
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        types: [...types],
        statuses: [...statuses],
        ensambleId: Number.isFinite(eid) ? eid : null,
      }),
    );
  } catch {
    /* el filtro sigue en memoria aunque el navegador rechace el guardado */
  }
}

function ProgramEditModal({ children }) {
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Editar programa"
    >
      <div className="my-4 w-full max-w-6xl sm:my-8">{children}</div>
    </div>,
    document.body,
  );
}

export default function GirasView({ supabase, trigger = 0 }) {
  const { confirm, dialog } = useConfirmDialog();
  const {
    user,
    realUser,
    isEditor,
    isAdmin,
    roles,
    isManagement,
    isPersonal,
    isGuest,
    isDifusion,
    role,
    isCoordGeneral,
  } = useAuth();
  const canSyncNomencladores = isAdmin || roles.includes("editor");
  const canSeeDraftOrchestral = isAdmin || roles.includes("editor");
  const [coordinatedEnsembles, setCoordinatedEnsembles] = useState(new Set());
  const ORCHESTRAL_PROGRAM_TYPES = useMemo(
    () => new Set(["Sinfónico", "Camerata Filarmónica"]),
    [],
  );
  const isOrchestralDraftHidden = useCallback(
    (gira) => {
      const estado = gira?.estado || "Borrador";
      if (estado !== "Borrador" || canSeeDraftOrchestral) return false;
      if (ORCHESTRAL_PROGRAM_TYPES.has(gira?.tipo)) return true;
      const isPureMusician =
        !isEditor &&
        !isManagement &&
        coordinatedEnsembles.size === 0;
      return isPureMusician && isMusicianExcludedDraftProgram(gira);
    },
    [
      ORCHESTRAL_PROGRAM_TYPES,
      canSeeDraftOrchestral,
      isEditor,
      isManagement,
      coordinatedEnsembles.size,
    ],
  );
  const userRole = role ?? "";
  const [statsRefreshTrigger, setStatsRefreshTrigger] = useState(0);
  const [hospedajeExcluidosIds, setHospedajeExcluidosIds] = useState([]);

  const handleChildDataChange = () => {
    setStatsRefreshTrigger((prev) => prev + 1);
  };

  const [searchParams, setSearchParams] = useSearchParams();

  const mode = searchParams.get("view") || "LIST";
  const giraId = searchParams.get("giraId");
  const currentTab = searchParams.get("subTab");

  const today = toLocalDateString();
  const [filterDateStart, setFilterDateStart] = useState(today);
  const [filterDateEnd, setFilterDateEnd] = useState(() =>
    endOfCurrentYearLocal(),
  );
  const yearEnd = endOfCurrentYearLocal();
  const nextYearEnd = endOfNextYearLocal();
  const yearStart = `${today.slice(0, 4)}-01-01`;
  const twoMonthsAgo = format(subMonths(parseISO(today), 2), "yyyy-MM-dd");
  const isFullYearRange =
    filterDateStart === yearStart && filterDateEnd === yearEnd;
  const isTwoMonthsRange =
    filterDateStart === twoMonthsAgo && filterDateEnd === yearEnd;
  const showNextYearSuggestion = shouldSuggestExtendToNextYear(filterDateEnd);

  const applyListDatePreset = (preset) => {
    const active =
      preset === "year" ? isFullYearRange : isTwoMonthsRange;
    if (active) {
      setFilterDateStart(today);
      setFilterDateEnd(yearEnd);
      return;
    }
    setFilterDateStart(preset === "year" ? yearStart : twoMonthsAgo);
    setFilterDateEnd(yearEnd);
  };

  const extendRangeToNextYear = () => {
    setFilterDateEnd(nextYearEnd);
  };

  const coordinatedEnsembleIds = useMemo(
    () => [...coordinatedEnsembles],
    [coordinatedEnsembles],
  );

  const summaryCalendarYear = Number(today.slice(0, 4));
  const summaryNextCalendarYear = summaryCalendarYear + 1;
  const showCurrentYearSummary = shouldShowYearSummaryForYear(
    summaryCalendarYear,
    filterDateStart,
    filterDateEnd,
  );
  const showNextYearSummary = shouldShowYearSummaryForYear(
    summaryNextCalendarYear,
    filterDateStart,
    filterDateEnd,
  );
  /** Con ambos años visibles, el resumen del año en curso va al separador (fin de año). */
  const currentYearSummaryAtBoundary =
    showCurrentYearSummary && showNextYearSummary;

  const {
    giras: girasFromQuery,
    isLoading: loading,
    isFetching: girasFetching,
    refetch: refetchGiras,
  } = useGirasList(supabase, {
    user,
    isGuest,
    userRole,
    isDifusion,
    coordinatedEnsembleIds,
    filterDateStart,
    filterDateEnd,
    enabled: Boolean(user),
    trigger,
  });

  const giras = useMemo(() => {
    if (isGuest && user?.active_gira_id) {
      return girasFromQuery.filter((g) => g.id === user.active_gira_id);
    }
    return girasFromQuery;
  }, [girasFromQuery, isGuest, user?.active_gira_id]);

  const {
    year: summaryYear,
    programCounts: yearProgramCounts,
    draftProgramCounts: yearDraftProgramCounts,
    ensayosConvocados: yearEnsayosConvocados,
    ensayosBorrador: yearEnsayosBorrador,
    girasLocalesByTipo: yearGirasLocalesByTipo,
    homeLocalidadLabel: yearHomeLocalidadLabel,
    isLoading: yearSummaryLoading,
  } = useGirasYearSummary(supabase, {
    user,
    isGuest,
    isDifusion,
    allPrograms: Boolean(isEditor || isAdmin),
    year: summaryCalendarYear,
    enabled: Boolean(user) && mode === "LIST" && showCurrentYearSummary,
  });

  const {
    year: nextSummaryYear,
    programCounts: nextYearProgramCounts,
    draftProgramCounts: nextYearDraftProgramCounts,
    ensayosConvocados: nextYearEnsayosConvocados,
    ensayosBorrador: nextYearEnsayosBorrador,
    girasLocalesByTipo: nextYearGirasLocalesByTipo,
    homeLocalidadLabel: nextYearHomeLocalidadLabel,
    isLoading: nextYearSummaryLoading,
  } = useGirasYearSummary(supabase, {
    user,
    isGuest,
    isDifusion,
    allPrograms: Boolean(isEditor || isAdmin),
    year: summaryNextCalendarYear,
    enabled: Boolean(user) && mode === "LIST" && showNextYearSummary,
  });

  const filterVisibleDraftCounts = useCallback(
    (draftCounts) => {
      if (canSeeDraftOrchestral) return draftCounts;
      const next = { ...draftCounts };
      const isPureMusician =
        !isEditor && !isManagement && coordinatedEnsembles.size === 0;
      for (const tipo of MUSICIAN_EXCLUDED_DRAFT_PROGRAM_TYPES) {
        if (tipo === "Comisión" && !isPureMusician) continue;
        delete next[tipo];
      }
      return next;
    },
    [
      canSeeDraftOrchestral,
      isEditor,
      isManagement,
      coordinatedEnsembles.size,
    ],
  );

  const visibleDraftProgramCounts = useMemo(
    () => filterVisibleDraftCounts(yearDraftProgramCounts),
    [filterVisibleDraftCounts, yearDraftProgramCounts],
  );

  const visibleNextDraftProgramCounts = useMemo(
    () => filterVisibleDraftCounts(nextYearDraftProgramCounts),
    [filterVisibleDraftCounts, nextYearDraftProgramCounts],
  );

  const fetchGiras = useCallback(async () => {
    await refetchGiras();
  }, [refetchGiras]);

  const queryClient = useQueryClient();
  const [formSaving, setFormSaving] = useState(false);
  const [actionGira, setActionGira] = useState(null);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [showDupModal, setShowDupModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const selectedGiraFromList = useMemo(() => {
    if (!giraId) return null;
    return giras.find((g) => g.id.toString() === giraId) ?? null;
  }, [giras, giraId]);

  const [deepLinkedGira, setDeepLinkedGira] = useState(null);
  const [deepLinkLoading, setDeepLinkLoading] = useState(false);

  useEffect(() => {
    if (!giraId || !supabase) {
      setDeepLinkedGira(null);
      setDeepLinkLoading(false);
      return;
    }
    if (selectedGiraFromList) {
      setDeepLinkedGira(null);
      setDeepLinkLoading(false);
      return;
    }
    if (loading) return;

    let cancelled = false;
    const parsedId = Number(giraId);
    if (!Number.isFinite(parsedId)) {
      setDeepLinkedGira(null);
      return;
    }

    (async () => {
      setDeepLinkLoading(true);
      try {
        const programs = await fetchProgramsByIds(supabase, [parsedId]);
        if (!cancelled) {
          setDeepLinkedGira(programs[0] ?? null);
        }
      } catch (err) {
        console.error("[GirasView] deep-link programa:", err);
        if (!cancelled) setDeepLinkedGira(null);
      } finally {
        if (!cancelled) setDeepLinkLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [giraId, selectedGiraFromList, loading, supabase]);

  const selectedGira = selectedGiraFromList ?? deepLinkedGira;

  const canManageGiraGruposFilter =
    (isEditor || isAdmin || isCoordGeneral) && !!selectedGira?.id;
  const {
    hasGrupos: hasGiraGrupos,
    filterGrupoIds,
    setFilterGrupoIds,
    includeGeneralEvents,
    setIncludeGeneralEvents,
    setGrupoFilterSelection,
    grupoFilterOptions,
    giraGrupos,
  } = useGiraGruposFilter(supabase, selectedGira?.id, {
    enabled: canManageGiraGruposFilter,
  });
  const showGiraGruposFilter = canManageGiraGruposFilter && hasGiraGrupos;

  const getActiveSection = () => {
    if (!selectedGira) return null;
    if (mode === "AGENDA") return { key: "AGENDA", label: "Agenda General" };
    if (mode === "ROSTER") return { key: "ROSTER", label: "Nómina / Staff" };
    if (mode === "REPERTOIRE")
      return { key: "REPERTOIRE", label: "Repertorio" };
    if (mode === "LOGISTICS") {
      const subTab = currentTab || "coverage";
      if (subTab === "rooming")
        return { key: "ROOMING", label: "Rooming List" };
      if (subTab === "transporte")
        return { key: "TRANSPORTE", label: "Transporte" };
      if (subTab === "viaticos") return { key: "VIATICOS", label: "Viáticos" };
      if (subTab === "meals")
        return { key: "MEALS_AGENDA", label: "Agenda de Comidas" };
      if (subTab === "attendance")
        return { key: "MEALS_ATTENDANCE", label: "Control de Asistencia" };
      if (subTab === "report")
        return { key: "MEALS_REPORT", label: "Reportes de Alimentación" };
      return { key: "LOGISTICA_GRAL", label: "Reglas Generales" };
    }
    return null;
  };

  const activeSection = getActiveSection();
  const { summary: enrichedRosterData, loading: logisticsLoading } =
    useLogistics(supabase, selectedGira, statsRefreshTrigger);

  useEffect(() => {
    if (selectedGira) {
      sessionStorage.setItem("last_active_gira_id", selectedGira.id);
    }
  }, [selectedGira]);

  useEffect(() => {
    if (!selectedGira?.id || !supabase) return;
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("giras_hospedajes_excluidos")
        .select("id_integrante")
        .eq("id_programa", selectedGira.id);
      if (cancelled) return;
      if (error) {
        setHospedajeExcluidosIds([]);
        return;
      }
      setHospedajeExcluidosIds((data || []).map((r) => r.id_integrante));
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedGira?.id, supabase, statsRefreshTrigger]);

  const updateView = (newMode, newGiraId = null, newSubTab = null) => {
    const apply = () => {
      if (mode === "LIST" && newMode !== "LIST" && scrollContainerRef.current) {
        sessionStorage.setItem(
          "giras_list_scroll",
          scrollContainerRef.current.scrollTop,
        );
      }

      const params = { tab: "giras" };
      if (newMode && newMode !== "LIST") {
        params.view = newMode;
        const gId =
          newGiraId || giraId || (selectedGira ? selectedGira.id : null);
        if (gId) params.giraId = gId;
        if (newSubTab) params.subTab = newSubTab;
      }
      setSearchParams(params);
    };

    const leavingRoster =
      searchParams.get("view") === "ROSTER" &&
      (newMode !== "ROSTER" ||
        (newGiraId != null &&
          String(newGiraId) !== String(giraId || selectedGira?.id || "")));

    const afterRoster = () => {
      if (isSeatingSearch(searchParams)) {
        const next = new URLSearchParams();
        next.set("tab", "giras");
        if (newMode && newMode !== "LIST") {
          next.set("view", newMode);
          const gId =
            newGiraId || giraId || (selectedGira ? selectedGira.id : null);
          if (gId) next.set("giraId", String(gId));
          if (newSubTab) next.set("subTab", newSubTab);
        }
        if (!isSeatingSearch(next) && !requestSeatingLeave(apply)) return;
      }
      apply();
    };

    if (leavingRoster && !requestRosterMailLeave(afterRoster)) return;
    afterRoster();
  };
  const isCoordinator = !isEditor && coordinatedEnsembles.size > 0;
  const [commentsState, setCommentsState] = useState(null);
  const [globalCommentsGiraId, setGlobalCommentsGiraId] = useState(null);
  const [showRepertoireInCards, setShowRepertoireInCards] = useState(false);
  const [expandAllConcerts, setExpandAllConcerts] = useState(false);
  const [listLayout, setListLayout] = useState(readCachedGirasVista);
  const listLayoutTouched = useRef(false);
  const updateListLayout = (next) => {
    const vista = next === "table" ? "table" : "cards";
    listLayoutTouched.current = true;
    setListLayout(vista);
    const id = realUser?.id;
    if (id == null || id === "guest-general" || Number.isNaN(Number(id))) return;
    rememberCachedGirasVista(vista);
    supabase
      .from("integrantes")
      .update({ giras_vista_lista: vista })
      .eq("id", id)
      .then(({ error }) => {
        if (error) toast.error("No se pudo guardar la vista del listado");
      });
  };

  useEffect(() => {
    const id = realUser?.id;
    if (id == null || id === "guest-general" || Number.isNaN(Number(id))) return undefined;
    let cancelled = false;
    supabase
      .from("integrantes")
      .select("giras_vista_lista")
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled || listLayoutTouched.current) return;
        const vista = data?.giras_vista_lista;
        if (vista === "table" || vista === "cards") {
          setListLayout(vista);
          rememberCachedGirasVista(vista);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [realUser?.id, supabase]);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState(null);
  // Por defecto "Comisión" solo activo para editores y admins; el resto lo puede activar manualmente.
  // Si el usuario ya eligió tipos o estados, se restauran desde localStorage (las fechas no).
  const [filterType, setFilterType] = useState(() => {
    const stored = readGirasListFilters(user?.id);
    if (stored) return new Set(stored.types);
    return new Set([
      "Sinfónico",
      "Camerata Filarmónica",
      "Ensamble",
      "Jazz Band",
    ]);
  });
  const [filterStatus, setFilterStatus] = useState(() => {
    const stored = readGirasListFilters(user?.id);
    if (stored) {
      // Cancelada nunca entra por defecto; solo si el usuario la tildó antes.
      return new Set(stored.statuses);
    }
    return new Set(GIRA_ESTADOS_DEFAULT_STAFF);
  });
  const [filterEnsambleId, setFilterEnsambleId] = useState(() => {
    const stored = readGirasListFilters(user?.id);
    return stored?.ensambleId ?? null;
  });
  const PROGRAM_TYPES = GIRAS_PROGRAM_TYPES;
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formFocusSection, setFormFocusSection] = useState(null);
  const [formData, setFormData] = useState({
    nombre_gira: "",
    subtitulo: "",
    fecha_desde: "",
    fecha_hasta: "",
    tipo: "Sinfónico",
    zona: "",
    token_publico: "",
    nomenclador: "",
    estado: "Borrador",
    notificaciones_habilitadas: true, // default true
  });
  const [selectedLocations, setSelectedLocations] = useState(new Set());
  const [selectedSources, setSelectedSources] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState([]);
  const [locationsList, setLocationsList] = useState([]);
  const [ensemblesList, setEnsemblesList] = useState([]);
  /** Catálogo con familia/CF para filtro de convocatoria (mismo motor que servicios). */
  const [ensemblesCatalog, setEnsemblesCatalog] = useState([]);
  const [allIntegrantes, setAllIntegrantes] = useState([]);

  const [highlightedGiraId, setHighlightedGiraId] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    if (!params.get("giraId")) {
      const stored = sessionStorage.getItem("last_active_gira_id");
      if (stored) return stored;
    }
    return null;
  });

  useEffect(() => {
    if (highlightedGiraId) {
      sessionStorage.removeItem("last_active_gira_id");
      const timer = setTimeout(() => {
        setHighlightedGiraId(null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [highlightedGiraId]);

  const scrollContainerRef = useRef(null);

  useLayoutEffect(() => {
    if (mode !== "LIST" || giraId) return;
    const el = scrollContainerRef.current;
    if (!el) return;

    const savedPosition = sessionStorage.getItem("giras_list_scroll");
    if (savedPosition) {
      el.scrollTop = parseInt(savedPosition, 10);
    } else {
      el.scrollTop = 0;
    }
  }, [mode, giraId]);

  useLayoutEffect(() => {
    if (mode !== "LIST" || !editingId) return;
    const el = scrollContainerRef.current;
    if (!el) return;

    const savedPosition = sessionStorage.getItem("giras_edit_scroll");
    if (savedPosition) {
      el.scrollTop = parseInt(savedPosition, 10);
      sessionStorage.removeItem("giras_edit_scroll");
    }
  }, [mode, editingId]);

  useEffect(() => {
    if (mode !== "LIST" || giraId || loading) return;
    if (sessionStorage.getItem("giras_list_scroll") || !highlightedGiraId) return;

    const timer = setTimeout(() => {
      const element = document.getElementById(
        `gira-card-${highlightedGiraId}`,
      );
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [mode, giraId, loading, highlightedGiraId]);

  useEffect(() => {
    const fetchCoordinations = async () => {
      if (!user) return;
      if (isCoordGeneral) {
        const { data, error } = await supabase
          .from("ensambles")
          .select("id");
        if (data && !error) {
          const ids = new Set(data.map((item) => item.id));
          setCoordinatedEnsembles(ids);
        }
        return;
      }

      const { data, error } = await supabase
        .from("ensambles_coordinadores")
        .select("id_ensamble")
        .eq("id_integrante", user.id);
      if (data && !error) {
        const ids = new Set(data.map((item) => item.id_ensamble));
        setCoordinatedEnsembles(ids);
      }
    };
    fetchCoordinations();
  }, [user, supabase]);

  // Sin preferencia guardada, el rol define el primer filtro.
  // Con preferencia, esa gana y no se vuelve a pisar al recargar.
  useEffect(() => {
    if (!user?.id) return;

    const stored = readGirasListFilters(user.id);
    if (stored) {
      setFilterType(new Set(stored.types));
      setFilterStatus(new Set(stored.statuses));
      setFilterEnsambleId(stored.ensambleId ?? null);
      return;
    }

    const isCoord = !isEditor && coordinatedEnsembles.size > 0;
    if (isEditor || isManagement) {
      setFilterStatus(new Set(GIRA_ESTADOS_DEFAULT_STAFF));
    } else if (isCoord || isPersonal) {
      setFilterStatus(new Set(GIRA_ESTADOS_DEFAULT_PERSONAL));
    }

    setFilterType((prev) => {
      const next = new Set(prev);
      if (isEditor) next.add("Comisión");
      else next.delete("Comisión");
      return next;
    });
  }, [user?.id, isEditor, isManagement, isPersonal, coordinatedEnsembles.size]);

  useEffect(() => {
    fetchLocationsList();
    fetchEnsemblesList();
    // Catálogo completo (~500) solo si puede crear/editar; personal puro no lo usa en lista.
    if (isEditor || isAdmin || isCoordGeneral || coordinatedEnsembles.size > 0) {
      fetchIntegrantesList();
    } else {
      setAllIntegrantes([]);
    }
  }, [user?.id, isEditor, isAdmin, isCoordGeneral, coordinatedEnsembles.size]);

  useEffect(() => {
    if (isGuest && user?.active_gira_id) {
      const GUEST_ALLOWED_VIEWS = [
        "AGENDA",
        "REPERTOIRE",
        "MEALS_PERSONAL",
        "SEATING",
      ];
      const currentView = searchParams.get("view");
      const currentGiraId = searchParams.get("giraId");
      const isViewAllowed = GUEST_ALLOWED_VIEWS.includes(currentView);
      const isGiraCorrect = currentGiraId === String(user.active_gira_id);
      if (!isViewAllowed || !isGiraCorrect) {
        setSearchParams(
          { tab: "giras", view: "AGENDA", giraId: user.active_gira_id },
          { replace: true },
        );
      }
    }
  }, [isGuest, user, giras, searchParams, setSearchParams]);

  useEffect(() => {
    if (!selectedGira || canSeeDraftOrchestral) return;
    if (!isOrchestralDraftHidden(selectedGira)) return;
    setSearchParams({ tab: "giras" }, { replace: true });
  }, [selectedGira, canSeeDraftOrchestral, isOrchestralDraftHidden, setSearchParams]);

  const fetchLocationsList = async () => {
    const { data } = await supabase
      .from("localidades")
      .select("id, localidad")
      .order("localidad");
    if (data) setLocationsList(data);
  };
  const fetchEnsemblesList = async () => {
    const [ensamblesRaw, ensCfRaw] = await Promise.all([
      supabase
        .from("ensambles")
        .select("id, ensamble, id_familia, es_ensamble_local")
        .order("ensamble"),
      supabase.from("ensambles_cf").select("id_ensamble, id_ensamble_cf"),
    ]);
    if (ensamblesRaw.error || !ensamblesRaw.data) return;
    const withCf = attachEnsambleCfIds(
      ensamblesRaw.data,
      ensCfRaw.data || [],
    );
    setEnsemblesCatalog(withCf);
    setEnsemblesList(
      withCf.map((e) => ({ value: e.id, label: e.ensamble })),
    );
  };
  const fetchIntegrantesList = async () => {
    const { data } = await supabase
      .from("integrantes")
      .select("id, nombre, apellido, id_localidad, instrumentos(familia)")
      .order("apellido");
    if (data)
      setAllIntegrantes(
        data.map((i) => ({ value: i.id, label: `${i.apellido}, ${i.nombre}` })),
      );
  };

  const loadGiraIntoForm = async (gira) => {
    setEditingId(gira.id);
    const { data: difusionData } = await supabase
      .from("gira_difusion")
      .select("otros_comentarios")
      .eq("id_gira", gira.id)
      .maybeSingle();

    setFormData({
      nombre_gira: gira.nombre_gira,
      subtitulo: gira.subtitulo || "",
      fecha_desde: gira.fecha_desde || "",
      fecha_hasta: gira.fecha_hasta || "",
      hora_inicio_proyeccion: gira.hora_inicio_proyeccion
        ? String(gira.hora_inicio_proyeccion).slice(0, 5)
        : "",
      hora_fin_proyeccion: gira.hora_fin_proyeccion
        ? String(gira.hora_fin_proyeccion).slice(0, 5)
        : "",
      servicios_estimados:
        gira.servicios_estimados != null ? gira.servicios_estimados : null,
      tipo: gira.tipo || "Sinfónico",
      zona: gira.zona || "",
      token_publico: gira.token_publico || "",
      nomenclador: gira.nomenclador || "",
      estado: gira.estado || "Borrador",
      notificaciones_habilitadas: gira.notificaciones_habilitadas !== false, // default true
      notificacion_inicial_enviada: gira.notificacion_inicial_enviada === true,
      otros_comentarios: difusionData?.otros_comentarios || "",
    });
    const { data } = await supabase
      .from("giras_localidades")
      .select("id_localidad")
      .eq("id_gira", gira.id);
    setSelectedLocations(
      data ? new Set(data.map((d) => d.id_localidad)) : new Set(),
    );
    const fuentes = (gira.giras_fuentes || []).map((f) => {
      let label = f.valor_texto;
      if (f.tipo.includes("ENSAMBLE")) {
        const found = ensemblesList.find((e) => e.value === f.valor_id);
        label = found ? found.label : `Ensamble ${f.valor_id}`;
      }
      return {
        tipo: f.tipo,
        valor_id: f.valor_id,
        valor_texto: f.valor_texto,
        label: label,
      };
    });
    setSelectedSources(fuentes);
    const staff = (gira.giras_integrantes || [])
      .filter((i) => ["director", "solista"].includes(i.rol))
      .map((i) => ({
        id_integrante: i.id_integrante,
        rol: i.rol,
        label: i.integrantes
          ? `${i.integrantes.apellido}, ${i.integrantes.nombre}`
          : "Desconocido",
      }));
    setSelectedStaff(staff);
  };

  const skipNextFormReloadRef = useRef(false);

  useEffect(() => {
    if (skipNextFormReloadRef.current) {
      skipNextFormReloadRef.current = false;
      return;
    }
    if (mode === "EDICION" && selectedGira && ensemblesList.length > 0) {
      loadGiraIntoForm(selectedGira);
    }
  }, [mode, selectedGira, ensemblesList.length]);

  const handleOpenMove = (gira) => {
    setActionGira(gira);
    setShowMoveModal(true);
  };
  const handleOpenDup = (gira) => {
    setActionGira(gira);
    setShowDupModal(true);
  };

  const onConfirmMove = async (newDate, notify = false) => {
    setActionLoading(true);
    const giraBefore = actionGira;
    const res = await moveGira(giraBefore.id, newDate, notify);
    setActionLoading(false);
    if (res.success) {
      setShowMoveModal(false);
      fetchGiras();
      if (notify) {
        try {
          const { sent } = await notifyGiraMoveByEmail({
            supabase,
            queryClient,
            giraBefore,
            newStartDate: newDate,
          });
          toast.success(
            sent > 0
              ? `Gira trasladada. Notificación enviada a ${sent} músico(s).`
              : "Gira trasladada correctamente",
          );
        } catch (err) {
          console.error("Error enviando notificación de traslado:", err);
          toast.warning(
            "Gira trasladada, pero no se pudo enviar el email a los músicos.",
          );
        }
      } else {
        toast.success("Gira trasladada correctamente");
      }
    } else {
      toast.error("Error al mover la gira");
    }
  };

  const onConfirmDup = async (newDate, newName) => {
    setActionLoading(true);
    const res = await duplicateGira(actionGira.id, newDate, newName);
    setActionLoading(false);
    if (res.success) {
      setShowDupModal(false);
      fetchGiras();
    } else if (res.error === "DUPLICATE_NAME") {
      toast.error(
        `El nombre "${newName}" ya existe. Modifica el nombre en el formulario (ej: agrega un número o año).`,
      );
    } else {
      toast.error("Ocurrió un error inesperado al duplicar la gira.");
    }
  };

  const handleGiraUpdate = async () => {
    if (!selectedGira) return;
    const { data } = await supabase
      .from("programas")
      .select("*")
      .eq("id", selectedGira.id)
      .single();
    if (!data) return;
    const merge = (g) => (g?.id === data.id ? { ...g, ...data } : g);
    // El formulario ya tiene estos valores (autosave); evita que el cambio de
    // selectedGira lo recargue y pise ediciones locales aún sin guardar.
    if (selectedGiraFromList) {
      skipNextFormReloadRef.current = true;
      queryClient.setQueriesData({ queryKey: ["giras-list"] }, (old) =>
        Array.isArray(old) ? old.map(merge) : old,
      );
    } else if (deepLinkedGira) {
      skipNextFormReloadRef.current = true;
      setDeepLinkedGira(merge(deepLinkedGira));
    }
  };

  const handleGlobalSync = async () => {
    if (
      !(await confirm({
        title: "Sincronizar giras",
        message:
          "¿Recalcular nomencladores y carpetas de Drive para las giras vigentes de hoy en adelante?",
        confirmText: "Recalcular",
      }))
    )
      return;
    const btn = document.getElementById("btn-sync-global");
    if (btn) {
      btn.disabled = true;
      btn.classList.add("opacity-50", "cursor-wait");
    }
    const toastId = toast.loading("Sincronizando giras...");
    try {
      // La Edge Function corta por tiempo y devuelve los programas pendientes,
      // así que se continúa por lotes hasta que no quede ninguno.
      let pendingIds = [];
      let totalSynced = 0;
      let totalFailed = 0;
      for (let round = 0; round < 20; round++) {
        const body = { action: "sync_program" };
        if (pendingIds.length) body.programIds = pendingIds;
        const { data, error } = await supabase.functions.invoke("manage-drive", {
          body,
        });
        if (error) throw error;
        totalSynced += data?.synced ?? 0;
        totalFailed += data?.failedIds?.length ?? 0;
        pendingIds = data?.pendingIds ?? [];
        if (!pendingIds.length) break;
        toast.loading(
          `Sincronizando giras... ${totalSynced} listas, ${pendingIds.length} pendientes.`,
          { id: toastId },
        );
      }
      const detalleFallidos = totalFailed
        ? ` ${totalFailed} con error (ver consola).`
        : "";
      if (pendingIds.length) {
        toast.warning(
          `Sincronizadas ${totalSynced} giras; quedaron ${pendingIds.length} pendientes. Volvé a ejecutar para terminar.${detalleFallidos}`,
          { id: toastId },
        );
      } else {
        toast.success(
          `Sincronización completada: ${totalSynced} gira(s).${detalleFallidos}`,
          { id: toastId },
        );
      }
      await fetchGiras();
    } catch (err) {
      console.error(err);
      toast.error("Error al sincronizar: " + err.message, { id: toastId });
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.classList.remove("opacity-50", "cursor-wait");
      }
    }
  };

  const handleSave = async () => {
    if (!formData.nombre_gira?.trim()) {
      toast.error("El nombre de la gira es obligatorio");
      return;
    }
    if (
      formData.fecha_desde &&
      formData.fecha_hasta &&
      formData.fecha_desde > formData.fecha_hasta
    ) {
      toast.error(
        "La fecha de inicio no puede ser posterior a la fecha de fin",
      );
      return;
    }

    setFormSaving(true);

    // 1. Limpieza rigurosa del payload para evitar errores de tipo en la DB
    const payload = {
      nombre_gira: formData.nombre_gira.trim(),
      subtitulo: formData.subtitulo?.trim() || null,
      fecha_desde: formData.fecha_desde || null,
      fecha_hasta: formData.fecha_hasta || null,
      hora_inicio_proyeccion: formData.hora_inicio_proyeccion
        ? String(formData.hora_inicio_proyeccion).slice(0, 5)
        : null,
      hora_fin_proyeccion: formData.hora_fin_proyeccion
        ? String(formData.hora_fin_proyeccion).slice(0, 5)
        : null,
      servicios_estimados:
        formData.servicios_estimados === "" ||
        formData.servicios_estimados == null
          ? null
          : Number(formData.servicios_estimados),
      tipo: formData.tipo || "Sinfónico",
      zona: formData.zona?.trim() || null,
      token_publico: formData.token_publico || null,
      estado: formData.estado || "Borrador",
      nomenclador: formData.nomenclador || null,
      notificaciones_habilitadas: formData.notificaciones_habilitadas !== false, // default true
    };

    // Ajuste de seguridad para coordinadores
    if (isCoordinator) {
      payload.tipo = "Ensamble";
    }

    try {
      let targetId = editingId;

      if (editingId) {
        // ACTUALIZACIÓN
        const { error: updateError } = await supabase
          .from("programas")
          .update(payload)
          .eq("id", editingId);
        if (updateError) throw updateError;
      } else {
        // CREACIÓN NUEVA
        const { data: newData, error: insertError } = await supabase
          .from("programas")
          .insert([payload])
          .select()
          .single(); // Usamos single para obtener el ID directamente

        if (insertError) throw insertError;
        targetId = newData.id;
      }

      // 2. Gestión de Relaciones (solo si tenemos un ID válido)
      if (targetId) {
        // --- CORRECCIÓN: CREACIÓN AUTOMÁTICA DE BLOQUE REPERTORIO ---
        // Solo si es una creación nueva (!editingId)
        if (!editingId) {
          const { error: blockError } = await supabase
            .from("programas_repertorios") // <--- NOMBRE DE TABLA CORRECTO
            .insert([
              {
                id_programa: targetId, // <--- CAMPO CORRECTO (no id_gira)
                nombre: "Repertorio", // <--- CAMPO CORRECTO (no titulo)
                orden: 0,
              },
            ]);

          if (blockError)
            console.warn("Error creando bloque por defecto:", blockError);
        }
        // Localidades
        await supabase
          .from("giras_localidades")
          .delete()
          .eq("id_gira", targetId);
        if (selectedLocations.size > 0) {
          const locPayload = Array.from(selectedLocations).map((lid) => ({
            id_gira: targetId,
            id_localidad: lid,
          }));
          const { error: locError } = await supabase
            .from("giras_localidades")
            .insert(locPayload);
          if (locError) console.error("Error en localidades:", locError);
        }

        // Fuentes (Ensambles/Familias)
        await supabase.from("giras_fuentes").delete().eq("id_gira", targetId);
        if (selectedSources.length > 0) {
          const srcPayload = selectedSources.map((s) => ({
            id_gira: targetId,
            tipo: s.tipo,
            valor_id: s.valor_id || null,
            valor_texto: s.valor_texto || null,
          }));
          const { error: srcError } = await supabase
            .from("giras_fuentes")
            .insert(srcPayload);
          if (srcError) console.error("Error en fuentes:", srcError);
        }

        // Staff Artístico
        if (selectedStaff.length > 0) {
          const staffPayload = selectedStaff.map((s) =>
            stampRosterActor(
              {
                id_gira: targetId,
                id_integrante: s.id_integrante,
                rol: s.rol,
              },
              user?.id,
            ),
          );
          const { error: staffError } = await supabase
            .from("giras_integrantes")
            .upsert(staffPayload, { onConflict: "id_gira,id_integrante" });
          if (staffError) console.error("Error en staff:", staffError);
        }

        const { data: staffRows, error: staffReadError } = await supabase
          .from("giras_integrantes")
          .select("id_integrante, rol")
          .eq("id_gira", targetId)
          .in("rol", ["director", "solista"]);
        if (staffReadError) console.error("Error leyendo staff:", staffReadError);
        const keepStaff = new Set(selectedStaff.map((s) => String(s.id_integrante)));
        const staffToDrop = (staffRows || [])
          .map((row) => row.id_integrante)
          .filter((id) => !keepStaff.has(String(id)));
        if (staffToDrop.length > 0) {
          await bajaGirasIntegrantes(supabase, {
            idGira: targetId,
            actorId: user?.id,
            integranteIds: staffToDrop,
            roles: ["director", "solista"],
          });
        }

        touchOrganicoConvocado(supabase, targetId).catch((err) => {
          console.warn("organico_convocado:", err?.message || err);
        });

        // 3. Sincronización con Google Drive (Edge Function)
        // Usamos 'manage-drive' que es el estándar en tu proyecto según otros archivos
        try {
          await supabase.functions.invoke("manage-drive", {
            body: { action: "sync_program", programId: targetId },
          });
        } catch (driveErr) {
          console.warn("Error (no crítico) sincronizando Drive:", driveErr);
        }
      }

      // Finalización
      await fetchGiras();
      queryClient.invalidateQueries({ queryKey: ["gira-roster"] });
      closeForm();
      toast.success(editingId ? "Gira actualizada con éxito" : "Gira creada con éxito");
    } catch (err) {
      console.error("Error detallado al guardar gira:", err);
      toast.error(`Error al guardar: ${err.message || "Error desconocido"}`);
    } finally {
      setFormSaving(false);
    }
  };
  const handleDelete = async (e, id) => {
    if (e) e.stopPropagation();
    if (
      !(await confirm({
        title: "Eliminar gira",
        message: "¿Eliminar?",
        destructive: true,
        confirmText: "Eliminar",
      }))
    )
      return;
    setFormSaving(true);
    await supabase.functions.invoke("drive-manager", {
      body: { action: "delete_program", programId: id },
    });
    await supabase.from("programas").delete().eq("id", id);
    await fetchGiras();
    queryClient.invalidateQueries({ queryKey: ["gira-roster"] });
    setFormSaving(false);
  };
  const handleCancelGira = async (gira) => {
    if (isGiraCancelada(gira)) return;

    const muestraNotify = giraMuestraOpcionNotificar(gira);
    const puedeNotificar = giraPuedeNotificarMasivo(gira);

    const confirmOptions = {
      title: "Cancelar programa",
      message: `La gira "${gira.nombre_gira}" pasará a estado Cancelada. Sus eventos dejarán de aparecer en la agenda y calendarios; la gira seguirá visible en este listado.`,
      confirmText: "Cancelar programa",
      cancelText: "Volver",
      destructive: true,
    };

    if (muestraNotify) {
      confirmOptions.checkbox = {
        label: "Notificar esta cancelación a los músicos confirmados",
        defaultChecked: puedeNotificar,
        disabled: !puedeNotificar,
        hint: !puedeNotificar ? "Notificaciones desactivadas en esta gira" : "",
      };
    }

    const result = await confirm(confirmOptions);
    const confirmed = muestraNotify ? result?.confirmed === true : result === true;
    if (!confirmed) return;

    const shouldNotify = muestraNotify ? !!result?.checked && puedeNotificar : false;
    const loadingToastId = toast.loading(
      shouldNotify
        ? "Cancelando gira y enviando notificaciones…"
        : "Cancelando gira…",
    );
    setActionLoading(true);

    try {
      let emails = [];
      if (shouldNotify) {
        const { roster } = await fetchGiraRosterCached(
          supabase,
          queryClient,
          gira,
        );
        const confirmadosConMail = (roster || []).filter(
          (m) => m.estado_gira === "confirmado" && hasNotifiableMail(m),
        );
        emails = confirmadosConMail.map(notifiableMailOf).filter(Boolean);
        const primerNombre =
          confirmadosConMail[0]?.nombre_completo || "Participante";

        if (emails.length > 0) {
          const { data: mailData, error: mailError } =
            await supabase.functions.invoke("mails_produccion", {
              body: {
                action: "enviar_mail",
                templateId: "convocatoria_gira",
                bcc: emails,
                nombre: primerNombre,
                gira: gira.nombre_gira,
                detalle: {
                  variant: "GIRA_CANCELADA",
                  nomenclador: gira.nomenclador || gira.nombre_gira,
                  fecha_desde: gira.fecha_desde || "",
                  fecha_hasta: gira.fecha_hasta || "",
                  zona: gira.zona || "",
                  reason:
                    "La gira ha sido cancelada y ya no forma parte del cronograma.",
                },
              },
            });

          if (mailError || mailData?.error) {
            const msg =
              mailError?.message || mailData?.error || "Error desconocido";
            toast.error(
              `No se pudo enviar el correo: ${msg}. La gira no se cancelará.`,
              { id: loadingToastId },
            );
            return;
          }
        }
      }

      const { error } = await supabase
        .from("programas")
        .update({ estado: "Cancelada" })
        .eq("id", gira.id);

      if (error) {
        toast.error(`Error al cancelar: ${error.message}`, {
          id: loadingToastId,
        });
        return;
      }

      toast.success(
        `Gira "${gira.nombre_gira}" cancelada${
          shouldNotify && emails.length > 0
            ? ` y ${emails.length} músico(s) notificado(s)`
            : ""
        }.`,
        { id: loadingToastId },
      );
      queryClient.invalidateQueries({ queryKey: ["gira-roster"] });
      fetchGiras();
    } catch (err) {
      console.error("Error cancelando gira:", err);
      toast.error(
        `Error inesperado: ${err.message || "Error desconocido"}`,
        { id: loadingToastId },
      );
    } finally {
      setActionLoading(false);
    }
  };
  const startEdit = async (gira, options = {}) => {
    if (scrollContainerRef.current) {
      sessionStorage.setItem(
        "giras_edit_scroll",
        scrollContainerRef.current.scrollTop,
      );
    }
    setFormFocusSection(options.focusSection || null);
    await loadGiraIntoForm(gira);
    setIsAdding(false);
  };
  const closeForm = () => {
    setIsAdding(false);
    setEditingId(null);
    setFormFocusSection(null);
    setFormData({
      nombre_gira: "",
      subtitulo: "",
      fecha_desde: "",
      fecha_hasta: "",
      hora_inicio_proyeccion: "",
      hora_fin_proyeccion: "",
      servicios_estimados: null,
      tipo: "Sinfónico",
      zona: "",
      otros_comentarios: "",
    });
    setSelectedLocations(new Set());
    setSelectedSources([]);
    setSelectedStaff([]);
  };

  useEffect(() => {
    if (editingId && mode !== "LIST" && mode !== "EDICION") closeForm();
  }, [mode, editingId]);

  const handleCommentNavigation = (type, entityId) => {
    const currentGira = giras.find((g) => g.id === globalCommentsGiraId);
    if (!currentGira) return;
    setGlobalCommentsGiraId(null);
    if (type === "EVENTO") updateView("AGENDA", currentGira.id);
    else if (type === "OBRA") updateView("REPERTOIRE", currentGira.id);
    else if (type === "HABITACION")
      updateView("LOGISTICS", currentGira.id, "rooming");
  };

  const [resolvedRoster, setResolvedRoster] = useState(null);
  const handleRosterResolved = (rosterData) => setResolvedRoster(rosterData);
  const enrichedRoster = useMemo(
    () => (!enrichedRosterData ? [] : enrichedRosterData),
    [enrichedRosterData],
  );
  const toggleFilterStatus = (status) =>
    setFilterStatus((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(status)) newSet.delete(status);
      else newSet.add(status);
      writeGirasListFilters(user?.id, filterType, newSet, filterEnsambleId);
      return newSet;
    });

  const ensambleFilterOptions = useMemo(() => {
    // Solo ensambles regionales: sin CF ni Jazz Band (siguen matcheando vía familia/CF).
    return filterEnsamblesForConvocatoriaView(ensemblesCatalog, "ensambles")
      .filter((e) => !isEnsamblePruebaLabel(e?.ensamble))
      .sort((a, b) =>
        String(a.ensamble || "").localeCompare(String(b.ensamble || ""), "es"),
      )
      .map((e) => ({
        id: e.id,
        label: e.ensamble,
        subLabel: e.id_familia || undefined,
      }));
  }, [ensemblesCatalog]);

  const selectedFilterEnsamble = useMemo(() => {
    if (filterEnsambleId == null) return null;
    return (
      ensemblesCatalog.find((e) => Number(e.id) === Number(filterEnsambleId)) ||
      null
    );
  }, [ensemblesCatalog, filterEnsambleId]);

  useEffect(() => {
    if (filterEnsambleId == null || ensambleFilterOptions.length === 0) return;
    const allowed = ensambleFilterOptions.some(
      (o) => Number(o.id) === Number(filterEnsambleId),
    );
    if (allowed) return;
    setFilterEnsambleId(null);
    writeGirasListFilters(user?.id, filterType, filterStatus, null);
  }, [
    filterEnsambleId,
    ensambleFilterOptions,
    user?.id,
    filterType,
    filterStatus,
  ]);

  const setFilterEnsambleAndPersist = (ensambleId) => {
    const eid =
      ensambleId == null || ensambleId === ""
        ? null
        : Number(ensambleId);
    const next = Number.isFinite(eid) ? eid : null;
    setFilterEnsambleId(next);
    writeGirasListFilters(user?.id, filterType, filterStatus, next);
  };

  const listReferenceDate = toLocalDateString();

  const canSeeCanceladas = isEditor || isManagement;

  const filteredGiras = useMemo(() => {
    return giras
      .filter((g) => {
        if (filterType.size > 0 && !filterType.has(g.tipo)) return false;
        if (
          !programOverlapsDateRange(
            g,
            filterDateStart,
            filterDateEnd,
            listReferenceDate,
          )
        ) {
          return false;
        }
        const estadoGira = normalizeGiraEstado(g.estado);
        if (isGiraCancelada(estadoGira) && !canSeeCanceladas) return false;
        if (filterStatus.size > 0 && !filterStatus.has(estadoGira)) return false;
        if (isOrchestralDraftHidden(g)) return false;
        if (selectedFilterEnsamble) {
          const cls = classifyProgramaEnsambleConvocatoria(
            g,
            selectedFilterEnsamble,
          );
          if (cls.status !== "convocado") return false;
        }
        return true;
      })
      .sort((a, b) => compareProgramsForList(a, b, listReferenceDate));
  }, [
    giras,
    filterType,
    filterDateStart,
    filterDateEnd,
    filterStatus,
    listReferenceDate,
    isOrchestralDraftHidden,
    selectedFilterEnsamble,
    canSeeCanceladas,
  ]);

  const needsYearBoundarySlot =
    showNextYearSuggestion || currentYearSummaryAtBoundary;

  const lastCurrentYearProgramIndex = useMemo(() => {
    if (!needsYearBoundarySlot) return -1;
    return indexOfLastProgramInCalendarYear(
      filteredGiras,
      summaryCalendarYear,
      listReferenceDate,
    );
  }, [
    needsYearBoundarySlot,
    filteredGiras,
    summaryCalendarYear,
    listReferenceDate,
  ]);

  const currentYearSummaryBar = showCurrentYearSummary ? (
    <GirasYearSummaryBar
      year={summaryYear}
      programCounts={yearProgramCounts}
      draftProgramCounts={visibleDraftProgramCounts}
      ensayosConvocados={yearEnsayosConvocados}
      ensayosBorrador={yearEnsayosBorrador}
      girasLocalesByTipo={yearGirasLocalesByTipo}
      homeLocalidadLabel={yearHomeLocalidadLabel}
      isLoading={yearSummaryLoading}
    />
  ) : null;

  const nextYearSummaryBar = showNextYearSummary ? (
    <GirasYearSummaryBar
      year={nextSummaryYear}
      programCounts={nextYearProgramCounts}
      draftProgramCounts={visibleNextDraftProgramCounts}
      ensayosConvocados={nextYearEnsayosConvocados}
      ensayosBorrador={nextYearEnsayosBorrador}
      girasLocalesByTipo={nextYearGirasLocalesByTipo}
      homeLocalidadLabel={nextYearHomeLocalidadLabel}
      isLoading={nextYearSummaryLoading}
    />
  ) : null;

  const nextYearSuggestionButton = showNextYearSuggestion ? (
    <button
      type="button"
      onClick={extendRangeToNextYear}
      title={`Extender el rango hasta el 31/12/${nextYearEnd.slice(0, 4)}`}
      className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-600 shadow-sm hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-700"
    >
      <IconCalendar size={16} className="shrink-0" />
      Ver próximo año
      <IconChevronRight size={16} className="shrink-0 opacity-70" />
    </button>
  ) : null;

  /** Separador fin de año en curso: botón «próximo año» o resumen 20XX si ya se extendió. */
  const yearBoundaryContent = showNextYearSuggestion
    ? nextYearSuggestionButton
    : currentYearSummaryAtBoundary
      ? currentYearSummaryBar
      : null;

  /** Pie del listado: resumen del año siguiente, o del año en curso si no hay dual. */
  const listFooterSummary = showNextYearSummary
    ? nextYearSummaryBar
    : showCurrentYearSummary && !currentYearSummaryAtBoundary
      ? currentYearSummaryBar
      : null;

  const toggleFilterType = (type) =>
    setFilterType((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(type)) newSet.delete(type);
      else newSet.add(type);
      writeGirasListFilters(user?.id, newSet, filterStatus, filterEnsambleId);
      return newSet;
    });

  const allCalendarEvents = useMemo(() => {
    return giras
      .filter(
        (gira) => !isOrchestralDraftHidden(gira) && !isGiraCancelada(gira),
      )
      .flatMap((gira) => {
      if (!gira.eventos) return [];

      return gira.eventos
        .map((evento) => {
          // 1. Validación: Si faltan datos, no procesamos
          if (!evento.fecha || !evento.hora_inicio) return null;

          const startStr = `${evento.fecha}T${evento.hora_inicio}`;
          const startDate = new Date(startStr);

          // 2. Validación: Si la fecha generada es inválida
          if (isNaN(startDate.getTime())) return null;

          const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000);

          return {
            id: evento.id,
            title: gira.nombre_gira,
            subtitle: evento.locaciones?.nombre || "",
            start: startStr,
            end: endDate.toISOString(), // Ahora es seguro llamarlo
            programLabel: (
              evento.tipos_evento?.nombre || "Evento"
            ).toUpperCase(),
            programType: gira.tipo,
            programName: gira.nombre_gira,
            location: evento.locaciones?.nombre || "Sin lugar",
            giraId: gira.id,
            eventType: evento.tipos_evento?.nombre || "",
          };
        })
        .filter(Boolean); // 3. Filtramos los nulos (eventos inválidos)
    });
  }, [giras, isOrchestralDraftHidden]);

  const handleUpdateCalendarEvent = async (eventData) => {
    setFormSaving(true);
    try {
      const { error } = await supabase
        .from("eventos")
        .update({
          fecha: eventData.start.split("T")[0],
          hora_inicio: eventData.start.split("T")[1],
        })
        .eq("id", eventData.id);
      if (error) throw error;
      await fetchGiras();
    } catch (err) {
      toast.error("Error al actualizar: " + err.message);
    } finally {
      setFormSaving(false);
    }
  };

  const canEditGira = (gira) => {
    if (isEditor) return true;
    if (gira.tipo !== "Ensamble") return false;
    const fuentes = gira.giras_fuentes || [];
    return fuentes.some(
      (f) => f.tipo === "ENSAMBLE" && coordinatedEnsembles.has(f.valor_id),
    );
  };

  const canCreate = isEditor || coordinatedEnsembles.size > 0;
  const isDetailView =
    [
      "AGENDA",
      "REPERTOIRE",
      "ROSTER",
      "LOGISTICS",
      "MEALS_PERSONAL",

      "DIFUSION",
      "EDICION",
    ].includes(mode) && selectedGira;

  const tourNavItems = [
    { mode: "AGENDA", label: "Agenda", icon: IconCalendar },
    { mode: "REPERTOIRE", label: "Repertorio", icon: IconMusic },
    { mode: "MEALS_PERSONAL", label: "Mis Comidas", icon: IconUtensils },
    { mode: "LOGISTICS", label: "Logística", icon: IconSettingsWheel },
    { mode: "ROSTER", label: "Personal", icon: IconUsers },
    { mode: "DIFUSION", label: "Difusión", icon: IconMegaphone },
    { mode: "EDICION", label: "Edición", icon: IconEdit },
  ];
  const shortDateRangeLabel = useMemo(() => {
    if (!selectedGira?.fecha_desde || !selectedGira?.fecha_hasta) return "";
    try {
      return `(${format(parseISO(selectedGira.fecha_desde), "dd/MM")} - ${format(
        parseISO(selectedGira.fecha_hasta),
        "dd/MM",
      )})`;
    } catch {
      return "";
    }
  }, [selectedGira?.fecha_desde, selectedGira?.fecha_hasta]);

  const listSaving = formSaving || loading;

  const renderInlineGiraForm = useCallback(
    (gira) => (
      <div id={`gira-form-${gira.id}`}>
        <GiraForm
          key={gira.id}
          supabase={supabase}
          giraId={gira.id}
          formData={formData}
          setFormData={setFormData}
          onCancel={closeForm}
          onSave={handleSave}
          onRefresh={async () => {
            await fetchGiras();
          }}
          loading={listSaving}
          isNew={false}
          enableAutoSave={true}
          locationsList={locationsList}
          selectedLocations={selectedLocations}
          setSelectedLocations={setSelectedLocations}
          ensemblesList={ensemblesList}
          allIntegrantes={allIntegrantes}
          selectedSources={selectedSources}
          setSelectedSources={setSelectedSources}
          selectedStaff={selectedStaff}
          setSelectedStaff={setSelectedStaff}
          isCoordinator={isCoordinator}
          coordinatedEnsembles={coordinatedEnsembles}
          focusSection={formFocusSection}
          onFocusSectionConsumed={() => setFormFocusSection(null)}
        />
      </div>
    ),
    [
      supabase,
      formData,
      setFormData,
      closeForm,
      handleSave,
      fetchGiras,
      listSaving,
      locationsList,
      selectedLocations,
      setSelectedLocations,
      ensemblesList,
      allIntegrantes,
      selectedSources,
      setSelectedSources,
      selectedStaff,
      setSelectedStaff,
      isCoordinator,
      coordinatedEnsembles,
      formFocusSection,
    ],
  );

  const renderGiraCard = useCallback(
    (gira) => {
      const userCanEditThis = canEditGira(gira);
      const isHighlighted =
        highlightedGiraId && String(gira.id) === String(highlightedGiraId);
      return (
        <div id={`gira-card-${gira.id}`}>
          <GiraCard
            gira={gira}
            updateView={updateView}
            isEditor={userCanEditThis}
            isPersonal={isPersonal}
            userRole={userRole}
            startEdit={startEdit}
            handleDelete={handleDelete}
            setGlobalCommentsGiraId={setGlobalCommentsGiraId}
            setCommentsState={setCommentsState}
            activeMenuId={activeMenuId}
            setActiveMenuId={setActiveMenuId}
            showRepertoireInCards={showRepertoireInCards}
            ensemblesList={ensemblesList}
            onMove={handleOpenMove}
            onDuplicate={handleOpenDup}
            supabase={supabase}
            onCancel={() => handleCancelGira(gira)}
            isHighlighted={isHighlighted}
            onEstadoChange={fetchGiras}
          />
        </div>
      );
    },
    [
      canEditGira,
      highlightedGiraId,
      updateView,
      isPersonal,
      userRole,
      startEdit,
      handleDelete,
      setGlobalCommentsGiraId,
      setCommentsState,
      activeMenuId,
      setActiveMenuId,
      showRepertoireInCards,
      ensemblesList,
      handleOpenMove,
      handleOpenDup,
      supabase,
      handleCancelGira,
      fetchGiras,
    ],
  );

  return (
    <div className="relative flex h-full min-h-0 min-w-0 flex-col bg-slate-50">
      {dialog}
      <div className="bg-white border-b border-slate-200 sticky top-0 shadow-sm shrink-0 z-40">
        {isDetailView ? (
          <div className="px-2.5 sm:px-4 py-1.5 sm:py-2 flex flex-col sm:flex-row items-center justify-between gap-1.5 sm:gap-3 print:hidden min-w-0">
            <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto min-w-0">
              <AppNavLink
                tab="giras"
                className={`p-1.5 sm:p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors ${
                  isGuest ? "invisible" : ""
                }`}
                title="Volver al listado"
              >
                {" "}
                <IconArrowLeft size={20} />{" "}
              </AppNavLink>
              <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                <h2 className="text-sm sm:text-m font-bold text-slate-800 truncate leading-tight">
                  {`${selectedGira.mes_letra} | ${selectedGira.nomenclador}. ${selectedGira.nombre_gira}`}
                  {shortDateRangeLabel && (
                    <span className="ml-2 text-xs font-normal text-slate-500">
                      {shortDateRangeLabel}
                    </span>
                  )}
                </h2>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {isGuest && !user.isGeneral && (
                    <div className="hidden sm:flex animate-in fade-in items-center gap-1 bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full text-[10px] font-bold border border-indigo-200 whitespace-nowrap">
                      <IconUsers size={12} />
                      {user.nombre} {user.apellido}
                    </div>
                  )}
                  <span className="font-medium bg-indigo-50 text-indigo-700 px-1.5 rounded text-xs">
                    {selectedGira.tipo}
                  </span>
                  <span className="truncate text-xs text-slate-500">
                    {selectedGira.zona}
                  </span>
                </div>
              </div>
            </div>

            {isEditor && (
              <div className="hidden md:flex items-center gap-2">
                <SectionStatusControl
                  supabase={supabase}
                  giraId={selectedGira.id}
                  sectionKey={activeSection?.key || "GENERAL"}
                  sectionLabel={activeSection?.label || "Estado General"}
                  currentUserId={user.id}
                  onUpdate={fetchGiras}
                  roster={enrichedRoster}
                  calculationData={{ hospedajeExcluidosIds }}
                />
                <CommentButton
                  supabase={supabase}
                  entityType="GIRA"
                  entityId={String(selectedGira.id)}
                  onClick={() => {
                    // console.log(
                    //   "Abriendo comentarios para Gira ID:",
                    //   selectedGira.id,
                    // );
                    setCommentsState({
                      type: "GIRA",
                      id: String(selectedGira.id),
                      title: selectedGira.nombre_gira,
                    });
                  }}
                  className="hover:bg-indigo-50"
                />
              </div>
            )}
            {(isEditor || isPersonal || isGuest || isDifusion) && ( // <--- AGREGAR isDifusion aquí
              <div className="flex items-center justify-end gap-1.5 sm:gap-2 w-full sm:w-auto min-w-0 flex-wrap sm:flex-nowrap">
                {showGiraGruposFilter && (
                  <GiraGruposFilterControl
                    options={grupoFilterOptions}
                    filterGrupoIds={filterGrupoIds}
                    onFilterChange={setFilterGrupoIds}
                    includeGeneralEvents={includeGeneralEvents}
                    onIncludeGeneralChange={setIncludeGeneralEvents}
                    onSelectionChange={setGrupoFilterSelection}
                    className="shrink-0 max-w-full"
                  />
                )}
                <div className="flex items-center justify-between gap-0.5 bg-slate-100 p-0.5 sm:p-1 rounded-lg flex-1 sm:flex-none overflow-hidden max-w-full min-w-0">
                {tourNavItems
                  .filter((item) => {
                    // RESTRICCIÓN PARA ROL DIFUSIÓN: Solo ve la tab de Difusión
                    if (isDifusion) return item.mode === "DIFUSION";

                    if (item.mode === "MEALS_PERSONAL")
                      return isGuest && !user.isGeneral;

                    if (item.mode === "EDICION")
                      return canEditGira(selectedGira);

                    if (isEditor || canEditGira(selectedGira)) return true;

                    return ["AGENDA", "REPERTOIRE", "SEATING"].includes(
                      item.mode,
                    );
                  })
                  .map((item) => {
                    const isActive = mode === item.mode;
                    return (
                      <AppNavLink
                        key={item.mode}
                        tab="giras"
                        giraId={selectedGira.id}
                        view={item.mode}
                        className={`flex items-center justify-center ${isActive ? "gap-1" : "gap-0.5"} px-1 sm:px-3 py-1 sm:py-1.5 rounded-md text-[10px] sm:text-xs font-bold transition-all whitespace-nowrap ${isActive ? "flex-[1.4] sm:flex-none" : "flex-1 sm:flex-none"} min-w-0 ${
                          isActive
                            ? "bg-white text-indigo-600 shadow-sm"
                            : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
                        }`}
                        title={item.label}
                      >
                        <item.icon size={14} strokeWidth={isActive ? 2.5 : 2} />
                        <span className={`${isActive ? "inline" : "hidden"} sm:hidden 2xl:inline truncate max-w-[72px]`}>
                          {item.label}
                        </span>
                      </AppNavLink>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="w-full min-w-0 md:w-auto">
              <GirasListControls
                mode={mode}
                updateView={updateView}
                showRepertoireInCards={showRepertoireInCards}
                setShowRepertoireInCards={setShowRepertoireInCards}
                showFiltersMobile={showFiltersMobile}
                setShowFiltersMobile={setShowFiltersMobile}
                filterDateStart={filterDateStart}
                setFilterDateStart={setFilterDateStart}
                filterDateEnd={filterDateEnd}
                setFilterDateEnd={setFilterDateEnd}
                filterType={filterType}
                toggleFilterType={toggleFilterType}
                PROGRAM_TYPES={PROGRAM_TYPES}
                filterStatus={filterStatus}
                toggleFilterStatus={toggleFilterStatus}
                filterEnsambleId={filterEnsambleId}
                setFilterEnsambleId={setFilterEnsambleAndPersist}
                ensambleFilterOptions={ensambleFilterOptions}
                listLayout={listLayout}
                setListLayout={updateListLayout}
                expandAllConcerts={expandAllConcerts}
                setExpandAllConcerts={setExpandAllConcerts}
                showCanceladaFilter={canSeeCanceladas}
              />
            </div>
            {canSyncNomencladores && (
              <div className="flex items-center gap-3">
                <div className="hidden sm:block">
                  <button
                    id="btn-sync-global"
                    onClick={handleGlobalSync}
                    className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 p-2 rounded-full transition-colors flex items-center justify-center border border-indigo-200"
                    title="Actualizar nomencladores y carpetas en Drive"
                  >
                    {" "}
                    <IconDrive size={20} />{" "}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div
        ref={scrollContainerRef}
        className={`relative min-h-0 min-w-0 flex-1 overflow-y-auto bg-slate-50 print:h-auto print:overflow-visible ${
          mode === "AGENDA" || mode === "FULL_AGENDA"
            ? "overflow-x-hidden"
            : "overflow-x-auto"
        }`}
      >
        {mode === "FULL_AGENDA" && (
          <AgendaGeneral
            supabase={supabase}
            onOpenRepertoire={(gid) => updateView("REPERTOIRE", gid)}
          />
        )}
        {mode === "CALENDAR" && <MusicianCalendar supabase={supabase} />}
        {mode === "WEEKLY" && (
          <WeeklyCalendar
            rawEvents={allCalendarEvents}
            tours={giras}
            updateEventInSupabase={handleUpdateCalendarEvent}
          />
        )}
        {(mode === "AGENDA" || mode === "EDICION") && selectedGira && (
          <GiraAgenda
            supabase={supabase}
            gira={selectedGira}
            onBack={() => updateView("LIST")}
            onOpenRepertoire={(gid) => updateView("REPERTOIRE", gid)}
            giraGrupos={giraGrupos}
            filterGrupoIds={filterGrupoIds}
            setFilterGrupoIds={setFilterGrupoIds}
            includeGeneralEvents={includeGeneralEvents}
            setIncludeGeneralEvents={setIncludeGeneralEvents}
            hideGruposToolbarFilter
          />
        )}
        {mode === "REPERTOIRE" && selectedGira && (
          <ProgramRepertoire
            supabase={supabase}
            program={selectedGira}
            initialTab={currentTab}
            onBack={() => updateView("LIST")}
            onRefreshGira={handleGiraUpdate}
          />
        )}
        {mode === "SEATING" && selectedGira && (
          <ProgramSeating
            supabase={supabase}
            program={selectedGira}
            onBack={() => updateView("LIST")}
            onRefreshGira={handleGiraUpdate}
          />
        )}
        {mode === "ROSTER" && selectedGira && (
          <GiraRoster
            supabase={supabase}
            gira={selectedGira}
            onBack={() => updateView("LIST")}
            onDataChange={handleChildDataChange}
            onNotificacionInicialSent={() => fetchGiras()}
            onRefreshGira={handleGiraUpdate}
          />
        )}
        {mode === "DIFUSION" && selectedGira && (
          <GiraDifusion
            supabase={supabase}
            gira={selectedGira}
            onBack={() => updateView("LIST")}
          />
        )}
        {mode === "LOGISTICS" && selectedGira && !isGuest && (
          <LogisticsDashboard
            supabase={supabase}
            gira={selectedGira}
            initialTab={currentTab}
            onBack={() => updateView("LIST")}
            onDataChange={handleChildDataChange}
            hospedajeExcluidosIds={hospedajeExcluidosIds}
            giraGrupos={giraGrupos}
            filterGrupoIds={filterGrupoIds}
            includeGeneralEvents={includeGeneralEvents}
          />
        )}
        {mode === "MEALS_PERSONAL" && selectedGira && (
          <div className="h-full flex flex-col bg-slate-50">
            <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-2 shrink-0">
              <button
                onClick={() => updateView("LIST")}
                className="p-2 hover:bg-slate-100 rounded-full text-slate-500"
              >
                <IconArrowLeft size={20} />
              </button>
              {<ManualTrigger section="mis_comidas" size="sm" />}
              <h2 className="text-lg font-bold text-slate-800">
                Mi Asistencia -{" "}
                <span className="text-slate-500 text-sm font-normal">
                  {selectedGira.nombre_gira}
                </span>
              </h2>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <MealsAttendancePersonal
                supabase={supabase}
                gira={selectedGira}
                userId={user.id}
              />
            </div>
          </div>
        )}
        {mode === "EDICION" && selectedGira && (
          <ProgramEditModal>
            <GiraForm
              supabase={supabase}
              giraId={selectedGira.id}
              formData={formData}
              setFormData={setFormData}
              onCancel={() => {
                closeForm();
                updateView("AGENDA");
              }}
              onSave={handleSave}
              onRefresh={handleGiraUpdate}
              loading={loading}
              isNew={false}
              enableAutoSave={true}
              locationsList={locationsList}
              selectedLocations={selectedLocations}
              setSelectedLocations={setSelectedLocations}
              ensemblesList={ensemblesList}
              allIntegrantes={allIntegrantes}
              selectedSources={selectedSources}
              setSelectedSources={setSelectedSources}
              selectedStaff={selectedStaff}
              setSelectedStaff={setSelectedStaff}
            />
          </ProgramEditModal>
        )}
        {(loading || deepLinkLoading) && !selectedGira && mode !== "LIST" && mode !== "CALENDAR" && (
          <div className="flex h-full items-center justify-center text-slate-400">
            <IconLoader className="animate-spin mr-2" /> Cargando programa...
          </div>
        )}

        {mode === "LIST" && (
          <div className="p-4 space-y-4">
            {!editingId && (
              <>
                <div className="flex flex-col gap-1.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => applyListDatePreset("year")}
                    aria-pressed={isFullYearRange}
                    title={
                      isFullYearRange
                        ? "Volver al listado desde hoy"
                        : "Mostrar programas de todo el año en curso"
                    }
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                      isFullYearRange
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                        : "border-dashed border-slate-300 text-slate-500 hover:border-indigo-500 hover:bg-indigo-50"
                    }`}
                  >
                    <IconCalendar size={14} />
                    Ver año completo
                  </button>
                  <button
                    type="button"
                    onClick={() => applyListDatePreset("twoMonths")}
                    aria-pressed={isTwoMonthsRange}
                    title={
                      isTwoMonthsRange
                        ? "Volver al listado desde hoy"
                        : "Incluir programas desde hace dos meses"
                    }
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                      isTwoMonthsRange
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                        : "border-dashed border-slate-300 text-slate-500 hover:border-indigo-500 hover:bg-indigo-50"
                    }`}
                  >
                    <IconClock size={14} />
                    Ver dos meses atrás
                  </button>
                  {canCreate && !isAdding && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsAdding(true);

                        // 1. PRE-SELECCIONAR ENSAMBLES SI ES COORDINADOR (pero no coordinador general)
                        let initialSources = [];
                        if (isCoordinator && !isCoordGeneral) {
                          initialSources = Array.from(coordinatedEnsembles).map(
                            (id) => {
                              const ens = ensemblesList.find(
                                (e) => e.value === id,
                              );
                              return {
                                tipo: "ENSAMBLE",
                                valor_id: id,
                                label: ens ? ens.label : "Mi Ensamble",
                              };
                            },
                          );
                        }

                        setFormData({
                          nombre_gira: "",
                          subtitulo: "",
                          fecha_desde: "",
                          fecha_hasta: "",
                          hora_inicio_proyeccion: "",
                          hora_fin_proyeccion: "",
                          servicios_estimados: null,
                          // 2. FORZAR TIPO
                          tipo: isCoordinator
                            ? "Ensamble"
                            : isEditor
                              ? "Sinfónico"
                              : "Ensamble",
                          zona: "",
                          token_publico: "",
                          otros_comentarios: "",
                        });

                        setSelectedLocations(new Set());
                        setSelectedSources(initialSources);
                        setSelectedStaff([]);
                      }}
                      title={
                        isCoordinator
                          ? "Nuevo Programa de Ensamble"
                          : "Crear Nuevo Programa"
                      }
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:border-indigo-500 hover:bg-indigo-50"
                    >
                      <IconPlus size={14} />
                      Programa
                    </button>
                  )}
                </div>
                {canCreate && isAdding && (
                  <GiraForm
                    supabase={supabase}
                    giraId={null}
                    formData={formData}
                    setFormData={setFormData}
                    // ... (props existentes) ...
                    onCancel={closeForm}
                    onSave={handleSave}
                    onRefresh={async () => {
                      await fetchGiras();
                      closeForm();
                    }}
                    loading={listSaving}
                    isNew={true}
                    locationsList={locationsList}
                    selectedLocations={selectedLocations}
                    setSelectedLocations={setSelectedLocations}
                    ensemblesList={ensemblesList}
                    allIntegrantes={allIntegrantes}
                    selectedSources={selectedSources}
                    setSelectedSources={setSelectedSources}
                    selectedStaff={selectedStaff}
                    setSelectedStaff={setSelectedStaff}
                    // --- NUEVAS PROPS PARA VALIDACIÓN ---
                    isCoordinator={isCoordinator}
                    coordinatedEnsembles={coordinatedEnsembles}
                  />
                )}
              </>
            )}
            {girasFetching && giras.length > 0 && (
              <div className="flex items-center justify-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50/90 px-3 py-1.5 text-xs font-bold text-indigo-700">
                <IconLoader className="animate-spin" size={14} />
                Actualizando programas…
              </div>
            )}
            {filteredGiras.length === 0 && !loading && !isAdding && (
              <div className="text-center py-10 text-slate-400">
                No se encontraron programas en el rango seleccionado.
              </div>
            )}
            {filteredGiras.length === 0 &&
              !loading &&
              !isAdding &&
              yearBoundaryContent}
            {filteredGiras.length > 0 &&
              lastCurrentYearProgramIndex < 0 &&
              yearBoundaryContent}
            {filteredGiras.length > 0 &&
              (listLayout === "table" ? (
                <GirasTableList
                  giras={filteredGiras}
                  rowProps={{
                    updateView,
                    isPersonal,
                    userRole,
                    startEdit,
                    setGlobalCommentsGiraId,
                    activeMenuId,
                    setActiveMenuId,
                    ensemblesList,
                    supabase,
                    onMove: handleOpenMove,
                    onDuplicate: handleOpenDup,
                    onEstadoChange: fetchGiras,
                  }}
                  canEditGira={canEditGira}
                  highlightedGiraId={highlightedGiraId}
                  onDeleteGira={handleCancelGira}
                  showRepertoire={showRepertoireInCards}
                  expandAllConcerts={expandAllConcerts}
                  renderAfterIndex={
                    lastCurrentYearProgramIndex >= 0
                      ? lastCurrentYearProgramIndex
                      : null
                  }
                  afterIndexContent={
                    lastCurrentYearProgramIndex >= 0
                      ? yearBoundaryContent
                      : null
                  }
                />
              ) : (
                filteredGiras.map((gira, index) => (
                  <React.Fragment key={gira.id}>
                    {renderGiraCard(gira)}
                    {index === lastCurrentYearProgramIndex &&
                      yearBoundaryContent}
                  </React.Fragment>
                ))
              ))}
            {editingId && (
              <ProgramEditModal>
                {renderInlineGiraForm(
                  filteredGiras.find(
                    (g) => String(g.id) === String(editingId),
                  ) ||
                    giras.find((g) => String(g.id) === String(editingId)) || {
                      id: editingId,
                    },
                )}
              </ProgramEditModal>
            )}
            {listFooterSummary}
          </div>
        )}
      </div>
      <MoveGiraModal
        isOpen={showMoveModal}
        onClose={() => setShowMoveModal(false)}
        onConfirm={onConfirmMove}
        gira={actionGira}
        loading={actionLoading}
      />
      <DuplicateGiraModal
        isOpen={showDupModal}
        onClose={() => setShowDupModal(false)}
        onConfirm={onConfirmDup}
        gira={actionGira}
        loading={actionLoading}
      />
      {globalCommentsGiraId && (
        <GlobalCommentsViewer
          supabase={supabase}
          giraId={globalCommentsGiraId}
          onClose={() => setGlobalCommentsGiraId(null)}
          onNavigate={handleCommentNavigation}
        />
      )}
      {commentsState && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/20 backdrop-blur-[1px]"
          onClick={() => setCommentsState(null)}
        >
          <div onClick={(e) => e.stopPropagation()} className="h-full">
            <CommentsManager
              supabase={supabase}
              entityType={commentsState.type}
              entityId={commentsState.id}
              title={commentsState.title}
              onClose={() => setCommentsState(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
