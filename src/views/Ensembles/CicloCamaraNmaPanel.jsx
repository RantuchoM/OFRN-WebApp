import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";
import { useCicloNmaData } from "../../hooks/useCicloNmaData";
import RepertoireManager from "../../components/repertoire/RepertoireManager";
import RepertoirePlaylistPlayer from "../../components/repertoire/RepertoirePlaylistPlayer";
import CicloNmaCatalogRow from "../../components/repertoire/CicloNmaCatalogRow";
import CicloNmaOrganicoSection from "../../components/repertoire/CicloNmaOrganicoSection";
import CicloNmaScoreModal from "../../components/repertoire/CicloNmaScoreModal";
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconLoader,
  IconMusic,
  IconSearch,
  IconX,
} from "../../components/ui/Icons";
import {
  buildRepertoireAudioTracks,
  filterRepertoireAudioTracksByBlock,
  findBlockIdForObra,
} from "../../utils/repertoireAudioTracks";
import { effectiveRepertorioObraDurationSeconds } from "../../utils/instrumentation";
import { isRepertorioPlaceholder } from "../../utils/repertorioRowDisplay";
import {
  CICLO_NMA_INSTITUCIONES,
  CICLO_NMA_MAX_ENSAMBLES,
  CICLO_NMA_MAX_MINUTOS,
  CICLO_NMA_MIN_MINUTOS,
  CICLO_NMA_ORGANICOS,
  cicloNmaComposerLabel,
  cicloNmaErrorMessage,
  cicloNmaOrganicosDeFamilia,
  cicloNmaPlainTitle,
  normalizeCicloNmaInstitucion,
} from "../../utils/cicloCamaraNma";
import { toggleCicloNmaObraConDrive } from "../../services/cicloCamaraNmaService";

const CATALOG_BLOCK_ID = "ciclo-nma-catalogo";

const normalizeText = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** Segundos / obras sin duración de la selección actual (filas de obra reales, sin las excluidas). */
function summarizeSelection(reps) {
  if (!Array.isArray(reps)) return null;
  let seconds = 0;
  let count = 0;
  let sinDuracion = 0;
  for (const rep of reps) {
    for (const row of rep.repertorio_obras || []) {
      if (isRepertorioPlaceholder(row) || row.excluir) continue;
      count += 1;
      const s = effectiveRepertorioObraDurationSeconds(row);
      if (s > 0) seconds += s;
      else sinDuracion += 1;
    }
  }
  return { seconds, count, sinDuracion };
}

