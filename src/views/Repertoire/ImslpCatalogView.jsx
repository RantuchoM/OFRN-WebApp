import React, {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  IconCheck,
  IconExternalLink,
  IconFileText,
  IconFilter,
  IconLink,
  IconLoader,
  IconPlay,
  IconPlus,
  IconSearch,
  IconX,
  IconYoutube,
} from "../../components/ui/Icons";
import { useAuth } from "../../context/AuthContext";
import InstrumentationFilterModal from "../../components/repertoire/InstrumentationFilterModal";
import TagMultiSelect from "../../components/filters/TagMultiSelect";
import { fetchRosterForGira } from "../../hooks/useGiraRoster";
import {
  computeInstrumentationConvokedFromRoster,
  workMatchesInstrumentationFilter,
} from "../../utils/instrumentation";
import {
  buildMaxInstrumentationFilterDefaults,
  getInstrumentationFilterLabel,
  isInstrumentationFilterActive,
} from "../../utils/instrumentationFilterPresets";
import {
  buildSearchHaystack,
  matchesSearchTokens,
  splitSearchTokens,
} from "../../utils/sanitize";
import {
  fetchImslpCatalog,
  importImslpCatalogFromUrl,
  listImslpScoreRefs,
  openImslpExternalUrl,
  pickImslpPlayableAudio,
  pickImslpYoutubeUrl,
  solicitarImslpCatalogRow,
} from "../../services/imslpCatalogService";
import {
  ensureObrasCache,
  getImslpCacheMemory,
  getObrasCacheMemory,
  peekImslpCatalogCache,
  upsertImslpRowInCache,
} from "../../utils/repertoireDailyCache";
import { enrichImslpRowsWithOfrnMatchesAsync } from "../../utils/imslpOfrnMatch";
import { getYoutubeVideoId } from "../../utils/repertoireAudioTracks";

const PAGE_SIZE = 50;

const SLICE_TABS = [
  { id: "orchestra", label: "Orquesta" },
  { id: "strings", label: "Cuerdas" },
  { id: "winds", label: "Vientos" },
  { id: "wind_quintet", label: "Quinteto maderas" },
  { id: "brass_1211", label: "Bronces 1.2.1.1" },
  { id: "percussion", label: "Percusión" },
];

const STRING_BUCKET = "String Orchestra";
const WINDS_BUCKET = "Winds";
const WIND_QUINTET_BUCKET = "Wind Quintet";
const BRASS_1211_BUCKET = "Brass 1.2.1.1";
const PERCUSSION_BUCKET = "Percussion";

const CHAMBER_BUCKETS = new Set([
  STRING_BUCKET,
  WINDS_BUCKET,
  WIND_QUINTET_BUCKET,
  BRASS_1211_BUCKET,
  PERCUSSION_BUCKET,
]);

const SOLO_ABBREV =
  "(?:Key|Vn|Va|Vc|Cb|Fl|Ob|Cl|Fg|Cor|Tpt|Tbn|Tba|Hp|Timp)";

const WIND_COUNT_KEYS = ["fl", "ob", "cl", "bn", "hn", "tpt", "tbn", "tba"];

/** Prefijo de solistas OFRN (Pass C): `Vn - …`, `2xFl, Key - …`. */
export function hasSoloistPrefix(instrumentacion) {
  const s = String(instrumentacion || "").trim();
  if (!s || /^\d/.test(s)) return false;
  const head = s.split(/\s+-\s+/)[0] || "";
  return new RegExp(
    `^(?:\\d+x)?${SOLO_ABBREV}(?:,\\s*(?:\\d+x)?${SOLO_ABBREV})*$`,
  ).test(head);
}

/** Cuenta simple Fl/Ob/Cl/Fg/Hn/Tpt/Tbn/Tba desde shorthand OFRN (sin Str). */
function windFamilyCount(instrumentacion, key) {
  if (!instrumentacion) return 0;
  let s = String(instrumentacion);
  const dash = s.split(/\s+-\s+/);
  if (dash.length > 1 && !/^\d/.test(dash[0].trim())) {
    s = dash.slice(1).join(" - ");
  }
  const parts = s
    .replace(/\([^)]*\)/g, "")
    .replace(/-/g, ".")
    .split(".")
    .map((p) => p.trim())
    .filter((p) => p !== "" && !Number.isNaN(Number(p)));
  const indexMap = {
    fl: 0,
    ob: 1,
    cl: 2,
    bn: 3,
    fg: 3,
    hn: 4,
    tpt: 5,
    tp: 5,
    tbn: 6,
    tb: 6,
    tba: 7,
    tu: 7,
  };
  const index = indexMap[key];
  if (index === undefined || index >= parts.length) return 0;
  return parseInt(parts[index], 10) || 0;
}

/** Evidencia de cuerdas en shorthand OFRN o prosa IMSLP (InstrDetail). */
function rowSuggestsStrings(row) {
  const instr = String(row?.instrumentacion || "");
  if (/\bStr\b/i.test(instr)) return true;
  // Vn/Va = sección; Vc/Cb solos no basan (banda con bajos).
  if (/\b(?:Vn|Va)\b/.test(instr)) return true;
  const raw = String(row?.instrumentation_raw || "").toLowerCase();
  if (!raw) return false;
  return /\bstrings?\b|\bstrs?\b|\bcuerdas\b|\bviolins?\b|\bviolas?\b/.test(
    raw,
  );
}

/**
 * Residual orquestal “solo vientos”: sin cuerdas, con algún viento.
 * Percusión / Key / Hp van bien (no descalifican).
 * No basta mirar `instrumentacion` sin `Str`: prosa con Violin/Viola/Cello
 * (p.ej. Bakalian Symphony I/II) debe quedarse en Orquesta.
 */
export function isOrchestralWindsOnly(row) {
  const bucket = row?.genre_bucket || "";
  if (CHAMBER_BUCKETS.has(bucket)) return false;
  const instr = String(row?.instrumentacion || "").trim();
  if (!instr) return false;
  if (rowSuggestsStrings(row)) return false;
  return WIND_COUNT_KEYS.some((k) => windFamilyCount(instr, k) > 0);
}

function rowMatchesSlice(row, slice) {
  const bucket = row.genre_bucket || "";
  if (slice === "strings") return bucket === STRING_BUCKET;
  if (slice === "winds") {
    return bucket === WINDS_BUCKET || isOrchestralWindsOnly(row);
  }
  if (slice === "wind_quintet") return bucket === WIND_QUINTET_BUCKET;
  if (slice === "brass_1211") return bucket === BRASS_1211_BUCKET;
  if (slice === "percussion") return bucket === PERCUSSION_BUCKET;
  // Orquesta: excluye slices de cámara/vientos dedicados
  return !CHAMBER_BUCKETS.has(bucket);
}

function formatDuration(sec) {
  if (sec == null || sec === "") return "—";
  const m = Math.round(Number(sec) / 60);
  if (!Number.isFinite(m) || m <= 0) return "—";
  return `${m}'`;
}

/** Etiquetas de lista IMSLP (genre_bucket) en español para UI/búsqueda. */
const GENRE_BUCKET_ES = {
  Symphonies: "Sinfonías",
  "Overtures/Suites": "Oberturas / Suites",
  Miscellaneous: "Miscelánea",
  Concertante: "Concertante",
  "String Orchestra": "Orquesta de cuerdas",
  "Vocal/Choral": "Vocal / Coral",
  Winds: "Vientos",
  "Wind Quintet": "Quinteto de maderas",
  "Brass 1.2.1.1": "Bronces 1.2.1.1",
  Percussion: "Percusión",
};

function genreBucketLabel(bucket) {
  if (!bucket) return "—";
  return GENRE_BUCKET_ES[bucket] || bucket;
}

function displayTitle(row) {
  const main = row.work_title || "—";
  if (row.work_title_alt) return `${main} [${row.work_title_alt}]`;
  return main;
}

function editionSummary(ed, index) {
  if (!ed || typeof ed !== "object") return `Edición ${index + 1}`;
  const kind =
    ed.hasScore && ed.hasParts
      ? "score+partes"
      : ed.hasParts
        ? "partes"
        : ed.hasScore
          ? "score"
          : null;
  return [ed.label || `Edición ${index + 1}`, kind, ed.copyright]
    .filter(Boolean)
    .join(" · ");
}

/** Obra OFRN asociada a una fila IMSLP (oficial o solicitud). */
export function resolveImslpObraId(row) {
  const ofrn = Number(row?.id_obra_ofrn);
  if (Number.isFinite(ofrn) && ofrn > 0) return ofrn;
  const sol = Number(row?.id_obra_solicitada);
  if (Number.isFinite(sol) && sol > 0) return sol;
  return null;
}

