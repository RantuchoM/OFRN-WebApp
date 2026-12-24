import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  ensureDefaultCuerdasConfig,
  duplicateCuerdasConfig,
  fetchCuerdasConfigsForProgram,
  normalizeCuerdasBloqueIds,
  sortCuerdasConfigs,
  uncoveredCuerdasBlockIds,
  findCuerdasConfigOwnerForBlock,
  claimCuerdasBloqueOneToOne,
} from "../../utils/seatingCuerdasConfig";
import { appendFuncionGiraTag } from "../../utils/funcionGira";
import {
  IconLayers,
  IconLoader,
  IconDownload,
  IconPlus,
  IconCheck,
  IconX,
  IconTrash,
  IconEdit,
  IconChevronDown,
  IconBulb,
  IconCopy,
  IconUndo,
  IconUserCheck,
  IconExchange,
} from "../ui/Icons";
import DateInput from "../ui/DateInput";
import {
  seatingMatrixToOrder,
  seatingItemMatrixPosition,
  sortSeatingItems,
  shiftSeatingLine,
  reorderContenedorItemsJefe,
} from "../../services/giraService";
import { getDuplicateSeatingStringItemIds } from "../../utils/seatingStringItemsDedupe";
import {
  SEATING_INTEGRANTES_EMBED,
  SEATING_INTEGRANTES_EMBED_MIN,
  applySeatingNamesOnItem,
  seatingApellidoNombre,
} from "../../utils/integranteDisplayName";
import {
  containersLedBy,
  formatJefeDisplayName,
  getJefeItem,
  getJefeMusicianId,
  isJefeSeat,
  predictJefeMusicianIdAfterEditorMove,
  predictJefeMusicianIdAfterEditorSwap,
  simulateIntraContainerInsert,
  simulateIntraContainerMove,
} from "../../utils/seatingJefeDeFila";
import { resolveCuerdasDropIntent } from "../../utils/seatingCuerdasDropIntent";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";
import { useUndoStack } from "../../hooks/useUndoStack";
import {
  applyCuerdasSnapshot,
  cloneCuerdasSnapshot,
  CUERDAS_UNDO_HISTORY_LIMIT,
} from "../../utils/seatingCuerdasUndo";
import { isEditableKeyboardTarget } from "../../utils/isEditableKeyboardTarget";
import {
  isSeatingSlotVacancy,
  isVacancyMusician,
  VACANCY_SEATING_BORDER_CLASS,
} from "../../utils/seatingRosterGate";
import { toast } from "sonner";

const PROGRAM_TYPES = [
  { value: "Todos", label: "Todos" },
  { value: "Sinfónico", label: "Sinfónico" },
  { value: "Ensamble", label: "Ensamble" },
  { value: "Camerata", label: "Camerata" },
  { value: "Otros", label: "Otros" },
];

const BASE_STRING_CONTAINERS = [
  { nombre: "Violín 1", id_instrumento: null },
  { nombre: "Violín 2", id_instrumento: null },
  { nombre: "Viola", id_instrumento: "02" },
  { nombre: "Cello", id_instrumento: "03" },
  { nombre: "Contrabajo", id_instrumento: "04" },
];

const ImportSeatingModal = ({
  isOpen,
  onClose,
  onConfirm,
  currentProgramId,
  supabase,
}) => {
  const [loading, setLoading] = useState(false);
  // Modo de importación:
  // - "update_members": actualizar integrantes manteniendo contenedores que matchean por nombre
  // - "create_new": crear nuevos contenedores sin tocar los existentes
  // - "full_replace": borrar contenedores actuales y recrear desde el origen
  const [mode, setMode] = useState("update_members");
  const [selectedProgramId, setSelectedProgramId] = useState(null);
  const [rows, setRows] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [selectedContainerIds, setSelectedContainerIds] = useState([]);
  const [tipoFiltro, setTipoFiltro] = useState("Todos");
  const [fechaDesde, setFechaDesde] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 6);
    return d.toISOString().slice(0, 10);
  });

  const fetchPrograms = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from("programas")
        .select("id, nombre_gira, nomenclador, fecha_desde, tipo")
        .neq("id", currentProgramId)
        .gte("fecha_desde", fechaDesde)
        .order("fecha_desde", { ascending: true });

      if (tipoFiltro === "Sinfónico" || tipoFiltro === "Ensamble") {
        query = query.eq("tipo", tipoFiltro);
      } else if (tipoFiltro === "Otros") {
        query = query.not("tipo", "in", ["Sinfónico,Ensamble"]);
      }

      const { data: programasData } = await query;

      if (!programasData || programasData.length === 0) {
        setRows([]);
        setSelectedProgramId(null);
        setExpandedId(null);
        setLoading(false);
        return;
      }

      const ids = programasData.map((p) => p.id);
      const { data: contenedores } = await supabase
        .from("seating_contenedores")
        .select("id, id_programa, id_config, nombre, id_instrumento, orden")
        .in("id_programa", ids);

      // Preferir contenedores de la config primaria (sort_order) por programa
      const primaryByProgram = new Map();
      await Promise.all(
        ids.map(async (pid) => {
          const cfgs = await fetchCuerdasConfigsForProgram(supabase, pid);
          const primary = sortCuerdasConfigs(cfgs)[0];
          if (primary) primaryByProgram.set(pid, Number(primary.id));
        }),
      );

      const filteredConts = (contenedores || []).filter((c) => {
        const primaryId = primaryByProgram.get(c.id_programa);
        if (primaryId == null) return true;
        return Number(c.id_config) === primaryId;
      });

      const contIds = filteredConts.map((c) => c.id);
      let itemsByContainer = {};
      if (contIds.length > 0) {
        const { data: items } = await supabase
          .from("seating_contenedores_items")
          .select(
            `id, id_contenedor, id_musico, orden, atril_num, lado, integrantes(${SEATING_INTEGRANTES_EMBED_MIN})`,
          )
          .in("id_contenedor", contIds);

        (items || []).forEach((item) => {
          const key = item.id_contenedor;
          if (!itemsByContainer[key]) itemsByContainer[key] = [];
          itemsByContainer[key].push(item);
        });
      }

      const grouped = {};
      filteredConts.forEach((c) => {
        if (!grouped[c.id_programa]) grouped[c.id_programa] = [];
        grouped[c.id_programa].push(c);
      });

      const mapped = programasData.map((p) => ({
        ...p,
        contenedores: (grouped[p.id] || [])
          .sort((a, b) => (a.orden || 0) - (b.orden || 0))
          .map((c) => {
            const raw = (itemsByContainer[c.id] || []).map(applySeatingNamesOnItem);
            const people = sortSeatingItems(raw).filter((row) => row.integrantes);
            const peopleNames = people
              .map((row) => seatingApellidoNombre(row.integrantes))
              .filter(Boolean);
            return {
              ...c,
              peopleCount: peopleNames.length,
              peopleNames,
            };
          }),
      }));

      setRows(mapped);
      const firstId = mapped[0]?.id || null;
      setSelectedProgramId(firstId);
      setExpandedId(firstId);
      setSelectedContainerIds(
        firstId ? (mapped[0]?.contenedores || []).map((c) => c.id) : [],
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchPrograms();
    }
  }, [isOpen, tipoFiltro, fechaDesde]);

  if (!isOpen) return null;

  const handleToggleContainer = (containerId, checked) => {
    setSelectedContainerIds((prev) => {
      if (checked) {
        return Array.from(new Set([...prev, containerId]));
      }
      return prev.filter((id) => id !== containerId);
    });
  };

  const handleConfirm = () => {
    if (!selectedProgramId) return;
    if (selectedContainerIds.length === 0) {
      alert("Seleccioná al menos un contenedor para importar.");
      return;
    }
    onConfirm({
      sourceProgramId: selectedProgramId,
      mode,
      containerIds: selectedContainerIds,
    });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl p-4 border border-slate-200 flex flex-col max-h-[80vh]">
        <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2 text-sm">
          <IconDownload className="text-indigo-600" /> Importar Disposición
          desde otra gira
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3 text-xs">
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
              Tipo de programa
            </label>
            <select
              className="w-full border border-slate-300 rounded px-2 py-1 text-xs bg-white"
              value={tipoFiltro}
              onChange={(e) => setTipoFiltro(e.target.value)}
            >
              {PROGRAM_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <DateInput
              label="Fecha desde"
              value={fechaDesde}
              onChange={(iso) => setFechaDesde(iso || fechaDesde)}
              className="text-xs"
            />
          </div>
          <div className="flex items-end">
            <div className="flex flex-col gap-1 border p-2 rounded bg-slate-50 border-slate-200 w-full text-[11px]">
              <span className="text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                Modo de importación
              </span>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="import-mode"
                  value="update_members"
                  className="accent-indigo-600"
                  checked={mode === "update_members"}
                  onChange={(e) => setMode(e.target.value)}
                />
                <span className="text-slate-700">
                  Actualizar integrantes (mantener grupos que coinciden por
                  nombre)
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="import-mode"
                  value="create_new"
                  className="accent-indigo-600"
                  checked={mode === "create_new"}
                  onChange={(e) => setMode(e.target.value)}
                />
                <span className="text-slate-700">
                  Crear nuevos contenedores (no toca los existentes)
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="import-mode"
                  value="full_replace"
                  className="accent-red-500"
                  checked={mode === "full_replace"}
                  onChange={(e) => setMode(e.target.value)}
                />
                <span className="text-slate-700">
                  Borrado total y recrear desde el programa origen
                </span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto border border-slate-200 rounded-md mb-3">
          {loading ? (
            <div className="flex items-center justify-center py-6 text-xs text-slate-500">
              <IconLoader className="animate-spin mr-2" size={14} />
              Buscando programas...
            </div>
          ) : rows.length === 0 ? (
            <div className="flex items-center justify-center py-6 text-xs text-slate-400 italic">
              No se encontraron programas con estos filtros.
            </div>
          ) : (
            <table className="w-full text-[11px]">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-2 py-1">Programa</th>
                  <th className="text-left px-2 py-1">Fecha</th>
                  <th className="text-left px-2 py-1">Tipo</th>
                  <th className="text-center px-2 py-1">Contenedores</th>
                  <th className="text-center px-2 py-1">Preview</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const isSelected = selectedProgramId === p.id;
                  const isExpanded = expandedId === p.id;
                  const conts = p.contenedores || [];
                  const fechaLabel = p.fecha_desde
                    ? new Date(p.fecha_desde).toLocaleDateString("es-AR", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "2-digit",
                      })
                    : "-";
                  return (
                    <React.Fragment key={p.id}>
                      <tr
                        className={`cursor-pointer hover:bg-indigo-50 ${
                          isSelected ? "bg-indigo-50" : ""
                        }`}
                        onClick={() => {
                          setSelectedProgramId(p.id);
                          setSelectedContainerIds(
                            (p.contenedores || []).map((c) => c.id),
                          );
                        }}
                      >
                        <td className="px-2 py-1">
                          <div className="font-semibold text-slate-800 truncate">
                            {p.nomenclador || p.nombre_gira || "Sin título"}
                          </div>
                        </td>
                        <td className="px-2 py-1 text-slate-600">
                          {fechaLabel}
                        </td>
                        <td className="px-2 py-1 text-slate-600">
                          {p.tipo || "-"}
                        </td>
                        <td className="px-2 py-1 text-center text-slate-700 font-semibold">
                          {conts.length}
                        </td>
                        <td className="px-2 py-1 text-center">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedId(isExpanded ? null : p.id);
                              setSelectedProgramId(p.id);
                            }}
                            className="inline-flex items-center justify-center px-2 py-0.5 text-[10px] border rounded-full text-slate-600 hover:bg-slate-100"
                          >
                            <IconChevronDown
                              size={12}
                              className={`mr-1 transition-transform ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                            />
                            Ver
                          </button>
                        </td>
                      </tr>
                      {isExpanded && conts.length > 0 && (
                        <tr className="bg-slate-50/80">
                          <td
                            colSpan={5}
                            className="px-3 py-2 border-t border-slate-200"
                          >
                            <div className="text-[10px] text-slate-500 mb-1 font-semibold uppercase">
                              Contenedores / Instrumentos / Músicos
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {conts.map((c) => {
                                const checked = selectedContainerIds.includes(
                                  c.id,
                                );
                                return (
                                  <label
                                    key={c.id}
                                    className={`px-2 py-1 rounded-full border text-[10px] flex items-center gap-1 shadow-sm cursor-pointer ${
                                      checked
                                        ? "bg-indigo-50 border-indigo-300 text-indigo-800"
                                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      className="accent-indigo-600"
                                      checked={checked}
                                      onChange={(e) =>
                                        handleToggleContainer(c.id, e.target.checked)
                                      }
                                    />
                                    <span className="font-semibold">
                                      {c.nombre}
                                    </span>
                                    {typeof c.peopleCount === "number" && (
                                      <span className="text-[9px] text-slate-500">
                                        · {c.peopleCount}
                                      </span>
                                    )}
                                    {c.peopleNames &&
                                      c.peopleNames.length > 0 && (
                                        <span className="text-[9px] text-slate-400 truncate max-w-[140px]">
                                          {c.peopleNames
                                            .slice(0, 3)
                                            .map((n, idx) =>
                                              idx === 0 ? n : ` / ${n}`,
                                            )}
                                          {c.peopleNames.length > 3
                                            ? ` +${
                                                c.peopleNames.length - 3
                                              }`
                                            : ""}
                                        </span>
                                      )}
                                  </label>
                                );
                              })}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="flex justify-between gap-2 mt-2 text-[10px] items-center">
          <div className="text-slate-400">
            Seleccionados:{" "}
            <span className="font-bold text-slate-600">
              {selectedContainerIds.length}
            </span>{" "}
            grupos
          </div>
          <button
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={!selectedProgramId || loading}
            className="px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded shadow-sm disabled:opacity-50 flex items-center gap-1"
          >
            {loading ? (
              <IconLoader className="animate-spin" size={12} />
            ) : (
              <IconDownload size={12} />
            )}
            Importar
          </button>
        </div>
      </div>
    </div>
  );
};

