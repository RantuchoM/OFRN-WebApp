import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import {
  IconAlertCircle,
  IconCheck,
  IconChevronDown,
  IconDrive,
  IconExternalLink,
  IconFilter,
  IconLoader,
  IconPlus,
  IconSearch,
  IconX,
  IconYoutube,
} from "../ui/Icons";
import InstrumentationFilterModal from "./InstrumentationFilterModal";
import OrganicoVientosAddField from "./OrganicoVientosAddField";
import { fetchRosterForGira } from "../../hooks/useGiraRoster";
import { useAuth } from "../../context/AuthContext";
import { formatSecondsToTime } from "../../utils/time";
import { matchesMultiTokenSearch } from "../../utils/sanitize";
import {
  ensureImslpCatalogCache,
  ensureObrasCache,
} from "../../utils/repertoireDailyCache";
import {
  calculateInstrumentation,
  computeInstrumentationConvokedFromRoster,
  workMatchesInstrumentationFilter,
} from "../../utils/instrumentation";
import {
  buildMaxInstrumentationFilterDefaults,
  getInstrumentationFilterLabel,
  isInstrumentationFilterActive,
} from "../../utils/instrumentationFilterPresets";
import {
  getObraEstadoMobileCardStyles,
  getObraEstadoPickerRowClass,
} from "../../utils/obraEstadoStyles";
import ObraEnProgramasChip from "./ObraEnProgramasChip";
import CicloNmaChip from "./CicloNmaChip";
import SinScoreTag from "./SinScoreTag";
import AudioLinksButton from "./AudioLinksButton";
import { obraHasScoreRow } from "../../utils/obraScorePresence";
import { useCicloNmaObraMap } from "../../hooks/useCicloNmaObraMap";
import WorkProgramHistoryModal from "./WorkProgramHistoryModal";
import { fetchObraProgramPresence } from "../../services/obraProgramHistoryService";
import ImslpCatalogView, {
  resolveImslpObraId,
} from "../../views/Repertoire/ImslpCatalogView";
import { solicitarImslpCatalogRow } from "../../services/imslpCatalogService";
import RepertoireDestinationConfirm, {
  DESTINATION_MODES,
  plainWorkTitle,
} from "./RepertoireDestinationConfirm";

const LIBRARY_PAGE_SIZE = 80;