/** Barra fija con minutos elegidos vs rango 40-60. */
function SelectionSummaryBar({ summary }) {
  if (!summary) {
    return (
      <div className="flex items-center gap-2 text-[11px] text-slate-500">
        <IconLoader size={12} /> Calculando selección…
      </div>
    );
  }
  const minutes = summary.seconds / 60;
  const inRange = minutes >= CICLO_NMA_MIN_MINUTOS && minutes <= CICLO_NMA_MAX_MINUTOS;
  const pct = Math.min(100, (minutes / CICLO_NMA_MAX_MINUTOS) * 100);
  const minPct = (CICLO_NMA_MIN_MINUTOS / CICLO_NMA_MAX_MINUTOS) * 100;
  const tone = inRange
    ? { bar: "bg-emerald-500", text: "text-emerald-700", box: "border-emerald-200 bg-emerald-50" }
    : { bar: "bg-amber-500", text: "text-amber-800", box: "border-amber-300 bg-amber-50" };
  const hint =
    summary.count === 0
      ? "Todavía no elegiste obras."
      : minutes < CICLO_NMA_MIN_MINUTOS
        ? `Faltan ${Math.ceil(CICLO_NMA_MIN_MINUTOS - minutes)} min para llegar al mínimo.`
        : minutes > CICLO_NMA_MAX_MINUTOS
          ? `Te pasás ${Math.ceil(minutes - CICLO_NMA_MAX_MINUTOS)} min del máximo.`
          : "Dentro del rango.";
  return (
    <div className={`rounded-lg border px-3 py-2 ${tone.box}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className={`text-xs font-bold ${tone.text}`}>
          {Math.round(minutes * 10) / 10} min elegidos{" "}
          <span className="font-normal text-slate-600">
            · rango {CICLO_NMA_MIN_MINUTOS}–{CICLO_NMA_MAX_MINUTOS} min · {summary.count}{" "}
            {summary.count === 1 ? "obra" : "obras"}
          </span>
        </p>
        <p className={`text-[11px] ${tone.text}`}>{hint}</p>
      </div>
      <div className="relative mt-1.5 h-2 overflow-hidden rounded-full bg-white/80 ring-1 ring-slate-200">
        <div className={`h-full ${tone.bar}`} style={{ width: `${pct}%` }} />
        <div
          className="absolute inset-y-0 w-px bg-slate-500/60"
          style={{ left: `${minPct}%` }}
          title={`Mínimo ${CICLO_NMA_MIN_MINUTOS} min`}
        />
      </div>
      {summary.sinDuracion > 0 ? (
        <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-amber-800">
          <IconAlertTriangle size={12} />
          {summary.sinDuracion}{" "}
          {summary.sinDuracion === 1 ? "obra sin duración cargada" : "obras sin duración cargada"}: el total puede estar subestimado.
        </p>
      ) : null}
    </div>
  );
}

/**
 * Ciclo de Cámara II — Nueva Música Argentina.
 * ARRIBA: «Tu selección» (RepertoireManager del programa Ciclo II del ensamble).
 * ABAJO: catálogo con filtros, ocupación (quién eligió qué), Play y Score.
 *
 * @param {{ supabase: any, ensembles: Array<{id:number, ensamble:string}>, defaultEnsembleId?: number }} props
 */
export default function CicloCamaraNmaPanel({
  supabase,
  ensembles = [],
  defaultEnsembleId = null,
  /** Mostrar las notas del catálogo (públicas, e internas a admin/curador). Coordinación: false; solo Curaduría. */
  mostrarNotas = false,
}) {
  const { user, isAdmin, isCurador } = useAuth();
  const { confirm, dialog } = useConfirmDialog();
  const canForce = !!(isAdmin || isCurador);

  const candidateIds = useMemo(
    () => (ensembles || []).map((e) => Number(e.id)).filter(Number.isFinite),
    [ensembles],
  );
  const candidateKey = candidateIds.join(",");

  const {
    catalogo,
    ocupacionPorObra,
    programasPorEnsamble,
    isLoading,
    isLoadingProgramas,
    error: dataError,
    refreshOcupacion,
  } = useCicloNmaData(supabase, candidateIds);

  const ensDetailsQ = useQuery({
    queryKey: ["cicloCamaraNma", "ensambles", candidateKey],
    enabled: !!supabase && candidateIds.length > 0,
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ensambles")
        .select("id, ensamble, id_familia")
        .in("id", candidateIds);
      if (error) throw error;
      return data || [];
    },
  });

  const coordQ = useQuery({
    queryKey: ["cicloCamaraNma", "coordina", user?.id ?? null],
    enabled: !!supabase && user?.id != null,
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ensambles_coordinadores")
        .select("id_ensamble")
        .eq("id_integrante", user.id);
      if (error) throw error;
      return (data || []).map((r) => Number(r.id_ensamble));
    },
  });
  const coordinaSet = useMemo(() => new Set(coordQ.data || []), [coordQ.data]);

  const options = useMemo(
    () =>
      (ensDetailsQ.data || [])
        .filter((e) => programasPorEnsamble.get(Number(e.id)) != null)
        .sort((a, b) => String(a.ensamble).localeCompare(String(b.ensamble), "es")),
    [ensDetailsQ.data, programasPorEnsamble],
  );

  const [selectedEnsembleId, setSelectedEnsembleId] = useState(null);
  useEffect(() => {
    if (options.length === 0) return;
    if (selectedEnsembleId != null && options.some((e) => Number(e.id) === Number(selectedEnsembleId))) {
      return;
    }
    const preferred =
      options.find((e) => Number(e.id) === Number(defaultEnsembleId)) ||
      options.find((e) => coordinaSet.has(Number(e.id))) ||
      options[0];
    setSelectedEnsembleId(Number(preferred.id));
  }, [options, selectedEnsembleId, defaultEnsembleId, coordinaSet]);

  const selectedEnsemble =
    options.find((e) => Number(e.id) === Number(selectedEnsembleId)) || null;
  const programId = selectedEnsemble ? programasPorEnsamble.get(Number(selectedEnsemble.id)) : null;
  const canManage = !!selectedEnsemble && (canForce || coordinaSet.has(Number(selectedEnsemble.id)));

  // --- Selección (RepertoireManager) ---
  const [managerKey, setManagerKey] = useState(0);
  const [managerReps, setManagerReps] = useState(null);
  const lastSigRef = useRef(null);
  // El RepertoireManager se remonta tras cada elegir/quitar: se conserva su alto un momento para que
  // el catálogo de abajo no salte (ni pierda la posición de scroll) mientras recarga.
  const managerWrapRef = useRef(null);
  const [managerMinHeight, setManagerMinHeight] = useState(0);
  const managerHeightTimerRef = useRef(null);
  useEffect(() => () => clearTimeout(managerHeightTimerRef.current), []);
  const remountManager = useCallback(() => {
    setManagerMinHeight(managerWrapRef.current?.offsetHeight || 0);
    setManagerKey((k) => k + 1);
    clearTimeout(managerHeightTimerRef.current);
    managerHeightTimerRef.current = setTimeout(() => setManagerMinHeight(0), 2000);
  }, []);

  useEffect(() => {
    setManagerReps(null);
    lastSigRef.current = null;
  }, [programId]);

  const handleManagerUpdate = useCallback(
    (reps) => {
      setManagerReps(reps);
      // El manager ya recargó: soltar el alto reservado (con un respiro para que termine de pintar).
      if (managerHeightTimerRef.current) {
        clearTimeout(managerHeightTimerRef.current);
        managerHeightTimerRef.current = setTimeout(() => setManagerMinHeight(0), 250);
      }
      const sig = (reps || [])
        .flatMap((r) => (r.repertorio_obras || []).map((o) => o.id_obra ?? o.obras?.id))
        .filter((id) => id != null)
        .sort((a, b) => a - b)
        .join(",");
      // Lo quitado/agregado desde el manager cambia la ocupación del catálogo.
      if (lastSigRef.current !== null && lastSigRef.current !== sig) refreshOcupacion();
      lastSigRef.current = sig;
    },
    [refreshOcupacion],
  );
  const summary = useMemo(() => summarizeSelection(managerReps), [managerReps]);

  // --- Filtros ---
  // Los coordinadores ven TODO el catálogo sin filtros; solo admin/curador tienen la barra de filtros.
  // (Para coordinadores los estados quedan siempre en su valor por defecto = sin filtrar.)
  const [organicoFilter, setOrganicoFilter] = useState("todos");
  const [institucionFilter, setInstitucionFilter] = useState("todas");
  const [estadoFilter, setEstadoFilter] = useState("todas");
  const [search, setSearch] = useState("");
  const filtersActive =
    canForce &&
    (organicoFilter !== "todos" ||
      institucionFilter !== "todas" ||
      estadoFilter !== "todas" ||
      search.trim() !== "");

  const familiaOrganicos = useMemo(
    () => cicloNmaOrganicosDeFamilia(selectedEnsemble?.id_familia),
    [selectedEnsemble?.id_familia],
  );

  const filteredCatalogo = useMemo(() => {
    const organicoSet = organicoFilter !== "todos" ? new Set([organicoFilter]) : null;
    const tokens = normalizeText(search).split(/\s+/).filter(Boolean);
    const ownId = selectedEnsemble ? Number(selectedEnsemble.id) : null;
    return catalogo.filter((item) => {
      if (organicoSet && !item.organicos.some((o) => organicoSet.has(o))) return false;
      if (
        institucionFilter !== "todas" &&
        !item.instituciones.some((i) => normalizeCicloNmaInstitucion(i) === institucionFilter)
      ) {
        return false;
      }
      const ocup = ocupacionPorObra.get(item.idObra) || [];
      const own = ownId != null && ocup.some((o) => Number(o.id_ensamble) === ownId);
      if (estadoFilter === "disponibles" && (own || ocup.length >= 2)) return false;
      if (estadoFilter === "elegidas" && !own) return false;
      if (tokens.length > 0) {
        const hay = normalizeText(
          `${cicloNmaPlainTitle(item.obra?.titulo)} ${cicloNmaComposerLabel(item.obra)}`,
        );
        if (!tokens.every((t) => hay.includes(t))) return false;
      }
      return true;
    });
  }, [
    catalogo,
    organicoFilter,
    institucionFilter,
    estadoFilter,
    search,
    ocupacionPorObra,
    selectedEnsemble,
  ]);

  const institucionesDisponibles = useMemo(() => {
    const set = new Set();
    catalogo.forEach((item) =>
      item.instituciones.forEach((i) => set.add(normalizeCicloNmaInstitucion(i))),
    );
    return [...set].filter(Boolean);
  }, [catalogo]);

  // --- Secciones por orgánico (acordeón) ---
  const sections = useMemo(
    () =>
      CICLO_NMA_ORGANICOS.filter((o) => organicoFilter === "todos" || organicoFilter === o.id)
        .map((o) => {
          const items = filteredCatalogo
            .filter((item) => item.organicos.includes(o.id))
            .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0));
          let elegidas = 0;
          let completas = 0;
          for (const item of items) {
            const ocup = ocupacionPorObra.get(item.idObra) || [];
            if (selectedEnsemble && ocup.some((x) => Number(x.id_ensamble) === Number(selectedEnsemble.id))) {
              elegidas += 1;
            }
            if (ocup.length >= CICLO_NMA_MAX_ENSAMBLES) completas += 1;
          }
          return { ...o, items, elegidas, completas };
        })
        .filter((s) => s.items.length > 0),
    [filteredCatalogo, organicoFilter, ocupacionPorObra, selectedEnsemble],
  );

  // Estado abierto/cerrado: vive acá (el panel no se remonta al elegir/quitar; solo el RepertoireManager).
  // Sin override explícito: se abre el orgánico del ensamble (o todos si la familia no mapea / hay filtros activos).
  const [openOverrides, setOpenOverrides] = useState({});
  useEffect(() => {
    setOpenOverrides({});
  }, [selectedEnsembleId]);
  const isSectionOpen = useCallback(
    (id) => {
      if (Object.prototype.hasOwnProperty.call(openOverrides, id)) return openOverrides[id];
      if (filtersActive || familiaOrganicos.length === 0) return true;
      return familiaOrganicos.includes(id);
    },
    [openOverrides, filtersActive, familiaOrganicos],
  );
  const toggleSection = useCallback(
    (id) => setOpenOverrides((prev) => ({ ...prev, [id]: !isSectionOpen(id) })),
    [isSectionOpen],
  );

  // --- Audio ---
  const [playRequest, setPlayRequest] = useState(null);
  const [playerOpen, setPlayerOpen] = useState(false);
  const [playlistBlockId, setPlaylistBlockId] = useState(null);

  const catalogReps = useMemo(
    () => [
      {
        id: CATALOG_BLOCK_ID,
        orden: 9999,
        nombre: "Catálogo NMA",
        // Mismo orden que se ve en pantalla (por orgánico), sin repetir obras de 2 orgánicos.
        repertorio_obras: [
          ...new Map(sections.flatMap((s) => s.items).map((item) => [item.idObra, item])).values(),
        ].map((item, i) => ({
          id: `cat-${item.idObra}`,
          orden: i + 1,
          obras: item.obra,
        })),
      },
    ],
    [sections],
  );
  const audioTracks = useMemo(
    () => buildRepertoireAudioTracks([...(managerReps || []), ...catalogReps]),
    [managerReps, catalogReps],
  );
  const playlistTracks = useMemo(
    () => filterRepertoireAudioTracksByBlock(audioTracks, playlistBlockId),
    [audioTracks, playlistBlockId],
  );
  const handlePlayWork = useCallback(
    (obraId, blockId) => {
      if (obraId == null) return;
      const resolved = blockId ?? findBlockIdForObra(audioTracks, obraId);
      setPlayerOpen(true);
      setPlaylistBlockId(resolved);
      setPlayRequest({ obraId, blockId: resolved, nonce: Date.now() });
    },
    [audioTracks],
  );
  const handlePlayBlock = useCallback((blockId) => {
    if (blockId == null) return;
    setPlayerOpen(true);
    setPlaylistBlockId(blockId);
    setPlayRequest({ blockId, nonce: Date.now() });
  }, []);
  const handlePlayCatalog = useCallback(
    (item) => handlePlayWork(item.idObra, CATALOG_BLOCK_ID),
    [handlePlayWork],
  );

  // --- Score ---
  const [scoreObra, setScoreObra] = useState(null);
  const handleScore = useCallback((item) => setScoreObra(item.obra || null), []);

  // --- Elegir / quitar ---
  const [busyObraId, setBusyObraId] = useState(null);
  const [actionError, setActionError] = useState(null);

  const handleToggle = useCallback(
    async (item, { seleccionar, forzar }) => {
      if (!selectedEnsemble) return;
      const title = cicloNmaPlainTitle(item.obra?.titulo) || "la obra";
      if (forzar) {
        const ok = await confirm({
          title: "Forzar tercer ensamble",
          message: `«${title}» ya fue elegida por 2 ensambles. Como curaduría podés agregarla igualmente a ${selectedEnsemble.ensamble}, pero será una excepción a la regla de máximo 2 ensambles por obra.`,
          confirmText: "Agregar igualmente",
        });
        if (!ok) return;
      }
      setBusyObraId(item.idObra);
      setActionError(null);
      try {
        await toggleCicloNmaObraConDrive(supabase, {
          idObra: item.idObra,
          idEnsamble: selectedEnsemble.id,
          seleccionar,
          idIntegrante: user?.id,
          forzar,
          idPrograma: programId,
        });
        toast.success(
          seleccionar
            ? `«${title}» agregada a ${selectedEnsemble.ensamble}`
            : `«${title}» quitada de ${selectedEnsemble.ensamble}`,
        );
        remountManager();
      } catch (err) {
        const message = cicloNmaErrorMessage(err);
        setActionError(message);
        toast.error(message);
      } finally {
        setBusyObraId(null);
        refreshOcupacion();
      }
    },
    [selectedEnsemble, supabase, user?.id, programId, confirm, refreshOcupacion, remountManager],
  );

  if (isLoading || isLoadingProgramas || ensDetailsQ.isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
        <IconLoader size={18} /> Cargando Ciclo de Cámara II…
      </div>
    );
  }

  if (dataError) {
    return (
      <div className="m-4 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
        No se pudo cargar el catálogo: {cicloNmaErrorMessage(dataError)}
      </div>
    );
  }

  if (options.length === 0) {
    return (
      <div className="m-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
        No hay ensambles con programa «Ciclo de Cámara II» para elegir obras.
      </div>
    );
  }

  const ownId = selectedEnsemble ? Number(selectedEnsemble.id) : null;

  return (
    <div className="flex flex-col gap-4 p-3 md:p-4">
      {dialog}

      <div className="sticky top-0 z-20 -mx-1 flex flex-col gap-2 bg-white/95 px-1 pb-2 backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <IconMusic size={16} className="text-indigo-600" />
            Ciclo de Cámara II · Nueva Música Argentina
          </h2>
          {options.length > 1 ? (
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <span className="font-bold uppercase tracking-wide text-slate-400">Ensamble</span>
              <select
                value={selectedEnsembleId ?? ""}
                onChange={(e) => {
                  setSelectedEnsembleId(Number(e.target.value));
                  setActionError(null);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-slate-700"
              >
                {options.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.ensamble}
                    {coordinaSet.has(Number(e.id)) ? " (coordinás)" : ""}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <span className="rounded bg-indigo-50 px-2 py-1 text-xs font-bold text-indigo-700">
              {selectedEnsemble?.ensamble}
            </span>
          )}
        </div>
        <SelectionSummaryBar summary={summary} />
        {!canManage ? (
          <p className="text-[11px] text-slate-500">
            Modo lectura: no coordinás este ensamble, solo podés ver el catálogo y las elecciones.
          </p>
        ) : null}
        {actionError ? (
          <div
            role="alert"
            className="flex items-start justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800"
          >
            <span className="flex items-start gap-1.5">
              <IconAlertTriangle size={14} className="mt-0.5 shrink-0" />
              {actionError}
            </span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="shrink-0 rounded p-0.5 hover:bg-rose-100"
              aria-label="Cerrar aviso"
            >
              <IconX size={14} />
            </button>
          </div>
        ) : null}
      </div>

      <section aria-label="Tu selección" className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2">
          <IconCheckCircle size={14} className="text-emerald-600" />
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
            Tu selección · {selectedEnsemble?.ensamble}
          </h3>
        </div>
        <div
          ref={managerWrapRef}
          className="p-2"
          style={managerMinHeight ? { minHeight: managerMinHeight } : undefined}
        >
          {programId ? (
            <RepertoireManager
              key={`${programId}-${managerKey}`}
              supabase={supabase}
              programId={programId}
              isCompact
              stickyBlockTitle={false}
              readOnly={!canManage}
              onUpdate={handleManagerUpdate}
              onDetailChange={setManagerReps}
              onPlayWork={handlePlayWork}
              onPlayBlock={handlePlayBlock}
            />
          ) : (
            <p className="p-3 text-xs text-slate-500">
              Este ensamble no tiene programa «Ciclo de Cámara II».
            </p>
          )}
        </div>
      </section>

      <section aria-label="Catálogo" className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-100 px-3 py-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Catálogo Nueva Música Argentina
            </h3>
            <span className="text-[11px] text-slate-400">
              {canForce
                ? `${filteredCatalogo.length} de ${catalogo.length} obras`
                : `${catalogo.length} ${catalogo.length === 1 ? "obra" : "obras"}`}
            </span>
          </div>
          {canForce ? (
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[12rem] flex-1">
                <IconSearch
                  size={14}
                  className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar título o autor/a…"
                  aria-label="Buscar en el catálogo"
                  className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-7 pr-2 text-xs text-slate-700"
                />
              </div>
              <select
                value={organicoFilter}
                onChange={(e) => setOrganicoFilter(e.target.value)}
                aria-label="Filtrar por orgánico"
                className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700"
              >
                <option value="todos">Todos los orgánicos</option>
                {CICLO_NMA_ORGANICOS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
              <select
                value={institucionFilter}
                onChange={(e) => setInstitucionFilter(e.target.value)}
                aria-label="Filtrar por institución"
                className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700"
              >
                <option value="todas">Todas las instituciones</option>
                {institucionesDisponibles.map((i) => (
                  <option key={i} value={i}>
                    {CICLO_NMA_INSTITUCIONES[i] || i}
                  </option>
                ))}
              </select>
              <select
                value={estadoFilter}
                onChange={(e) => setEstadoFilter(e.target.value)}
                aria-label="Filtrar por estado"
                className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700"
              >
                <option value="todas">Todas</option>
                <option value="disponibles">Disponibles</option>
                <option value="elegidas">Elegidas por mi ensamble</option>
              </select>
            </div>
          ) : null}
        </div>

        {catalogo.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500">
            El catálogo todavía no tiene obras cargadas.
          </p>
        ) : sections.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500">
            Ninguna obra coincide con los filtros.
          </p>
        ) : (
          <div>
            {sections.map((section) => (
              <CicloNmaOrganicoSection
                key={section.id}
                id={section.id}
                label={section.label}
                total={section.items.length}
                elegidas={section.elegidas}
                completas={section.completas}
                open={isSectionOpen(section.id)}
                onToggle={toggleSection}
              >
                {section.items.map((item) => (
                  <CicloNmaCatalogRow
                    key={item.idObra}
                    item={item}
                    ocupantes={ocupacionPorObra.get(item.idObra) || []}
                    ownEnsembleId={ownId}
                    canAct={canManage}
                    canForce={canForce}
                    showInternal={canForce}
                    mostrarNotas={mostrarNotas}
                    busy={busyObraId === item.idObra}
                    noProgram={!programId}
                    onToggle={handleToggle}
                    onPlay={handlePlayCatalog}
                    onScore={handleScore}
                  />
                ))}
              </CicloNmaOrganicoSection>
            ))}
          </div>
        )}
      </section>
      {playerOpen ? (
        <RepertoirePlaylistPlayer
          supabase={supabase}
          tracks={playlistTracks}
          playRequest={playRequest}
        />
      ) : null}

      {scoreObra ? (
        <CicloNmaScoreModal
          supabase={supabase}
          obra={scoreObra}
          onClose={() => setScoreObra(null)}
        />
      ) : null}
    </div>
  );
}