/**
 * Catálogo IMSLP.
 * @param {object} props
 * @param {string} [props.backLabel] Texto del botón volver (default Archivo).
 * @param {boolean} [props.batchPickMode]
 *   Desde Agregar obra: Elegir en todas las filas (misma estética que el picker);
 *   no Solicitar por fila; la confirmación/lote la hace el footer Agregar.
 * @param {(row: object) => void} [props.onToggleImslpRow]
 * @param {Iterable<number>|Set<number>|number[]} [props.pendingImslpRowIds]
 *   IDs de `imslp_catalog` seleccionados en batch.
 * @param {(obraId: number, meta?: object) => void} [props.onPickObra]
 *   Legacy: Elegir solo si ya hay obra OFRN/solicitud.
 * @param {Iterable<number>|Set<number>|number[]} [props.pendingObraIds]
 * @param {boolean} [props.autoPickAfterSolicitar]
 * @param {string|number|null} [props.programId] Gira para default de orgánico (máximo convocado).
 * @param {boolean} [props.applyGiraInstrumentationDefaults] Si true, aplica filtro lte del roster de la gira.
 * @param {string} [props.portalZClass] z-index de modales portal (score/audio/solicitar).
 * @param {string} [props.className] Clases extra del contenedor raíz.
 */
export default function ImslpCatalogView({
  supabase,
  onBack,
  backLabel = "← Archivo",
  batchPickMode = false,
  onToggleImslpRow = null,
  pendingImslpRowIds = null,
  onPickObra = null,
  pendingObraIds = null,
  autoPickAfterSolicitar = false,
  programId = null,
  applyGiraInstrumentationDefaults = true,
  portalZClass = "z-[100]",
  className = "",
}) {
  const { user, isEditor, isArchivista } = useAuth();
  const [searchParams] = useSearchParams();
  const canSolicitar = Boolean(isEditor || isArchivista);
  const effectiveProgramId = useMemo(() => {
    if (programId != null && String(programId).trim() !== "") {
      return programId;
    }
    const fromUrl = searchParams.get("giraId");
    return fromUrl || null;
  }, [programId, searchParams]);
  const canImportUrl = canSolicitar;
  const batchEnabled =
    Boolean(batchPickMode) && typeof onToggleImslpRow === "function";
  const pickEnabled = !batchEnabled && typeof onPickObra === "function";
  const showRowSolicitar = canSolicitar && !batchEnabled;
  const pendingImslpSet = useMemo(() => {
    if (!pendingImslpRowIds) return new Set();
    if (pendingImslpRowIds instanceof Set) {
      return new Set([...pendingImslpRowIds].map((id) => Number(id)));
    }
    return new Set(
      [...pendingImslpRowIds]
        .map((id) => Number(id))
        .filter((id) => Number.isFinite(id)),
    );
  }, [pendingImslpRowIds]);
  const pendingObraSet = useMemo(() => {
    if (!pendingObraIds) return new Set();
    if (pendingObraIds instanceof Set) {
      return new Set([...pendingObraIds].map((id) => Number(id)));
    }
    return new Set(
      [...pendingObraIds]
        .map((id) => Number(id))
        .filter((id) => Number.isFinite(id)),
    );
  }, [pendingObraIds]);

  const [rows, setRows] = useState(() => getImslpCacheMemory() || []);
  const [tagsById, setTagsById] = useState(() => new Map());
  const [loading, setLoading] = useState(() => !(getImslpCacheMemory()?.length));
  /** Sync/enrich en curso con filas ya visibles (no tapa la lista). */
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState(null);
  const [newImslpIdsSinceAccess, setNewImslpIdsSinceAccess] = useState([]);
  const [solicitingId, setSolicitingId] = useState(null);
  const loadGenRef = useRef(0);

  const [slice, setSlice] = useState("orchestra");
  const [sinSolistas, setSinSolistas] = useState(false);
  const [qTitle, setQTitle] = useState("");
  const [qObra, setQObra] = useState("");
  const [qComposer, setQComposer] = useState("");
  const [qPais, setQPais] = useState("");
  const [qBucket, setQBucket] = useState("");
  const [duracionMin, setDuracionMin] = useState("");
  const [duracionMax, setDuracionMax] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState(() => new Set());
  const [instrFilters, setInstrFilters] = useState([]);
  const [stringsFilter, setStringsFilter] = useState("all");
  const [percussionFilter, setPercussionFilter] = useState("all");
  const [strictMode, setStrictMode] = useState(false);
  const [showInstrFilter, setShowInstrFilter] = useState(false);
  const [giraInstrHint, setGiraInstrHint] = useState("");
  // Arranca colapsado para priorizar resultados; se abre con Filtros / foco en título.
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [page, setPage] = useState(1);
  const [confirmRow, setConfirmRow] = useState(null);
  const [selectedEditionIndex, setSelectedEditionIndex] = useState(0);
  /** Fila con modal de audio abierto (Pass D). */
  const [audioRow, setAudioRow] = useState(null);
  const [scoreRow, setScoreRow] = useState(null);
  const [importUrlOpen, setImportUrlOpen] = useState(false);
  const [importUrlValue, setImportUrlValue] = useState("");
  const [importingUrl, setImportingUrl] = useState(false);
  const resultsScrollRef = useRef(null);
  const lastScrollTopRef = useRef(0);
  const instrFilterAnchorRef = useRef(null);

  useEffect(() => {
    if (!applyGiraInstrumentationDefaults || !effectiveProgramId || !supabase) {
      return undefined;
    }
    let cancelled = false;
    (async () => {
      try {
        const { roster } = await fetchRosterForGira(
          supabase,
          { id: effectiveProgramId },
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
            `Filtro inicial: orgánico máximo convocado en la gira (${defaults.rules.filter((r) => Number(r.value) > 0).length} familias).`,
          );
          setFiltersExpanded(true);
        }
      } catch (e) {
        console.warn("ImslpCatalogView: orgánico gira", e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [applyGiraInstrumentationDefaults, effectiveProgramId, supabase]);

  const persistOfrnMatches = useCallback(
    async (newlyMatched) => {
      if (!supabase || !newlyMatched?.length) return;
      const now = new Date().toISOString();
      // Persistir en background (anon/authenticated pueden UPDATE imslp_catalog).
      const persistOne = async (hit) => {
        try {
          const { data, error } = await supabase
            .from("imslp_catalog")
            .update({ ...hit.patch, updated_at: now })
            .eq("id", hit.imslpId)
            .is("id_obra_ofrn", null)
            .is("id_obra_solicitada", null)
            .select("id, id_obra_ofrn, id_obra_solicitada, updated_at")
            .maybeSingle();
          if (error) throw error;
          if (data) {
            await upsertImslpRowInCache({
              id: hit.imslpId,
              ...hit.patch,
              updated_at: data.updated_at || now,
            });
          }
        } catch (e) {
          console.warn("ImslpCatalogView: persist OFRN match", hit.imslpId, e);
        }
      };
      // En lotes paralelos (antes: un UPDATE por vez, en serie).
      const BATCH = 8;
      for (let i = 0; i < newlyMatched.length; i += BATCH) {
        await Promise.all(newlyMatched.slice(i, i + BATCH).map(persistOne));
      }
    },
    [supabase],
  );

  const load = useCallback(async () => {
    const gen = ++loadGenRef.current;
    const isStale = () => loadGenRef.current !== gen;
    setError(null);

    // 1) Paint inmediato desde memoria o IndexedDB (sin red).
    let hadCached = Boolean(getImslpCacheMemory()?.length);
    if (hadCached) {
      setLoading(false);
      setSyncing(true);
    } else {
      setLoading(true);
      try {
        const peeked = await peekImslpCatalogCache();
        if (isStale()) return;
        if (peeked.rows?.length) {
          setRows(peeked.rows);
          setLoading(false);
          setSyncing(true);
          hadCached = true;
        }
      } catch (e) {
        console.warn("ImslpCatalogView: peek cache", e);
      }
    }

    const abort = new AbortController();
    try {
      // 2) Sync delta + tags + obras en paralelo (red solo si hace falta).
      const [catalog, tagsRes, obrasCache] = await Promise.all([
        fetchImslpCatalog(supabase),
        supabase.from("palabras_clave").select("id, tag"),
        ensureObrasCache(supabase).catch((e) => {
          console.warn("ImslpCatalogView: obras cache", e);
          return { rows: getObrasCacheMemory() || [] };
        }),
      ]);
      if (isStale()) {
        abort.abort();
        return;
      }
      if (tagsRes.error) throw tagsRes.error;
      const rawRows = catalog.rows || catalog || [];
      // Pintar filas sync antes del match OFRN (puede tardar en ~11k).
      setRows(rawRows);
      setNewImslpIdsSinceAccess(catalog.newSinceLastAccess || []);
      setTagsById(new Map((tagsRes.data || []).map((t) => [t.id, t.tag])));
      setLoading(false);

      // 3) Match OFRN por chunks (no tildea el hilo principal).
      const { rows: enriched, newlyMatched } =
        await enrichImslpRowsWithOfrnMatchesAsync(
          rawRows,
          obrasCache?.rows || getObrasCacheMemory() || [],
          { signal: abort.signal, chunkSize: 150 },
        );
      if (isStale()) {
        abort.abort();
        return;
      }
      setRows(enriched);
      if (newlyMatched.length) {
        void persistOfrnMatches(newlyMatched);
      }
    } catch (e) {
      if (isStale()) return;
      console.error(e);
      // Si ya hay filas cacheadas, no vaciar la lista por un fallo de sync.
      if (!hadCached && !(getImslpCacheMemory()?.length)) {
        setError(e.message || "No se pudo cargar el catálogo IMSLP");
        setRows([]);
      } else {
        toast.error(e.message || "No se pudo actualizar el catálogo IMSLP");
      }
    } finally {
      if (!isStale()) {
        setLoading(false);
        setSyncing(false);
      }
    }
  }, [supabase, persistOfrnMatches]);

  useEffect(() => {
    load();
    return () => {
      loadGenRef.current += 1;
    };
  }, [load]);

  // Conteos / índice de búsqueda: diferir para no bloquear el primer paint cacheado.
  const deferredRows = useDeferredValue(rows);

  const sliceRows = useMemo(
    () => rows.filter((r) => rowMatchesSlice(r, slice)),
    [rows, slice],
  );

  // Una sola pasada por fila (antes: 6 filtros completos en cada render).
  const sliceCounts = useMemo(() => {
    const counts = {};
    for (const tab of SLICE_TABS) counts[tab.id] = 0;
    for (const row of deferredRows) {
      for (const tab of SLICE_TABS) {
        if (rowMatchesSlice(row, tab.id)) counts[tab.id] += 1;
      }
    }
    return counts;
  }, [deferredRows]);

  // Solo se monta una lista (cards móvil o tabla desktop), no ambas.
  const [isMdUp, setIsMdUp] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 768px)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsMdUp(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const buckets = useMemo(() => {
    const set = new Set();
    sliceRows.forEach((r) => {
      if (r.genre_bucket) set.add(r.genre_bucket);
    });
    return [...set].sort((a, b) => a.localeCompare(b, "es"));
  }, [sliceRows]);

  const availableFilterTags = useMemo(() => {
    const ids = new Set();
    sliceRows.forEach((r) => {
      (r.suggested_tag_ids || []).forEach((id) => {
        if (id != null) ids.add(id);
      });
    });
    return [...ids]
      .map((id) => {
        const tag = tagsById.get(id);
        return tag ? { id, tag } : null;
      })
      .filter(Boolean)
      .sort((a, b) => a.tag.localeCompare(b.tag, "es"));
  }, [sliceRows, tagsById]);

  // Texto de búsqueda normalizado por fila: se arma una vez por carga de catálogo
  // (no por tecla). Evita ~15 normalizaciones/fila en cada filtrado.
  const searchIndex = useMemo(() => {
    const index = new WeakMap();
    for (const row of deferredRows) {
      const paisNombre =
        row.paises?.nombre ||
        row.compositores?.paises?.nombre ||
        row.nationality_raw ||
        "";
      const tagLabels = (row.suggested_tag_ids || [])
        .map((id) => tagsById.get(id))
        .filter(Boolean);
      index.set(row, {
        pais: buildSearchHaystack([paisNombre]),
        obra: buildSearchHaystack([
          row.work_title,
          row.work_title_alt,
          row.titulo_programa,
        ]),
        composer: buildSearchHaystack([
          row.composer_label,
          row.composer_apellido,
          row.composer_nombre,
        ]),
        all: buildSearchHaystack([
          row.work_title,
          row.work_title_alt,
          row.titulo_programa,
          row.composer_label,
          row.composer_apellido,
          row.composer_nombre,
          paisNombre,
          row.instrumentacion,
          row.instrumentation_raw,
          row.genre_bucket,
          genreBucketLabel(row.genre_bucket),
          row.copyright_status,
          ...tagLabels,
        ]),
      });
    }
    return index;
  }, [deferredRows, tagsById]);

  // Escribir no bloquea el input: el filtrado pesado corre con prioridad baja.
  const deferredQTitle = useDeferredValue(qTitle);
  const deferredQObra = useDeferredValue(qObra);
  const deferredQComposer = useDeferredValue(qComposer);
  const deferredQPais = useDeferredValue(qPais);

  const filtered = useMemo(() => {
    const titleTokens = splitSearchTokens(deferredQTitle);
    const obraTokens = splitSearchTokens(deferredQObra);
    const composerTokens = splitSearchTokens(deferredQComposer);
    const paisTokens = splitSearchTokens(deferredQPais);
    const minSec =
      duracionMin === "" ? null : Math.max(0, Number(duracionMin) || 0) * 60;
    const maxSec =
      duracionMax === "" ? null : Math.max(0, Number(duracionMax) || 0) * 60;
    const tagIds = [...selectedTagIds];
    const instrFilterActive = isInstrumentationFilterActive(
      instrFilters,
      stringsFilter,
      strictMode,
      percussionFilter,
    );

    return sliceRows.filter((row) => {
      if (sinSolistas && hasSoloistPrefix(row.instrumentacion)) return false;
      // Buscador visible (como mobileQuickSearch de RepertoireView): varios campos.
      const idx = searchIndex.get(row);
      if (titleTokens.length && !matchesSearchTokens(idx?.all, titleTokens)) {
        return false;
      }
      if (obraTokens.length && !matchesSearchTokens(idx?.obra, obraTokens)) {
        return false;
      }
      if (
        composerTokens.length &&
        !matchesSearchTokens(idx?.composer, composerTokens)
      ) {
        return false;
      }
      if (paisTokens.length && !matchesSearchTokens(idx?.pais, paisTokens)) {
        return false;
      }
      if (qBucket && row.genre_bucket !== qBucket) return false;

      if (minSec != null || maxSec != null) {
        const dur = Number(row.duration_seconds);
        if (!Number.isFinite(dur) || dur <= 0) return false;
        if (minSec != null && dur < minSec) return false;
        if (maxSec != null && dur > maxSec) return false;
      }

      if (tagIds.length > 0) {
        const rowTags = new Set(row.suggested_tag_ids || []);
        if (!tagIds.every((id) => rowTags.has(id))) return false;
      }

      if (instrFilterActive) {
        const fakeWork = { instrumentacion: row.instrumentacion || "" };
        if (
          !workMatchesInstrumentationFilter(fakeWork, {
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
  }, [
    sliceRows,
    sinSolistas,
    searchIndex,
    deferredQTitle,
    deferredQObra,
    deferredQComposer,
    deferredQPais,
    qBucket,
    duracionMin,
    duracionMax,
    selectedTagIds,
    instrFilters,
    stringsFilter,
    percussionFilter,
    strictMode,
  ]);

  useEffect(() => {
    setPage(1);
    setQBucket("");
  }, [slice]);

  // Si el slice ya no tiene un tag seleccionado, sacarlo del filtro.
  useEffect(() => {
    if (selectedTagIds.size === 0) return;
    const allowed = new Set(availableFilterTags.map((t) => t.id));
    let changed = false;
    const next = new Set();
    selectedTagIds.forEach((id) => {
      if (allowed.has(id)) next.add(id);
      else changed = true;
    });
    if (changed) setSelectedTagIds(next);
  }, [availableFilterTags, selectedTagIds]);

  useEffect(() => {
    setPage(1);
  }, [
    sinSolistas,
    qTitle,
    qObra,
    qComposer,
    qPais,
    qBucket,
    duracionMin,
    duracionMax,
    selectedTagIds,
    instrFilters,
    stringsFilter,
    percussionFilter,
    strictMode,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (qTitle.trim()) n += 1;
    if (qObra.trim()) n += 1;
    if (qComposer.trim()) n += 1;
    if (qPais.trim()) n += 1;
    if (qBucket) n += 1;
    if (duracionMin !== "" || duracionMax !== "") n += 1;
    if (selectedTagIds.size > 0) n += 1;
    if (
      isInstrumentationFilterActive(
        instrFilters,
        stringsFilter,
        strictMode,
        percussionFilter,
      )
    ) {
      n += 1;
    }
    if (sinSolistas) n += 1;
    return n;
  }, [
    qTitle,
    qObra,
    qComposer,
    qPais,
    qBucket,
    duracionMin,
    duracionMax,
    selectedTagIds,
    instrFilters,
    stringsFilter,
    percussionFilter,
    strictMode,
    sinSolistas,
  ]);

  const handleResultsScroll = useCallback(
    (e) => {
      const top = e.currentTarget.scrollTop;
      const prev = lastScrollTopRef.current;
      lastScrollTopRef.current = top;
      // Al scrollear hacia abajo, colapsar el panel de búsqueda para ver resultados.
      if (top > 24 && top > prev && filtersExpanded) {
        setFiltersExpanded(false);
      }
    },
    [filtersExpanded],
  );

  const clearSearchFilters = () => {
    setQTitle("");
    setQObra("");
    setQComposer("");
    setQPais("");
    setQBucket("");
    setDuracionMin("");
    setDuracionMax("");
    setSelectedTagIds(new Set());
    setInstrFilters([]);
    setStringsFilter("all");
    setPercussionFilter("all");
    setStrictMode(false);
    setSinSolistas(false);
    setGiraInstrHint("");
  };

  const closeImportUrl = () => {
    if (importingUrl) return;
    setImportUrlOpen(false);
    setImportUrlValue("");
  };

  const focusImportedRow = (row) => {
    if (!row) return;
    setRows((prev) => {
      const id = Number(row.id);
      if (prev.some((r) => Number(r.id) === id)) {
        return prev.map((r) => (Number(r.id) === id ? { ...r, ...row } : r));
      }
      return [row, ...prev];
    });
    const bucket = String(row.genre_bucket || "");
    if (bucket === STRING_BUCKET) setSlice("strings");
    else if (bucket === WINDS_BUCKET) setSlice("winds");
    else if (bucket === WIND_QUINTET_BUCKET) setSlice("wind_quintet");
    else if (bucket === BRASS_1211_BUCKET) setSlice("brass_1211");
    else if (bucket === PERCUSSION_BUCKET) setSlice("percussion");
    else setSlice("orchestra");
    setQObra(row.work_title || "");
    setQTitle(row.work_title || row.composer_apellido || "");
    setPage(1);
    setFiltersExpanded(false);
  };

  const confirmImportUrl = async () => {
    if (!canImportUrl) {
      toast.error("Solo archivista o editor pueden importar.");
      return;
    }
    const url = importUrlValue.trim();
    if (!url) {
      toast.error("Pegá un link de IMSLP.");
      return;
    }
    setImportingUrl(true);
    try {
      const { row, already } = await importImslpCatalogFromUrl(supabase, url);
      focusImportedRow(row);
      setImportUrlOpen(false);
      setImportUrlValue("");
      if (already) {
        toast.message(`Ya estaba en el catálogo: ${row.work_title}`);
      } else {
        toast.success(`Importada: ${row.work_title}`);
      }
    } catch (e) {
      console.error(e);
      toast.error(e.message || "No se pudo importar la URL");
    } finally {
      setImportingUrl(false);
    }
  };

  const openSolicitarConfirm = (row) => {
    if (!canSolicitar) {
      toast.error("Solo archivista o editor pueden solicitar.");
      return;
    }
    if (row.id_obra_ofrn) {
      toast.message(
        `Ya está en Archivo (#${row.id_obra_ofrn}). Podés agregarla al bloque, no solicitarla.`,
      );
      return;
    }
    if (row.id_obra_solicitada) {
      toast.message(`Ya estaba solicitada (obra #${row.id_obra_solicitada})`);
      return;
    }
    setSelectedEditionIndex(0);
    setConfirmRow(row);
  };

  const rowSolicitarDisabled = (row) =>
    Boolean(row.id_obra_ofrn) ||
    Boolean(row.id_obra_solicitada) ||
    solicitingId === row.id;

  const rowSolicitarLabel = (row) => {
    if (solicitingId === row.id) {
      return <IconLoader size={14} className="animate-spin" />;
    }
    if (row.id_obra_ofrn) return "En Archivo";
    if (row.id_obra_solicitada) return "Solicitada";
    return "Solicitar";
  };

  const closeSolicitarConfirm = () => {
    if (solicitingId) return;
    setConfirmRow(null);
  };

  const confirmSolicitar = async () => {
    const row = confirmRow;
    if (!row) return;
    setSolicitingId(row.id);
    try {
      const result = await solicitarImslpCatalogRow(supabase, row, user, {
        selectedEditionIndex,
        comentarios: pickEnabled
          ? "Solicitada desde catálogo IMSLP (Agregar obra)."
          : undefined,
      });
      if (result.already) {
        toast.message(`Ya estaba solicitada (obra #${result.obraId})`);
      } else {
        toast.success(
          `Solicitud creada (#${result.obraId}). Mail al Archivo enviado.`,
        );
      }
      const updatedRow = { ...row, id_obra_solicitada: result.obraId };
      setRows((prev) =>
        prev.map((r) => (r.id === row.id ? updatedRow : r)),
      );
      setConfirmRow(null);
      if (pickEnabled && autoPickAfterSolicitar && result.obraId) {
        onPickObra(result.obraId, {
          row: updatedRow,
          source: "solicitar",
          mode: "add",
          already: Boolean(result.already),
        });
      }
    } catch (e) {
      console.error(e);
      toast.error(e.message || "No se pudo crear la solicitud");
    } finally {
      setSolicitingId(null);
    }
  };

  const handlePickObra = (row) => {
    if (!pickEnabled) return;
    const obraId = resolveImslpObraId(row);
    if (!obraId) return;
    onPickObra(obraId, {
      row,
      source: "pick",
      mode: "toggle",
    });
  };

  const isRowPending = (row) => {
    if (batchEnabled) return pendingImslpSet.has(Number(row.id));
    const obraId = resolveImslpObraId(row);
    return obraId ? pendingObraSet.has(Number(obraId)) : false;
  };

  const renderPickButton = (row) => {
    if (batchEnabled) {
      const isPending = isRowPending(row);
      const needsSolicitar = !resolveImslpObraId(row);
      return (
        <button
          type="button"
          onClick={() => onToggleImslpRow(row)}
          className={`px-2 py-1 rounded font-bold shadow-sm transition-colors text-[10px] min-h-9 inline-flex items-center gap-1 ${
            isPending
              ? "bg-fixed-indigo-600 text-white hover:bg-fixed-indigo-700"
              : "bg-white border border-fixed-indigo-200 text-fixed-indigo-600 hover:bg-fixed-indigo-600 hover:text-white"
          }`}
          title={
            isPending
              ? "Quitar de la selección"
              : needsSolicitar
                ? "Elegir: se solicitará al Agregar"
                : "Elegir para el bloque"
          }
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
    if (!pickEnabled) return null;
    const obraId = resolveImslpObraId(row);
    if (!obraId) return null;
    const isPending = pendingObraSet.has(Number(obraId));
    return (
      <button
        type="button"
        onClick={() => handlePickObra(row)}
        className={`px-2 py-1 rounded font-bold shadow-sm transition-colors text-[10px] min-h-9 inline-flex items-center gap-1 ${
          isPending
            ? "bg-fixed-indigo-600 text-white hover:bg-fixed-indigo-700"
            : "bg-white border border-fixed-indigo-200 text-fixed-indigo-600 hover:bg-fixed-indigo-600 hover:text-white"
        }`}
        title={
          isPending
            ? `Quitar #${obraId} de la selección`
            : `Elegir obra #${obraId} para el bloque`
        }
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
  };

  const confirmEditions = Array.isArray(confirmRow?.editions)
    ? confirmRow.editions
    : [];

  return (
    <div
      className={`h-full min-h-0 flex flex-col overflow-hidden animate-in fade-in gap-2 p-2 md:p-3 ${className}`}
    >
      <div className="shrink-0 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-2.5 md:px-3 py-2 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="text-xs font-bold text-slate-500 hover:text-indigo-700 underline shrink-0"
          >
            {backLabel}
          </button>
          <h2 className="text-base md:text-lg font-bold text-slate-700 truncate">
            IMSLP
          </h2>
          <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full shrink-0">
            {filtered.length} / {sliceRows.length}
            {newImslpIdsSinceAccess.length > 0
              ? ` · +${newImslpIdsSinceAccess.length} nuevas`
              : ""}
          </span>
          {syncing ? (
            <span
              className="inline-flex items-center gap-1 text-[11px] text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full shrink-0"
              title="Sincronizando deltas y vínculos OFRN"
            >
              <IconLoader className="animate-spin" size={12} />
              Actualizando…
            </span>
          ) : null}

          <div className="flex min-w-0 flex-1 basis-full items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setFiltersExpanded((v) => !v)}
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                filtersExpanded || activeFilterCount > 0
                  ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                  : "border-slate-300 bg-white text-slate-600"
              }`}
              aria-expanded={filtersExpanded}
              aria-label="Filtros avanzados"
              title="Filtros avanzados"
            >
              <IconFilter size={18} />
            </button>
            <div className="relative min-w-0 flex-1">
              <IconSearch
                size={14}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={qTitle}
                onChange={(e) => setQTitle(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-8 pr-8 text-xs outline-none focus:border-indigo-500"
                placeholder="Beeth Sinf…"
                aria-label="Búsqueda rápida"
              />
              {qTitle.trim() ? (
                <button
                  type="button"
                  onClick={() => setQTitle("")}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  aria-label="Limpiar búsqueda rápida"
                >
                  <IconX size={14} />
                </button>
              ) : null}
            </div>
          </div>

          {canImportUrl && (
            <button
              type="button"
              onClick={() => setImportUrlOpen(true)}
              className="inline-flex h-8 items-center gap-1.5 text-xs font-bold px-2.5 rounded-lg border shrink-0 bg-white border-slate-300 text-slate-600 hover:bg-slate-50"
              title="Agregar una ficha IMSLP al catálogo pegando su URL"
            >
              <IconLink size={14} />
              Importar URL
            </button>
          )}

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearSearchFilters}
              className="text-[11px] font-bold text-slate-400 hover:text-rose-600 underline shrink-0"
            >
              Limpiar
            </button>
          )}
        </div>

        <div className="px-2.5 md:px-3 pb-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 shrink-0">
            {SLICE_TABS.map((tab) => {
              const n = sliceCounts[tab.id] ?? 0;
              const active = slice === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSlice(tab.id)}
                  className={`text-[11px] md:text-xs font-bold px-2 md:px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? "bg-indigo-600 text-white"
                      : "text-slate-600 hover:bg-white"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`ml-1.5 inline-flex items-center justify-center rounded px-1 py-px text-[10px] font-bold tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : "text-slate-400"
                    }`}
                  >
                    {n}
                  </span>
                </button>
              );
            })}
          </div>
          <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 bg-white border border-slate-200 rounded-lg px-2 py-1 cursor-pointer select-none shrink-0">
            <input
              type="checkbox"
              checked={sinSolistas}
              onChange={(e) => setSinSolistas(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Sin solistas
          </label>
        </div>

        <div
          className={`${filtersExpanded ? "grid" : "hidden"} md:grid border-t border-slate-100 px-2.5 md:px-3 py-2 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-2 bg-slate-50/70`}
        >
            <label className="flex flex-col gap-1 text-[10px] font-bold uppercase text-slate-500">
              Obra
              <input
                value={qObra}
                onChange={(e) => setQObra(e.target.value)}
                className="w-full h-8 text-xs font-normal normal-case px-2 border border-slate-300 rounded-lg focus:border-indigo-500 outline-none bg-white"
                placeholder="Buscar..."
                aria-label="Buscar obra"
              />
            </label>
            <label className="flex flex-col gap-1 text-[10px] font-bold uppercase text-slate-500">
              Compositor
              <input
                value={qComposer}
                onChange={(e) => setQComposer(e.target.value)}
                className="w-full h-8 text-xs font-normal normal-case px-2 border border-slate-300 rounded-lg focus:border-indigo-500 outline-none bg-white"
                placeholder="Apellido…"
              />
            </label>
            <label className="flex flex-col gap-1 text-[10px] font-bold uppercase text-slate-500">
              Nacionalidad
              <input
                value={qPais}
                onChange={(e) => setQPais(e.target.value)}
                className="w-full h-8 text-xs font-normal normal-case px-2 border border-slate-300 rounded-lg focus:border-indigo-500 outline-none bg-white"
                placeholder="País…"
              />
            </label>
            {slice === "orchestra" ? (
              <label className="flex flex-col gap-1 text-[10px] font-bold uppercase text-slate-500">
                Lista
                <select
                  value={qBucket}
                  onChange={(e) => setQBucket(e.target.value)}
                  className="w-full h-8 text-xs font-normal normal-case px-2 border border-slate-300 rounded-lg focus:border-indigo-500 outline-none bg-white"
                >
                  <option value="">Todas</option>
                  {buckets.map((b) => (
                    <option key={b} value={b}>
                      {genreBucketLabel(b)}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <div className="flex flex-col gap-1 text-[10px] font-bold uppercase text-slate-400 justify-end pb-1">
                {slice === "strings"
                  ? "Orquesta de cuerdas"
                  : slice === "winds"
                    ? "Banda / ensemble · perc OK"
                    : slice === "wind_quintet"
                      ? "Fl · Ob · Cl · Fg · Cor"
                      : slice === "brass_1211"
                        ? "Hn · 2 Tpt · Tbn · Tba"
                        : "Percusión dúo/trío"}
              </div>
            )}
            <div className="flex flex-col gap-1 text-[10px] font-bold uppercase text-slate-500">
              Duración (min)
              <div className="flex gap-1">
                <input
                  type="number"
                  min="0"
                  inputMode="numeric"
                  value={duracionMin}
                  onChange={(e) => setDuracionMin(e.target.value)}
                  className="w-full h-8 text-xs font-normal normal-case px-2 border border-slate-300 rounded-lg focus:border-indigo-500 outline-none bg-white text-center"
                  placeholder="Min"
                  aria-label="Duración mínima en minutos"
                />
                <input
                  type="number"
                  min="0"
                  inputMode="numeric"
                  value={duracionMax}
                  onChange={(e) => setDuracionMax(e.target.value)}
                  className="w-full h-8 text-xs font-normal normal-case px-2 border border-slate-300 rounded-lg focus:border-indigo-500 outline-none bg-white text-center"
                  placeholder="Max"
                  aria-label="Duración máxima en minutos"
                />
              </div>
            </div>
            <div className="min-w-0 [&_label]:mb-1 [&_label]:text-[10px] [&_label]:font-bold [&_label]:uppercase [&_label]:text-slate-500 [&_button]:h-8 [&_button]:rounded-lg [&_button]:p-1.5 [&_button]:text-xs">
              <TagMultiSelect
                tags={availableFilterTags}
                selectedIds={selectedTagIds}
                onChange={setSelectedTagIds}
              />
            </div>
            <div
              className="flex flex-col gap-1 text-[10px] font-bold uppercase text-slate-500 relative"
              ref={instrFilterAnchorRef}
            >
              Orgánico
              <button
                type="button"
                onClick={() => setShowInstrFilter((v) => !v)}
                className={`w-full h-8 text-xs font-normal normal-case px-2 border rounded-lg flex items-center justify-between ${
                  isInstrumentationFilterActive(
                    instrFilters,
                    stringsFilter,
                    strictMode,
                    percussionFilter,
                  )
                    ? "bg-indigo-50 border-indigo-300 text-indigo-700 font-bold"
                    : "bg-white border-slate-300 text-slate-600"
                }`}
              >
                <span className="truncate">
                  {getInstrumentationFilterLabel(
                    instrFilters,
                    stringsFilter,
                    strictMode,
                    percussionFilter,
                  )}
                </span>
                <IconFilter size={12} />
              </button>
              {giraInstrHint ? (
                <p className="normal-case font-medium text-[10px] text-indigo-600/90 leading-snug">
                  {giraInstrHint}
                </p>
              ) : null}
              {showInstrFilter && (
                <InstrumentationFilterModal
                  onClose={() => setShowInstrFilter(false)}
                  currentFilters={instrFilters}
                  stringsFilter={stringsFilter}
                  setStringsFilter={setStringsFilter}
                  percussionFilter={percussionFilter}
                  setPercussionFilter={setPercussionFilter}
                  strictMode={strictMode}
                  setStrictMode={setStrictMode}
                  anchorRef={instrFilterAnchorRef}
                  onApply={(rules) => {
                    setInstrFilters(rules);
                    setShowInstrFilter(false);
                  }}
                />
              )}
            </div>
          </div>
      </div>

      <div
        ref={resultsScrollRef}
        onScroll={handleResultsScroll}
        className="flex-1 min-h-0 overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm"
      >
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-slate-500 text-sm">
            <IconLoader className="animate-spin" size={18} /> Cargando catálogo…
          </div>
        ) : error ? (
          <div className="p-6 text-center text-rose-600 text-sm">{error}</div>
        ) : sliceRows.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm space-y-2">
            <p>
              {slice === "winds"
                ? "Aún no hay obras de vientos (banda/ensemble) en el catálogo."
                : slice === "wind_quintet"
                  ? "Aún no hay obras de quinteto de maderas en el catálogo."
                  : slice === "brass_1211"
                    ? "Aún no hay obras de bronces 1.2.1.1 (quinteto) en el catálogo."
                    : slice === "percussion"
                      ? "Aún no hay dúos/tríos de percusión en el catálogo."
                      : slice === "strings"
                        ? "No hay obras de orquesta de cuerdas en este catálogo."
                        : "El catálogo orquestal está vacío."}
            </p>
            {(slice === "winds" ||
              slice === "wind_quintet" ||
              slice === "brass_1211" ||
              slice === "percussion") && (
              <p className="text-xs text-slate-400">
                {slice === "winds"
                  ? "Corre `sync-imslp-winds-catalog.mjs` (pasada A) y luego enrich B."
                  : slice === "wind_quintet"
                    ? "Corre `sync-imslp-wind-quintet-catalog.mjs` (pasada A) y luego enrich B/C."
                    : slice === "percussion"
                      ? "Corre `sync-imslp-percussion-catalog.mjs` (pasada A) y luego enrich B."
                      : "Corre `sync-imslp-brass-catalog.mjs` (pasada A) y luego enrich B."}
              </p>
            )}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            Ninguna fila con estos filtros.
          </div>
        ) : (
          <>
            {/* Móvil: cards a ancho completo (la tabla comprimía título vs Audio). */}
            {!isMdUp && (
            <ul className="md:hidden divide-y divide-slate-100">
              {pageRows.map((row) => {
                const tagLabels = (row.suggested_tag_ids || [])
                  .map((id) => tagsById.get(id))
                  .filter(Boolean);
                const playable = pickImslpPlayableAudio(row);
                const yt = pickImslpYoutubeUrl(row);
                const scores = listImslpScoreRefs(row);
                return (
                  <li key={row.id} className="px-3 py-3 space-y-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800 text-sm leading-snug break-words">
                        {displayTitle(row)}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {row.composer_label || "—"}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[11px] text-slate-500">
                        <span className="font-bold text-slate-600">
                          {formatDuration(row.duration_seconds)}
                        </span>
                        {row.genre_bucket ? (
                          <span className="truncate max-w-[12rem]">
                            {genreBucketLabel(row.genre_bucket)}
                          </span>
                        ) : null}
                      </div>
                      <div
                        className="text-[10px] text-slate-600 font-mono mt-1 leading-snug break-words"
                        title={
                          row.instrumentacion || row.instrumentation_raw || ""
                        }
                      >
                        {row.instrumentacion || (
                          <span className="text-slate-300 font-sans">
                            (pendiente enrich)
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {row.id_obra_ofrn ? (
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Ya en OFRN #{row.id_obra_ofrn}
                          </span>
                        ) : null}
                        {row.id_obra_solicitada ? (
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                            Solicitada #{row.id_obra_solicitada}
                          </span>
                        ) : null}
                        {row.copyright_status ? (
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                            {row.copyright_status}
                          </span>
                        ) : null}
                        {tagLabels
                          .filter((t) => t !== "Sin Score")
                          .map((t) => (
                          <span
                            key={t}
                            className="text-[9px] bg-indigo-50 text-indigo-600 px-1 rounded border border-indigo-100"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {playable.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setAudioRow(row)}
                          className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border bg-emerald-50 border-emerald-200 text-emerald-800"
                          aria-label={`Audio: ${displayTitle(row)}`}
                        >
                          <IconPlay size={14} />
                          Audio
                          {playable.length > 1 ? ` (${playable.length})` : ""}
                        </button>
                      )}
                      {yt ? (
                        <a
                          href={yt}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => openImslpExternalUrl(yt, e)}
                          className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border bg-red-50 border-red-200 text-red-800"
                          title="Abrir YouTube en pestaña nueva"
                        >
                          <IconYoutube size={14} />
                          YouTube
                        </a>
                      ) : null}
                      {scores.length === 1 ? (
                        <a
                          href={scores[0].url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) =>
                            openImslpExternalUrl(scores[0].url, e)
                          }
                          className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border bg-sky-50 border-sky-200 text-sky-900"
                          title="Abrir Score PDF en el navegador (pestaña nueva)"
                        >
                          <IconFileText size={14} />
                          Score
                        </a>
                      ) : scores.length > 1 ? (
                        <button
                          type="button"
                          onClick={() => setScoreRow(row)}
                          className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border bg-sky-50 border-sky-200 text-sky-900"
                          title="Elegir Score; cada PDF abre en el navegador"
                        >
                          <IconFileText size={14} />
                          Score ({scores.length})
                        </button>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg border bg-red-50 border-red-200 text-red-700"
                          title="Sin partitura completa en IMSLP"
                        >
                          <IconFileText size={14} />
                          Sin Score
                        </span>
                      )}
                      <a
                        href={row.imslp_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 px-2.5 py-1.5 rounded-lg border border-indigo-100 bg-indigo-50/50"
                      >
                        <IconExternalLink size={14} />
                        IMSLP
                      </a>
                      {renderPickButton(row)}
                      {showRowSolicitar && (
                        <button
                          type="button"
                          disabled={rowSolicitarDisabled(row)}
                          onClick={() => openSolicitarConfirm(row)}
                          className={`text-xs font-bold px-2.5 py-1.5 rounded-lg border disabled:opacity-40 ${
                            row.id_obra_ofrn
                              ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                              : "border-amber-300 bg-amber-50 text-amber-900"
                          }`}
                          title={
                            row.id_obra_ofrn
                              ? "Ya está en Archivo: se puede agregar al bloque, no solicitar"
                              : undefined
                          }
                        >
                          {rowSolicitarLabel(row)}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
            )}

            {isMdUp && (
            <table className="hidden md:table w-full text-left text-sm">
              <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 text-[10px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-2 font-bold">Obra</th>
                  <th className="px-3 py-2 font-bold">Compositor</th>
                  <th className="px-3 py-2 font-bold hidden lg:table-cell">
                    País
                  </th>
                  <th className="px-3 py-2 font-bold hidden lg:table-cell">
                    Orgánico
                  </th>
                  <th className="px-3 py-2 font-bold">Lista / Dur.</th>
                  <th className="px-3 py-2 font-bold">Estado</th>
                  <th className="px-3 py-2 font-bold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((row) => {
                  const pais =
                    row.paises?.nombre ||
                    row.compositores?.paises?.nombre ||
                    row.nationality_raw ||
                    "—";
                  const tagLabels = (row.suggested_tag_ids || [])
                    .map((id) => tagsById.get(id))
                    .filter(Boolean);
                  const playable = pickImslpPlayableAudio(row);
                  const yt = pickImslpYoutubeUrl(row);
                  const scores = listImslpScoreRefs(row);
                  return (
                    <tr
                      key={row.id}
                      className="border-b border-slate-100 hover:bg-slate-50/80 align-top"
                    >
                      <td className="px-3 py-2">
                        <div className="font-medium text-slate-800">
                          {displayTitle(row)}
                        </div>
                        {tagLabels.filter((t) => t !== "Sin Score").length >
                          0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {tagLabels
                              .filter((t) => t !== "Sin Score")
                              .map((t) => (
                              <span
                                key={t}
                                className="text-[9px] bg-indigo-50 text-indigo-600 px-1 rounded border border-indigo-100"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {row.composer_label || "—"}
                      </td>
                      <td className="px-3 py-2 text-slate-500 hidden lg:table-cell">
                        {pais}
                      </td>
                      <td
                        className="px-3 py-2 text-xs text-slate-600 font-mono hidden lg:table-cell max-w-[14rem] truncate"
                        title={
                          row.instrumentacion || row.instrumentation_raw || ""
                        }
                      >
                        {row.instrumentacion || (
                          <span className="text-slate-300 font-sans">
                            (pendiente enrich)
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-xs text-slate-500">
                        {genreBucketLabel(row.genre_bucket)}
                        <div className="text-[10px] font-bold text-slate-600">
                          {formatDuration(row.duration_seconds)}
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex flex-col gap-1 items-start">
                          {row.id_obra_ofrn ? (
                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Ya en OFRN #{row.id_obra_ofrn}
                            </span>
                          ) : null}
                          {row.id_obra_solicitada ? (
                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                              Solicitada #{row.id_obra_solicitada}
                            </span>
                          ) : null}
                          {row.copyright_status ? (
                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                              {row.copyright_status}
                            </span>
                          ) : null}
                          {!row.id_obra_ofrn &&
                            !row.id_obra_solicitada &&
                            !row.copyright_status && (
                              <span className="text-[10px] text-slate-400">
                                —
                              </span>
                            )}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {playable.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setAudioRow(row)}
                              className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded border bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100"
                              aria-label={`Audio: ${displayTitle(row)}`}
                            >
                              <IconPlay size={14} />
                              Audio
                              {playable.length > 1
                                ? ` (${playable.length})`
                                : ""}
                            </button>
                          )}
                          {yt ? (
                            <a
                              href={yt}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => openImslpExternalUrl(yt, e)}
                              className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded border bg-red-50 border-red-200 text-red-800 hover:bg-red-100"
                              title="Abrir YouTube en pestaña nueva"
                            >
                              <IconYoutube size={14} />
                              YouTube
                            </a>
                          ) : null}
                          {scores.length === 1 ? (
                            <a
                              href={scores[0].url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) =>
                                openImslpExternalUrl(scores[0].url, e)
                              }
                              className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded border bg-sky-50 border-sky-200 text-sky-900 hover:bg-sky-100"
                              title="Abrir Score PDF en el navegador (pestaña nueva)"
                            >
                              <IconFileText size={14} />
                              Score
                            </a>
                          ) : scores.length > 1 ? (
                            <button
                              type="button"
                              onClick={() => setScoreRow(row)}
                              className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded border bg-sky-50 border-sky-200 text-sky-900 hover:bg-sky-100"
                              title="Elegir Score; cada PDF abre en el navegador"
                            >
                              <IconFileText size={14} />
                              Score ({scores.length})
                            </button>
                          ) : (
                            <span
                              className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded border bg-red-50 border-red-200 text-red-700"
                              title="Sin partitura completa en IMSLP"
                            >
                              <IconFileText size={14} />
                              Sin Score
                            </span>
                          )}
                          <a
                            href={row.imslp_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 px-2 py-1 rounded hover:bg-indigo-50"
                            title="Abrir en IMSLP"
                          >
                            <IconExternalLink size={14} />
                            IMSLP
                          </a>
                          {renderPickButton(row)}
                          {showRowSolicitar && (
                            <button
                              type="button"
                              disabled={rowSolicitarDisabled(row)}
                              onClick={() => openSolicitarConfirm(row)}
                              className={`text-xs font-bold px-2.5 py-1 rounded border disabled:opacity-40 disabled:cursor-not-allowed ${
                                row.id_obra_ofrn
                                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                  : "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                              }`}
                              title={
                                row.id_obra_ofrn
                                  ? "Ya está en Archivo: se puede agregar al bloque, no solicitar"
                                  : undefined
                              }
                            >
                              {rowSolicitarLabel(row)}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            )}
          </>
        )}
      </div>

      {scoreRow &&
        createPortal(
          <div
            className={`fixed inset-0 ${portalZClass} flex items-center justify-center bg-black/50 p-4`}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setScoreRow(null);
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="imslp-score-title"
          >
            <div
              className="bg-white w-full max-w-md rounded-xl shadow-2xl border border-slate-200 overflow-hidden max-h-[85vh] flex flex-col"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 border-b bg-sky-50 flex items-start justify-between gap-2 shrink-0">
                <div className="min-w-0">
                  <h3
                    id="imslp-score-title"
                    className="font-bold text-sky-950 text-sm"
                  >
                    Scores PDF
                  </h3>
                  <p className="text-xs text-sky-900/80 mt-0.5 truncate">
                    {displayTitle(scoreRow)}
                    {scoreRow.composer_label
                      ? ` · ${scoreRow.composer_label}`
                      : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setScoreRow(null)}
                  className="text-slate-400 hover:text-slate-600 shrink-0"
                  aria-label="Cerrar"
                >
                  <IconX size={18} />
                </button>
              </div>
              <div className="p-4 space-y-2 overflow-y-auto flex-1 min-h-0">
                <p className="text-[11px] text-slate-600 leading-snug">
                  Cada Score abre el PDF en el navegador (pestaña nueva), fuera
                  de la app.
                </p>
                <ul className="space-y-1.5">
                  {listImslpScoreRefs(scoreRow).map((s, idx) => (
                    <li key={`${s.url}-${idx}`}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => openImslpExternalUrl(s.url, e)}
                        className="flex items-center gap-2 rounded-lg border border-sky-200 bg-sky-50/80 px-3 py-2 text-sm text-sky-950 hover:bg-sky-100"
                        title={s.url}
                      >
                        <IconFileText size={16} className="shrink-0" />
                        <span className="min-w-0 flex-1 truncate font-medium">
                          {s.label || s.fileName || `Score ${idx + 1}`}
                        </span>
                        <IconExternalLink
                          size={14}
                          className="shrink-0 text-sky-700"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
                <a
                  href={scoreRow.imslp_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 underline"
                >
                  <IconExternalLink size={12} />
                  Abrir ficha IMSLP
                </a>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {audioRow &&
        createPortal(
          <div
            className={`fixed inset-0 ${portalZClass} flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4`}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setAudioRow(null);
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="imslp-audio-title"
          >
            <div
              className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-xl shadow-2xl border border-slate-200 overflow-hidden max-h-[88vh] flex flex-col"
              onMouseDown={(e) => e.stopPropagation()}
              data-testid="imslp-audio-panel"
            >
              <div className="px-4 py-3 border-b bg-emerald-50 flex items-start justify-between gap-2 shrink-0">
                <div className="min-w-0">
                  <h3
                    id="imslp-audio-title"
                    className="text-sm font-bold text-emerald-950"
                  >
                    Audio de referencia
                  </h3>
                  <p className="text-xs text-emerald-900/80 mt-0.5 break-words">
                    {displayTitle(audioRow)}
                    {audioRow.composer_label
                      ? ` · ${audioRow.composer_label}`
                      : ""}
                  </p>
                  <p className="text-[11px] text-emerald-800/70 mt-0.5">
                    Duración catálogo:{" "}
                    {formatDuration(audioRow.duration_seconds)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAudioRow(null)}
                  className="text-slate-400 hover:text-slate-600 shrink-0"
                  aria-label="Cerrar"
                >
                  <IconX size={18} />
                </button>
              </div>
              <div className="p-4 space-y-3 overflow-y-auto flex-1 min-h-0">
                {(() => {
                  const yt = pickImslpYoutubeUrl(audioRow);
                  const ytId = yt ? getYoutubeVideoId(yt) : null;
                  const playable = pickImslpPlayableAudio(audioRow);
                  return (
                    <>
                      {ytId && (
                        <div className="space-y-1.5">
                          <div className="text-[10px] font-bold uppercase text-slate-500">
                            YouTube
                          </div>
                          <div className="aspect-video w-full overflow-hidden rounded-lg border border-slate-200 bg-black">
                            <iframe
                              title={`YouTube ${displayTitle(audioRow)}`}
                              src={`https://www.youtube.com/embed/${ytId}`}
                              className="h-full w-full"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        </div>
                      )}
                      {playable.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-[10px] font-bold uppercase text-slate-500">
                            Pistas IMSLP
                          </div>
                          <p className="text-[11px] text-slate-600 leading-snug">
                            IMSLP bloquea la reproducción embebida. Cada pista
                            abre el archivo directo (mp3/ogg) en una pestaña
                            nueva.
                          </p>
                          <ul className="space-y-1.5">
                            {playable.slice(0, 8).map((a, idx) => (
                              <li key={`${a.url}-${idx}`}>
                                <a
                                  href={a.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) =>
                                    openImslpExternalUrl(a.url, e)
                                  }
                                  className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-sm text-emerald-950 hover:bg-emerald-100"
                                  title={a.url}
                                >
                                  <IconPlay size={16} className="shrink-0" />
                                  <span className="min-w-0 flex-1 truncate font-medium">
                                    {a.label ||
                                      a.fileName ||
                                      `Pista ${idx + 1}`}
                                  </span>
                                  <IconExternalLink
                                    size={14}
                                    className="shrink-0 text-emerald-700"
                                  />
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {!ytId && playable.length === 0 && (
                        <p className="text-sm text-slate-500">
                          No hay audio de referencia para esta obra.
                        </p>
                      )}
                      <a
                        href={audioRow.imslp_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 underline"
                      >
                        <IconExternalLink size={12} />
                        Abrir ficha IMSLP
                      </a>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>,
          document.body,
        )}

      {importUrlOpen &&
        createPortal(
          <div
            className={`fixed inset-0 ${portalZClass} flex items-center justify-center bg-black/50 p-4`}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeImportUrl();
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="imslp-import-url-title"
          >
            <div
              className="bg-white w-full max-w-md rounded-xl shadow-2xl border border-slate-200 overflow-hidden"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 border-b bg-slate-50 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3
                    id="imslp-import-url-title"
                    className="text-sm font-bold text-slate-800"
                  >
                    Importar URL IMSLP
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Pegá la ficha de la obra (imslp.org/wiki/…). Si ya está, se
                    muestra; si no, se agrega al catálogo para solicitar.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeImportUrl}
                  disabled={importingUrl}
                  className="text-slate-400 hover:text-slate-600 shrink-0 disabled:opacity-40"
                  aria-label="Cerrar"
                >
                  <IconX size={18} />
                </button>
              </div>
              <div className="p-4 space-y-3">
                <label className="block text-xs font-bold text-slate-600">
                  URL
                  <input
                    type="url"
                    value={importUrlValue}
                    onChange={(e) => setImportUrlValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        confirmImportUrl();
                      }
                    }}
                    disabled={importingUrl}
                    placeholder="https://imslp.org/wiki/…"
                    className="mt-1 w-full h-9 text-sm px-2.5 border border-slate-300 rounded-lg focus:border-indigo-500 outline-none disabled:opacity-60"
                    autoFocus
                  />
                </label>
              </div>
              <div className="px-4 py-3 border-t bg-slate-50 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeImportUrl}
                  disabled={importingUrl}
                  className="h-8 px-3 text-xs font-bold rounded-lg border border-slate-300 text-slate-600 hover:bg-white disabled:opacity-40"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={confirmImportUrl}
                  disabled={importingUrl || !importUrlValue.trim()}
                  className="inline-flex h-8 items-center gap-1.5 px-3 text-xs font-bold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40"
                >
                  {importingUrl ? (
                    <>
                      <IconLoader size={14} className="animate-spin" />
                      Importando…
                    </>
                  ) : (
                    <>
                      <IconLink size={14} />
                      Importar
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {confirmRow &&
        createPortal(
          <div
            className={`fixed inset-0 ${portalZClass} flex items-center justify-center bg-black/50 p-4`}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeSolicitarConfirm();
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="imslp-solicitar-title"
          >
            <div
              className="bg-white w-full max-w-lg rounded-xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 border-b bg-amber-50 flex items-start justify-between gap-2 shrink-0">
                <div className="min-w-0">
                  <h3
                    id="imslp-solicitar-title"
                    className="text-sm font-bold text-amber-950"
                  >
                    Confirmar solicitud
                  </h3>
                  <p className="text-[11px] text-amber-900/80 mt-0.5">
                    Se crea una obra en estado Solicitud y se avisa al Archivo.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeSolicitarConfirm}
                  disabled={Boolean(solicitingId)}
                  className="text-slate-400 hover:text-slate-600 shrink-0 disabled:opacity-40"
                  aria-label="Cerrar"
                >
                  <IconX size={18} />
                </button>
              </div>

              <div className="p-4 space-y-3 overflow-y-auto flex-1 min-h-0 text-sm">
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-500">
                    Obra
                  </div>
                  <div
                    className="font-semibold text-slate-800 [&_em]:italic"
                    dangerouslySetInnerHTML={{
                      __html:
                        confirmRow.titulo_programa ||
                        displayTitle(confirmRow),
                    }}
                  />
                  <div className="text-xs text-slate-600 mt-0.5">
                    {confirmRow.composer_label || "—"}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded border border-slate-100 bg-slate-50 px-2 py-1.5">
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Orgánico
                    </div>
                    <div className="font-mono text-slate-700 break-all">
                      {confirmRow.instrumentacion || "(pendiente)"}
                    </div>
                  </div>
                  <div className="rounded border border-slate-100 bg-slate-50 px-2 py-1.5">
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Copyright
                    </div>
                    <div className="text-slate-700">
                      {confirmRow.copyright_status || "—"}
                    </div>
                  </div>
                </div>
                {(pickImslpPlayableAudio(confirmRow).length > 0 ||
                  pickImslpYoutubeUrl(confirmRow)) && (
                  <div className="rounded border border-emerald-100 bg-emerald-50/60 px-2 py-1.5 text-xs">
                    <div className="text-[10px] font-bold uppercase text-emerald-700">
                      Audio de referencia
                    </div>
                    <div className="text-emerald-950 mt-0.5">
                      {pickImslpPlayableAudio(confirmRow).length > 0
                        ? `${pickImslpPlayableAudio(confirmRow).length} pista(s) IMSLP`
                        : "Sin audio IMSLP"}
                      {pickImslpYoutubeUrl(confirmRow)
                        ? " · YouTube se copiará a la obra"
                        : ""}
                    </div>
                  </div>
                )}
                {(() => {
                  const scores = listImslpScoreRefs(confirmRow);
                  if (!scores.length) {
                    return (
                      <span
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-800 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5"
                        title="Sin partitura completa en IMSLP"
                      >
                        <IconFileText size={13} />
                        Sin Score
                      </span>
                    );
                  }
                  if (scores.length === 1) {
                    return (
                      <a
                        href={scores[0].url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) =>
                          openImslpExternalUrl(scores[0].url, e)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-900 bg-sky-50 border border-sky-200 rounded-lg px-2.5 py-1.5"
                      >
                        <IconFileText size={13} />
                        Abrir Score PDF
                      </a>
                    );
                  }
                  return (
                    <div className="space-y-1.5">
                      <div className="text-[10px] font-bold uppercase text-sky-800">
                        Scores PDF ({scores.length})
                      </div>
                      <ul className="space-y-1">
                        {scores.map((s, idx) => (
                          <li key={`${s.url}-${idx}`}>
                            <a
                              href={s.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => openImslpExternalUrl(s.url, e)}
                              className="flex items-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs text-sky-950 hover:bg-sky-100"
                            >
                              <IconFileText size={13} className="shrink-0" />
                              <span className="min-w-0 flex-1 truncate font-medium">
                                {s.label || `Score ${idx + 1}`}
                              </span>
                              <IconExternalLink
                                size={12}
                                className="shrink-0 text-sky-700"
                              />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })()}
                {pickImslpYoutubeUrl(confirmRow) ? (
                  <a
                    href={pickImslpYoutubeUrl(confirmRow)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) =>
                      openImslpExternalUrl(
                        pickImslpYoutubeUrl(confirmRow),
                        e,
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-red-900 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5"
                  >
                    <IconYoutube size={13} />
                    Abrir YouTube
                  </a>
                ) : null}

                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-500 mb-1.5">
                    Edición preferida
                  </div>
                  {confirmEditions.length === 0 ? (
                    <p className="text-xs text-slate-500 bg-slate-50 border border-slate-100 rounded px-2 py-2">
                      No hay ediciones parseadas en el catálogo. Podés confirmar
                      igual; el Archivo verá el link IMSLP.
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {confirmEditions.map((ed, idx) => {
                        const checked = selectedEditionIndex === idx;
                        return (
                          <li key={`${ed.label || "ed"}-${idx}`}>
                            <label
                              className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 cursor-pointer text-xs ${
                                checked
                                  ? "border-amber-400 bg-amber-50"
                                  : "border-slate-200 hover:border-slate-300"
                              }`}
                            >
                              <input
                                type="radio"
                                name="imslp-edition"
                                className="mt-0.5"
                                checked={checked}
                                onChange={() => setSelectedEditionIndex(idx)}
                              />
                              <span className="min-w-0 text-slate-700">
                                {editionSummary(ed, idx)}
                              </span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <a
                  href={confirmRow.imslp_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800"
                >
                  <IconExternalLink size={13} />
                  Abrir ficha IMSLP
                </a>
              </div>

              <div className="px-4 py-3 border-t bg-slate-50 flex justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={closeSolicitarConfirm}
                  disabled={Boolean(solicitingId)}
                  className="text-xs font-bold px-3 py-1.5 rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={confirmSolicitar}
                  disabled={Boolean(solicitingId)}
                  className="text-xs font-bold px-3 py-1.5 rounded border border-amber-400 bg-amber-500 text-white hover:bg-amber-600 disabled:opacity-40 inline-flex items-center gap-1.5"
                >
                  {solicitingId === confirmRow.id ? (
                    <>
                      <IconLoader size={14} className="animate-spin" />
                      Enviando…
                    </>
                  ) : (
                    "Confirmar y solicitar"
                  )}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {filtered.length > PAGE_SIZE && (
        <div className="shrink-0 flex items-center justify-center gap-3 text-xs text-slate-600">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-2 py-1 border rounded disabled:opacity-40"
          >
            Anterior
          </button>
          <span>
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-2 py-1 border rounded disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}