export default function GlobalStringsManager({
  programId,
  roster,
  containers,
  onUpdate,
  supabase,
  readOnly,
  fillHeight = false,
  configs = [],
  activeConfigId = null,
  repertoireBlocks = [],
  activeBlockId = null,
  activeBlockName = null,
  rosterFilteredByBlock = false,
  toolbarHostEl = null,
  onConfigsChange = null,
  onSelectConfig = null,
  /** Modo jefe de fila: solo reordenar contenedores propios vía RPC */
  jefeMode = false,
  jefeActorId = null,
}) {
  const { confirm, dialog } = useConfirmDialog();
  const getItemMatrixPosition = (item, fallbackIndex = 0) =>
    seatingItemMatrixPosition(item, fallbackIndex);

  const jefeEditableIds = useMemo(() => {
    if (!jefeMode || jefeActorId == null) return new Set();
    return new Set(
      containersLedBy(jefeActorId, containers).map((id) => String(id)),
    );
  }, [jefeMode, jefeActorId, containers]);

  const canEditContainer = useCallback(
    (containerId) => {
      if (readOnly) return false;
      if (!jefeMode) return true;
      return jefeEditableIds.has(String(containerId));
    },
    [readOnly, jefeMode, jefeEditableIds],
  );

  const confirmJefeChangeIfNeeded = async (beforeItems, afterJefeId, rosterList) => {
    const beforeId = getJefeMusicianId(beforeItems);
    if (String(beforeId ?? "") === String(afterJefeId ?? "")) return true;
    const beforeItem = getJefeItem(beforeItems);
    const afterItem =
      afterJefeId != null
        ? (beforeItems || []).find(
            (it) => String(it.id_musico) === String(afterJefeId),
          ) || null
        : null;
    const beforeName = formatJefeDisplayName(beforeItem, null);
    const afterName =
      afterJefeId == null
        ? "sin asignar"
        : formatJefeDisplayName(
            afterItem || { id_musico: afterJefeId },
            null,
          );
    const afterFromRoster =
      afterJefeId != null
        ? (rosterList || []).find((m) => String(m.id) === String(afterJefeId))
        : null;
    const afterLabel =
      afterFromRoster
        ? seatingApellidoNombre(afterFromRoster) || afterName
        : afterName;
    return confirm({
      title: "Vas a cambiar al jefe de fila",
      message: `El jefe de fila pasaría de «${beforeName}» a «${afterLabel}». Eso también cambia quién puede reordenar atriles y asignar partes individuales de este contenedor. ¿Continuar?`,
      confirmText: "Cambiar jefe",
      overlayClassName: "z-[100]",
    });
  };
  const getMusicianTooltip = (musician) => {
    if (!musician) return "";
    const ensembles = Array.isArray(musician.ensambles)
      ? musician.ensambles
          .map((ens) => ens?.ensamble)
          .filter(Boolean)
          .filter((name) => name.trim().toLowerCase() !== "producción")
          .sort((a, b) => {
            const aIsCf = a.trim().toUpperCase().startsWith("CF");
            const bIsCf = b.trim().toUpperCase().startsWith("CF");
            if (aIsCf === bIsCf) return a.localeCompare(b, "es");
            return aIsCf ? 1 : -1;
          })
          .join(", ")
      : "";
    const residence =
      musician?._loc_residencia?.localidad || musician?.residencia?.localidad || "";
    const tooltipParts = [];
    if (ensembles) tooltipParts.push(ensembles);
    if (residence) tooltipParts.push(`(${residence})`);
    return tooltipParts.join(" ");
  };

  const sortedConfigs = useMemo(() => sortCuerdasConfigs(configs), [configs]);
  const activeConfig = useMemo(
    () =>
      sortedConfigs.find((c) => String(c.id) === String(activeConfigId)) ||
      sortedConfigs[0] ||
      null,
    [sortedConfigs, activeConfigId],
  );
  const effectiveConfigId = activeConfig?.id ?? null;

  const containersRef = useRef(containers);
  useEffect(() => {
    containersRef.current = containers;
  }, [containers]);

  const {
    push: pushUndoSnapshot,
    undo: undoCuerdas,
    redo: redoCuerdas,
    reset: resetCuerdasUndo,
    canUndo: canUndoCuerdas,
    canRedo: canRedoCuerdas,
  } = useUndoStack({
    limit: CUERDAS_UNDO_HISTORY_LIMIT,
    clone: cloneCuerdasSnapshot,
  });

  useEffect(() => {
    resetCuerdasUndo();
  }, [effectiveConfigId, programId, resetCuerdasUndo]);

  const pushHistoryBeforeEdit = useCallback(() => {
    if (readOnly || effectiveConfigId == null) return;
    pushUndoSnapshot(containersRef.current);
  }, [readOnly, effectiveConfigId, pushUndoSnapshot]);

  const [renamingConfigId, setRenamingConfigId] = useState(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [configBusy, setConfigBusy] = useState(false);

  const blockOptions = useMemo(
    () =>
      (repertoireBlocks || []).map((b) => ({
        id: Number(b.id),
        nombre: b.nombre || `Bloque ${b.id}`,
      })),
    [repertoireBlocks],
  );

  const uncoveredBlocks = useMemo(
    () =>
      uncoveredCuerdasBlockIds(
        sortedConfigs,
        blockOptions.map((b) => b.id),
      ),
    [sortedConfigs, blockOptions],
  );

  const activeBlockIdNum =
    activeBlockId != null && activeBlockId !== ""
      ? Number(activeBlockId)
      : null;

  const configExclusiveToActiveBlock = useMemo(() => {
    if (!Number.isFinite(activeBlockIdNum) || !activeConfig) return false;
    const ids = normalizeCuerdasBloqueIds(activeConfig.bloque_ids);
    return ids.length === 1 && ids[0] === activeBlockIdNum;
  }, [activeConfig, activeBlockIdNum]);

  /** Ofrecer config propia del bloque cuando la actual es compartida. */
  const showIndependentConfigOffer =
    !readOnly &&
    Number.isFinite(activeBlockIdNum) &&
    blockOptions.length > 1 &&
    effectiveConfigId != null &&
    !configExclusiveToActiveBlock;

  const emitConfigs = async (nextActiveId = effectiveConfigId) => {
    const list = await fetchCuerdasConfigsForProgram(supabase, programId);
    if (onConfigsChange) await onConfigsChange(list, nextActiveId);
    return list;
  };

  const resolveConfigIdOrCreate = async () => {
    if (effectiveConfigId != null) return effectiveConfigId;
    const created = await ensureDefaultCuerdasConfig(supabase, programId);
    if (!created) return null;
    await emitConfigs(created.id);
    return created.id;
  };

  const validMusicianIds = useMemo(() => new Set(roster.map((m) => m.id)), [roster]);
  const displayContainers = useMemo(() => containers.map((c) => ({ ...c, validItems: c.items?.filter((i) => validMusicianIds.has(i.id_musico)) || [] })), [containers, validMusicianIds]);
  const stringMusicians = useMemo(() => roster.filter((m) => ["01", "02", "03", "04"].includes(m.id_instr)), [roster]);
  const assignedIds = new Set();
  displayContainers.forEach((c) => c.validItems.forEach((i) => assignedIds.add(i.id_musico)));
  const available = stringMusicians.filter((m) => !assignedIds.has(m.id));

  const [dragOverContainerId, setDragOverContainerId] = useState(null);
  const [dragOverItemId, setDragOverItemId] = useState(null);
  const [dragOverIntent, setDragOverIntent] = useState(null);
  const [dragSession, setDragSession] = useState(null);
  const dragSessionRef = useRef(null);
  const [isUpdatingDisposition, setIsUpdatingDisposition] = useState(false);
  const isUpdatingDispositionRef = useRef(false);
  const dispositionUpdateCountRef = useRef(0);
  const [showImportModal, setShowImportModal] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isCreatingBase, setIsCreatingBase] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editCap, setEditCap] = useState("");
  const [showReorderModal, setShowReorderModal] = useState(false);
  const [reorderMode, setReorderMode] = useState("adelantar"); // "adelantar" | "acomodar"
  const [previewMap, setPreviewMap] = useState({}); // { [itemId]: { atril_num, lado, orden } }

  const cleanupDuplicateMusiciansOnServer = async () => {
    if (!supabase || !programId || effectiveConfigId == null) return;

    const { data: programContainers, error: containersError } = await supabase
      .from("seating_contenedores")
      .select("id, orden")
      .eq("id_programa", programId)
      .eq("id_config", effectiveConfigId)
      .order("orden");

    if (containersError) throw containersError;
    if (!programContainers?.length) return;

    const { data: items, error: itemsError } = await supabase
      .from("seating_contenedores_items")
      .select("id, id_contenedor, id_musico, orden, atril_num, lado")
      .in(
        "id_contenedor",
        programContainers.map((c) => c.id),
      );

    if (itemsError) throw itemsError;

    const duplicateIds = getDuplicateSeatingStringItemIds(
      items || [],
      programContainers,
    );
    if (duplicateIds.length === 0) return;

    const { error: deleteError } = await supabase
      .from("seating_contenedores_items")
      .delete()
      .in("id", duplicateIds);

    if (deleteError) throw deleteError;
  };

  const beginDispositionUpdate = () => {
    dispositionUpdateCountRef.current += 1;
    isUpdatingDispositionRef.current = true;
    setIsUpdatingDisposition(true);
  };

  const endDispositionUpdate = () => {
    dispositionUpdateCountRef.current = Math.max(
      0,
      dispositionUpdateCountRef.current - 1,
    );
    if (dispositionUpdateCountRef.current === 0) {
      isUpdatingDispositionRef.current = false;
      setIsUpdatingDisposition(false);
    }
  };

  const withDispositionUpdate = async (fn) => {
    beginDispositionUpdate();
    try {
      return await fn();
    } finally {
      endDispositionUpdate();
    }
  };

  const refreshAfterContainerChange = async () => {
    try {
      await cleanupDuplicateMusiciansOnServer();
    } catch (err) {
      console.error("Error limpiando duplicados de cuerdas:", err);
      alert("No se pudieron limpiar los duplicados de cuerdas.");
    } finally {
      await onUpdate?.();
    }
  };

  const restoreCuerdasSnapshot = useCallback(
    async (snapshot) => {
      const { error } = await applyCuerdasSnapshot(
        supabase,
        programId,
        effectiveConfigId,
        snapshot,
      );
      if (error) {
        toast.error(`No se pudo restaurar: ${error}`);
        throw new Error(error);
      }
      await refreshAfterContainerChange();
    },
    [supabase, programId, effectiveConfigId, onUpdate],
  );

  const handleUndoCuerdas = useCallback(async () => {
    if (isUpdatingDispositionRef.current) return;
    await withDispositionUpdate(async () => {
      const ok = await undoCuerdas(
        () => containersRef.current,
        restoreCuerdasSnapshot,
      );
      if (ok) toast.message("Deshacer", { duration: 1200 });
    });
  }, [undoCuerdas, restoreCuerdasSnapshot]);

  const handleRedoCuerdas = useCallback(async () => {
    if (isUpdatingDispositionRef.current) return;
    await withDispositionUpdate(async () => {
      const ok = await redoCuerdas(
        () => containersRef.current,
        restoreCuerdasSnapshot,
      );
      if (ok) toast.message("Rehacer", { duration: 1200 });
    });
  }, [redoCuerdas, restoreCuerdasSnapshot]);

  useEffect(() => {
    if (readOnly) return undefined;
    const onKeyDown = (e) => {
      if (isEditableKeyboardTarget(e.target)) return;
      if (
        showImportModal ||
        showReorderModal ||
        editingId != null ||
        renamingConfigId != null
      ) {
        return;
      }
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      const k = e.key?.toLowerCase?.() || "";
      if (k === "z" && !e.shiftKey) {
        e.preventDefault();
        handleUndoCuerdas();
        return;
      }
      if (k === "y" || (k === "z" && e.shiftKey)) {
        e.preventDefault();
        handleRedoCuerdas();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    readOnly,
    showImportModal,
    showReorderModal,
    editingId,
    renamingConfigId,
    handleUndoCuerdas,
    handleRedoCuerdas,
  ]);

  const seatingSuggestionsByContainer = useMemo(() => {
    const byContainer = {};
    displayContainers.forEach((container) => {
      const perItemSuggestion = {};
      [0, 1].forEach((lado) => {
        const sideItems = (container.validItems || [])
          .map((item, idx) => {
            const pos = getItemMatrixPosition(item, idx);
            return { item, idx, atril_num: Number(pos.atril_num), lado: Number(pos.lado) };
          })
          .filter((entry) => entry.lado === lado)
          .sort((a, b) => a.atril_num - b.atril_num || Number(a.item.id) - Number(b.item.id));

        if (!sideItems.length) return;

        const bySeat = new Map();
        sideItems.forEach((entry) => {
          if (!bySeat.has(entry.atril_num)) bySeat.set(entry.atril_num, []);
          bySeat.get(entry.atril_num).push(entry);
        });

        // Orden sugerido: primero titulares por atril (sin huecos), luego superpuestos.
        const orderedEntries = [];
        Array.from(bySeat.keys())
          .sort((a, b) => a - b)
          .forEach((atril) => {
            const entries = bySeat.get(atril) || [];
            if (!entries.length) return;
            orderedEntries.push({ ...entries[0], provisional: false });
            entries.slice(1).forEach((extra) => {
              orderedEntries.push({ ...extra, provisional: true });
            });
          });

        orderedEntries.forEach((entry, index) => {
          const newAtril = index + 1;
          const moved = newAtril !== entry.atril_num;
          if (!moved && !entry.provisional) return;

          let suggestionType = "provisional";
          if (!entry.provisional) {
            suggestionType =
              newAtril === entry.atril_num - 1 ? "shift_up_one" : "reordered";
          }

          perItemSuggestion[entry.item.id] = {
            atril_num: newAtril,
            lado,
            orden: seatingMatrixToOrder(newAtril, lado),
            suggestionType,
          };
        });
      });

      if (Object.keys(perItemSuggestion).length) {
        byContainer[container.id] = perItemSuggestion;
      }
    });
    return byContainer;
  }, [displayContainers]);

  const hasSeatingSuggestions =
    Object.keys(seatingSuggestionsByContainer).length > 0;

  const blockLabelFor = (blockId) => {
    const bid = Number(blockId);
    return (
      blockOptions.find((b) => b.id === bid)?.nombre ||
      (Number.isFinite(bid) ? `Bloque ${bid}` : null)
    );
  };

  const linkedBlockIdOf = (cfg) => {
    const ids = normalizeCuerdasBloqueIds(cfg?.bloque_ids);
    return ids.length === 1 ? ids[0] : null;
  };

  /** Rechaza si otro config ya es dueño 1:1 del bloque activo. */
  const assertActiveBlockFreeOrOwnedBy = (configId, siblings) => {
    if (!Number.isFinite(activeBlockIdNum)) return { ok: true };
    const owner = findCuerdasConfigOwnerForBlock(siblings, activeBlockIdNum);
    if (owner && String(owner.id) !== String(configId)) {
      return {
        ok: false,
        message: `«${blockLabelFor(activeBlockIdNum)}» ya tiene la config «${
          owner.nombre || "Cuerdas"
        }».`,
      };
    }
    return { ok: true };
  };

  const handleCreateConfig = async () => {
    if (readOnly || configBusy) return;
    setConfigBusy(true);
    try {
      await resolveConfigIdOrCreate();
      const siblings = await fetchCuerdasConfigsForProgram(supabase, programId);
      if (Number.isFinite(activeBlockIdNum)) {
        const gate = assertActiveBlockFreeOrOwnedBy(null, siblings);
        if (!gate.ok) {
          toast.error(gate.message);
          return;
        }
      }
      const nextOrder =
        siblings.reduce((max, c) => Math.max(max, c.sort_order ?? 0), -1) + 1;
      const blockLabel = Number.isFinite(activeBlockIdNum)
        ? blockLabelFor(activeBlockIdNum)
        : null;
      const { data, error } = await supabase
        .from("seating_cuerdas_configs")
        .insert({
          id_programa: programId,
          nombre: blockLabel ? `Cuerdas · ${blockLabel}` : `Cuerdas ${siblings.length + 1}`,
          sort_order: nextOrder,
          bloque_ids: Number.isFinite(activeBlockIdNum) ? [activeBlockIdNum] : [],
        })
        .select("id, id_programa, nombre, sort_order, bloque_ids, created_at")
        .single();
      if (error || !data) {
        toast.error(error?.message || "No se pudo crear la config");
        return;
      }
      if (Number.isFinite(activeBlockIdNum)) {
        const claim = await claimCuerdasBloqueOneToOne(supabase, {
          programId,
          configId: data.id,
          bloqueId: activeBlockIdNum,
        });
        if (claim.error) {
          toast.error(claim.error);
          return;
        }
      }
      await emitConfigs(data.id);
      toast.success(
        blockLabel
          ? `Config creada para «${blockLabel}»`
          : "Config creada",
      );
    } finally {
      setConfigBusy(false);
    }
  };

  const handleDuplicateConfig = async () => {
    if (readOnly || configBusy || effectiveConfigId == null) return;
    setConfigBusy(true);
    try {
      const siblings = await fetchCuerdasConfigsForProgram(supabase, programId);
      if (Number.isFinite(activeBlockIdNum)) {
        const gate = assertActiveBlockFreeOrOwnedBy(null, siblings);
        if (!gate.ok) {
          toast.error(gate.message);
          return;
        }
      }
      const blockLabel = Number.isFinite(activeBlockIdNum)
        ? blockLabelFor(activeBlockIdNum)
        : null;
      const { config, error } = await duplicateCuerdasConfig(
        supabase,
        effectiveConfigId,
        {
          nombre: blockLabel
            ? `Cuerdas · ${blockLabel}`
            : undefined,
          bloque_ids: Number.isFinite(activeBlockIdNum)
            ? [activeBlockIdNum]
            : [],
        },
      );
      if (error || !config) {
        toast.error(error || "No se pudo duplicar");
        return;
      }
      if (Number.isFinite(activeBlockIdNum)) {
        const claim = await claimCuerdasBloqueOneToOne(supabase, {
          programId,
          configId: config.id,
          bloqueId: activeBlockIdNum,
        });
        if (claim.error) {
          toast.error(claim.error);
          return;
        }
      }
      await emitConfigs(config.id);
      toast.success(
        blockLabel
          ? `Config duplicada para «${blockLabel}»`
          : "Config duplicada",
      );
    } finally {
      setConfigBusy(false);
    }
  };

  const handleCreateIndependentForBlock = async () => {
    if (
      readOnly ||
      configBusy ||
      effectiveConfigId == null ||
      !Number.isFinite(activeBlockIdNum)
    ) {
      return;
    }
    const blockLabel = blockLabelFor(activeBlockIdNum);
    setConfigBusy(true);
    try {
      const siblings = await fetchCuerdasConfigsForProgram(supabase, programId);
      const gate = assertActiveBlockFreeOrOwnedBy(null, siblings);
      if (!gate.ok) {
        toast.error(gate.message);
        return;
      }
      const { config, error } = await duplicateCuerdasConfig(
        supabase,
        effectiveConfigId,
        {
          nombre: `Cuerdas · ${blockLabel}`,
          bloque_ids: [activeBlockIdNum],
        },
      );
      if (error || !config) {
        toast.error(error || "No se pudo crear la config");
        return;
      }
      const claim = await claimCuerdasBloqueOneToOne(supabase, {
        programId,
        configId: config.id,
        bloqueId: activeBlockIdNum,
      });
      if (claim.error) {
        toast.error(claim.error);
        return;
      }
      await emitConfigs(config.id);
      toast.success(`Config para «${blockLabel}»`);
    } finally {
      setConfigBusy(false);
    }
  };

  const handleDeleteConfig = async () => {
    if (readOnly || configBusy || effectiveConfigId == null) return;
    if (sortedConfigs.length <= 1) {
      toast.error("Debe quedar al menos una config de cuerdas.");
      return;
    }
    const ok = await confirm({
      title: "Eliminar config",
      message: `¿Eliminar «${activeConfig?.nombre || "Cuerdas"}» y todos sus atriles?`,
      destructive: true,
    });
    if (!ok) return;
    setConfigBusy(true);
    try {
      const { error } = await supabase
        .from("seating_cuerdas_configs")
        .delete()
        .eq("id", effectiveConfigId);
      if (error) {
        toast.error(error.message);
        return;
      }
      const list = await fetchCuerdasConfigsForProgram(supabase, programId);
      const next = list[0]?.id ?? null;
      await onConfigsChange?.(list, next);
      toast.success("Config eliminada");
    } finally {
      setConfigBusy(false);
    }
  };

  const handleRenameConfig = async (configId) => {
    const name = (renameDraft || "").trim();
    if (!name) {
      setRenamingConfigId(null);
      return;
    }
    const { error } = await supabase
      .from("seating_cuerdas_configs")
      .update({ nombre: name })
      .eq("id", configId);
    setRenamingConfigId(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    await emitConfigs(effectiveConfigId);
  };

  const createContainer = async () => {
    if (readOnly) return;
    const configId = await resolveConfigIdOrCreate();
    if (configId == null) {
      toast.error("No se pudo crear la config de cuerdas.");
      return;
    }
    const name = prompt("Nombre del grupo:", `Grupo ${containers.length + 1}`);
    if (!name) return;
    pushHistoryBeforeEdit();
    await supabase.from("seating_contenedores").insert({
      id_programa: programId,
      id_config: configId,
      nombre: name,
      orden: containers.length,
      id_instrumento: "00",
    });
    await refreshAfterContainerChange();
  };

  const createBaseContainers = async () => {
    if (readOnly || isCreatingBase) return;
    const configId = await resolveConfigIdOrCreate();
    if (configId == null) {
      toast.error("No se pudo crear la config de cuerdas.");
      return;
    }
    if (containers.length > 0) {
      const ok = await confirm({
        title: "Agregar grupos base",
        message: "Se agregarán Violín 1, Violín 2, Viola, Cello y Contrabajo al final de los grupos existentes. ¿Continuar?",
      });
      if (!ok) return;
    }
    pushHistoryBeforeEdit();
    setIsCreatingBase(true);
    try {
      const startOrder =
        containers.length > 0
          ? Math.max(...containers.map((c) => c.orden ?? 0)) + 1
          : 0;
      const rows = BASE_STRING_CONTAINERS.map((def, index) => ({
        id_programa: programId,
        id_config: configId,
        nombre: def.nombre,
        orden: startOrder + index,
        id_instrumento: def.id_instrumento,
      }));
      const { data: created, error } = await supabase
        .from("seating_contenedores")
        .insert(rows)
        .select("id, id_instrumento");
      if (error || !created?.length) {
        alert("Error al crear las cuerdas base.");
        return;
      }

      const assignedIds = new Set();
      containers.forEach((c) =>
        c.items?.forEach((i) => assignedIds.add(i.id_musico)),
      );

      const instrKey = (id) => String(id ?? "").trim().padStart(2, "0");
      const sortByName = (a, b) =>
        (a.apellido || "").localeCompare(b.apellido || "", "es") ||
        (a.nombre || "").localeCompare(b.nombre || "", "es");

      const itemsToInsert = [];
      for (const cont of created) {
        const instrId = cont.id_instrumento
          ? instrKey(cont.id_instrumento)
          : null;
        if (!instrId || !["02", "03", "04"].includes(instrId)) continue;

        const musicians = roster
          .filter(
            (m) =>
              instrKey(m.id_instr) === instrId && !assignedIds.has(m.id),
          )
          .sort(sortByName);

        musicians.forEach((m, idx) => {
          assignedIds.add(m.id);
          const atril_num = Math.floor(idx / 2) + 1;
          const lado = idx % 2;
          itemsToInsert.push({
            id_contenedor: cont.id,
            id_musico: m.id,
            atril_num,
            lado,
            orden: seatingMatrixToOrder(atril_num, lado),
          });
        });
      }

      if (itemsToInsert.length > 0) {
        const { error: itemsError } = await supabase
          .from("seating_contenedores_items")
          .insert(itemsToInsert);
        if (itemsError) {
          alert("Grupos creados, pero hubo un error al asignar músicos.");
        }
      }

      await refreshAfterContainerChange();
    } finally {
      setIsCreatingBase(false);
    }
  };
  const deleteContainer = async (id) => {
    if (readOnly) return;
    if (!(await confirm({
      title: "Eliminar grupo",
      message: "¿Eliminar este grupo?",
      destructive: true,
    }))) return;
    pushHistoryBeforeEdit();
    await supabase.from("seating_contenedores").delete().eq("id", id);
    await refreshAfterContainerChange();
  };
  const startEditing = (c) => { setEditingId(c.id); setEditName(c.nombre); setEditCap(c.capacidad || ""); };
  const saveEditing = async (id) => {
    pushHistoryBeforeEdit();
    await supabase.from("seating_contenedores").update({ nombre: editName, capacidad: editCap ? parseInt(editCap) : null }).eq("id", id);
    setEditingId(null); await refreshAfterContainerChange();
  };
  const updateOrderInDB = async (items) => {
    await Promise.all(
      items.map((item, index) => {
        let atril_num =
          item.atril_num != null && !Number.isNaN(Number(item.atril_num))
            ? Number(item.atril_num)
            : Math.floor(index / 2) + 1;
        let lado =
          item.lado != null && !Number.isNaN(Number(item.lado))
            ? Number(item.lado)
            : index % 2;
        const orden = seatingMatrixToOrder(atril_num, lado);
        return supabase
          .from("seating_contenedores_items")
          .update({ atril_num, lado, orden })
          .eq("id", item.id);
      }),
    );
  };

  const getTargetPositionForInsert = (
    container,
    targetIndex,
    explicitAtril = null,
    explicitLado = null,
  ) => {
    if (explicitAtril != null && explicitLado != null) {
      return {
        atril_num: Number(explicitAtril),
        lado: Number(explicitLado),
      };
    }
    const items = container.validItems || [];
    if (!items.length) {
      return { atril_num: 1, lado: 0 };
    }
    const last = items[items.length - 1];
    const lastAtril =
      last.atril_num != null && !Number.isNaN(Number(last.atril_num))
        ? Number(last.atril_num)
        : 1;
    return { atril_num: lastAtril + 1, lado: 0 };
  };

  const addMusician = async (
    containerId,
    musicianId,
    targetIndex = -1,
    explicitAtril = null,
    explicitLado = null,
  ) => {
    if (
      readOnly ||
      containers.some((c) => c.items.some((i) => i.id_musico === musicianId))
    )
      return;
    const container = displayContainers.find((c) => c.id === containerId);
    if (!container) return;

    const { atril_num, lado } = getTargetPositionForInsert(
      container,
      targetIndex,
      explicitAtril,
      explicitLado,
    );

    const targetOccupied = (container.validItems || []).some((item, idx) => {
      const pos = getItemMatrixPosition(item, idx);
      return Number(pos.atril_num) === Number(atril_num) && Number(pos.lado) === Number(lado);
    });

    if (targetOccupied) {
      // Desplazar solo la línea afectada para hacer espacio
      const { error: shiftError } = await shiftSeatingLine(supabase, {
        containerId,
        startAtril: atril_num,
        lado,
        direction: 1,
      });
      if (shiftError) {
        // Si falla el RPC, no seguimos para no romper el orden existente
        // eslint-disable-next-line no-alert
        alert("Error desplazando la línea de atril.");
        return;
      }
    }

    pushHistoryBeforeEdit();

    const orden = seatingMatrixToOrder(atril_num, lado);

    const { data: newItem } = await supabase
      .from("seating_contenedores_items")
      .insert({
        id_contenedor: containerId,
        id_musico: musicianId,
        atril_num,
        lado,
        orden,
      })
      .select(`*, integrantes(${SEATING_INTEGRANTES_EMBED})`)
      .single();
    if (!newItem) return;

    // Refrescamos desde DB; el corrimiento ya lo hizo shift_seating_line
    await refreshAfterContainerChange();
  };
  const handleReorder = async (
    itemId,
    sourceContainerId,
    targetContainerId,
    targetIndex,
    explicitPos = null,
    dropMode = "insert",
  ) => {
    const sourceContainer = displayContainers.find((c) => String(c.id) === String(sourceContainerId));
    const sourceItem = sourceContainer?.validItems.find((i) => String(i.id) === String(itemId));
    const sourceIdx = sourceContainer?.validItems.findIndex((i) => String(i.id) === String(itemId));
    const sourcePos =
      sourceItem && sourceIdx != null && sourceIdx >= 0
        ? getItemMatrixPosition(sourceItem, sourceIdx)
        : null;

    const targetContainer = displayContainers.find(
      (c) => c.id == targetContainerId,
    );
    if (!canEditContainer(targetContainerId)) return;
    if (
      jefeMode &&
      String(sourceContainerId) !== String(targetContainerId)
    ) {
      toast.error("Como jefe de fila solo podés reordenar dentro de tu contenedor.");
      return;
    }

    const { atril_num, lado } = getTargetPositionForInsert(
      targetContainer,
      targetIndex,
      explicitPos?.atril_num ?? null,
      explicitPos?.lado ?? null,
    );

    if (
      sourcePos &&
      String(sourceContainerId) === String(targetContainerId) &&
      Number(sourcePos.atril_num) === Number(atril_num) &&
      Number(sourcePos.lado) === Number(lado)
    ) {
      return;
    }

    // Modo jefe: swap/move vía RPC; el actor no puede salir de 1a.
    if (jefeMode) {
      if (
        sourceItem &&
        String(sourceItem.id_musico) === String(jefeActorId) &&
        sourcePos &&
        isJefeSeat(sourcePos.atril_num, sourcePos.lado)
      ) {
        toast.error("No podés cambiarte a vos mismo de ubicación (atril 1a).");
        return;
      }
      if (isJefeSeat(atril_num, lado)) {
        toast.error("El asiento 1a está reservado al jefe de fila.");
        return;
      }
      const simulateMove =
        dropMode === "swap"
          ? simulateIntraContainerMove
          : simulateIntraContainerInsert;
      const afterItems = simulateMove(
        targetContainer?.validItems || [],
        itemId,
        atril_num,
        lado,
      );
      const placements = afterItems.map((it) => ({
        id: Number(it.id),
        atril_num: Number(it.atril_num),
        lado: Number(it.lado),
      }));
      const { error } = await reorderContenedorItemsJefe(supabase, {
        actorId: jefeActorId,
        containerId: targetContainerId,
        placements,
      });
      if (error) {
        toast.error(error.message || "No se pudo reordenar el contenedor.");
        return;
      }
      await refreshAfterContainerChange();
      return;
    }

    // Editor: advertir si cambia el jefe del contenedor destino (o origen si sale de 1a).
    if (String(sourceContainerId) === String(targetContainerId)) {
      const predicted = predictJefeMusicianIdAfterEditorMove(
        targetContainer?.validItems || [],
        itemId,
        atril_num,
        lado,
      );
      const ok = await confirmJefeChangeIfNeeded(
        targetContainer?.validItems || [],
        predicted,
        roster,
      );
      if (!ok) return;
    } else {
      const leavingJefe =
        sourcePos && isJefeSeat(sourcePos.atril_num, sourcePos.lado);
      const enteringJefe = isJefeSeat(atril_num, lado);
      if (leavingJefe) {
        const okLeave = await confirmJefeChangeIfNeeded(
          sourceContainer?.validItems || [],
          null,
          roster,
        );
        if (!okLeave) return;
      }
      if (enteringJefe) {
        const okEnter = await confirmJefeChangeIfNeeded(
          targetContainer?.validItems || [],
          sourceItem?.id_musico != null ? Number(sourceItem.id_musico) : null,
          roster,
        );
        if (!okEnter) return;
      }
    }

    pushHistoryBeforeEdit();

    const targetOccupied = (targetContainer?.validItems || []).some((item, idx) => {
      if (String(item.id) === String(itemId)) return false;
      const pos = getItemMatrixPosition(item, idx);
      return Number(pos.atril_num) === Number(atril_num) && Number(pos.lado) === Number(lado);
    });

    // Si cae sobre asiento ocupado, desplazamos esa línea un atril hacia abajo.
    if (targetOccupied) {
      await shiftSeatingLine(supabase, {
        containerId: targetContainerId,
        startAtril: atril_num,
        lado,
        direction: 1,
      });
    }
    const orden = seatingMatrixToOrder(atril_num, lado);

    // Si cambia de contenedor, actualizamos luego del corrimiento para que no afecte al item movido.
    if (sourceContainerId != null && sourceContainerId != targetContainerId) {
      await supabase
        .from("seating_contenedores_items")
        .update({ id_contenedor: targetContainerId })
        .eq("id", itemId);
    }

    await supabase
      .from("seating_contenedores_items")
      .update({ atril_num, lado, orden })
      .eq("id", itemId);

    // Refrescamos datos; el corrimiento ya lo hizo shift_seating_line
    await refreshAfterContainerChange();
  };

  const handleSwapItems = async (
    itemId,
    sourceContainerId,
    targetContainerId,
    destItem,
  ) => {
    const sourceContainer = displayContainers.find(
      (c) => String(c.id) === String(sourceContainerId),
    );
    const sourceItem = sourceContainer?.validItems.find(
      (i) => String(i.id) === String(itemId),
    );
    const sourceIdx = sourceContainer?.validItems.findIndex(
      (i) => String(i.id) === String(itemId),
    );
    const sourcePos =
      sourceItem && sourceIdx != null && sourceIdx >= 0
        ? getItemMatrixPosition(sourceItem, sourceIdx)
        : null;
    const targetContainer = displayContainers.find(
      (c) => String(c.id) === String(targetContainerId),
    );
    if (!sourceItem || !sourcePos || !destItem || !targetContainer) return;
    if (!canEditContainer(targetContainerId)) return;
    if (
      jefeMode &&
      String(sourceContainerId) !== String(targetContainerId)
    ) {
      toast.error("Como jefe de fila solo podés reordenar dentro de tu contenedor.");
      return;
    }

    const destIdx = (targetContainer.validItems || []).findIndex(
      (i) => String(i.id) === String(destItem.id),
    );
    const destPos = getItemMatrixPosition(
      destItem,
      destIdx >= 0 ? destIdx : 0,
    );

    if (
      String(sourceContainerId) === String(targetContainerId) &&
      Number(sourcePos.atril_num) === Number(destPos.atril_num) &&
      Number(sourcePos.lado) === Number(destPos.lado)
    ) {
      return;
    }

    if (jefeMode) {
      if (
        String(sourceItem.id_musico) === String(jefeActorId) &&
        isJefeSeat(sourcePos.atril_num, sourcePos.lado)
      ) {
        toast.error("No podés cambiarte a vos mismo de ubicación (atril 1a).");
        return;
      }
      if (
        isJefeSeat(destPos.atril_num, destPos.lado) ||
        isJefeSeat(sourcePos.atril_num, sourcePos.lado)
      ) {
        toast.error("El asiento 1a está reservado al jefe de fila.");
        return;
      }
      const afterItems = simulateIntraContainerMove(
        targetContainer?.validItems || [],
        itemId,
        destPos.atril_num,
        destPos.lado,
      );
      const placements = afterItems.map((it) => ({
        id: Number(it.id),
        atril_num: Number(it.atril_num),
        lado: Number(it.lado),
      }));
      const { error } = await reorderContenedorItemsJefe(supabase, {
        actorId: jefeActorId,
        containerId: targetContainerId,
        placements,
      });
      if (error) {
        toast.error(error.message || "No se pudo reordenar el contenedor.");
        return;
      }
      await refreshAfterContainerChange();
      return;
    }

    if (String(sourceContainerId) === String(targetContainerId)) {
      const predicted = predictJefeMusicianIdAfterEditorSwap(
        targetContainer?.validItems || [],
        itemId,
        destPos.atril_num,
        destPos.lado,
      );
      const ok = await confirmJefeChangeIfNeeded(
        targetContainer?.validItems || [],
        predicted,
        roster,
      );
      if (!ok) return;
    } else {
      if (isJefeSeat(sourcePos.atril_num, sourcePos.lado)) {
        const okLeave = await confirmJefeChangeIfNeeded(
          sourceContainer?.validItems || [],
          destItem.id_musico != null ? Number(destItem.id_musico) : null,
          roster,
        );
        if (!okLeave) return;
      }
      if (isJefeSeat(destPos.atril_num, destPos.lado)) {
        const okEnter = await confirmJefeChangeIfNeeded(
          targetContainer?.validItems || [],
          sourceItem.id_musico != null ? Number(sourceItem.id_musico) : null,
          roster,
        );
        if (!okEnter) return;
      }
    }

    pushHistoryBeforeEdit();

    const sourceOrden = seatingMatrixToOrder(
      sourcePos.atril_num,
      sourcePos.lado,
    );
    const destOrden = seatingMatrixToOrder(destPos.atril_num, destPos.lado);

    await Promise.all([
      supabase
        .from("seating_contenedores_items")
        .update({
          id_contenedor: targetContainerId,
          atril_num: destPos.atril_num,
          lado: destPos.lado,
          orden: destOrden,
        })
        .eq("id", sourceItem.id),
      supabase
        .from("seating_contenedores_items")
        .update({
          id_contenedor: sourceContainerId,
          atril_num: sourcePos.atril_num,
          lado: sourcePos.lado,
          orden: sourceOrden,
        })
        .eq("id", destItem.id),
    ]);

    await refreshAfterContainerChange();
  };

  const removeMusician = async (itemId) => {
    if (readOnly || isUpdatingDispositionRef.current) return;

    await withDispositionUpdate(async () => {
    pushHistoryBeforeEdit();

    // Localizamos el contenedor y el item para conocer su posición matricial
    const container = displayContainers.find((c) =>
      c.validItems.some((i) => i.id === itemId),
    );
    const item = container?.validItems.find((i) => i.id === itemId);

    let atril_num = null;
    let lado = null;
    if (item) {
      const idx = container.validItems.indexOf(item);
      const pos = getItemMatrixPosition(item, idx >= 0 ? idx : 0);
      atril_num = pos.atril_num;
      lado = pos.lado;
    }

    await supabase
      .from("seating_contenedores_items")
      .delete()
      .eq("id", itemId);

    // Compactamos solo la línea de ese lado hacia arriba
    if (container && atril_num != null && lado != null) {
      await shiftSeatingLine(supabase, {
        containerId: container.id,
        startAtril: atril_num + 1,
        lado,
        direction: -1,
      });
    }

    await refreshAfterContainerChange();
    });
  };

  const applySeatingSuggestions = async (containerIds = null) => {
    if (readOnly || !hasSeatingSuggestions) return;
    const idsSet = Array.isArray(containerIds)
      ? new Set(containerIds.map((id) => String(id)))
      : null;
    const updates = [];
    Object.entries(seatingSuggestionsByContainer).forEach(([containerId, containerSuggestions]) => {
      if (idsSet && !idsSet.has(String(containerId))) return;
      Object.entries(containerSuggestions).forEach(([itemId, pos]) => {
        updates.push(
          supabase
            .from("seating_contenedores_items")
            .update({
              atril_num: pos.atril_num,
              lado: pos.lado,
              orden: pos.orden,
            })
            .eq("id", itemId),
        );
      });
    });
    if (updates.length) {
      await withDispositionUpdate(async () => {
        pushHistoryBeforeEdit();
        await Promise.all(updates);
        await refreshAfterContainerChange();
      });
    }
  };
  const handleImportSeating = async ({
    sourceProgramId,
    mode,
    containerIds,
  }) => {
    setIsImporting(true);
    setShowImportModal(false);
    try {
      // Traemos contenedores e items del programa origen solo para los seleccionados
      const { data: sourceContainers } = await supabase
        .from("seating_contenedores")
        .select("*")
        .eq("id_programa", sourceProgramId)
        .in("id", containerIds)
        .order("orden");

      if (!sourceContainers?.length) {
        alert("La gira seleccionada no tiene contenedores para importar.");
        setIsImporting(false);
        return;
      }

      const { data: sourceItems } = await supabase
        .from("seating_contenedores_items")
        .select("*")
        .in(
          "id_contenedor",
          sourceContainers.map((c) => c.id),
        )
        .order("orden");

      const sourceItemsByContainer = {};
      (sourceItems || []).forEach((it) => {
        if (!sourceItemsByContainer[it.id_contenedor]) {
          sourceItemsByContainer[it.id_contenedor] = [];
        }
        sourceItemsByContainer[it.id_contenedor].push(it);
      });

      // Si el modo es full_replace, confirmar antes de mutar
      if (mode === "full_replace") {
        if (
          !(await confirm({
            title: "Reemplazar disposición",
            message: "Esto eliminará todos los grupos y sus integrantes de esta config. ¿Continuar?",
            destructive: true,
          }))
        ) {
          setIsImporting(false);
          return;
        }
      }

      pushHistoryBeforeEdit();

      if (mode === "full_replace") {
        const configId = await resolveConfigIdOrCreate();
        if (configId == null) {
          setIsImporting(false);
          return;
        }
        await supabase
          .from("seating_contenedores_items")
          .delete()
          .in(
            "id_contenedor",
            containers.map((c) => c.id),
          );
        await supabase
          .from("seating_contenedores")
          .delete()
          .eq("id_config", configId);
      }

      // Mapa de contenedores actuales por nombre normalizado (para match inteligente)
      const normalizeName = (name) =>
        (name || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

      const configIdForImport = await resolveConfigIdOrCreate();
      if (configIdForImport == null) {
        setIsImporting(false);
        toast.error("No hay config de cuerdas activa.");
        return;
      }

      let { data: currentContainers } = await supabase
        .from("seating_contenedores")
        .select("*")
        .eq("id_programa", programId)
        .eq("id_config", configIdForImport)
        .order("orden");

      currentContainers = currentContainers || [];

      const byName = new Map();
      currentContainers.forEach((c) => {
        const key = normalizeName(c.nombre);
        if (!byName.has(key)) byName.set(key, []);
        byName.get(key).push(c);
      });

      let currentOrderIndex =
        mode === "full_replace"
          ? 0
          : currentContainers.length > 0
            ? Math.max(...currentContainers.map((c) => c.orden || 0)) + 1
            : 0;

      for (const srcCont of sourceContainers) {
        const srcItems = sourceItemsByContainer[srcCont.id] || [];
        const normalizedName = normalizeName(srcCont.nombre);

        if (mode === "update_members") {
          const candidates = byName.get(normalizedName) || [];
          const target = candidates[0];
          if (target) {
            // 1) Borrar integrantes actuales del contenedor destino
            await supabase
              .from("seating_contenedores_items")
              .delete()
              .eq("id_contenedor", target.id);

            // 2) Insertar nuevos integrantes manteniendo id_contenedor
            const itemsToInsert = srcItems.map((item, idx) => {
              const hasAtril =
                item.atril_num != null && !Number.isNaN(Number(item.atril_num));
              const atril_num = hasAtril
                ? Number(item.atril_num)
                : Math.floor(idx / 2) + 1;
              const lado =
                item.lado != null && !Number.isNaN(Number(item.lado))
                  ? Number(item.lado)
                  : idx % 2;
              return {
                id_contenedor: target.id,
                id_musico: item.id_musico,
                atril_num,
                lado,
                orden: seatingMatrixToOrder(atril_num, lado),
              };
            });
            if (itemsToInsert.length) {
              await supabase
                .from("seating_contenedores_items")
                .insert(itemsToInsert);
            }
            continue;
          }
          // Si no hay match por nombre, caemos a create_new para este grupo puntual
        }

        // create_new o fallback desde update_members: crear un contenedor nuevo
        const { data: newCont } = await supabase
          .from("seating_contenedores")
          .insert({
            id_programa: programId,
            id_config: configIdForImport,
            nombre: srcCont.nombre,
            id_instrumento: srcCont.id_instrumento || "00",
            orden: currentOrderIndex++,
            capacidad: srcCont.capacidad ?? null,
          })
          .select()
          .single();

        if (!newCont) continue;

        const itemsToInsert = srcItems.map((item, idx) => {
          const hasAtril =
            item.atril_num != null && !Number.isNaN(Number(item.atril_num));
          const atril_num = hasAtril
            ? Number(item.atril_num)
            : Math.floor(idx / 2) + 1;
          const lado =
            item.lado != null && !Number.isNaN(Number(item.lado))
              ? Number(item.lado)
              : idx % 2;
          return {
            id_contenedor: newCont.id,
            id_musico: item.id_musico,
            atril_num,
            lado,
            orden: seatingMatrixToOrder(atril_num, lado),
          };
        });
        if (itemsToInsert.length) {
          await supabase.from("seating_contenedores_items").insert(itemsToInsert);
        }
      }

      await refreshAfterContainerChange();
    } catch (e) {
      console.error(e);
      alert("Error importando.");
    } finally {
      setIsImporting(false);
    }
  };
  const clearDragUi = () => {
    setDragOverContainerId(null);
    setDragOverItemId(null);
    setDragOverIntent(null);
    setDragSession(null);
    dragSessionRef.current = null;
  };

  const handleDragStart = (e, type, id, containerId) => {
    if (readOnly || isUpdatingDispositionRef.current) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData("type", type);
    e.dataTransfer.setData("id", id);
    e.dataTransfer.setData("sourceContainerId", containerId ?? "");
    e.dataTransfer.effectAllowed = "move";
    const session = { type, id, containerId };
    dragSessionRef.current = session;
    setDragSession(session);
  };

  const handleDragEnd = () => {
    clearDragUi();
  };

  const resolveDropIntentFromEvent = (e, item, containerId) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const occupied = !!item;
    const session = dragSessionRef.current || dragSession;
    const isSelf =
      session?.type === "MOVE" &&
      item &&
      String(session.id) === String(item.id);
    const canSwap =
      session?.type === "MOVE" &&
      occupied &&
      !isSelf &&
      canEditContainer(containerId);
    return resolveCuerdasDropIntent({
      occupied,
      isSelf,
      canSwap,
      offsetY: e.clientY - rect.top,
      height: rect.height,
    });
  };

  const handleCellDragOver = (e, containerId, key, item) => {
    if (!canEditContainer(containerId) || isUpdatingDispositionRef.current) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const intent = resolveDropIntentFromEvent(e, item, containerId);
    setDragOverContainerId((prev) => (prev === containerId ? prev : containerId));
    setDragOverItemId((prev) => (prev === key ? prev : key));
    setDragOverIntent((prev) => (prev === intent ? prev : intent));
  };

  const handleDropOnCell = async (
    e,
    targetContainerId,
    atril_num,
    lado,
  ) => {
    if (readOnly) return;
    if (!canEditContainer(targetContainerId)) return;
    e.preventDefault();
    e.stopPropagation();
    if (isUpdatingDispositionRef.current) {
      clearDragUi();
      return;
    }

    const session = dragSessionRef.current || dragSession;
    const type = e.dataTransfer.getData("type") || session?.type;
    const id = e.dataTransfer.getData("id") || session?.id;
    const sourceId =
      e.dataTransfer.getData("sourceContainerId") ||
      session?.containerId ||
      null;

    const targetContainer = displayContainers.find(
      (c) => String(c.id) === String(targetContainerId),
    );
    if (!targetContainer) {
      clearDragUi();
      return;
    }

    const destItem = (targetContainer.validItems || []).find((item, idx) => {
      const pos = getItemMatrixPosition(item, idx);
      return (
        Number(pos.atril_num) === Number(atril_num) &&
        Number(pos.lado) === Number(lado)
      );
    });
    const intent = resolveDropIntentFromEvent(e, destItem || null, targetContainerId);
    clearDragUi();

    if (intent === "noop") return;

    if (jefeMode && type === "NEW") {
      toast.error("Como jefe de fila no podés agregar músicos al contenedor.");
      return;
    }

    await withDispositionUpdate(async () => {
      // Si hay superposiciones pendientes, las aplicamos automáticamente al primer movimiento.
      if (!jefeMode && hasSeatingSuggestions) {
        const targetIds = [targetContainerId];
        if (sourceId && String(sourceId) !== String(targetContainerId)) {
          targetIds.push(sourceId);
        }
        await applySeatingSuggestions(targetIds);
      }

      // Índice aproximado solo para mantener orden visual local;
      // la matriz real se define por (atril_num, lado).
      const targetIndex = targetContainer.validItems.length;

      if (type === "NEW") {
        await addMusician(targetContainerId, id, targetIndex, atril_num, lado);
      } else if (type === "MOVE") {
        if (intent === "swap" && destItem) {
          await handleSwapItems(id, sourceId, targetContainerId, destItem);
          return;
        }
        await handleReorder(
          id,
          sourceId,
          targetContainerId,
          targetIndex,
          {
            atril_num,
            lado,
          },
          "insert",
        );
      }
    });
  };

  const buildPreviewForMode = (mode) => {
    const result = {};
    displayContainers.forEach((c) => {
      const items = c.validItems || [];
      if (items.length === 0) return;

      if (mode === "adelantar") {
        // Compactar por lado, manteniendo lateralidad
        const left = items
          .filter((i) => Number(i.lado) === 0)
          .sort(
            (a, b) =>
              (a.atril_num || 0) - (b.atril_num || 0) ||
              Number(a.id) - Number(b.id),
          );
        left.forEach((item, idx) => {
          const atril_num = idx + 1;
          const lado = 0;
          const orden = seatingMatrixToOrder(atril_num, lado);
          result[item.id] = { atril_num, lado, orden };
        });

        const right = items
          .filter((i) => Number(i.lado) === 1)
          .sort(
            (a, b) =>
              (a.atril_num || 0) - (b.atril_num || 0) ||
              Number(a.id) - Number(b.id),
          );
        right.forEach((item, idx) => {
          const atril_num = idx + 1;
          const lado = 1;
          const orden = seatingMatrixToOrder(atril_num, lado);
          result[item.id] = { atril_num, lado, orden };
        });
      } else {
        // "acomodar": ignorar lado y rellenar matriz 0|1,2|3,...
        const withLegacyOrder = items.map((item) => {
          const hasMatrix =
            item.atril_num != null && !Number.isNaN(Number(item.atril_num));
          const baseOrden =
            item.orden != null && !Number.isNaN(Number(item.orden))
              ? Number(item.orden)
              : 9999;
          return {
            ...item,
            _sortKey: hasMatrix
              ? (item.atril_num || 0) * 10 +
                (Number(item.lado) || 0) +
                baseOrden / 10000
              : baseOrden,
          };
        });

        const sorted = withLegacyOrder.sort(
          (a, b) => a._sortKey - b._sortKey || Number(a.id) - Number(b.id),
        );

        sorted.forEach((item, idx) => {
          const atril_num = Math.floor(idx / 2) + 1;
          const lado = idx % 2;
          const orden = seatingMatrixToOrder(atril_num, lado);
          result[item.id] = { atril_num, lado, orden };
        });
      }
    });
    return result;
  };

  const applyReorderFromPreview = async () => {
    // Advertir por cada contenedor cuyo 1a cambie con el preview.
    for (const c of displayContainers) {
      const beforeItems = c.validItems || [];
      const afterItems = beforeItems.map((item, idx) => {
        const next = previewMap[item.id];
        if (!next) {
          const pos = getItemMatrixPosition(item, idx);
          return { ...item, atril_num: pos.atril_num, lado: pos.lado };
        }
        return {
          ...item,
          atril_num: next.atril_num,
          lado: next.lado,
          orden: next.orden,
        };
      });
      const afterJefe = getJefeMusicianId(afterItems);
      const ok = await confirmJefeChangeIfNeeded(beforeItems, afterJefe, roster);
      if (!ok) return;
    }

    await withDispositionUpdate(async () => {
      pushHistoryBeforeEdit();
      const updates = [];
      Object.entries(previewMap).forEach(([id, pos]) => {
        updates.push(
          supabase
            .from("seating_contenedores_items")
            .update({
              atril_num: pos.atril_num,
              lado: pos.lado,
              orden: pos.orden,
            })
            .eq("id", id),
        );
      });
      if (updates.length) {
        await Promise.all(updates);
      }
      setShowReorderModal(false);
      setPreviewMap({});
      await refreshAfterContainerChange();
    });
  };

  // Normaliza un contenedor específico: compacta atriles por lado (adelantar)
  const normalizeContainerOnServer = async (containerId) => {
    const { data: items } = await supabase
      .from("seating_contenedores_items")
      .select("*")
      .eq("id_contenedor", containerId);
    if (!items || items.length === 0) return;

    const updates = [];

    const left = items
      .filter((i) => Number(i.lado) === 0)
      .sort(
        (a, b) =>
          (a.atril_num || 0) - (b.atril_num || 0) ||
          Number(a.id) - Number(b.id),
      );
    left.forEach((item, idx) => {
      const atril_num = idx + 1;
      const lado = 0;
      const orden = seatingMatrixToOrder(atril_num, lado);
      updates.push(
        supabase
          .from("seating_contenedores_items")
          .update({ atril_num, orden })
          .eq("id", item.id),
      );
    });

    const right = items
      .filter((i) => Number(i.lado) === 1)
      .sort(
        (a, b) =>
          (a.atril_num || 0) - (b.atril_num || 0) ||
          Number(a.id) - Number(b.id),
      );
    right.forEach((item, idx) => {
      const atril_num = idx + 1;
      const lado = 1;
      const orden = seatingMatrixToOrder(atril_num, lado);
      updates.push(
        supabase
          .from("seating_contenedores_items")
          .update({ atril_num, orden })
          .eq("id", item.id),
      );
    });

    if (updates.length) {
      await Promise.all(updates);
    }
  };

  return (
    <div
      className={`bg-slate-50 p-3 rounded-lg border border-slate-200 animate-in fade-in ${
        fillHeight
          ? "h-full flex flex-col min-h-0 mb-0"
          : "shrink-0 mb-4"
      }`}
    >
      {dialog}
      <ImportSeatingModal isOpen={showImportModal} onClose={() => setShowImportModal(false)} onConfirm={handleImportSeating} currentProgramId={programId} supabase={supabase} />
      {showReorderModal && (
        <div className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl p-4 border border-slate-200 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <IconEdit size={14} /> Reordenar Cuerdas
              </h4>
              <button
                onClick={() => {
                  setShowReorderModal(false);
                  setPreviewMap({});
                }}
                className="text-slate-400 hover:text-slate-700"
              >
                <IconX size={14} />
              </button>
            </div>
            <div className="flex gap-3 mb-3 text-[11px]">
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  className="accent-indigo-600"
                  checked={reorderMode === "adelantar"}
                  onChange={() => {
                    setReorderMode("adelantar");
                    setPreviewMap(buildPreviewForMode("adelantar"));
                  }}
                />
                <span className="font-semibold text-slate-700">
                  Adelantar atriles (respeta Afuera/Adentro)
                </span>
              </label>
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  className="accent-indigo-600"
                  checked={reorderMode === "acomodar"}
                  onChange={() => {
                    setReorderMode("acomodar");
                    setPreviewMap(buildPreviewForMode("acomodar"));
                  }}
                />
                <span className="font-semibold text-slate-700">
                  Acomodar (legacy 0|1,2|3,...)
                </span>
              </label>
            </div>
            <div className="flex-1 overflow-auto border border-slate-200 rounded-md p-2 bg-slate-50">
              {displayContainers.map((c) => {
                const items = c.validItems || [];
                if (!items.length) return null;
                return (
                  <div key={c.id} className="mb-3 bg-white rounded border border-slate-200">
                    <div className="px-2 py-1 border-b border-slate-100 text-[11px] font-bold text-slate-700 flex items-center justify-between">
                      <span>{c.nombre}</span>
                    </div>
                    <div className="p-2 text-[11px] grid grid-cols-4 gap-0">
                      <div className="font-semibold text-slate-500 mb-1 col-span-2 text-center">
                        Antes
                      </div>
                      <div className="font-semibold text-slate-500 mb-1 col-span-2 text-center">
                        Después
                      </div>
                      <div className="text-[10px] font-semibold text-slate-400 text-center border border-slate-200 bg-slate-50">
                        Afuera
                      </div>
                      <div className="text-[10px] font-semibold text-slate-400 text-center border border-slate-200 bg-slate-50">
                        Adentro
                      </div>
                      <div className="text-[10px] font-semibold text-slate-400 text-center border border-slate-200 bg-emerald-50/70">
                        Afuera
                      </div>
                      <div className="text-[10px] font-semibold text-slate-400 text-center border border-slate-200 bg-emerald-50/70">
                        Adentro
                      </div>
                      {(() => {
                        const beforeStands = {};
                        items.forEach((item) => {
                          const a =
                            item.atril_num != null &&
                            !Number.isNaN(Number(item.atril_num))
                              ? Number(item.atril_num)
                              : 1;
                          const l =
                            item.lado != null && !Number.isNaN(Number(item.lado))
                              ? Number(item.lado)
                              : 0;
                          if (!beforeStands[a]) beforeStands[a] = { left: null, right: null };
                          if (l === 0) beforeStands[a].left = item;
                          else if (l === 1) beforeStands[a].right = item;
                        });

                        const afterStands = {};
                        items.forEach((item) => {
                          const next = previewMap[item.id];
                          const a =
                            next && next.atril_num != null
                              ? Number(next.atril_num)
                              : item.atril_num || 1;
                          const l =
                            next && next.lado != null
                              ? Number(next.lado)
                              : Number(item.lado) || 0;
                          if (!afterStands[a]) afterStands[a] = { left: null, right: null };
                          if (l === 0) afterStands[a].left = item;
                          else if (l === 1) afterStands[a].right = item;
                        });

                        const allAtriles = Array.from(
                          new Set([
                            ...Object.keys(beforeStands).map(Number),
                            ...Object.keys(afterStands).map(Number),
                          ]),
                        ).sort((x, y) => x - y);

                        if (allAtriles.length === 0) {
                          return (
                            <div className="col-span-4 text-center text-slate-400 text-[10px] py-2">
                              Sin músicos en este contenedor.
                            </div>
                          );
                        }

                        return allAtriles.map((a) => {
                          const b = beforeStands[a] || { left: null, right: null };
                          const d = afterStands[a] || { left: null, right: null };
                          const cellClass = (itemBefore, itemAfter) => {
                            if (!itemAfter) return "text-slate-400";
                            const prev = previewMap[itemAfter.id];
                            const changed =
                              prev &&
                              (prev.atril_num !== itemAfter.atril_num ||
                                prev.lado !== itemAfter.lado);
                            return changed ? "text-fixed-indigo font-bold" : "text-slate-600";
                          };
                          const vacancyBorder = (item) =>
                            item && isSeatingSlotVacancy(item, roster)
                              ? VACANCY_SEATING_BORDER_CLASS
                              : "border-slate-200";
                            return (
                            <React.Fragment key={`row-${c.id}-${a}`}>
                              {/* Antes afuera */}
                              <div className={`py-0.5 border ${vacancyBorder(b.left)} bg-slate-50 text-center`}>
                                <span className="truncate block">
                                  {b.left
                                    ? appendFuncionGiraTag(
                                        `${b.left.integrantes?.apellido}, ${b.left.integrantes?.nombre}`,
                                        roster.find(
                                          (m) =>
                                            String(m.id) ===
                                            String(b.left.id_musico),
                                        ),
                                      )
                                    : "Vacío"}
                                </span>
                              </div>
                              {/* Antes adentro */}
                              <div className={`py-0.5 border ${vacancyBorder(b.right)} bg-slate-50 text-center`}>
                                <span className="truncate block">
                                  {b.right
                                    ? appendFuncionGiraTag(
                                        `${b.right.integrantes?.apellido}, ${b.right.integrantes?.nombre}`,
                                        roster.find(
                                          (m) =>
                                            String(m.id) ===
                                            String(b.right.id_musico),
                                        ),
                                      )
                                    : "Vacío"}
                                </span>
                              </div>
                              {/* Después afuera */}
                              <div
                                className={`py-0.5 border ${vacancyBorder(d.left)} bg-emerald-50/70 text-center ${cellClass(
                                  b.left,
                                  d.left,
                                )}`}
                              >
                                <span className="truncate block">
                                  {d.left
                                    ? appendFuncionGiraTag(
                                        `${d.left.integrantes?.apellido}, ${d.left.integrantes?.nombre}`,
                                        roster.find(
                                          (m) =>
                                            String(m.id) ===
                                            String(d.left.id_musico),
                                        ),
                                      )
                                    : "Vacío"}
                                </span>
                              </div>
                              {/* Después adentro */}
                              <div
                                className={`py-0.5 border ${vacancyBorder(d.right)} bg-emerald-50/70 text-center ${cellClass(
                                  b.right,
                                  d.right,
                                )}`}
                              >
                                <span className="truncate block">
                                  {d.right
                                    ? appendFuncionGiraTag(
                                        `${d.right.integrantes?.apellido}, ${d.right.integrantes?.nombre}`,
                                        roster.find(
                                          (m) =>
                                            String(m.id) ===
                                            String(d.right.id_musico),
                                        ),
                                      )
                                    : "Vacío"}
                                </span>
                              </div>
                            </React.Fragment>
                          );
                        });
                      })()}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex justify-end gap-2 text-[11px]">
              <button
                onClick={() => {
                  setShowReorderModal(false);
                  setPreviewMap({});
                }}
                className="px-3 py-1 rounded border border-slate-300 text-slate-600 hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button
                onClick={applyReorderFromPreview}
                className="px-3 py-1 rounded bg-indigo-600 text-white font-bold hover:bg-indigo-700"
              >
                Aplicar cambios
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="flex flex-col gap-2 mb-3 shrink-0">
        {(() => {
          const configPills = (
            <div
              className={`flex flex-wrap items-center gap-1.5 ${
                toolbarHostEl ? "justify-end" : ""
              }`}
            >
              {sortedConfigs.map((cfg) => {
                const isActive = String(cfg.id) === String(effectiveConfigId);
                const linkedId = linkedBlockIdOf(cfg);
                const linkedBlock = linkedId != null ? blockLabelFor(linkedId) : null;
                if (
                  renamingConfigId != null &&
                  String(renamingConfigId) === String(cfg.id)
                ) {
                  return (
                    <input
                      key={cfg.id}
                      autoFocus
                      className="rounded-full border border-indigo-300 px-2 py-0.5 text-[11px] font-bold text-indigo-800 outline-none"
                      value={renameDraft}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      onBlur={() => handleRenameConfig(cfg.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRenameConfig(cfg.id);
                        if (e.key === "Escape") setRenamingConfigId(null);
                      }}
                    />
                  );
                }
                return (
                  <button
                    key={cfg.id}
                    type="button"
                    onClick={() => onSelectConfig?.(cfg.id)}
                    onDoubleClick={() => {
                      if (readOnly) return;
                      setRenamingConfigId(cfg.id);
                      setRenameDraft(cfg.nombre || "Cuerdas");
                    }}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold border transition-colors ${
                      isActive
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white text-slate-600 border-slate-300 hover:border-indigo-300 hover:bg-indigo-50"
                    }`}
                    title={
                      linkedBlock
                        ? `Bloque: ${linkedBlock} · Doble clic para renombrar`
                        : "Doble clic para renombrar"
                    }
                  >
                    {cfg.nombre || "Cuerdas"}
                    {linkedBlock && !(cfg.nombre || "").includes(linkedBlock) && (
                      <span
                        className={`ml-1 font-semibold ${
                          isActive ? "text-indigo-100" : "text-slate-400"
                        }`}
                      >
                        ·{linkedBlock}
                      </span>
                    )}
                  </button>
                );
              })}
              {!readOnly && (
                <>
                  <button
                    type="button"
                    disabled={configBusy}
                    onClick={handleCreateConfig}
                    className="rounded-full border border-dashed border-slate-300 px-2 py-1 text-[11px] font-bold text-slate-500 hover:border-indigo-400 hover:text-indigo-700 disabled:opacity-50"
                  >
                    <span className="inline-flex items-center gap-0.5">
                      <IconPlus size={12} /> Config
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={configBusy || effectiveConfigId == null}
                    onClick={handleDuplicateConfig}
                    className="rounded-full border border-slate-300 px-2 py-1 text-[11px] font-bold text-slate-500 hover:border-indigo-400 hover:text-indigo-700 disabled:opacity-50"
                    title="Duplicar config activa (atriles e integrantes)"
                  >
                    <span className="inline-flex items-center gap-0.5">
                      <IconCopy size={12} /> Duplicar
                    </span>
                  </button>
                  {sortedConfigs.length > 1 && (
                    <button
                      type="button"
                      disabled={configBusy || effectiveConfigId == null}
                      onClick={handleDeleteConfig}
                      className="rounded-full border border-rose-200 px-2 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                      title="Eliminar config activa"
                    >
                      <IconTrash size={12} />
                    </button>
                  )}
                </>
              )}
            </div>
          );

          return toolbarHostEl
            ? createPortal(configPills, toolbarHostEl)
            : configPills;
        })()}
        {!toolbarHostEl && (
          <p className="text-[10px] text-slate-400">
            {rosterFilteredByBlock
              ? `Integrantes filtrados por el bloque «${
                  activeBlockName || "activo"
                }» (grupos del repertorio).`
            : sortedConfigs.length <= 1
              ? "Una config compartida. Creá una por bloque cuando necesites atriles distintos."
              : uncoveredBlocks.length > 0
                ? `${uncoveredBlocks.length} bloque(s) sin config propia usan el fallback.`
                : "Cada config alternativa está ligada a un solo bloque (1:1)."}
          </p>
        )}
        {showIndependentConfigOffer && (
          <div className="rounded-lg border border-amber-200 bg-amber-50/80 px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] text-amber-900 leading-snug">
              {rosterFilteredByBlock
                ? `Filtrado por «${activeBlockName || "bloque"}». `
                : ""}
              Disposición compartida
              {activeBlockName ? ` · ${activeBlockName}` : ""}: creá una config
              1:1 para este bloque (copia los atriles).
            </p>
            <button
              type="button"
              disabled={configBusy}
              onClick={handleCreateIndependentForBlock}
              className="shrink-0 rounded border border-amber-400 bg-white px-2.5 py-1 text-[10px] font-bold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
            >
              Config para este bloque
            </button>
          </div>
        )}
        {!showIndependentConfigOffer && toolbarHostEl && rosterFilteredByBlock && (
          <p className="text-[10px] text-slate-400">
            Integrantes filtrados por «{activeBlockName || "bloque activo"}».
          </p>
        )}
        <div className="flex justify-between items-center gap-2 flex-wrap">
          <h3 className="font-bold text-slate-700 flex items-center gap-2 text-sm">
            <IconLayers size={16} /> Disposición de Cuerdas
            {activeConfig?.nombre ? (
              <span className="text-slate-400 font-medium normal-case text-xs">
                · {activeConfig.nombre}
              </span>
            ) : null}
            {isUpdatingDisposition ? (
              <span className="inline-flex items-center gap-1 rounded border border-indigo-200 bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                <IconLoader className="animate-spin" size={12} />
                Actualizando…
              </span>
            ) : null}
          </h3>
          {!readOnly && (
            <div className="flex items-center gap-2 flex-wrap justify-end">
              {hasSeatingSuggestions && (
                <button
                  onClick={() => applySeatingSuggestions()}
                  className="bg-orange-100 border border-orange-300 text-orange-800 px-2 py-1 rounded text-[10px] font-bold hover:bg-orange-200 flex items-center gap-1"
                  title="Aplicar sugerencias de compactación y superposición"
                >
                  <IconBulb size={12} /> Aplicar sugerencias
                </button>
              )}
              <span className="text-[10px] text-slate-400 italic mr-2 hidden sm:inline">
                Arrastra para reordenar · Ctrl+Z deshacer
              </span>
              <button
                type="button"
                disabled={!canUndoCuerdas || isUpdatingDisposition}
                onClick={handleUndoCuerdas}
                title="Deshacer (Ctrl+Z)"
                className="p-1 rounded border border-slate-200 text-slate-500 hover:bg-white hover:text-indigo-700 disabled:opacity-35 disabled:pointer-events-none"
              >
                <IconUndo size={14} />
              </button>
              <button
                type="button"
                disabled={!canRedoCuerdas || isUpdatingDisposition}
                onClick={handleRedoCuerdas}
                title="Rehacer (Ctrl+Y)"
                className="p-1 rounded border border-slate-200 text-slate-500 hover:bg-white hover:text-indigo-700 disabled:opacity-35 disabled:pointer-events-none scale-x-[-1]"
              >
                <IconUndo size={14} />
              </button>
              <button
                onClick={() => {
                  const initialPreview = buildPreviewForMode(reorderMode);
                  setPreviewMap(initialPreview);
                  setShowReorderModal(true);
                }}
                className="bg-white border border-slate-300 text-slate-600 px-2 py-1 rounded text-[10px] font-bold hover:bg-slate-50 flex items-center gap-1"
              >
                <IconEdit size={12} /> Reordenar
              </button>
              <button
                onClick={() => setShowImportModal(true)}
                disabled={isImporting}
                className="bg-white border border-slate-300 text-slate-600 px-2 py-1 rounded text-[10px] font-bold hover:bg-slate-50 flex items-center gap-1 transition-colors disabled:opacity-50"
              >
                {isImporting ? (
                  <IconLoader className="animate-spin" size={12} />
                ) : (
                  <IconDownload size={12} />
                )}{" "}
                Importar
              </button>
              <button
                onClick={createBaseContainers}
                disabled={isCreatingBase}
                className="bg-white border border-indigo-300 text-indigo-700 px-2 py-1 rounded text-[10px] font-bold hover:bg-indigo-50 flex items-center gap-1 transition-colors disabled:opacity-50"
                title="Crea Violín 1, Violín 2, Viola, Cello y Contrabajo"
              >
                {isCreatingBase ? (
                  <IconLoader className="animate-spin" size={12} />
                ) : (
                  <IconLayers size={12} />
                )}{" "}
                Crear cuerdas base
              </button>
              <button
                onClick={createContainer}
                className="bg-indigo-600 text-white px-2 py-1 rounded text-[10px] font-bold hover:bg-indigo-700 flex items-center gap-1"
              >
                <IconPlus size={12} /> Nuevo Grupo
              </button>
            </div>
          )}
        </div>
      </div>
      <div
        className={`relative grid grid-cols-12 gap-3 ${
          fillHeight ? "flex-1 min-h-0" : "h-[350px]"
        } ${isUpdatingDisposition ? "pointer-events-none" : ""}`}
        aria-busy={isUpdatingDisposition}
      >
        {isUpdatingDisposition ? (
          <div className="absolute inset-0 z-20 flex items-start justify-center rounded-lg bg-white/55 pt-8">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-bold text-indigo-700 shadow-sm">
              <IconLoader className="animate-spin" size={14} />
              Actualizando atriles…
            </div>
          </div>
        ) : null}
        {!readOnly && (
          <div className="col-span-2 bg-white border border-slate-200 rounded-lg flex flex-col overflow-hidden shadow-sm min-w-0">
            <div className="px-1.5 py-1 bg-slate-100 border-b border-slate-200 text-[9px] font-bold text-slate-500 uppercase flex justify-between"><span className="truncate">Sin asignar ({available.length})</span></div>
            <div className="overflow-y-auto p-0.5 space-y-0.5 flex-1 select-none">
              {available.map((m) => (
                <div
                  key={m.id}
                  draggable={!readOnly && !isUpdatingDisposition}
                  onDragStart={(e) => handleDragStart(e, "NEW", m.id, null)}
                  onDragEnd={handleDragEnd}
                  className={`text-[9px] px-1 py-0.5 border rounded flex justify-between items-center hover:bg-indigo-50 cursor-grab active:cursor-grabbing ${
                    isVacancyMusician(m)
                      ? `bg-amber-50 ${VACANCY_SEATING_BORDER_CLASS} text-amber-900`
                      : "bg-slate-50 border-slate-100"
                  }`}
                >
                  <div className="truncate pointer-events-none text-slate-700">
                    {appendFuncionGiraTag(
                      `${m.apellido}, ${m.nombre}${
                        m.instrumentos?.instrumento
                          ? ` (${m.instrumentos.instrumento})`
                          : ""
                      }`,
                      m,
                    )}
                  </div>
                </div>
              ))}
              {available.length === 0 && <div className="text-center text-[10px] text-slate-300 italic mt-4">Todos asignados</div>}
            </div>
          </div>
        )}
        <div className={`${readOnly ? "col-span-12" : "col-span-10"} grid grid-cols-2 md:grid-cols-3 gap-3 overflow-y-auto content-start pr-1`}>
          {displayContainers.map((c) => (
            <div
              key={c.id}
              className="bg-white border border-indigo-100 rounded-lg shadow-sm flex flex-col h-fit transition-all duration-200"
            >
              <div className="p-1.5 border-b border-slate-100 flex justify-between items-center bg-indigo-50/30 rounded-t-lg min-h-[32px]">
                {editingId === c.id ? (<div className="flex items-center gap-1 w-full"><input className="w-full text-[10px] border border-indigo-300 rounded px-1 py-0.5 focus:outline-none" value={editName} onChange={(e) => setEditName(e.target.value)} autoFocus /><input type="number" className="w-10 text-[10px] border border-indigo-300 rounded px-1 py-0.5 text-center" value={editCap} onChange={(e) => setEditCap(e.target.value)} /><button onClick={() => saveEditing(c.id)} className="text-green-600"><IconCheck size={12} /></button><button onClick={() => setEditingId(null)} className="text-red-500"><IconX size={12} /></button></div>) : (<><div className="flex items-center gap-1 overflow-hidden"><span className="font-bold text-[10px] text-indigo-900 truncate uppercase tracking-wider" title={c.nombre}>{c.nombre}</span>{(() => { const jefe = getJefeItem(c.validItems || []); if (!jefe) return null; const label = formatJefeDisplayName(jefe); return (<span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-indigo-700 bg-indigo-100 px-1 py-0.5 rounded border border-indigo-200 shrink-0" title={`Jefe de fila: ${label}`}><IconUserCheck size={10} /> Jefe</span>); })()}{c.capacidad && (<span className="text-[9px] text-slate-400 bg-slate-100 px-1 rounded-full border border-slate-200">{c.validItems.length}/{c.capacidad}</span>)}{!jefeMode && (<button onClick={() => startEditing(c)} className="text-slate-400 hover:text-indigo-600 ml-1 p-1"><IconEdit size={12} /></button>)}</div>{!readOnly && !jefeMode && (<div className="flex items-center gap-1">{Object.keys(seatingSuggestionsByContainer[c.id] || {}).length > 0 && (<button onClick={() => applySeatingSuggestions([c.id])} className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 border border-amber-200 text-amber-800 hover:bg-amber-200">Aplicar</button>)}<button onClick={() => deleteContainer(c.id)} className="text-slate-300 hover:text-red-500"><IconTrash size={10} /></button></div>)}{jefeMode && canEditContainer(c.id) && (<span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">Tu contenedor</span>)}</>)}
              </div>
              <div className="p-1 space-y-0.5 min-h-[40px]">
                {(() => {
                  const containerSuggestions = seatingSuggestionsByContainer[c.id] || {};
                  const placements = {};
                  c.validItems.forEach((item, idx) => {
                    const suggestedPos = containerSuggestions[item.id];
                    const basePos = getItemMatrixPosition(item, idx);
                    placements[item.id] = suggestedPos
                      ? { ...suggestedPos }
                      : { ...basePos, suggestionType: null };
                  });

                  const stands = {};
                  c.validItems.forEach((item) => {
                    const a = Number(placements[item.id]?.atril_num ?? 1);
                    const l = Number(placements[item.id]?.lado ?? 0);
                    if (!stands[a]) stands[a] = { left: null, right: null };
                    const payload = {
                      ...item,
                      _suggestionType: placements[item.id]?.suggestionType || null,
                    };
                    if (l === 0) stands[a].left = payload;
                    else if (l === 1) stands[a].right = payload;
                  });
                  const atrilesExistentes = Object.keys(stands)
                    .map((n) => Number(n))
                    .sort((a, b) => a - b);
                  const maxAtril =
                    atrilesExistentes.length > 0
                      ? atrilesExistentes[atrilesExistentes.length - 1]
                      : 0;

                  // Fila fantasma solo visible cuando estamos arrastrando sobre este contenedor
                  const atriles =
                    maxAtril > 0
                      ? dragOverContainerId === c.id
                        ? [...atrilesExistentes, maxAtril + 1]
                        : atrilesExistentes
                      : dragOverContainerId === c.id
                        ? [1]
                        : [];

                  if (atriles.length === 0) {
                    return (
                      <div className="flex items-stretch gap-1 mb-0.5">
                        {[0, 1].map((ladoVal) => (
                          <div
                            key={`empty-1-${ladoVal}`}
                            className="flex-1 min-w-0 px-0.5"
                            onDragOver={(e) =>
                              handleCellDragOver(
                                e,
                                c.id,
                                `empty-1-${ladoVal}`,
                                null,
                              )
                            }
                            onDrop={(e) =>
                              handleDropOnCell(e, c.id, 1, ladoVal)
                            }
                          >
                            <div className="flex items-center justify-center p-1 border border-dashed border-slate-200 text-[10px] text-slate-300 bg-slate-50 rounded">
                              Vacío
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  }

                  return atriles.map((a) => {
                    const row = stands[a] || { left: null, right: null };
                    const { left, right } = row;
                    const renderCell = (item, ladoVal) => {
                      const key = item ? item.id : `empty-${a}-${ladoVal}`;
                      const isVacancy =
                        !!item && isSeatingSlotVacancy(item, roster);
                      const containerEditable = canEditContainer(c.id);
                      const isJefeCell = isJefeSeat(a, ladoVal);
                      const lockedAsJefe =
                        jefeMode &&
                        item &&
                        String(item.id_musico) === String(jefeActorId) &&
                        isJefeCell;
                      const cellDraggable =
                        containerEditable &&
                        !!item &&
                        !lockedAsJefe &&
                        !isUpdatingDisposition;
                      const isDropTarget =
                        dragOverContainerId === c.id && dragOverItemId === key;
                      const dropIntent = isDropTarget ? dragOverIntent : null;
                      return (
                        <div
                          key={key}
                          className={`flex-1 min-w-0 px-0.5`}
                          onDragOver={(e) =>
                            handleCellDragOver(e, c.id, key, item)
                          }
                          onDrop={(e) =>
                            handleDropOnCell(e, c.id, a, ladoVal)
                          }
                        >
                          <div
                            draggable={cellDraggable}
                            onDragStart={(e) =>
                              item &&
                              cellDraggable &&
                              handleDragStart(e, "MOVE", item.id, c.id)
                            }
                            onDragEnd={handleDragEnd}
                            title={(() => {
                              const rosterMusician = roster.find(
                                (m) => String(m.id) === String(item?.id_musico),
                              );
                              return getMusicianTooltip(rosterMusician);
                            })()}
                            className={`relative flex items-center gap-1.5 p-1 border rounded text-[10px] group transition-colors ${
                              dropIntent === "swap"
                                ? "ring-2 ring-indigo-500 ring-offset-1 bg-indigo-50 border-indigo-500"
                                : dropIntent === "insert"
                                  ? "bg-indigo-50/70 border-indigo-300"
                                : dropIntent === "place"
                                  ? "ring-2 ring-indigo-400 ring-offset-1 bg-indigo-50 border-indigo-400"
                                : item?._suggestionType === "provisional"
                                  ? `cursor-grab bg-orange-50 text-orange-900 ${isVacancy ? VACANCY_SEATING_BORDER_CLASS : "border-orange-300"}`
                                : item?._suggestionType === "shift_up_one"
                                  ? `cursor-grab bg-amber-50 text-amber-900 ${isVacancy ? VACANCY_SEATING_BORDER_CLASS : "border-amber-300"}`
                                : item
                                  ? `cursor-grab ${isVacancy ? `bg-amber-50 ${VACANCY_SEATING_BORDER_CLASS} text-amber-900` : "bg-white border-slate-100"}`
                                  : "cursor-default bg-slate-50 border-dashed border-slate-200 text-slate-300"
                            }`}
                          >
                            {dropIntent === "insert" && (
                              <span
                                className="pointer-events-none absolute -top-1 left-0 right-0 z-10 h-0.5 rounded-full bg-indigo-500 shadow-[0_0_0_1px_rgba(99,102,241,0.25)]"
                                aria-hidden
                              />
                            )}
                            {dropIntent === "swap" && (
                              <span className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center gap-0.5 rounded bg-indigo-600/90 px-0.5 text-[8px] font-bold uppercase tracking-wide text-white">
                                <IconExchange size={11} />
                                Intercambiar
                              </span>
                            )}
                            <div className="flex-1 min-w-0 pointer-events-none">
                              <span className="truncate block font-medium">
                                {item
                                  ? appendFuncionGiraTag(
                                      `${item.integrantes?.apellido}, ${item.integrantes?.nombre}`,
                                      roster.find(
                                        (m) =>
                                          String(m.id) === String(item.id_musico),
                                      ),
                                    )
                                  : "Vacío"}
                              </span>
                              {item?._suggestionType === "provisional" && (
                                <span className="truncate block text-[9px] font-semibold text-orange-700">
                                  Provisorio
                                </span>
                              )}
                              {item?._suggestionType === "shift_up_one" && (
                                <span className="truncate block text-[9px] font-semibold text-amber-700">
                                  Sube 1
                                </span>
                              )}
                            </div>
                            {item && !readOnly && (
                              <button
                                onClick={() => removeMusician(item.id)}
                                className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <IconX size={10} />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    };
                    return (
                      <div
                        key={`stand-${c.id}-${a}`}
                        className="flex items-stretch gap-1 mb-0.5"
                      >
                        {renderCell(left, 0)}
                        {renderCell(right, 1)}
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}