const normalizeSearchText = (value) =>
  String(value || "")
    .replace(/<[^>]*>?/gm, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const sanitizePreviewHtml = (content) => {
  let html = String(content || "");
  if (!html) return "";
  const EMPTY_INLINE_TAG_RE =
    /<(?:span|i|em|strong|b|u|small|font)[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/(?:span|i|em|strong|b|u|small|font)>/gi;
  let prev = "";
  while (prev !== html) {
    prev = html;
    html = html.replace(EMPTY_INLINE_TAG_RE, "");
  }
  html = html.replace(
    /(?:\s*<(?:div|p)[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/(?:div|p)>)+\s*$/gi,
    "",
  );
  html = html.replace(/(?:\s|&nbsp;|<br\s*\/?>)+$/gi, "");
  return html.trim();
};

export const RichTextPreview = ({ content, className = "" }) => {
  const sanitized = sanitizePreviewHtml(content);
  if (!sanitized) return null;
  return (
    <div
      className={`whitespace-pre-wrap [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4 [&_li]:ml-1 leading-tight ${className}`}
      dangerouslySetInnerHTML={{ __html: sanitized }}
    />
  );
};

const getComposers = (obra) =>
  obra.obras_compositores?.length > 0
    ? obra.obras_compositores
        .filter((oc) => !oc.rol || oc.rol === "compositor")
        .map(
          (oc) => `${oc.compositores?.apellido}, ${oc.compositores?.nombre}`,
        )
        .join(" / ")
    : obra.compositores
      ? `${obra.compositores.apellido}, ${obra.compositores.nombre}`
      : "Anónimo";

const organicoOf = (obra) =>
  String(obra?.instrumentacion || "").trim() ||
  calculateInstrumentation(obra?.obras_particellas) ||
  "";

const getArranger = (obra) => {
  const arr = obra.obras_compositores?.find((oc) => oc.rol === "arreglador");
  return arr
    ? `${arr.compositores.apellido}, ${arr.compositores.nombre}`
    : "-";
};

const splitNamesLabel = (value) =>
  String(value || "")
    .split("/")
    .map((part) => {
      const [apellido, ...resto] = part.split(",");
      return {
        apellido: (apellido || "").trim(),
        nombre: resto.join(",").trim(),
      };
    })
    .filter((p) => p.apellido || p.nombre);

const MultiLineTitle = ({ content }) => {
  if (!content) return null;
  let clean = content.replace(/^<p>|<\/p>$/g, "");
  const rawParts = clean.split(/<br\s*\/?>|<\/div><div>|\n/i);
  const parts = rawParts
    .map((p) => p.replace(/<div>|<\/div>/g, ""))
    .filter((p) => p.trim() !== "");
  if (parts.length === 0) return null;
  return (
    <div className="flex flex-col text-slate-800">
      <div
        className="text-[15px] font-bold leading-tight"
        dangerouslySetInnerHTML={{ __html: parts[0] }}
      />
      {parts.length > 1 && (
        <div className="mt-0.5 text-[11px] font-medium opacity-60 leading-tight">
          {parts.slice(1).map((line, idx) => (
            <div key={idx} dangerouslySetInnerHTML={{ __html: line }} />
          ))}
        </div>
      )}
    </div>
  );
};

/**
 * Modal reutilizable «Buscar / Agregar obra» con filtros de catálogo.
 * mode: select → elegir obra(s); toggle → marcar/desmarcar (opciones placeholder).
 * multiSelect (solo select): acumula obras y confirma con «Agregar (n)».
 */
export default function RepertoireWorkPickerModal({
  supabase,
  onClose,
  programId = null,
  applyGiraInstrumentationDefaults = true,
  mode = "select",
  multiSelect = false,
  selectedWorkIds = [],
  onSelectWork,
  onSelectWorks,
  onToggleWork,
  title = "Buscar Obra",
  accent = "indigo",
  showCreateRequest = true,
  onCreateRequest,
  allowPlaceholderReserve = false,
  placeholderReserve = null,
  overlayClassName = "z-[9999]",
  /** Mostrar acceso al catálogo IMSLP (default: modo select). */
  showImslpExplorer = null,
  /** Bloques del programa actual para elegir destino al confirmar. */
  destinationBlocks = [],
  defaultDestinationBlockId = null,
  /** IDs de obra a ocultar (p. ej. la solicitud que se está fusionando). */
  excludeWorkIds = [],
  /** Estados de obra a ocultar (p. ej. `Solicitud` al elegir destino de fusión). */
  excludeEstados = [],
}) {
  const [filters, setFilters] = useState({
    compositor: "",
    titulo: "",
    arreglador: "",
  });
  const [debouncedFilters, setDebouncedFilters] = useState(filters);
  const [instrFilters, setInstrFilters] = useState([]);
  const [stringsFilter, setStringsFilter] = useState("all");
  const [percussionFilter, setPercussionFilter] = useState("all");
  const [strictMode, setStrictMode] = useState(false);
  const [showInstrFilter, setShowInstrFilter] = useState(false);
  const instrFilterAnchorRef = useRef(null);
  const mobileInstrFilterAnchorRef = useRef(null);
  const [instrFilterAnchor, setInstrFilterAnchor] = useState(instrFilterAnchorRef);
  const [worksLibrary, setWorksLibrary] = useState([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [libraryPage, setLibraryPage] = useState(0);
  const [libraryHasMore, setLibraryHasMore] = useState(false);
  const [libraryError, setLibraryError] = useState(null);
  const [observacionesPreviewWork, setObservacionesPreviewWork] = useState(null);
  const [historyWork, setHistoryWork] = useState(null);
  const [programPresenceById, setProgramPresenceById] = useState(() => new Map());
  const worksLibraryIds = useMemo(
    () => worksLibrary.map((w) => w.id),
    [worksLibrary],
  );
  const cicloNmaByObra = useCicloNmaObraMap(supabase, worksLibraryIds);
  const [togglingId, setTogglingId] = useState(null);
  const [giraInstrHint, setGiraInstrHint] = useState(null);
  const [sortConfig, setSortConfig] = useState({
    key: "titulo",
    direction: "asc",
  });
  const [pendingIds, setPendingIds] = useState([]);
  const [pendingById, setPendingById] = useState(() => new Map());
  /** Filas IMSLP elegidas (key = imslp_catalog.id). */
  const [pendingImslpById, setPendingImslpById] = useState(() => new Map());
  const [confirmingAdd, setConfirmingAdd] = useState(false);
  const [showImslp, setShowImslp] = useState(false);
  const [showBatchConfirm, setShowBatchConfirm] = useState(false);
  const [confirmSelectedKeys, setConfirmSelectedKeys] = useState(
    () => new Set(),
  );
  const [destinationMode, setDestinationMode] = useState(
    destinationBlocks.length > 0
      ? DESTINATION_MODES.APPEND
      : DESTINATION_MODES.CREATE,
  );
  const [targetBlockId, setTargetBlockId] = useState(
    defaultDestinationBlockId
      ? String(defaultDestinationBlockId)
      : destinationBlocks[0]
        ? String(destinationBlocks[0].id)
        : "",
  );
  const [newBlockName, setNewBlockName] = useState("Repertorio");
  const [openConfirmRequest, setOpenConfirmRequest] = useState(false);

  const { user, isEditor, isArchivista } = useAuth();
  const canSolicitarImslp = Boolean(isEditor || isArchivista);

  const isMultiSelect = mode === "select" && multiSelect;
  const imslpExplorerEnabled =
    showImslpExplorer == null ? mode === "select" : Boolean(showImslpExplorer);
  const pendingImslpRows = useMemo(
    () => [...pendingImslpById.values()],
    [pendingImslpById],
  );
  const imslpToSolicitar = useMemo(
    () => pendingImslpRows.filter((row) => !resolveImslpObraId(row)),
    [pendingImslpRows],
  );
  const totalPendingCount = pendingIds.length + pendingImslpById.size;

  const destinationBlockOptions = useMemo(
    () =>
      (destinationBlocks || []).map((b) => ({
        id: b.id,
        nombre: b.nombre,
        count: b.repertorio_obras?.length ?? b.count,
      })),
    [destinationBlocks],
  );

  const confirmPreviewWorks = useMemo(() => {
    const archive = pendingIds.map((id) => {
      const work = pendingById.get(Number(id));
      return {
        key: `obra-${id}`,
        title: plainWorkTitle(work?.titulo),
        composer: work?.compositor_full || getComposers(work) || "",
        estado: work?.estado || "Oficial",
        kind: "obra",
        obraId: Number(id),
        work,
      };
    });
    const imslp = pendingImslpRows.map((row) => {
      const existing = resolveImslpObraId(row);
      return {
        key: `imslp-${row.id}`,
        title: plainWorkTitle(
          row.work_title || row.work_title_alt || row.titulo_programa,
        ),
        composer: row.composer_label || "",
        estado: existing ? "Oficial" : "Solicitud",
        kind: "imslp",
        imslpId: Number(row.id),
        obraId: existing || null,
        row,
      };
    });
    return [...archive, ...imslp];
  }, [pendingIds, pendingById, pendingImslpRows]);

  const openBatchConfirm = () => {
    setConfirmSelectedKeys(new Set(confirmPreviewWorks.map((w) => w.key)));
    setDestinationMode(
      destinationBlockOptions.length > 0
        ? DESTINATION_MODES.APPEND
        : DESTINATION_MODES.CREATE,
    );
    setTargetBlockId(
      defaultDestinationBlockId
        ? String(defaultDestinationBlockId)
        : destinationBlockOptions[0]
          ? String(destinationBlockOptions[0].id)
          : "",
    );
    if (!newBlockName.trim()) setNewBlockName("Repertorio");
    setShowBatchConfirm(true);
  };

  const selectedSet = useMemo(
    () => new Set((selectedWorkIds || []).map((id) => Number(id))),
    [selectedWorkIds],
  );
  const pendingSet = useMemo(
    () => new Set(pendingIds.map((id) => Number(id))),
    [pendingIds],
  );

  const accentPrimary =
    accent === "violet"
      ? "bg-violet-700 hover:bg-violet-800"
      : "bg-fixed-indigo-600 hover:bg-fixed-indigo-700";
  const accentFilterActive =
    accent === "violet"
      ? "bg-violet-50 border-violet-300 text-violet-700"
      : "bg-indigo-50 border-indigo-300 text-indigo-700";
  const accentRowSelected =
    accent === "violet" ? "ring-2 ring-violet-400 bg-violet-50/60" : "ring-2 ring-indigo-400 bg-indigo-50/60";

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedFilters(filters), 180);
    return () => clearTimeout(timer);
  }, [filters]);

  useEffect(() => {
    if (!imslpExplorerEnabled || !supabase) return undefined;
    void ensureImslpCatalogCache(supabase).catch((e) => {
      console.warn("RepertoireWorkPickerModal: prefetch IMSLP cache", e);
    });
    return undefined;
  }, [imslpExplorerEnabled, supabase]);

  useEffect(() => {
    if (!programId || !applyGiraInstrumentationDefaults) return;
    let cancelled = false;
    (async () => {
      try {
        const { roster } = await fetchRosterForGira(
          supabase,
          { id: programId },
          { lite: true },
        );
        if (cancelled) return;
        const convoked = computeInstrumentationConvokedFromRoster(roster);
        const defaults = buildMaxInstrumentationFilterDefaults(convoked);
        setInstrFilters(defaults.rules);
        setStringsFilter(defaults.stringsFilter);
        setPercussionFilter(defaults.percussionFilter || "all");
        setStrictMode(defaults.strictMode);
        const total = Object.values(convoked).reduce(
          (s, n) => s + (Number(n) || 0),
          0,
        );
        if (total > 0) {
          setGiraInstrHint(
            `Filtro inicial: orgánico máximo convocado en la gira (${defaults.rules.filter((r) => r.value > 0).length} familias).`,
          );
        }
      } catch (e) {
        console.warn("RepertoireWorkPickerModal: orgánico gira", e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [programId, applyGiraInstrumentationDefaults, supabase]);

  const hasActiveInstrFilter = isInstrumentationFilterActive(
    instrFilters,
    stringsFilter,
    strictMode,
    percussionFilter,
  );

  const fetchLibrary = useCallback(
    async ({ page = 0, append = false } = {}) => {
      setLoadingLibrary(true);
      setLibraryError(null);
      const composerFilter = normalizeSearchText(debouncedFilters.compositor);
      const arrangerFilter = normalizeSearchText(debouncedFilters.arreglador);
      const tituloFilter = normalizeSearchText(debouncedFilters.titulo);
      const from = page * LIBRARY_PAGE_SIZE;

      try {
        // Mismo cache (delta) que Archivo / IMSLP / CommandPalette.
        const { rows } = await ensureObrasCache(supabase);
        const mappedAll = (rows || []).map((w) => ({
          ...w,
          compositor_full: getComposers(w),
          arreglador_full: getArranger(w),
          titulo_plain: normalizeSearchText(w.titulo),
          compositor_plain: normalizeSearchText(getComposers(w)),
          arreglador_plain: normalizeSearchText(getArranger(w)),
        }));

        let filtered = mappedAll;
        const excludeIdSet = new Set(
          (excludeWorkIds || []).map((id) => Number(id)).filter((id) => Number.isFinite(id)),
        );
        const excludeEstadoSet = new Set(
          (excludeEstados || []).map((estado) => String(estado || "").trim()).filter(Boolean),
        );
        if (excludeIdSet.size > 0 || excludeEstadoSet.size > 0) {
          filtered = filtered.filter((w) => {
            if (excludeIdSet.has(Number(w.id))) return false;
            if (excludeEstadoSet.has(String(w.estado || "").trim())) return false;
            return true;
          });
        }
        if (tituloFilter.length >= 2) {
          filtered = filtered.filter((w) =>
            matchesMultiTokenSearch(
              [w.titulo_plain, w.titulo],
              debouncedFilters.titulo,
            ),
          );
        }
        if (composerFilter.length >= 2) {
          filtered = filtered.filter((w) =>
            matchesMultiTokenSearch(
              [w.compositor_plain, w.compositor_full],
              debouncedFilters.compositor,
            ),
          );
        }
        if (arrangerFilter.length >= 2) {
          filtered = filtered.filter((w) =>
            matchesMultiTokenSearch(
              [w.arreglador_plain, w.arreglador_full],
              debouncedFilters.arreglador,
            ),
          );
        }
        if (hasActiveInstrFilter) {
          filtered = filtered.filter((w) =>
            workMatchesInstrumentationFilter(w, {
              instrFilters,
              stringsFilter,
              percussionFilter,
              strictMode,
            }),
          );
        }

        filtered = filtered
          .slice()
          .sort((a, b) =>
            (a.titulo_plain || "").localeCompare(b.titulo_plain || "", "es", {
              sensitivity: "base",
            }),
          );

        const pageRows = filtered.slice(from, from + LIBRARY_PAGE_SIZE);
        setWorksLibrary((prev) => (append ? [...prev, ...pageRows] : pageRows));
        setLibraryPage(page);
        setLibraryHasMore(from + LIBRARY_PAGE_SIZE < filtered.length);
        setLoadingLibrary(false);
        const presenceIds = pageRows.map((w) => w.id).filter(Boolean);
        if (presenceIds.length > 0) {
          fetchObraProgramPresence(supabase, presenceIds)
            .then((presenceMap) => {
              setProgramPresenceById((prev) => {
                const next = append ? new Map(prev) : new Map();
                for (const [id, value] of presenceMap) next.set(id, value);
                return next;
              });
            })
            .catch((err) => {
              console.warn("RepertoireWorkPickerModal: program presence", err);
            });
        } else if (!append) {
          setProgramPresenceById(new Map());
        }
      } catch (e) {
        setLibraryError(
          e?.message || "No se pudo cargar la biblioteca.",
        );
        setLoadingLibrary(false);
      }
    },
    [
      supabase,
      debouncedFilters,
      hasActiveInstrFilter,
      instrFilters,
      stringsFilter,
      percussionFilter,
      strictMode,
      excludeWorkIds,
      excludeEstados,
    ],
  );

  const shouldFetchLibrary = useMemo(() => {
    const composerFilter = normalizeSearchText(debouncedFilters.compositor);
    const titleFilter = normalizeSearchText(debouncedFilters.titulo);
    const arrangerFilter = normalizeSearchText(debouncedFilters.arreglador);
    return (
      composerFilter.length >= 2 ||
      titleFilter.length >= 2 ||
      arrangerFilter.length >= 2 ||
      hasActiveInstrFilter
    );
  }, [debouncedFilters, hasActiveInstrFilter]);

  useEffect(() => {
    if (!shouldFetchLibrary) {
      setWorksLibrary([]);
      setLibraryPage(0);
      setLibraryHasMore(false);
      return;
    }
    fetchLibrary({ page: 0, append: false });
  }, [shouldFetchLibrary, debouncedFilters, fetchLibrary]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction:
        prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const SortIcon = ({ column }) => {
    const accentSort =
      accent === "violet" ? "text-violet-600" : "text-indigo-600";
    if (sortConfig.key !== column) {
      return (
        <IconChevronDown
          size={12}
          className="text-slate-300 opacity-0 group-hover:opacity-50 transition-opacity ml-0.5 shrink-0"
        />
      );
    }
    return (
      <IconChevronDown
        size={12}
        className={`${accentSort} transition-transform ml-0.5 shrink-0 ${
          sortConfig.direction === "desc" ? "rotate-180" : ""
        }`}
      />
    );
  };

  const sortHeaderClass = (align = "left") =>
    `p-2 cursor-pointer select-none group hover:text-slate-800 ${
      align === "center"
        ? "text-center"
        : align === "right"
          ? "text-right"
          : ""
    }`;

  const filteredLibrary = useMemo(() => {
    const excludeIdSet = new Set(
      (excludeWorkIds || []).map((id) => Number(id)).filter((id) => Number.isFinite(id)),
    );
    const excludeEstadoSet = new Set(
      (excludeEstados || []).map((estado) => String(estado || "").trim()).filter(Boolean),
    );
    const filtered = worksLibrary.filter((w) => {
      if (excludeIdSet.has(Number(w.id))) return false;
      if (excludeEstadoSet.has(String(w.estado || "").trim())) return false;
      if (
        debouncedFilters.titulo &&
        !matchesMultiTokenSearch(
          [w.titulo_plain, w.titulo],
          debouncedFilters.titulo,
        )
      ) {
        return false;
      }
      if (
        debouncedFilters.compositor &&
        !matchesMultiTokenSearch(
          [w.compositor_plain, w.compositor_full],
          debouncedFilters.compositor,
        )
      ) {
        return false;
      }
      if (
        debouncedFilters.arreglador &&
        !matchesMultiTokenSearch(
          [w.arreglador_plain, w.arreglador_full],
          debouncedFilters.arreglador,
        )
      ) {
        return false;
      }

      if (hasActiveInstrFilter) {
        if (
          !workMatchesInstrumentationFilter(w, {
            instrFilters,
            stringsFilter,
            percussionFilter,
            strictMode,
          })
        ) {
          return false;
        }
      }
      return true;
    });

    const sortValue = (w) => {
      switch (sortConfig.key) {
        case "compositor_full":
          return w.compositor_plain || w.compositor_full || "";
        case "titulo":
          return w.titulo_plain || "";
        case "arreglador_full": {
          const arr = w.arreglador_plain || w.arreglador_full || "";
          return arr === "-" ? "" : arr;
        }
        case "duracion_segundos":
          return Number(w.duracion_segundos) || 0;
        case "organico":
          return organicoOf(w).toLowerCase();
        case "anio_composicion":
          return Number(w.anio_composicion) || 0;
        case "link_drive":
          return w.link_drive ? 1 : 0;
        case "link_youtube":
          return w.link_youtube ? 1 : 0;
        case "observaciones":
          return normalizeSearchText(w.observaciones) ? 1 : 0;
        default:
          return w.titulo_plain || "";
      }
    };

    return filtered.slice().sort((a, b) => {
      let valA = sortValue(a);
      let valB = sortValue(b);
      let primary = 0;
      if (typeof valA === "string" && typeof valB === "string") {
        primary = valA.localeCompare(valB, "es", { sensitivity: "base" });
        primary = sortConfig.direction === "asc" ? primary : -primary;
      } else if (valA < valB) {
        primary = sortConfig.direction === "asc" ? -1 : 1;
      } else if (valA > valB) {
        primary = sortConfig.direction === "asc" ? 1 : -1;
      }
      if (primary !== 0) return primary;
      if (sortConfig.key === "titulo") return 0;
      return (a.titulo_plain || "").localeCompare(b.titulo_plain || "", "es", {
        sensitivity: "base",
      });
    });
  }, [
    worksLibrary,
    debouncedFilters,
    hasActiveInstrFilter,
    instrFilters,
    stringsFilter,
    percussionFilter,
    strictMode,
    sortConfig,
    excludeWorkIds,
    excludeEstados,
  ]);

  const togglePendingWork = (workId, work) => {
    const id = Number(workId);
    if (!Number.isFinite(id)) return;
    setPendingIds((prev) => {
      if (prev.some((x) => Number(x) === id)) {
        return prev.filter((x) => Number(x) !== id);
      }
      return [...prev, id];
    });
    setPendingById((prev) => {
      const next = new Map(prev);
      if (next.has(id)) next.delete(id);
      else next.set(id, work);
      return next;
    });
  };

  const stubWorkFromImslp = (obraId, row) => ({
    id: Number(obraId),
    titulo: row?.work_title || row?.work_title_alt || `Obra #${obraId}`,
    instrumentacion: row?.instrumentacion || null,
    duracion_segundos: row?.duration_seconds || null,
    estado: row?.id_obra_ofrn ? "Oficial" : "Solicitud",
    link_youtube: row?.link_youtube || null,
    compositores: row?.compositores || null,
    obras_compositores: row?.id_compositor
      ? [
          {
            rol: "compositor",
            compositores: row.compositores || {
              apellido: row.composer_apellido || "",
              nombre: row.composer_nombre || "",
            },
          },
        ]
      : [],
  });

  const toggleImslpRow = (row) => {
    const imslpId = Number(row?.id);
    if (!Number.isFinite(imslpId)) return;
    if (!isMultiSelect) {
      const existing = resolveImslpObraId(row);
      if (existing) {
        onSelectWork?.(existing, stubWorkFromImslp(existing, row));
        return;
      }
      // Single-select sin obra: encolar y abrir confirmación en el próximo paint.
      setPendingImslpById(new Map([[imslpId, row]]));
      setPendingIds([]);
      setPendingById(new Map());
      setOpenConfirmRequest(true);
      return;
    }
    setPendingImslpById((prev) => {
      const next = new Map(prev);
      if (next.has(imslpId)) next.delete(imslpId);
      else next.set(imslpId, row);
      return next;
    });
  };

  const commitPendingSelection = async (obraIds, worksById, destination) => {
    const ids = [
      ...new Set(
        (obraIds || [])
          .map((id) => Number(id))
          .filter((id) => Number.isFinite(id) && id > 0),
      ),
    ];
    if (!ids.length) return;
    const works = ids.map((id) => worksById.get(Number(id))).filter(Boolean);
    if (onSelectWorks) {
      await onSelectWorks(ids, works, destination);
    } else {
      for (const id of ids) {
        await onSelectWork?.(id, worksById.get(Number(id)));
      }
    }
    onClose?.();
  };

  const buildDestinationPayload = () => {
    if (
      destinationMode !== DESTINATION_MODES.CREATE &&
      !targetBlockId &&
      destinationBlockOptions.length > 0
    ) {
      throw new Error("Elegí el bloque de destino.");
    }
    if (destinationMode === DESTINATION_MODES.CREATE && !newBlockName.trim()) {
      throw new Error("Indicá el nombre del bloque nuevo.");
    }
    return {
      mode: destinationMode,
      blockId:
        destinationMode === DESTINATION_MODES.CREATE
          ? null
          : targetBlockId
            ? Number(targetBlockId)
            : null,
      createBlockName:
        destinationMode === DESTINATION_MODES.CREATE
          ? newBlockName.trim()
          : null,
    };
  };

  const runBatchConfirmAndAdd = async () => {
    if (confirmingAdd) return;
    const chosen = confirmPreviewWorks.filter((w) =>
      confirmSelectedKeys.has(w.key),
    );
    if (chosen.length === 0) {
      toast.error("Seleccioná al menos una obra.");
      return;
    }

    setConfirmingAdd(true);
    try {
      const destination = buildDestinationPayload();
      const worksById = new Map(pendingById);
      const obraIds = [];
      let solicited = 0;
      let already = 0;

      for (const item of chosen) {
        if (item.kind === "obra") {
          if (Number.isFinite(item.obraId) && item.obraId > 0) {
            obraIds.push(item.obraId);
          }
          continue;
        }

        const row = item.row;
        let obraId = resolveImslpObraId(row);
        if (!obraId) {
          if (!canSolicitarImslp) {
            toast.error(
              "Solo archivista o editor pueden solicitar desde IMSLP.",
            );
            return;
          }
          if (!user?.id) {
            toast.error("Sesión inválida para solicitar.");
            return;
          }
          const result = await solicitarImslpCatalogRow(supabase, row, user, {
            selectedEditionIndex: 0,
            comentarios: "Solicitada desde catálogo IMSLP (Agregar obra).",
          });
          obraId = result.obraId;
          if (result.already) already += 1;
          else solicited += 1;
        }
        if (!obraId) continue;
        obraIds.push(obraId);
        if (!worksById.has(Number(obraId))) {
          worksById.set(
            Number(obraId),
            stubWorkFromImslp(obraId, {
              ...row,
              id_obra_solicitada: row.id_obra_solicitada || obraId,
            }),
          );
        }
      }

      if (solicited > 0 || already > 0) {
        const parts = [];
        if (solicited > 0) {
          parts.push(
            `${solicited} solicitud${solicited !== 1 ? "es" : ""} creada${solicited !== 1 ? "s" : ""}`,
          );
        }
        if (already > 0) {
          parts.push(
            `${already} ya solicitada${already !== 1 ? "s" : ""}`,
          );
        }
        toast.success(parts.join(" · "));
      }

      await commitPendingSelection(obraIds, worksById, destination);
      setPendingImslpById(new Map());
      setPendingIds([]);
      setPendingById(new Map());
      setShowBatchConfirm(false);
    } catch (e) {
      console.error(e);
      toast.error(e?.message || "No se pudo completar el lote");
    } finally {
      setConfirmingAdd(false);
    }
  };

  const handleConfirmMultiSelect = () => {
    if (totalPendingCount === 0 || confirmingAdd) return;
    openBatchConfirm();
  };

  useEffect(() => {
    if (!openConfirmRequest) return;
    if (confirmPreviewWorks.length === 0) return;
    openBatchConfirm();
    setOpenConfirmRequest(false);
  }, [openConfirmRequest, confirmPreviewWorks]);

  const handleRowAction = async (workId, work) => {
    if (mode === "toggle") {
      setTogglingId(workId);
      try {
        await onToggleWork?.(workId, !selectedSet.has(Number(workId)));
      } finally {
        setTogglingId(null);
      }
      return;
    }
    if (isMultiSelect) {
      togglePendingWork(workId, work);
      return;
    }
    onSelectWork?.(workId, work);
  };

  const renderActionButton = (w) => {
    const id = Number(w.id);
    const isSelected = selectedSet.has(id);
    const isPending = pendingSet.has(id);
    const busy = togglingId === w.id;
    if (mode === "toggle") {
      return (
        <button
          type="button"
          disabled={busy}
          onClick={() => handleRowAction(w.id)}
          className={`px-2 py-1 rounded font-bold shadow-sm transition-colors text-[10px] min-h-9 flex items-center gap-1 ${
            isSelected
              ? `${accent === "violet" ? "bg-violet-700 text-white hover:bg-violet-800" : "bg-emerald-600 text-white hover:bg-emerald-700"}`
              : `bg-white border ${accent === "violet" ? "border-violet-200 text-violet-700 hover:bg-violet-50" : "border-fixed-indigo-200 text-fixed-indigo-600 hover:bg-fixed-indigo-600 hover:text-white"}`
          }`}
        >
          {busy ? (
            <IconLoader size={12} className="animate-spin" />
          ) : isSelected ? (
            <>
              <IconCheck size={12} /> En opciones
            </>
          ) : (
            <>
              <IconPlus size={12} /> Agregar
            </>
          )}
        </button>
      );
    }
    if (isMultiSelect) {
      return (
        <button
          type="button"
          onClick={() => handleRowAction(w.id, w)}
          className={`px-2 py-1 rounded font-bold shadow-sm transition-colors text-[10px] min-h-9 flex items-center gap-1 ${
            isPending
              ? `${accent === "violet" ? "bg-violet-700 text-white hover:bg-violet-800" : "bg-fixed-indigo-600 text-white hover:bg-fixed-indigo-700"}`
              : `bg-white border ${accent === "violet" ? "border-violet-200 text-violet-700 hover:bg-violet-50" : "border-fixed-indigo-200 text-fixed-indigo-600 hover:bg-fixed-indigo-600 hover:text-white"}`
          }`}
        >
          {isPending ? (
            <>
              <IconCheck size={12} /> Elegida
            </>
          ) : (
            <>
              <IconPlus size={12} /> Elegir
            </>
          )}
        </button>
      );
    }
    return (
      <button
        type="button"
        onClick={() => handleRowAction(w.id, w)}
        className={`bg-white border px-2 py-1 rounded font-bold hover:text-white shadow-sm transition-colors text-[10px] min-h-9 max-w-full whitespace-normal ${accent === "violet" ? "border-violet-200 text-violet-700 hover:bg-violet-700" : "border-fixed-indigo-200 text-fixed-indigo-600 hover:bg-fixed-indigo-600"}`}
      >
        Seleccionar
      </button>
    );
  };

  const reserve = placeholderReserve;

  const renderFilterFields = (anchorRef, { mobile = false } = {}) => {
    const openInstrFilter = () => {
      setInstrFilterAnchor(anchorRef);
      setShowInstrFilter((prev) => !prev);
    };

    if (mobile) {
      const rowLabel =
        "w-[4.75rem] shrink-0 text-[10px] font-bold text-slate-500 text-right";
      const rowInput =
        "flex-1 min-w-0 p-1 border border-slate-300 rounded text-[11px] outline-none focus:border-indigo-500 bg-white";
      const organicoBtnClass =
        "flex-1 min-w-0 text-[10px] p-1 border rounded flex items-center justify-between gap-1 min-h-[1.75rem]";

      return (
        <>
          <div className="flex items-center gap-2 min-w-0">
            <span className={rowLabel}>Compositor:</span>
            <input
              type="text"
              placeholder="Buscar..."
              autoFocus
              className={rowInput}
              value={filters.compositor}
              onChange={(e) =>
                setFilters({ ...filters, compositor: e.target.value })
              }
            />
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span className={rowLabel}>Obra:</span>
            <input
              type="text"
              placeholder="Buscar..."
              className={rowInput}
              value={filters.titulo}
              onChange={(e) =>
                setFilters({ ...filters, titulo: e.target.value })
              }
            />
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span className={rowLabel}>Arreglador:</span>
            <input
              type="text"
              placeholder="Buscar..."
              className={rowInput}
              value={filters.arreglador}
              onChange={(e) =>
                setFilters({ ...filters, arreglador: e.target.value })
              }
            />
          </div>
          <div className="flex items-center gap-2 min-w-0 relative">
            <span className={rowLabel}>Orgánico:</span>
            <button
              ref={anchorRef}
              type="button"
              onClick={openInstrFilter}
              className={`${organicoBtnClass} ${
                hasActiveInstrFilter
                  ? accentFilterActive + " font-bold"
                  : "bg-white border-slate-300 text-slate-500"
              }`}
            >
              <span className="truncate text-left">
                {getInstrumentationFilterLabel(
                  instrFilters,
                  stringsFilter,
                  strictMode,
                  percussionFilter,
                )}
              </span>
              <IconFilter size={10} className="shrink-0" />
            </button>
          </div>
        </>
      );
    }

    const labelClass = "text-xs font-bold text-slate-500 uppercase";
    const fieldGap = "space-y-2";
    const inputClass =
      "w-full p-1.5 border border-slate-300 rounded text-xs outline-none focus:border-indigo-500";
    const organicoBtnClass =
      "w-full text-xs p-1.5 border rounded flex items-center justify-between gap-2 min-h-[2rem]";

    return (
      <>
        <div className={`${fieldGap} min-w-0`}>
          <div className={labelClass}>Compositor</div>
          <input
            type="text"
            placeholder="Buscar..."
            autoFocus
            className={inputClass}
            value={filters.compositor}
            onChange={(e) =>
              setFilters({ ...filters, compositor: e.target.value })
            }
          />
        </div>
        <div className={`${fieldGap} min-w-0`}>
          <div className={labelClass}>Obra</div>
          <input
            type="text"
            placeholder="Buscar..."
            className={inputClass}
            value={filters.titulo}
            onChange={(e) =>
              setFilters({ ...filters, titulo: e.target.value })
            }
          />
        </div>
        <div className={`${fieldGap} min-w-0`}>
          <div className={labelClass}>Arreglador</div>
          <input
            type="text"
            placeholder="Buscar..."
            className={inputClass}
            value={filters.arreglador}
            onChange={(e) =>
              setFilters({ ...filters, arreglador: e.target.value })
            }
          />
        </div>
        <div className={`${fieldGap} relative min-w-0`}>
          <div className={labelClass}>Orgánico</div>
          <button
            ref={anchorRef}
            type="button"
            onClick={openInstrFilter}
            className={`${organicoBtnClass} ${
              hasActiveInstrFilter
                ? accentFilterActive + " font-bold"
                : "bg-white border-slate-300 text-slate-500"
            }`}
          >
            <span className="truncate text-left">
              {getInstrumentationFilterLabel(
                instrFilters,
                stringsFilter,
                strictMode,
                percussionFilter,
              )}
            </span>
            <IconFilter size={10} className="shrink-0" />
          </button>
        </div>
      </>
    );
  };

  const renderResultsBody = () => {
    const emptyPad = "p-4 md:p-8";
    const emptyText = "text-xs md:text-sm";

    if (loadingLibrary && worksLibrary.length === 0) {
      return (
        <div className={`${emptyPad} text-center text-fixed-indigo-600`}>
          <IconLoader className="animate-spin inline" />
        </div>
      );
    }
    if (!shouldFetchLibrary) {
      return (
        <div className={`${emptyPad} text-center`}>
          <div className={`${emptyText} font-semibold text-slate-600`}>
            Escribí compositor, obra o arreglador, o elegí un filtro de orgánico.
          </div>
        </div>
      );
    }
    if (libraryError) {
      return (
        <div className={`${emptyPad} text-center ${emptyText} font-semibold text-red-600`}>
          {libraryError}
        </div>
      );
    }
    if (filteredLibrary.length === 0) {
      return (
        <div className={`${emptyPad} text-center ${emptyText} font-semibold text-slate-600`}>
          Sin coincidencias con los filtros actuales.
        </div>
      );
    }

    return (
      <>
        <div className="md:hidden bg-slate-50 p-2 space-y-1">
          {filteredLibrary.map((w) => {
            const isSelected = selectedSet.has(Number(w.id));
            const isPending = pendingSet.has(Number(w.id));
            const { borderClass, cardBorderClass } =
              getObraEstadoMobileCardStyles(w.estado);
                    const instr = organicoOf(w) || "-";
            return (
              <div
                key={w.id}
                className={`rounded-lg border shadow-sm p-2 relative overflow-hidden ${cardBorderClass} ${
                  (mode === "toggle" && isSelected) ||
                  (isMultiSelect && isPending)
                    ? accentRowSelected
                    : ""
                }`}
              >
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1 ${borderClass}`}
                />
                <div className="flex gap-2 pl-2 pr-1">
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1 gap-2">
                      <span
                        className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide truncate"
                        title={w.compositor_full}
                      >
                        {w.compositor_full}
                      </span>
                      <span className="shrink-0 text-[10px] font-mono bg-white/70 px-1.5 py-0.5 rounded border border-slate-100">
                        {formatSecondsToTime(w.duracion_segundos) || "-"}
                      </span>
                    </div>

                    <div className="mb-1">
                      <div className="flex items-start gap-1 flex-wrap">
                        <MultiLineTitle content={w.titulo} />
                        {!obraHasScoreRow(w.obras_particellas) ? (
                          <SinScoreTag size="xs" />
                        ) : null}
                        {w.estado === "Informativo" && (
                          <span className="text-[8px] bg-blue-100 text-blue-600 px-1 rounded border border-blue-200 align-text-top shrink-0">
                            INFO
                          </span>
                        )}
                      </div>
                      {w.arreglador_full !== "-" && (
                        <p className="text-[10px] text-slate-400 italic mt-0.5 truncate">
                          Arr: {w.arreglador_full}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span
                        className={`text-[10px] font-mono text-slate-500 bg-white/70 px-1 rounded ${
                          hasActiveInstrFilter
                            ? "font-bold text-yellow-700 bg-yellow-50"
                            : ""
                        }`}
                      >
                        {instr}
                      </span>
                      <ObraEnProgramasChip
                        presence={programPresenceById.get(Number(w.id))}
                        size="xs"
                        onOpenHistory={() => setHistoryWork(w)}
                      />
                      <CicloNmaChip entry={cicloNmaByObra.get(Number(w.id))} size="xs" />
                      {w.anio_composicion ? (
                        <span className="text-[10px] text-slate-400">
                          {w.anio_composicion}
                        </span>
                      ) : null}
                      {w.link_drive ? (
                        <a
                          href={w.link_drive}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 inline-flex rounded-full bg-blue-50 p-0.5"
                          aria-label="Abrir Drive"
                        >
                          <IconDrive size={14} />
                        </a>
                      ) : null}
                      {w.link_youtube ? (
                        <AudioLinksButton
                          links={w.link_youtube}
                          className="text-red-600 inline-flex rounded-full bg-red-50 p-0.5"
                        >
                          <IconYoutube size={14} />
                        </AudioLinksButton>
                      ) : null}
                      {normalizeSearchText(w.observaciones) ? (
                        <button
                          type="button"
                          onClick={() => setObservacionesPreviewWork(w)}
                          className="inline-flex rounded border border-yellow-200 bg-yellow-50 text-yellow-700 p-0.5"
                          aria-label="Ver observaciones"
                        >
                          <IconAlertCircle size={12} />
                        </button>
                      ) : null}
                    </div>

                    <div className="flex justify-end">
                      {renderActionButton(w)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <table className="hidden md:table w-full max-w-full table-fixed text-left text-xs [&_td]:overflow-hidden">
          <colgroup>
            <col style={{ width: "15%" }} />
            <col style={{ width: "20%" }} />
            <col style={{ width: "11%" }} />
            <col style={{ width: "7%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "5%" }} />
            <col style={{ width: "5%" }} />
            <col style={{ width: "5%" }} />
            <col style={{ width: "5%" }} />
            <col style={{ width: "11%" }} />
          </colgroup>
          <thead className="bg-slate-50 text-slate-500 uppercase sticky top-0 font-bold shadow-sm">
            <tr>
              <th
                className={sortHeaderClass("center")}
                onClick={() => handleSort("compositor_full")}
                title="Ordenar por compositor"
              >
                <span className="inline-flex items-center justify-center">
                  Compositor <SortIcon column="compositor_full" />
                </span>
              </th>
              <th
                className={sortHeaderClass("left")}
                onClick={() => handleSort("titulo")}
                title="Ordenar por obra"
              >
                <span className="inline-flex items-center">
                  Obra <SortIcon column="titulo" />
                </span>
              </th>
              <th
                className={sortHeaderClass("left")}
                onClick={() => handleSort("arreglador_full")}
                title="Ordenar por arreglador"
              >
                <span className="inline-flex items-center">
                  Arreglador <SortIcon column="arreglador_full" />
                </span>
              </th>
              <th
                className={sortHeaderClass("center")}
                onClick={() => handleSort("duracion_segundos")}
                title="Ordenar por duración"
              >
                <span className="inline-flex items-center justify-center">
                  Duración <SortIcon column="duracion_segundos" />
                </span>
              </th>
              <th
                className={sortHeaderClass("center")}
                onClick={() => handleSort("organico")}
                title="Ordenar por orgánico"
              >
                <span className="inline-flex items-center justify-center">
                  Orgánico <SortIcon column="organico" />
                </span>
              </th>
              <th
                className={sortHeaderClass("center")}
                onClick={() => handleSort("anio_composicion")}
                title="Ordenar por año"
              >
                <span className="inline-flex items-center justify-center">
                  Año <SortIcon column="anio_composicion" />
                </span>
              </th>
              <th
                className={sortHeaderClass("center")}
                onClick={() => handleSort("link_drive")}
                title="Ordenar por Drive"
              >
                <span className="inline-flex items-center justify-center">
                  Drive <SortIcon column="link_drive" />
                </span>
              </th>
              <th
                className={sortHeaderClass("center")}
                onClick={() => handleSort("link_youtube")}
                title="Ordenar por audio / video"
              >
                <span className="inline-flex items-center justify-center">
                  Audio <SortIcon column="link_youtube" />
                </span>
              </th>
              <th
                className={sortHeaderClass("center")}
                onClick={() => handleSort("observaciones")}
                title="Ordenar por notas"
              >
                <span className="inline-flex items-center justify-center">
                  Notas <SortIcon column="observaciones" />
                </span>
              </th>
              <th className="p-2 text-right" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredLibrary.map((w) => {
              const isSelected = selectedSet.has(Number(w.id));
              const isPending = pendingSet.has(Number(w.id));
              const organico = organicoOf(w);
              return (
                <tr
                  key={w.id}
                  className={`group ${getObraEstadoPickerRowClass(w.estado)} ${
                    (mode === "toggle" && isSelected) ||
                    (isMultiSelect && isPending)
                      ? accentRowSelected
                      : ""
                  }`}
                >
                  <td className="p-2 text-center text-slate-600">
                    <div className="truncate" title={w.compositor_full}>
                      {splitNamesLabel(w.compositor_full)
                        .slice(0, 2)
                        .map((c, idx) => (
                          <div
                            key={idx}
                            className={`min-w-0 leading-tight ${idx > 0 ? "pt-1 mt-1 border-t border-slate-100" : ""}`}
                          >
                            <div className="truncate text-[11px] font-semibold text-slate-700">
                              {c.apellido}
                            </div>
                            {c.nombre ? (
                              <div className="truncate text-[10px] font-medium text-slate-500 leading-tight">
                                {c.nombre}
                              </div>
                            ) : null}
                          </div>
                        ))}
                    </div>
                  </td>
                  <td className="p-2 text-slate-800 min-w-0">
                    <div className="flex min-w-0 flex-wrap items-center gap-1">
                      <div className="truncate min-w-0">
                        <RichTextPreview content={w.titulo} />
                      </div>
                      {!obraHasScoreRow(w.obras_particellas) ? (
                        <SinScoreTag size="xs" />
                      ) : null}
                    </div>
                    <div
                      className="mt-0.5 truncate font-mono text-[10px] leading-tight text-slate-500"
                      title={organico || undefined}
                    >
                      {organico || "—"}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-0.5">
                      <ObraEnProgramasChip
                        presence={programPresenceById.get(Number(w.id))}
                        size="xs"
                        onOpenHistory={() => setHistoryWork(w)}
                      />
                      <CicloNmaChip entry={cicloNmaByObra.get(Number(w.id))} size="xs" />
                    </div>
                  </td>
                  <td className="p-2 text-slate-500 truncate max-w-0">
                    {w.arreglador_full !== "-" ? w.arreglador_full : ""}
                  </td>
                  <td className="p-2 text-center font-mono text-[10px] text-slate-400">
                    {formatSecondsToTime(w.duracion_segundos)}
                  </td>
                  <td className="p-2 text-center font-mono text-[10px] text-slate-500 bg-slate-50/50 rounded">
                    <div className="line-clamp-3 break-all whitespace-normal" title={organico || undefined}>
                      {organico || "-"}
                    </div>
                  </td>
                  <td className="p-2 text-center text-slate-500">
                    {w.anio_composicion || "-"}
                  </td>
                  <td className="p-2 text-center">
                    {w.link_drive ? (
                      <a
                        href={w.link_drive}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 inline-block p-1 bg-blue-50 rounded-full"
                      >
                        <IconDrive size={14} />
                      </a>
                    ) : (
                      <span className="text-slate-200">-</span>
                    )}
                  </td>
                  <td className="p-2 text-center">
                    {w.link_youtube ? (
                      <AudioLinksButton
                        links={w.link_youtube}
                        className="text-red-600 inline-block p-1 bg-red-50 rounded-full"
                      >
                        <IconYoutube size={14} />
                      </AudioLinksButton>
                    ) : (
                      <span className="text-slate-200">-</span>
                    )}
                  </td>
                  <td className="p-2 text-center">
                    {normalizeSearchText(w.observaciones) ? (
                      <button
                        type="button"
                        onClick={() => setObservacionesPreviewWork(w)}
                        className="inline-flex rounded border border-yellow-200 bg-yellow-50 text-yellow-700 p-1"
                      >
                        <IconAlertCircle size={12} />
                      </button>
                    ) : (
                      <span className="text-slate-200">-</span>
                    )}
                  </td>
                  <td className="p-2 text-right">{renderActionButton(w)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {libraryHasMore && (
          <div className="p-2 border-t flex justify-center">
            <button
              type="button"
              disabled={loadingLibrary}
              onClick={() =>
                fetchLibrary({ page: libraryPage + 1, append: true })
              }
              className="px-3 py-1.5 text-xs font-bold rounded border border-fixed-indigo-200 text-fixed-indigo-600"
            >
              {loadingLibrary ? "Cargando..." : "Cargar más"}
            </button>
          </div>
        )}
      </>
    );
  };

  return createPortal(
    <>
      <div
        className={`fixed inset-0 ${overlayClassName} flex items-center justify-center overflow-hidden bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200`}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div
          className="bg-white w-full min-w-0 max-w-5xl h-[85vh] md:h-[80vh] rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95"
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="p-3 border-b flex justify-between items-center bg-slate-50 gap-2 shrink-0">
            <h3 className="font-bold text-slate-700 flex gap-2 shrink-0 items-center">
              <IconSearch size={18} /> {showImslp ? "Explorar IMSLP" : title}
            </h3>
            <div className="flex items-center gap-2 flex-wrap justify-end">
              {imslpExplorerEnabled && !showImslp && (
                <button
                  type="button"
                  onClick={() => {
                    setShowImslp(true);
                    if (reserve?.open) reserve.onToggleOpen(false);
                  }}
                  className="px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1 border border-slate-300 bg-white text-slate-700 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-800"
                  title="Catálogo IMSLP (orquesta / cámara con partes)"
                >
                  <IconExternalLink size={12} /> Explorar IMSLP
                </button>
              )}
              {allowPlaceholderReserve && reserve && !showImslp && (
                <button
                  type="button"
                  onClick={reserve.onToggleOpen}
                  className={`px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1 border transition-colors ${
                    reserve.open
                      ? "bg-amber-100 border-amber-300 text-amber-900"
                      : "bg-white border-violet-200 text-violet-800 hover:bg-violet-50"
                  }`}
                >
                  <IconPlus size={12} /> Repertorio sin definir
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="text-slate-400 hover:text-slate-600"
              >
                <IconX size={20} />
              </button>
            </div>
          </div>

          {showImslp ? (
            <div className="relative min-h-0 min-w-0 flex-1 overflow-hidden bg-slate-100/80">
              <ImslpCatalogView
                supabase={supabase}
                onBack={() => setShowImslp(false)}
                backLabel="← Buscar obra"
                batchPickMode
                onToggleImslpRow={toggleImslpRow}
                pendingImslpRowIds={[...pendingImslpById.keys()]}
                programId={programId}
                applyGiraInstrumentationDefaults={
                  applyGiraInstrumentationDefaults
                }
                portalZClass="z-[10050]"
                className="!p-1.5 md:!p-2"
              />
            </div>
          ) : (
            <>
              {allowPlaceholderReserve && reserve?.open && (
                <div className="p-3 border-b bg-violet-50/50 space-y-3 shrink-0">
                  <p className="text-xs text-violet-800">
                    Reserva de planificación para este bloque: no crea obra en el
                    catálogo.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="md:col-span-2 space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-500">
                        Título de la reserva *
                      </label>
                      <input
                        type="text"
                        className="w-full p-2 border border-violet-200 rounded text-sm outline-none focus:border-violet-400 bg-white"
                        placeholder='Ej: "Dos obras corales"'
                        value={reserve.draft.titulo}
                        onChange={(e) =>
                          reserve.onDraftChange((d) => ({
                            ...d,
                            titulo: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-500">
                        Duración estimada
                      </label>
                      <input
                        type="text"
                        className="w-full p-2 border border-violet-200 rounded text-sm font-mono bg-white"
                        placeholder="mm:ss o minutos"
                        value={reserve.draft.duracion}
                        onChange={(e) =>
                          reserve.onDraftChange((d) => ({
                            ...d,
                            duracion: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-500">
                        Orgánico estimado
                      </label>
                      <OrganicoVientosAddField
                        variant="inline"
                        allowSuffix
                        value={reserve.draft.instrumentacion}
                        onChange={(v) =>
                          reserve.onDraftChange((d) => ({
                            ...d,
                            instrumentacion: v,
                          }))
                        }
                        className="w-full p-2 border border-violet-200 rounded text-sm font-mono text-center bg-white"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => reserve.onToggleOpen(false)}
                      className="px-3 py-1.5 rounded text-xs font-medium text-slate-600 border border-slate-200"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      disabled={reserve.saving || !reserve.draft.titulo.trim()}
                      onClick={reserve.onSubmit}
                      className="px-3 py-1.5 rounded text-xs font-bold bg-violet-700 text-white disabled:opacity-50 flex items-center gap-1"
                    >
                      {reserve.saving ? (
                        <IconLoader size={12} className="animate-spin" />
                      ) : (
                        <IconPlus size={12} />
                      )}
                      Agregar al bloque
                    </button>
                  </div>
                </div>
              )}

              {giraInstrHint && (
                <p className="text-[10px] text-slate-500 px-3 py-1.5 border-b bg-slate-50/80 shrink-0">
                  {giraInstrHint}
                </p>
              )}

              <div className="md:hidden shrink-0 p-2 border-b bg-white space-y-1.5">
                {renderFilterFields(mobileInstrFilterAnchorRef, {
                  mobile: true,
                })}
                <div className="flex flex-wrap justify-end gap-1.5 pt-0.5">
                  {imslpExplorerEnabled && (
                    <button
                      type="button"
                      onClick={() => setShowImslp(true)}
                      className="px-3 py-1.5 rounded text-[10px] font-bold flex items-center gap-1 border border-slate-300 bg-white text-slate-700"
                    >
                      <IconExternalLink size={11} /> Explorar IMSLP
                    </button>
                  )}
                  {showCreateRequest && onCreateRequest && (
                    <button
                      type="button"
                      onClick={onCreateRequest}
                      className={`${accentPrimary} text-white px-3 py-1.5 rounded text-[10px] font-bold flex items-center gap-1`}
                    >
                      <IconPlus size={11} /> Crear Solicitud
                    </button>
                  )}
                </div>
              </div>

              <div className="hidden md:grid min-w-0 p-2 border-b grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,9rem)_minmax(0,1.4fr)_auto] gap-4 bg-white items-end shrink-0">
                {renderFilterFields(instrFilterAnchorRef)}
                {showCreateRequest && onCreateRequest && (
                  <div className="flex justify-end pb-0.5">
                    <button
                      type="button"
                      onClick={onCreateRequest}
                      className={`${accentPrimary} text-white px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1`}
                    >
                      <IconPlus size={12} /> Crear Solicitud
                    </button>
                  </div>
                )}
              </div>

              <div className="relative min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto [scrollbar-gutter:stable]">
                {renderResultsBody()}
              </div>
            </>
          )}

          {mode === "toggle" && (
            <div className="p-2 border-t bg-slate-50 text-[10px] text-slate-500 shrink-0 flex justify-between items-center">
              <span>
                {selectedSet.size} obra{selectedSet.size !== 1 ? "s" : ""} en
                opciones
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded text-xs font-medium text-slate-600 border border-slate-200 bg-white hover:bg-slate-100"
              >
                Listo
              </button>
            </div>
          )}

          {isMultiSelect && (
            <div className="p-2.5 border-t bg-slate-50 shrink-0 flex justify-between items-center gap-3">
              <span className="text-[11px] text-slate-500">
                {totalPendingCount > 0 ? (
                  <>
                    {totalPendingCount} seleccionada
                    {totalPendingCount !== 1 ? "s" : ""}
                    {imslpToSolicitar.length > 0
                      ? ` · ${imslpToSolicitar.length} a solicitar`
                      : pendingImslpById.size > 0
                        ? " · IMSLP"
                        : ""}
                  </>
                ) : (
                  "Elegí una o más obras"
                )}
              </span>
              <button
                type="button"
                disabled={totalPendingCount === 0 || confirmingAdd}
                onClick={handleConfirmMultiSelect}
                className={`${accentPrimary} text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm`}
              >
                {confirmingAdd ? (
                  <IconLoader size={14} className="animate-spin" />
                ) : (
                  <IconPlus size={14} />
                )}
                Agregar ({totalPendingCount})
              </button>
            </div>
          )}
        </div>
      </div>

      {showInstrFilter && (
        <InstrumentationFilterModal
          anchorRef={instrFilterAnchor}
          onClose={() => setShowInstrFilter(false)}
          currentFilters={instrFilters}
          stringsFilter={stringsFilter}
          setStringsFilter={setStringsFilter}
          percussionFilter={percussionFilter}
          setPercussionFilter={setPercussionFilter}
          strictMode={strictMode}
          setStrictMode={setStrictMode}
          onApply={(newRules) => {
            setInstrFilters(newRules);
            setShowInstrFilter(false);
          }}
        />
      )}

      {observacionesPreviewWork && (
        <div
          className="fixed inset-0 z-[10001] flex items-center justify-center bg-black/40 p-4"
          onMouseDown={() => setObservacionesPreviewWork(null)}
        >
          <div
            className="bg-white w-full max-w-lg rounded-xl shadow-2xl overflow-hidden"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b bg-slate-50 flex justify-between">
              <h3 className="text-sm font-bold text-slate-700">
                Observaciones generales
              </h3>
              <button
                type="button"
                onClick={() => setObservacionesPreviewWork(null)}
                className="text-slate-400"
              >
                <IconX size={18} />
              </button>
            </div>
            <div className="p-4">
              <RichTextPreview content={observacionesPreviewWork.observaciones} />
            </div>
          </div>
        </div>
      )}

      {historyWork?.id && (
        <WorkProgramHistoryModal
          work={historyWork}
          onClose={() => setHistoryWork(null)}
          supabase={supabase}
          overlayClassName="z-[10050]"
        />
      )}

      {showBatchConfirm &&
        createPortal(
          <div
            className="fixed inset-0 z-[10060] flex items-center justify-center bg-black/50 p-4"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget && !confirmingAdd) {
                setShowBatchConfirm(false);
              }
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="repertoire-batch-confirm-title"
          >
            <div
              className="bg-white w-full max-w-lg rounded-xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 border-b bg-slate-50 flex items-start justify-between gap-2 shrink-0">
                <div className="min-w-0">
                  <h3
                    id="repertoire-batch-confirm-title"
                    className="text-sm font-bold text-slate-800"
                  >
                    Confirmar carga
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Elegí el bloque de destino y destildá lo que no quieras
                    cargar.
                    {imslpToSolicitar.length > 0
                      ? ` ${imslpToSolicitar.length} obra(s) de IMSLP se solicitarán si aún no están en Archivo.`
                      : ""}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={confirmingAdd}
                  onClick={() => setShowBatchConfirm(false)}
                  className="text-slate-400 hover:text-slate-600 disabled:opacity-40"
                  aria-label="Cerrar"
                >
                  <IconX size={18} />
                </button>
              </div>
              <div className="p-4 overflow-y-auto flex-1 min-h-0">
                <RepertoireDestinationConfirm
                  blocks={destinationBlockOptions}
                  destinationMode={destinationMode}
                  onDestinationModeChange={setDestinationMode}
                  selectedBlockId={targetBlockId}
                  onSelectedBlockIdChange={setTargetBlockId}
                  newBlockName={newBlockName}
                  onNewBlockNameChange={setNewBlockName}
                  works={confirmPreviewWorks}
                  selectedKeys={confirmSelectedKeys}
                  onToggleKey={(key) => {
                    setConfirmSelectedKeys((prev) => {
                      const next = new Set(prev);
                      if (next.has(key)) next.delete(key);
                      else next.add(key);
                      return next;
                    });
                  }}
                />
              </div>
              <div className="px-4 py-3 border-t bg-slate-50 flex justify-end gap-2 shrink-0">
                <button
                  type="button"
                  disabled={confirmingAdd}
                  onClick={() => setShowBatchConfirm(false)}
                  className="px-3 py-1.5 rounded text-xs font-medium text-slate-600 border border-slate-200 bg-white disabled:opacity-40"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={confirmingAdd || confirmSelectedKeys.size === 0}
                  onClick={runBatchConfirmAndAdd}
                  className={`${accentPrimary} text-white px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 disabled:opacity-50`}
                >
                  {confirmingAdd ? (
                    <IconLoader size={12} className="animate-spin" />
                  ) : (
                    <IconPlus size={12} />
                  )}
                  {imslpToSolicitar.some((row) =>
                    confirmSelectedKeys.has(`imslp-${row.id}`),
                  )
                    ? "Solicitar y agregar"
                    : "Agregar"}{" "}
                  ({confirmSelectedKeys.size})
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>,
    document.body,
  );
}
