import React, { useState, useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import {
  IconLoader,
  IconMusic,
  IconUsers,
  IconFileText,
  IconArrowLeft,
  IconCopy,
  IconX,
  IconCheck,
  IconSearch,
  IconChevronRight,
  IconChevronDown,
  IconArrowRight,
  IconFilter,
  IconRefresh,
  IconViolin,
  IconFolder,
  IconExternalLink,
  IconDrive,
  IconMail,
} from "../../components/ui/Icons";
import ConfirmModal from "../../components/ui/ConfirmModal";
import { useSearchParams } from "react-router-dom";
import { requestSeatingLeave } from "../../utils/seatingLateMailLeaveGuard";
import { useAuth } from "../../context/AuthContext";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";
import RepertoireManager from "../../components/repertoire/RepertoireManager";
import ProgramSeating from "../Giras/ProgramSeating";
import MyPartsViewer from "./MyPartsViewer";
import RepertoirePlaylistPlayer from "../../components/repertoire/RepertoirePlaylistPlayer";
import {
  buildRepertoireAudioTracks,
  filterRepertoireAudioTracksByBlock,
  findBlockIdForObra,
} from "../../utils/repertoireAudioTracks";
import {
  syncBowingToProgram,
  syncProgramRepertoire,
} from "../../services/giraService";
import { useGiraRoster } from "../../hooks/useGiraRosterQuery";
import { toast } from "sonner";
import { effectiveRepertorioObraTitle } from "../../utils/repertorioRowDisplay";
import { searchProgramasForAssign } from "../../services/repertorioPlaceholderOpciones";
import {
  hasNotifiableMail,
  notifiableMailOf,
} from "../../utils/integranteMail";
import RepertoireDestinationConfirm, {
  DESTINATION_MODES,
  composerLabelFromObra,
  plainWorkTitle,
} from "../../components/repertoire/RepertoireDestinationConfirm";

function sortArcos(arcos) {
  return [...(arcos || [])].sort((a, b) => Number(a.id) - Number(b.id));
}

function analyzeArcosNeeds(repertorios) {
  const itemsNeedingSelection = [];
  const obrasNeedingCreation = new Map();
  let totalItems = 0;

  for (const bloque of repertorios || []) {
    for (const item of bloque.repertorio_obras || []) {
      if (!item.obras?.id) continue;
      totalItems += 1;
      if (item.id_arco_seleccionado) continue;

      const arcos = sortArcos(item.obras.obras_arcos);
      if (arcos.length > 0) {
        itemsNeedingSelection.push({ item, firstArco: arcos[0] });
      } else {
        const obraId = item.obras.id;
        if (!obrasNeedingCreation.has(obraId)) {
          obrasNeedingCreation.set(obraId, {
            obra: item.obras,
            rowIds: [],
            firstBlockId: bloque.id,
          });
        }
        obrasNeedingCreation.get(obraId).rowIds.push(item.id);
      }
    }
  }

  return { itemsNeedingSelection, obrasNeedingCreation, totalItems };
}

function collectRepairTasks(repertorios) {
  const tasks = [];
  for (const bloque of repertorios || []) {
    for (const item of bloque.repertorio_obras || []) {
      const obra = item.obras;
      const arcoId = item.id_arco_seleccionado;
      if (!obra || !arcoId) continue;
      const arco = (obra.obras_arcos || []).find(
        (a) => String(a.id) === String(arcoId),
      );
      if (!arco?.id_drive_folder) continue;
      tasks.push({ obra, arco, repertoireBlockId: bloque.id });
    }
  }
  return tasks;
}

const ArcoDefaultNameModal = ({
  isOpen,
  defaultName,
  obraCount,
  onClose,
  onConfirm,
  saving,
}) => {
  const [nombre, setNombre] = useState(defaultName || "");

  useEffect(() => {
    if (isOpen) setNombre(defaultName || "");
  }, [isOpen, defaultName]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = nombre.trim();
    if (!trimmed) return;
    await onConfirm(trimmed);
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-md border border-slate-100 animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-slate-100 flex justify-between items-start gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-800">
              Nombre del set de arcos
            </h3>
            <p className="text-sm text-slate-500 mt-1 leading-relaxed">
              {obraCount === 1
                ? "Hay 1 obra sin carpeta de arcos."
                : `Hay ${obraCount} obras sin carpeta de arcos.`}{" "}
              ¿Qué nombre de carpeta de arcos debería usarse para las que no
              tienen arco?
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="text-slate-400 hover:text-slate-600 shrink-0 disabled:opacity-40"
            aria-label="Cerrar"
          >
            <IconX size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
              Nombre del set
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              disabled={saving}
              autoFocus
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-60"
              placeholder="Ej: Arcos G15"
            />
          </div>
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-lg disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !nombre.trim()}
              className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {saving ? (
                <IconLoader size={16} className="animate-spin" />
              ) : null}
              {saving ? "Generando…" : "Continuar"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};

// --- MODAL AVANZADO DE IMPORTACIÓN ---
const IMPORT_PROGRAMAS_LIMIT = 150;

const AdvancedImportModal = ({
  supabase,
  currentGiraId,
  destinationBlocks = [],
  onClose,
  onImport,
}) => {
  const [step, setStep] = useState(1); // 1: Seleccionar Gira, 2: Seleccionar Bloque
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Estado Paso 2
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [blocks, setBlocks] = useState([]);
  const [selectedBlockId, setSelectedBlockId] = useState(null);
  const [loadingBlocks, setLoadingBlocks] = useState(false);
  const [importing, setImporting] = useState(false);
  const [destinationMode, setDestinationMode] = useState(
    destinationBlocks.length > 0
      ? DESTINATION_MODES.APPEND
      : DESTINATION_MODES.CREATE,
  );
  const [targetBlockId, setTargetBlockId] = useState(
    destinationBlocks[0] ? String(destinationBlocks[0].id) : "",
  );
  const [newBlockName, setNewBlockName] = useState("");
  const [selectedWorkKeys, setSelectedWorkKeys] = useState(() => new Set());

  // Lista inicial + búsqueda server-side (cubre giras antiguas fuera del tope de browse)
  useEffect(() => {
    let cancelled = false;
    const delay = searchTerm.trim().length >= 2 ? 250 : 0;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await searchProgramasForAssign(
          supabase,
          searchTerm,
          IMPORT_PROGRAMAS_LIMIT,
        );
        if (cancelled) return;
        setPrograms(
          (data || []).filter(
            (p) => String(p.id) !== String(currentGiraId),
          ),
        );
      } catch (err) {
        console.error("Error cargando programas:", err);
        if (!cancelled) setPrograms([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, delay);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [supabase, currentGiraId, searchTerm]);

  // Cargar bloques cuando se elige un programa
  const handleSelectProgram = async (prog) => {
    setSelectedProgram(prog);
    setStep(2);
    setLoadingBlocks(true);
    setBlocks([]);
    setSelectedBlockId(null);

    try {
      const { data, error } = await supabase
        .from("programas_repertorios")
        .select(
          `
          id, nombre, orden,
          repertorio_obras (
            id, orden, notas_especificas, titulo_concierto,
            obras (
              id, titulo, estado,
              compositores ( id, nombre, apellido ),
              obras_compositores (
                rol,
                compositores ( id, nombre, apellido )
              )
            )
          )
        `,
        )
        .eq("id_programa", prog.id)
        .order("orden");

      if (error) throw error;

      // Filtramos bloques vacíos para no ensuciar la UI
      const validBlocks = (data || [])
        .map((b) => ({
          ...b,
          repertorio_obras: [...(b.repertorio_obras || [])].sort(
            (a, c) => (a.orden || 0) - (c.orden || 0),
          ),
        }))
        .filter((b) => b.repertorio_obras.length > 0);
      setBlocks(validBlocks);

      // Auto-seleccionar el primero si existe
      if (validBlocks.length > 0) {
        setSelectedBlockId(validBlocks[0].id);
        setSelectedWorkKeys(
          new Set(validBlocks[0].repertorio_obras.map((w) => String(w.id))),
        );
        if (!newBlockName.trim()) {
          setNewBlockName(validBlocks[0].nombre || "Repertorio");
        }
      } else {
        setSelectedWorkKeys(new Set());
      }
    } catch (err) {
      console.error("Error cargando bloques:", err);
    } finally {
      setLoadingBlocks(false);
    }
  };

  const selectedBlockObj = blocks.find((b) => b.id === selectedBlockId);

  const previewWorks = useMemo(() => {
    return (selectedBlockObj?.repertorio_obras || []).map((item) => ({
      key: String(item.id),
      title: plainWorkTitle(effectiveRepertorioObraTitle(item)),
      composer: composerLabelFromObra(item.obras),
      estado: item.obras?.estado || "Oficial",
      sourceItem: item,
    }));
  }, [selectedBlockObj]);

  useEffect(() => {
    if (!selectedBlockId) return;
    const block = blocks.find((b) => b.id === selectedBlockId);
    if (!block) return;
    setSelectedWorkKeys(
      new Set((block.repertorio_obras || []).map((w) => String(w.id))),
    );
    if (destinationMode === DESTINATION_MODES.CREATE && !newBlockName.trim()) {
      setNewBlockName(block.nombre || "Repertorio");
    }
  }, [selectedBlockId, blocks]);

  const toggleWorkKey = (key) => {
    setSelectedWorkKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleConfirmImport = async () => {
    if (!selectedBlockId || !selectedBlockObj) return;
    if (selectedWorkKeys.size === 0) {
      toast.error("Seleccioná al menos una obra.");
      return;
    }
    if (
      destinationMode !== DESTINATION_MODES.CREATE &&
      !targetBlockId &&
      destinationBlocks.length > 0
    ) {
      toast.error("Elegí el bloque de destino.");
      return;
    }
    if (
      destinationMode === DESTINATION_MODES.CREATE &&
      !newBlockName.trim()
    ) {
      toast.error("Indicá el nombre del bloque nuevo.");
      return;
    }

    setImporting(true);
    try {
      const selectedItems = (selectedBlockObj.repertorio_obras || []).filter(
        (item) => selectedWorkKeys.has(String(item.id)),
      );
      await onImport({
        sourceBlock: selectedBlockObj,
        sourceWorks: selectedItems,
        destination: {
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
        },
      });
      onClose();
    } catch (err) {
      console.error(err);
      toast.error(err?.message || "No se pudo importar el repertorio.");
    } finally {
      setImporting(false);
    }
  };

  const destinationBlockOptions = useMemo(
    () =>
      (destinationBlocks || []).map((b) => ({
        id: b.id,
        nombre: b.nombre,
        count: b.repertorio_obras?.length ?? b.count,
      })),
    [destinationBlocks],
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl border border-slate-200 h-[80vh] flex flex-col overflow-hidden">
        {/* HEADER */}
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white shrink-0">
          <div>
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
              <IconCopy className="text-indigo-600" size={20} />
              Importar Repertorio
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {step === 1
                ? "Paso 1: Selecciona la gira de origen"
                : `Paso 2: Selecciona el bloque de "${selectedProgram?.nombre_gira}"`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-50 rounded-full"
          >
            <IconX size={24} />
          </button>
        </div>

        {/* CONTENT */}
        <div className="flex-1 overflow-hidden bg-slate-50">
          {/* PASO 1: SELECCIONAR GIRA */}
          {step === 1 && (
            <div className="h-full flex flex-col p-6 max-w-2xl mx-auto">
              <div className="relative mb-4">
                <IconSearch
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Buscar por nombre, mes o nomenclador (incluye giras antiguas)..."
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  autoFocus
                />
                <p className="mt-2 text-[11px] text-slate-400">
                  Con 2+ caracteres la búsqueda cubre todo el historial, no solo
                  las {IMPORT_PROGRAMAS_LIMIT} más recientes.
                </p>
              </div>

              <div className="flex-1 overflow-y-auto bg-white rounded-lg border border-slate-200 shadow-sm">
                {loading ? (
                  <div className="p-8 text-center text-slate-400">
                    <IconLoader className="animate-spin inline mr-2" />{" "}
                    Cargando giras...
                  </div>
                ) : programs.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 italic">
                    No se encontraron giras.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {programs.map((prog) => (
                      <button
                        key={prog.id}
                        onClick={() => handleSelectProgram(prog)}
                        className="w-full text-left px-4 py-3 hover:bg-indigo-50 transition-colors flex items-center justify-between group"
                      >
                        <div>
                          <div className="font-bold text-slate-700 text-sm group-hover:text-indigo-700">
                            {prog.nombre_gira}
                          </div>
                          <div className="text-xs text-slate-500 flex gap-2">
                            <span className="bg-slate-100 px-1.5 rounded text-slate-600 font-mono">
                              {prog.nomenclador}
                            </span>
                            <span>{prog.mes_letra}</span>
                          </div>
                        </div>
                        <IconChevronRight
                          size={18}
                          className="text-slate-300 group-hover:text-indigo-400"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PASO 2: SELECCIONAR BLOQUE Y PREVISUALIZAR */}
          {step === 2 && (
            <div className="h-full flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-200">
              {/* SIDEBAR: LISTA DE BLOQUES */}
              <div className="w-full md:w-1/3 bg-white flex flex-col overflow-hidden">
                <div className="p-3 border-b border-slate-100 bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Bloques Disponibles
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                  {loadingBlocks ? (
                    <div className="p-4 text-center">
                      <IconLoader className="animate-spin inline text-indigo-500" />
                    </div>
                  ) : blocks.length === 0 ? (
                    <div className="p-4 text-center text-slate-400 text-xs italic">
                      Esta gira no tiene obras cargadas.
                    </div>
                  ) : (
                    blocks.map((block) => {
                      const isSelected = selectedBlockId === block.id;
                      const count = block.repertorio_obras?.length || 0;
                      return (
                        <button
                          key={block.id}
                          onClick={() => setSelectedBlockId(block.id)}
                          className={`w-full text-left px-3 py-3 rounded-lg border transition-all flex items-center justify-between ${
                            isSelected
                              ? "bg-indigo-50 border-indigo-200 ring-1 ring-indigo-300 shadow-sm"
                              : "bg-white border-transparent hover:bg-slate-50 hover:border-slate-200"
                          }`}
                        >
                          <div>
                            <div
                              className={`text-sm font-bold ${
                                isSelected
                                  ? "text-indigo-700"
                                  : "text-slate-700"
                              }`}
                            >
                              {block.nombre}
                            </div>
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              {count} {count === 1 ? "obra" : "obras"}
                            </div>
                          </div>
                          {isSelected && (
                            <IconArrowRight
                              size={16}
                              className="text-indigo-500"
                            />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
                <button
                  onClick={() => setStep(1)}
                  className="m-3 px-3 py-2 text-xs font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded border border-slate-200 flex items-center justify-center gap-2"
                >
                  <IconArrowLeft size={14} /> Elegir otra gira
                </button>
              </div>

              {/* MAIN: DESTINO + PREVISUALIZACIÓN */}
              <div className="flex-1 bg-slate-50 flex flex-col overflow-hidden">
                <div className="p-3 border-b border-slate-200 bg-white flex justify-between items-center shadow-sm z-10">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                    <IconFilter size={14} /> Destino y obras
                  </span>
                  {selectedBlockObj && (
                    <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">
                      {selectedBlockObj.nombre}
                    </span>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                  {!selectedBlockId ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                      <IconMusic size={48} strokeWidth={1} />
                      <p className="mt-2 text-sm">
                        Seleccioná un bloque para ver sus obras
                      </p>
                    </div>
                  ) : (
                    <RepertoireDestinationConfirm
                      blocks={destinationBlockOptions}
                      destinationMode={destinationMode}
                      onDestinationModeChange={setDestinationMode}
                      selectedBlockId={targetBlockId}
                      onSelectedBlockIdChange={setTargetBlockId}
                      newBlockName={newBlockName}
                      onNewBlockNameChange={setNewBlockName}
                      works={previewWorks}
                      selectedKeys={selectedWorkKeys}
                      onToggleKey={toggleWorkKey}
                    />
                  )}
                </div>

                {/* FOOTER ACCIONES */}
                <div className="p-4 bg-white border-t border-slate-200 flex justify-end gap-3">
                  <button
                    onClick={onClose}
                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleConfirmImport}
                    disabled={
                      !selectedBlockId ||
                      importing ||
                      selectedWorkKeys.size === 0
                    }
                    className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold shadow-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
                  >
                    {importing ? (
                      <IconLoader className="animate-spin" size={16} />
                    ) : (
                      <IconCheck size={16} />
                    )}
                    Importar ({selectedWorkKeys.size})
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- COMPONENTE PRINCIPAL ---
export default function ProgramRepertoire({ supabase, program, onBack, onRefreshGira = null }) {
  const { user, isEditor, isManagement, isCoordGeneral } = useAuth();
  const { roster, loading: rosterLoading } = useGiraRoster(supabase, program);
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const [sendingPartesListos, setSendingPartesListos] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const subTab = searchParams.get("subTab") || "repertoire";
  const activeTab = subTab === "stage_plot" ? "seating" : subTab;
  const seatingViewRaw = searchParams.get("seatingView");
  const seatingView =
    subTab === "stage_plot" || seatingViewRaw === "escenario"
      ? "escenario"
      : "disposicion";

  useEffect(() => {
    if (searchParams.get("subTab") !== "stage_plot") return;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("subTab", "seating");
        next.set("seatingView", "escenario");
        return next;
      },
      { replace: true },
    );
  }, [searchParams, setSearchParams]);

  // Estado local para los datos completos del repertorio
  const [repertorios, setRepertorios] = useState([]);
  const [loadingRepo, setLoadingRepo] = useState(true);
  const [repertoireKey, setRepertoireKey] = useState(0);
  const [canEdit, setCanEdit] = useState(false);

  // Estado para modal importar y acciones de Drive
  const [showImport, setShowImport] = useState(false);
  const [syncingRepertoire, setSyncingRepertoire] = useState(false);
  const [generatingBowScores, setGeneratingBowScores] = useState(false);
  const [repairingArcos, setRepairingArcos] = useState(false);
  const [generatingFullTour, setGeneratingFullTour] = useState(false);
  const [arcosMenuOpen, setArcosMenuOpen] = useState(false);
  const [arcosMenuPos, setArcosMenuPos] = useState(null);
  const [showArcoNameModal, setShowArcoNameModal] = useState(false);
  const [showScoresConfirmModal, setShowScoresConfirmModal] = useState(false);
  const [defaultArcoName, setDefaultArcoName] = useState("");
  const [pendingArcosAnalysis, setPendingArcosAnalysis] = useState(null);
  const [playRequest, setPlayRequest] = useState(null);
  const [playerOpen, setPlayerOpen] = useState(false);
  const [playlistBlockId, setPlaylistBlockId] = useState(null);
  const arcosMenuRef = useRef(null);
  const arcosButtonRef = useRef(null);

  const arcosBusy =
    generatingBowScores || repairingArcos || generatingFullTour;

  useEffect(() => {
    if (!arcosMenuOpen) return;
    const handleClickOutside = (event) => {
      const inMenu = arcosMenuRef.current?.contains(event.target);
      const inButton = arcosButtonRef.current?.contains(event.target);
      if (!inMenu && !inButton) setArcosMenuOpen(false);
    };
    const closeOnScrollOrResize = () => setArcosMenuOpen(false);
    const timer = setTimeout(() => {
      document.addEventListener("click", handleClickOutside);
      window.addEventListener("scroll", closeOnScrollOrResize, true);
      window.addEventListener("resize", closeOnScrollOrResize);
    }, 10);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", handleClickOutside);
      window.removeEventListener("scroll", closeOnScrollOrResize, true);
      window.removeEventListener("resize", closeOnScrollOrResize);
    };
  }, [arcosMenuOpen]);

  const toggleArcosMenu = (e) => {
    e.stopPropagation();
    if (arcosMenuOpen) {
      setArcosMenuOpen(false);
      return;
    }
    const rect = arcosButtonRef.current?.getBoundingClientRect();
    if (rect) {
      const menuWidth = 208;
      const gap = 4;
      const margin = 8;
      let right = Math.max(margin, window.innerWidth - rect.right);
      const leftEdge = window.innerWidth - right - menuWidth;
      if (leftEdge < margin) {
        right = Math.max(margin, window.innerWidth - menuWidth - margin);
      }
      setArcosMenuPos({ top: rect.bottom + gap, right });
    } else {
      setArcosMenuPos({ top: 80, right: 16 });
    }
    setArcosMenuOpen(true);
  };

  // 1. Efecto de Permisos
  useEffect(() => {
    const checkPermissions = async () => {
      if (isEditor) {
        setCanEdit(true);
        return;
      }
      if (program?.tipo === "Ensamble") {
        // Coordinador General: puede editar cualquier programa de tipo Ensamble
        if (isCoordGeneral) {
          setCanEdit(true);
          return;
        }
        const fuentes = program.giras_fuentes || [];
        const { data: coordData, error } = await supabase
          .from("ensambles_coordinadores")
          .select("id_ensamble")
          .eq("id_integrante", user.id);

        if (!error && coordData) {
          const myCoordinatedEnsembles = new Set(
            coordData.map((c) => c.id_ensamble),
          );
          const isCoordinator = fuentes.some(
            (f) =>
              f.tipo === "ENSAMBLE" && myCoordinatedEnsembles.has(f.valor_id),
          );
          if (isCoordinator) {
            setCanEdit(true);
            return;
          }
        }
      }
      setCanEdit(false);
    };
    if (program && user) checkPermissions();
    else setCanEdit(false);
  }, [user, isEditor, isCoordGeneral, program, supabase]);

  // 2. Efecto de Carga de Datos
  const fetchFullRepertoire = async () => {
    if (!program?.id) return;
    setLoadingRepo(true);
    try {
      const { data, error } = await supabase
        .from("programas_repertorios")
        .select(
          `
          *,
          programas_repertorios_grupos ( id_grupo, giras_grupos ( id, nombre, color ) ),
          repertorio_obras (
            id, id_obra, orden, notas_especificas, seating_provisorio, usar_seating_provisorio, id_arco_seleccionado,
            en_definicion, estado_curaduria, observacion_curaduria,
            duracion_segundos_concierto, titulo_concierto, titulo_placeholder, instrumentacion_placeholder,
            obras (
              id, titulo, duracion_segundos, instrumentacion, link_drive, link_youtube, audios,
              obras_arcos (id, nombre, link, descripcion, id_drive_folder),
              compositores ( id, nombre, apellido ),
              obras_compositores (
                rol,
                compositores ( id, nombre, apellido )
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
        .eq("id_programa", program.id)
        .order("orden");

      if (error) throw error;

      if (!data || data.length === 0) {
        // Crear bloque por defecto si no existe
        const { data: newBlock, error: createError } = await supabase
          .from("programas_repertorios")
          .insert([
            { id_programa: program.id, nombre: "Repertorio", orden: 0 },
          ])
          .select(
            `*, programas_repertorios_grupos ( id_grupo, giras_grupos ( id, nombre, color ) ), repertorio_obras(*)`,
          )
          .single();
        if (!createError) {
          setRepertorios([newBlock]);
          return [newBlock];
        }
        return [];
      } else {
        const sortedData = data.map((bloque) => ({
          ...bloque,
          repertorio_obras: (bloque.repertorio_obras || []).sort(
            (a, b) => a.orden - b.orden,
          ),
        }));
        setRepertorios(sortedData);
        return sortedData;
      }
    } catch (err) {
      console.error("Error fetching full repertoire:", err);
      return null;
    } finally {
      setLoadingRepo(false);
    }
  };

  useEffect(() => {
    fetchFullRepertoire();
  }, [program?.id]);

  const handleRepertoireUpdate = (newBlocks) => {
    setRepertorios(newBlocks);
    setRepertoireKey((prev) => prev + 1);
  };

  const handleBlockOrganicoSave = (payload) => {
    const blockId = payload?.id_repertorio;
    if (blockId == null) return;
    setRepertorios((current) =>
      current.map((b) =>
        Number(b.id) === Number(blockId)
          ? {
              ...b,
              organico_revisado: !!payload.organico_revisado,
              organico_comentario: payload.organico_comentario ?? null,
            }
          : b,
      ),
    );
  };

  const audioTracks = useMemo(
    () => buildRepertoireAudioTracks(repertorios),
    [repertorios],
  );
  const playableObraIds = useMemo(
    () => new Set(audioTracks.map((t) => String(t.obraId))),
    [audioTracks],
  );
  const playlistTracks = useMemo(
    () => filterRepertoireAudioTracksByBlock(audioTracks, playlistBlockId),
    [audioTracks, playlistBlockId],
  );
  const handlePlayWork = (obraId, blockId) => {
    if (obraId == null) return;
    const resolvedBlock =
      blockId ?? findBlockIdForObra(audioTracks, obraId);
    setPlayerOpen(true);
    setPlaylistBlockId(resolvedBlock);
    setPlayRequest({ obraId, blockId: resolvedBlock, nonce: Date.now() });
  };
  const handlePlayBlock = (blockId) => {
    if (blockId == null) return;
    setPlayerOpen(true);
    setPlaylistBlockId(blockId);
    setPlayRequest({ blockId, nonce: Date.now() });
  };

  const applyTabChange = (newTab) => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);
      newParams.set("subTab", newTab);
      if (newTab === "seating") {
        newParams.set("seatingView", "disposicion");
      } else {
        newParams.delete("seatingView");
      }
      return newParams;
    });
  };

  const handleTabChange = (newTab) => {
    const leavingSeating =
      activeTab === "seating" && newTab !== "seating";
    if (leavingSeating && !requestSeatingLeave(() => applyTabChange(newTab))) {
      return;
    }
    applyTabChange(newTab);
  };

  const handleSeatingViewChange = (view) => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);
      newParams.set("subTab", "seating");
      newParams.set(
        "seatingView",
        view === "escenario" ? "escenario" : "disposicion",
      );
      return newParams;
    });
  };

  const handleBack = () => {
    if (activeTab !== "repertoire") {
      handleTabChange("repertoire");
    } else {
      onBack();
    }
  };

  const handleSyncRepertoireDrive = async () => {
    if (!program?.id) return;
    setSyncingRepertoire(true);
    try {
      await syncProgramRepertoire(supabase, program.id);
      toast.success(
        "Sincronización de Drive completada para este programa.",
      );
      await fetchFullRepertoire();
    } catch (err) {
      console.error("Error al sincronizar repertorio en Drive:", err);
      toast.error(
        "Error al sincronizar Drive: " +
          (err?.message || "Error desconocido"),
      );
    } finally {
      setSyncingRepertoire(false);
    }
  };

  const handleSyncArco = async (
    obra,
    nombreSet,
    targetDriveId = null,
    repertoireBlockId = null,
  ) => {
    try {
      const result = await syncBowingToProgram(supabase, {
        programId: program.id,
        obraId: obra.id,
        nombreSet,
        targetDriveId,
        repertoireBlockId,
      });

      let arcoId = null;
      if (!targetDriveId && result.realFolderId) {
        const { data: newArco, error: dbError } = await supabase
          .from("obras_arcos")
          .insert({
            id_obra: obra.id,
            nombre: nombreSet,
            id_drive_folder: result.realFolderId,
            link: `https://drive.google.com/drive/folders/${result.realFolderId}`,
            descripcion: `Creado para gira ${program.nomenclador}`,
          })
          .select()
          .single();
        if (dbError) throw dbError;
        arcoId = newArco.id;
      }
      return { success: true, ...result, newArcoId: arcoId };
    } catch (error) {
      console.error("Error syncing arco:", error);
      throw error;
    }
  };

  // --- NUEVA LÓGICA DE IMPORTACIÓN ---
  const handleImportBlock = async ({
    sourceBlock,
    sourceWorks,
    destination,
  } = {}) => {
    const works = (sourceWorks || sourceBlock?.repertorio_obras || [])
      .slice()
      .sort((a, b) => (a.orden || 0) - (b.orden || 0));
    if (!works.length) {
      throw new Error("El bloque seleccionado está vacío.");
    }

    const mode = destination?.mode || DESTINATION_MODES.APPEND;
    let targetRepoId =
      mode === DESTINATION_MODES.CREATE
        ? null
        : destination?.blockId
          ? Number(destination.blockId)
          : repertorios[0]?.id;

    if (mode === DESTINATION_MODES.CREATE || !targetRepoId) {
      const name =
        String(destination?.createBlockName || "").trim() ||
        sourceBlock?.nombre ||
        "Repertorio";
      const lastOrder =
        repertorios.length > 0
          ? Math.max(...repertorios.map((b) => b.orden || 0))
          : 0;
      const { data: newB, error: createError } = await supabase
        .from("programas_repertorios")
        .insert([
          {
            id_programa: program.id,
            nombre: name,
            orden: lastOrder + 1,
          },
        ])
        .select()
        .single();
      if (createError) throw createError;
      targetRepoId = newB.id;
    }

    if (mode === DESTINATION_MODES.REPLACE) {
      const previousWorks = repertorios.find(
        (b) => Number(b.id) === Number(targetRepoId),
      )?.repertorio_obras;
      for (const prev of previousWorks || []) {
        const prevObraId = Number(prev.obras?.id || prev.id_obra);
        if (!Number.isFinite(prevObraId) || prevObraId <= 0) continue;
        try {
          await supabase.functions.invoke("manage-drive", {
            body: {
              action: "delete_work_shortcuts",
              programId: program.id,
              obraId: prevObraId,
              repertoireBlockId: targetRepoId,
            },
          });
        } catch (err) {
          console.warn(
            "delete_work_shortcuts (import REPLACE):",
            err?.message || err,
          );
        }
      }
      const { error: deleteError } = await supabase
        .from("repertorio_obras")
        .delete()
        .eq("id_repertorio", targetRepoId);
      if (deleteError) throw deleteError;
    }

    const targetBlock =
      mode === DESTINATION_MODES.REPLACE
        ? null
        : repertorios.find((b) => Number(b.id) === Number(targetRepoId));
    const currentMaxOrder =
      mode === DESTINATION_MODES.REPLACE
        ? 0
        : targetBlock?.repertorio_obras?.length
          ? Math.max(...targetBlock.repertorio_obras.map((o) => o.orden || 0))
          : 0;

    const existingIds = new Set(
      mode === DESTINATION_MODES.REPLACE
        ? []
        : (targetBlock?.repertorio_obras || [])
            .map((o) => Number(o.id_obra || o.obras?.id))
            .filter((id) => Number.isFinite(id)),
    );

    const newRows = [];
    let order = currentMaxOrder;
    for (const w of works) {
      const obraId = Number(w.obras?.id || w.id_obra);
      if (!Number.isFinite(obraId) || obraId <= 0) continue;
      if (existingIds.has(obraId)) continue;
      order += 1;
      newRows.push({
        id_repertorio: targetRepoId,
        id_obra: obraId,
        orden: order,
        notas_especificas: w.notas_especificas,
        titulo_concierto: w.titulo_concierto || null,
        seating_provisorio: w.seating_provisorio,
        usar_seating_provisorio: w.usar_seating_provisorio,
      });
    }

    if (newRows.length === 0 && mode !== DESTINATION_MODES.REPLACE) {
      toast.message(
        "Nada nuevo para importar: esas obras ya estaban en el bloque.",
      );
      return;
    }

    if (newRows.length > 0) {
      const { error } = await supabase.from("repertorio_obras").insert(newRows);
      if (error) throw error;
    }

    await fetchFullRepertoire();
    toast.success(
      mode === DESTINATION_MODES.REPLACE
        ? `Bloque reemplazado con ${newRows.length} obra(s).`
        : `${newRows.length} obra(s) importada(s).`,
    );
  };

  const extractFileIdFromUrl = (url) => {
    if (!url) return null;
    const match = String(url).match(/[-\w]{25,}/);
    return match ? match[0] : null;
  };

  const executeGenerateBowScores = async () => {
    if (!program?.id) return null;

    const allWorks = [];
    for (const bloque of repertorios || []) {
      for (const item of bloque.repertorio_obras || []) {
        const obra = item.obras || null;
        const obraId = obra?.id || item.id_obra;
        if (!obraId) continue;
        allWorks.push({
          obraId,
          obraTitulo: obra?.titulo || "",
          repertoireBlockId: bloque.id ?? null,
        });
      }
    }

    const uniqueWorksMap = new Map();
    for (const w of allWorks) {
      if (!uniqueWorksMap.has(w.obraId)) {
        uniqueWorksMap.set(w.obraId, w);
      }
    }

    const uniqueWorks = Array.from(uniqueWorksMap.values());
    if (!uniqueWorks.length) {
      throw new Error("No se encontraron obras en el repertorio actual.");
    }

    const obraIds = uniqueWorks.map((w) => w.obraId);
    const blockByObra = new Map(
      uniqueWorks.map((w) => [String(w.obraId), w.repertoireBlockId]),
    );
    const { data: particellas, error } = await supabase
      .from("obras_particellas")
      .select("id, id_obra, id_instrumento, nombre_archivo, url_archivo")
      .in("id_obra", obraIds)
      .eq("id_instrumento", "50");

    if (error) throw error;

    const files = [];
    for (const part of particellas || []) {
      if (!part.url_archivo) continue;

      let candidateUrl = null;
      const raw = String(part.url_archivo).trim();

      if (raw.startsWith("[")) {
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const firstWithUrl = parsed.find((x) => x && x.url) || parsed[0];
            candidateUrl = firstWithUrl?.url || null;
          }
        } catch {
          candidateUrl = raw;
        }
      } else {
        candidateUrl = raw;
      }

      const fileId = extractFileIdFromUrl(candidateUrl);
      if (!fileId) continue;

      files.push({
        fileId,
        prefixLabel: "[ARCOS] ",
        repertoireBlockId: blockByObra.get(String(part.id_obra)) ?? null,
      });
    }

    if (!files.length) {
      throw new Error(
        "No se encontraron particellas SCORE de cuerdas (instrumento 50) con archivo para copiar.",
      );
    }

    const { data, error: fnError } = await supabase.functions.invoke(
      "manage-drive",
      {
        body: {
          action: "COPY_FILES_BATCH",
          giraId: program.id,
          files,
        },
      },
    );

    if (fnError) throw fnError;
    return { response: data, totalPrepared: files.length };
  };

  const executeRepairArcos = async (repertoireData = repertorios) => {
    const tasks = collectRepairTasks(repertoireData);
    if (!tasks.length) {
      return { repaired: 0, total: 0, skipped: true };
    }

    let repaired = 0;
    for (const task of tasks) {
      const { obra, arco, repertoireBlockId } = task;
      try {
        await handleSyncArco(
          obra,
          arco.nombre,
          arco.id_drive_folder,
          repertoireBlockId,
        );
        repaired += 1;
      } catch (e) {
        console.error("[AcomodarArcos] Error en obra", obra.id, e);
      }
    }
    return { repaired, total: tasks.length, skipped: false };
  };

  const handleRepairArcos = async () => {
    if (!program?.id) return;
    setArcosMenuOpen(false);

    const tasks = collectRepairTasks(repertorios);
    if (!tasks.length) {
      toast.error("No hay sets de arcos seleccionados en este programa.");
      return;
    }

    setRepairingArcos(true);
    try {
      await toast.promise(executeRepairArcos(repertorios), {
        loading: "Acomodando accesos de arcos...",
        success: ({ repaired, total }) =>
          `Se acomodaron ${repaired} de ${total} sets de arcos.`,
        error: (err) =>
          `Error al acomodar arcos: ${err?.message || "Error desconocido"}`,
      });
    } finally {
      setRepairingArcos(false);
    }
  };

  const handleGenerateBowScores = async () => {
    if (!program?.id) return;
    setArcosMenuOpen(false);
    setGeneratingBowScores(true);
    try {
      await toast.promise(executeGenerateBowScores(), {
        loading: "Copiando scores para arcos...",
        success: ({ response, totalPrepared }) => {
          const copied =
            response?.copied != null ? response.copied : totalPrepared;
          return `Se copiaron ${copied} particellas de cuerdas con éxito.`;
        },
        error: (err) =>
          `Error al copiar scores para arcos: ${
            err?.message || "Error desconocido"
          }`,
      });
    } finally {
      setGeneratingBowScores(false);
    }
  };

  const handleOpenArcosFolder = async () => {
    setArcosMenuOpen(false);
    let folderId = program?.id_folder_arcos;

    if (!folderId) {
      const { data, error } = await supabase
        .from("programas")
        .select("id_folder_arcos, id_shortcut_arcos_drive")
        .eq("id", program.id)
        .single();
      if (error) {
        toast.error("No se pudo obtener la carpeta de arcos.");
        return;
      }
      folderId = data?.id_folder_arcos || data?.id_shortcut_arcos_drive;
    }

    if (!folderId) {
      toast.error(
        'La carpeta de arcos aún no existe. Usá "Generar toda la gira" primero.',
      );
      return;
    }

    window.open(
      `https://drive.google.com/drive/folders/${folderId}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const runGenerateFullTour = async (newArcoName, analysis) => {
      if (!program?.id || !analysis) return;

      setGeneratingFullTour(true);
      setShowArcoNameModal(false);

      const toastId = toast.loading("Generando arcos para toda la gira...");

      try {
        for (const { obra, rowIds, firstBlockId } of analysis.obrasNeedingCreation.values()) {
          const result = await handleSyncArco(
            obra,
            newArcoName,
            null,
            firstBlockId,
          );
          if (!result?.newArcoId) {
            throw new Error(
              `No se pudo crear el set de arcos para "${obra.titulo?.replace(/<[^>]*>?/gm, "") || "obra"}".`,
            );
          }
          const { error } = await supabase
            .from("repertorio_obras")
            .update({ id_arco_seleccionado: result.newArcoId })
            .in("id", rowIds);
          if (error) throw error;
        }

        for (const { item, firstArco } of analysis.itemsNeedingSelection) {
          const { error } = await supabase
            .from("repertorio_obras")
            .update({ id_arco_seleccionado: firstArco.id })
            .eq("id", item.id);
          if (error) throw error;
        }

        const freshRepertoire = await fetchFullRepertoire();
        const repairResult = await executeRepairArcos(
          freshRepertoire || repertorios,
        );

        const createdCount = analysis.obrasNeedingCreation.size;
        const selectedCount = analysis.itemsNeedingSelection.length;
        const repairedCount = repairResult.repaired;

        toast.success(
          `Gira generada: ${createdCount} set(s) creado(s), ${selectedCount} asignación(es) y ${repairedCount} acceso(s) acomodado(s).`,
          { id: toastId },
        );

        setShowScoresConfirmModal(true);
      } catch (err) {
        console.error("[GenerarTodaLaGira]", err);
        toast.error(err?.message || "Error al generar arcos para la gira.", {
          id: toastId,
        });
    } finally {
      setGeneratingFullTour(false);
      setPendingArcosAnalysis(null);
    }
  };

  const handleStartGenerateFullTour = () => {
    setArcosMenuOpen(false);

    const analysis = analyzeArcosNeeds(repertorios);
    if (analysis.totalItems === 0) {
      toast.error("No hay obras en el repertorio actual.");
      return;
    }

    const needsWork =
      analysis.obrasNeedingCreation.size > 0 ||
      analysis.itemsNeedingSelection.length > 0;

    if (!needsWork) {
      setGeneratingFullTour(true);
      const toastId = toast.loading("Acomodando accesos de arcos...");
      executeRepairArcos(repertorios)
        .then(({ repaired, total }) => {
          toast.success(
            total
              ? `Todos los arcos ya estaban asignados. Se acomodaron ${repaired} de ${total} accesos.`
              : "Todos los arcos ya estaban asignados.",
            { id: toastId },
          );
          setShowScoresConfirmModal(true);
        })
        .catch((err) => {
          toast.error(err?.message || "Error al acomodar arcos.", {
            id: toastId,
          });
        })
        .finally(() => setGeneratingFullTour(false));
      return;
    }

    if (analysis.obrasNeedingCreation.size > 0) {
      setDefaultArcoName(`Arcos ${program.nomenclador || "Gira"}`);
      setPendingArcosAnalysis(analysis);
      setShowArcoNameModal(true);
      return;
    }

    runGenerateFullTour(null, analysis);
  };

  const handleConfirmArcoDefaultName = async (nombre) => {
    if (!pendingArcosAnalysis) return;
    await runGenerateFullTour(nombre, pendingArcosAnalysis);
  };

  const handleConfirmCopyScores = async () => {
    setGeneratingBowScores(true);
    try {
      await executeGenerateBowScores();
      toast.success("Scores copiados a la carpeta de arcos.");
    } catch (err) {
      toast.error(
        err?.message || "Error al copiar scores para arcos.",
      );
      throw err;
    } finally {
      setGeneratingBowScores(false);
    }
  };

  const showArcosTools = isEditor || isManagement || canEdit;
  const showImportAndSync = isEditor || canEdit;

  const sendRepertorioPartesListos = async () => {
    const recipients = (roster || []).filter((m) => {
      const rol = String(m.rol_gira || m.rol || "").toLowerCase();
      if (rol !== "musico" && rol !== "mus_prod") return false;
      if (String(m.estado_gira || m.estado || "").toLowerCase() === "ausente") {
        return false;
      }
      return hasNotifiableMail(m);
    });
    if (recipients.length === 0) {
      toast.warning(
        "No hay destinatarios (rol músico/mus_prod con mail, no ausentes ni vacantes).",
      );
      return;
    }
    const ok = await confirm({
      title: "Anunciar repertorio y partes listos",
      message: `Se enviará un mail a ${recipients.length} integrante(s) con rol músico o mus_prod avisando que el repertorio y la asignación inicial de partes están disponibles (en cuerdas, a disposición de los jefes de fila). ¿Enviar?`,
      confirmText: "Enviar anuncio",
      overlayClassName: "z-[100]",
    });
    if (!ok) return;

    setSendingPartesListos(true);
    const toastId = toast.loading("Enviando anuncio de repertorio…");
    try {
      const linkRepertorio = `${window.location.origin}${window.location.pathname}?tab=giras&view=REPERTOIRE&giraId=${program.id}`;
      const bcc = recipients.map(notifiableMailOf).filter(Boolean);
      const primero = recipients[0];
      const { error } = await supabase.functions.invoke("mails_produccion", {
        body: {
          action: "enviar_mail",
          templateId: "convocatoria_gira",
          bcc,
          nombre: primero?.nombre_completo || "Participante",
          gira: program.nombre_gira,
          detalle: {
            variant: "REPERTORIO_PARTES_LISTOS",
            link_repertorio: linkRepertorio,
            nomenclador: program.nomenclador || program.nombre_gira,
            fecha_desde: program.fecha_desde || "",
            fecha_hasta: program.fecha_hasta || "",
            zona: program.zona || "",
            primer_integrante_nombre: primero?.nombre ?? "",
            primer_integrante_apellido: primero?.apellido ?? "",
          },
        },
      });
      if (error) throw error;
      await supabase.from("giras_notificaciones_logs").insert({
        id_gira: program.id,
        tipo_notificacion: "REPERTORIO_PARTES_LISTOS",
      });
      toast.success(`Anuncio enviado a ${bcc.length} integrante(s).`, {
        id: toastId,
      });
    } catch (err) {
      console.error(err);
      toast.error(err?.message || "No se pudo enviar el anuncio.", {
        id: toastId,
      });
    } finally {
      setSendingPartesListos(false);
    }
  };

  if (!program)
    return (
      <div className="p-10 text-center">
        <IconLoader className="animate-spin" />
      </div>
    );

  return (
    <div className="flex h-full min-h-0 min-w-0 w-full max-w-none flex-col bg-slate-100 animate-in fade-in">
      {/* Header */}
      <div className="bg-white px-3 py-2 md:p-4 border-b border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-2 md:gap-4 shrink-0">
        <div className="flex items-center gap-2 md:gap-4 w-full md:w-auto">
          <button
            onClick={handleBack}
            className="text-slate-400 hover:text-indigo-600 text-xs md:text-sm font-bold flex items-center gap-1 shrink-0"
          >
            <IconArrowLeft size={14} className="md:w-4 md:h-4" />
            {activeTab !== "repertoire"
              ? "Volver al Repertorio"
              : "Volver a Programas"}
          </button>
          <div className="flex flex-col">
            <h2 className="text-sm md:text-m font-bold text-slate-800 flex items-center gap-2">
              <span>Repertorio</span>
            </h2>
          </div>
        </div>

        <div className="flex w-full md:w-auto bg-slate-100 p-0.5 md:p-1 rounded-lg items-center justify-between md:justify-start">
          <button
            onClick={() => handleTabChange("repertoire")}
            className={`px-2 md:px-3 py-1 md:py-1.5 rounded-md text-xs md:text-sm font-medium transition-all flex items-center gap-1 md:gap-2 whitespace-nowrap ${
              activeTab === "repertoire"
                ? "bg-white text-indigo-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <IconMusic size={14} className="md:w-4 md:h-4" /> Repertorio
          </button>
          <button
            onClick={() => handleTabChange("seating")}
            className={`px-2 md:px-3 py-1 md:py-1.5 rounded-md text-xs md:text-sm font-medium transition-all flex items-center gap-1 md:gap-2 whitespace-nowrap ${
              activeTab === "seating"
                ? "bg-white text-indigo-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <IconUsers size={14} className="md:w-4 md:h-4" /> Seating
          </button>
          <button
            onClick={() => handleTabChange("my_parts")}
            className={`px-2 md:px-3 py-1 md:py-1.5 rounded-md text-xs md:text-sm font-medium transition-all flex items-center gap-1 md:gap-2 whitespace-nowrap ${
              activeTab === "my_parts"
                ? "bg-white text-indigo-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <IconFileText size={14} className="md:w-4 md:h-4" /> Mis Partes
          </button>
          {program.google_drive_folder_id && (
            <>
              <div className="w-px h-4 bg-slate-300 mx-0.5 md:mx-1"></div>
              <a
                href={`https://drive.google.com/drive/folders/${program.google_drive_folder_id}`}
                target="_blank"
                rel="noreferrer"
                title="Abrir carpeta de la gira en Google Drive"
                aria-label="Abrir carpeta de la gira en Google Drive"
                className="px-2 md:px-2.5 py-1 md:py-1.5 rounded-md text-[10px] md:text-xs font-bold whitespace-nowrap text-emerald-700 bg-emerald-50 border border-emerald-100 hover:bg-emerald-100 hover:border-emerald-200 transition-all flex items-center gap-1"
              >
                <IconDrive size={14} className="md:w-4 md:h-4 shrink-0" />
                <span className="hidden sm:inline">Carpeta Drive</span>
                <span className="sm:hidden">Drive</span>
                <IconExternalLink size={11} className="opacity-70 shrink-0" />
              </a>
            </>
          )}
        </div>
      </div>

      <div className="relative min-h-0 min-w-0 w-full flex-1 overflow-hidden">
        {activeTab === "repertoire" && (
          <div className="box-border h-full min-h-0 w-full min-w-0 overflow-y-auto p-4">
            {loadingRepo ? (
              <div className="flex justify-center p-10">
                <IconLoader className="animate-spin text-indigo-500" />
              </div>
            ) : (
              <div className="w-full min-w-0 max-w-none space-y-2">
                <div className="flex w-full min-w-0 flex-wrap justify-end gap-2">
                  {showArcosTools && (
                    <>
                      <div className="relative shrink-0">
                        <button
                          ref={arcosButtonRef}
                          type="button"
                          onClick={toggleArcosMenu}
                          disabled={arcosBusy}
                          className="text-xs font-bold text-slate-600 hover:bg-slate-100 px-3 py-1.5 rounded border border-slate-200 flex items-center gap-1.5 bg-white shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {arcosBusy ? (
                            <IconLoader
                              size={14}
                              className="animate-spin text-slate-500"
                            />
                          ) : (
                            <IconViolin size={14} />
                          )}
                          Arcos
                          <IconChevronDown
                            size={12}
                            className={`text-slate-400 transition-transform ${arcosMenuOpen ? "rotate-180" : ""}`}
                          />
                        </button>

                        {arcosMenuOpen &&
                          arcosMenuPos &&
                          createPortal(
                            <div
                              ref={arcosMenuRef}
                              style={{
                                position: "fixed",
                                top: arcosMenuPos.top,
                                right: arcosMenuPos.right,
                                zIndex: 110,
                              }}
                              className="w-52 bg-white border border-slate-200 rounded-lg shadow-lg py-1 animate-in fade-in zoom-in-95 duration-150"
                            >
                              <button
                                type="button"
                                onClick={handleOpenArcosFolder}
                                className="w-full px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                              >
                                <IconFolder
                                  size={14}
                                  className="text-slate-400 shrink-0"
                                />
                                Carpeta de arcos
                                <IconExternalLink
                                  size={12}
                                  className="text-slate-300 ml-auto shrink-0"
                                />
                              </button>
                              <button
                                type="button"
                                onClick={handleStartGenerateFullTour}
                                disabled={arcosBusy}
                                className="w-full px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 disabled:opacity-50"
                              >
                                <IconViolin
                                  size={14}
                                  className="text-indigo-500 shrink-0"
                                />
                                Generar toda la gira
                              </button>
                              <div className="my-1 border-t border-slate-100" />
                              <button
                                type="button"
                                onClick={handleRepairArcos}
                                disabled={arcosBusy}
                                className="w-full px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 disabled:opacity-50"
                              >
                                <IconViolin
                                  size={14}
                                  className="text-slate-400 shrink-0"
                                />
                                Acomodar Arcos
                              </button>
                              <button
                                type="button"
                                onClick={handleGenerateBowScores}
                                disabled={arcosBusy}
                                className="w-full px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 disabled:opacity-50"
                              >
                                <IconViolin
                                  size={14}
                                  className="text-slate-400 shrink-0"
                                />
                                Scores para Arcos
                              </button>
                            </div>,
                            document.body,
                          )}
                      </div>

                      {showImportAndSync && (
                        <>
                          <button
                            type="button"
                            onClick={sendRepertorioPartesListos}
                            disabled={sendingPartesListos || rosterLoading}
                            className="text-xs font-bold text-emerald-700 hover:bg-emerald-50 px-3 py-1.5 rounded border border-emerald-200 flex items-center gap-1 bg-white shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                            title="Avisar a músicos y mus_prod que el repertorio y las partes ya están disponibles"
                          >
                            {sendingPartesListos ? (
                              <IconLoader
                                size={14}
                                className="animate-spin text-emerald-600"
                              />
                            ) : (
                              <IconMail size={14} />
                            )}
                            Anunciar partes listos
                          </button>
                          <button
                            onClick={() => setShowImport(true)}
                            className="text-xs font-bold text-indigo-600 hover:bg-indigo-50 px-3 py-1.5 rounded border border-indigo-200 flex items-center gap-1 bg-white shadow-sm transition-all shrink-0"
                          >
                            <IconCopy size={14} /> Importar Repertorio
                          </button>
                          <button
                            type="button"
                            onClick={handleSyncRepertoireDrive}
                            disabled={syncingRepertoire}
                            className="text-xs font-bold text-slate-600 hover:bg-slate-100 px-3 py-1.5 rounded border border-slate-200 flex items-center gap-1 bg-white shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                          >
                            {syncingRepertoire ? (
                              <IconLoader
                                size={14}
                                className="animate-spin text-slate-500"
                              />
                            ) : (
                              <IconRefresh size={14} />
                            )}
                            Sincronizar Drive
                          </button>
                        </>
                      )}
                    </>
                  )}
                </div>
                <RepertoireManager
                  supabase={supabase}
                  programId={program.id}
                  initialData={repertorios}
                  onUpdate={handleRepertoireUpdate}
                  readOnly={!canEdit}
                  onSyncArco={handleSyncArco}
                  onPlayWork={handlePlayWork}
                  onPlayBlock={handlePlayBlock}
                  roster={roster}
                  onOrganicoSave={handleBlockOrganicoSave}
                />
              </div>
            )}
          </div>
        )}

        {activeTab === "seating" && (
          <div className="box-border h-full min-h-0 min-w-0 w-full overflow-hidden">
            <ProgramSeating
              key={repertoireKey}
              supabase={supabase}
              program={program}
              repertoireBlocks={repertorios}
              canAccessStringsConfig={canEdit}
              onBack={() => handleTabChange("repertoire")}
              onOrganicoSave={handleBlockOrganicoSave}
              seatingView={seatingView}
              onSeatingViewChange={handleSeatingViewChange}
              readOnly={!canEdit}
            />
          </div>
        )}

        {activeTab === "my_parts" && (
          <div className="box-border h-full min-h-0 min-w-0 w-full overflow-hidden">
            <MyPartsViewer
              supabase={supabase}
              gira={program}
              onOpenSeating={() => handleTabChange("seating")}
              onPlayWork={handlePlayWork}
              onPlayBlock={handlePlayBlock}
              playableObraIds={playableObraIds}
            />
          </div>
        )}
      </div>

      {activeTab !== "seating" && playerOpen && (
        <RepertoirePlaylistPlayer
          supabase={supabase}
          tracks={playlistTracks}
          playRequest={playRequest}
        />
      )}

      {showImport && (
        <AdvancedImportModal
          supabase={supabase}
          currentGiraId={program.id}
          destinationBlocks={repertorios}
          onClose={() => setShowImport(false)}
          onImport={handleImportBlock}
        />
      )}

      <ArcoDefaultNameModal
        isOpen={showArcoNameModal}
        defaultName={defaultArcoName}
        obraCount={pendingArcosAnalysis?.obrasNeedingCreation?.size || 0}
        onClose={() => {
          if (generatingFullTour) return;
          setShowArcoNameModal(false);
          setPendingArcosAnalysis(null);
        }}
        onConfirm={handleConfirmArcoDefaultName}
        saving={generatingFullTour}
      />

      <ConfirmModal
        isOpen={showScoresConfirmModal}
        onClose={() => setShowScoresConfirmModal(false)}
        onConfirm={handleConfirmCopyScores}
        title="Copiar scores a la carpeta"
        message="¿Deseás además dejar una copia de los Scores de cuerdas en la carpeta de arcos de la gira?"
        confirmText="Sí, copiar scores"
        cancelText="No, gracias"
        confirmLoading={generatingBowScores}
        loadingText="Copiando scores…"
      />
      {confirmDialog}
    </div>
  );
}
