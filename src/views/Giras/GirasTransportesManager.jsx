import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  format,
  addDays,
  addHours,
  addMinutes,
} from "date-fns";

import {
  IconTrash,
  IconTruck,
  IconCar,
  IconVan,
  IconPlane,
  IconCalculator,
  IconPlus,
  IconMapPin,
  IconSearch,
  IconX,
  IconClock,
  IconChevronDown,
  IconChevronUp,
  IconEdit,
  IconLoader,
  IconSave,
  IconCheck,
  IconUpload,
  IconDownload,
  IconFileText,
  IconUsers,
  IconAlertTriangle,
  IconBus,
  IconBusGrande,
  IconCheckCircle,
  IconList,
  IconEye,
  IconEyeOff,
  IconUser,
  IconTag,
} from "../../components/ui/Icons";
import { seatingApellido, seatingApellidoNombre } from "../../utils/integranteDisplayName";
import DateInput from "../../components/ui/DateInput";
import TimeInput from "../../components/ui/TimeInput";
import LocationSelectWithCreate from "../../components/forms/LocationSelectWithCreate";
import CnrtExportModal from "./CnrtExportModal";
import ItineraryManagerModal from "./ItineraryManagerModal";
import BoardingManagerModal from "./BoardingManagerModal";
import StopRulesManager from "./StopRulesManager";
import TransportAdmissionModal from "./TransportAdmissionModal";
import DataIntegrityIndicator from "../../components/DataIntegrityIndicator";
import ConfirmModal from "../../components/ui/ConfirmModal";
import TransportShiftScheduleModal from "../../components/giras/transport/TransportShiftScheduleModal";
import TransportSelectionBar, {
  TransportStopTypeTag,
} from "../../components/giras/transport/TransportSelectionBar";
import TransportVehicleIdentity, {
  TransportCornerButton,
} from "../../components/giras/transport/TransportVehicleIdentity";
import ChoferPickerDropdown from "../../components/giras/transport/ChoferPickerDropdown";
import TransportEditForm from "../../components/giras/transport/TransportEditForm";
import CombustibleMontoLinea, {
  CampoConsumoTransporte,
} from "../../components/giras/transport/CombustibleMontoLinea";
import { useCombustibleDeTransportes } from "../../hooks/useCombustibleDeTransportes";
import TransportCardActions from "../../components/giras/transport/TransportCardActions";
import CombinedStopsExportModal from "../../components/giras/transport/CombinedStopsExportModal";
import {
  useLogistics,
  matchesRule,
  normalize,
  isPersonVetoedFromTransport,
} from "../../hooks/useLogistics";
import {
  buildRoadmapExportData,
  generateRoadmapExcel,
  generateRoadmapPdf,
} from "../../utils/roadmapExport";
import {
  buildCombinedStopsExportRows,
  downloadStyledExcel,
  downloadStyledPassengers,
  exportCombinedStops,
  generateStopsOnlyExcel,
  generateStopsOnlyPdf,
} from "../../utils/transportExport";
import {
  CATEGORIAS_TRANSPORTE,
  TRANSPORT_ICON_MAP,
  eventTypeIdForCategoria,
  getTransportEventTypeMeta,
  sortEventsBySchedule,
  getTransportScheduleBounds,
  getChoferDocumentationStatus,
  extractStoragePathFromUrl,
  transportStopRowPaint,
  transportStopTypeDiverges,
} from "../../utils/giraTransportUtils";
import {
  countTransportOccupancySeats,
  formatTransportOccupancyLabel,
  getTransportOccupancyPassengers,
  isInternalTransportCategoria,
} from "../../utils/transportOccupancy";
import {
  personWithViaticosAsResidence,
  viaticosDiffersFromResidencia,
} from "../../utils/integranteDomicilioViaticos";
import {
  countEventosByGiraTransporte,
  deleteGiraTransporteCascade,
} from "../../services/giraService";
import {
  applyTransporteGruposToEventos,
  eventGrupoIdsFromEvent,
  eventPassesEditorialGrupoFilter,
  fetchGiraTransportesGruposMap,
  hasEditorialGrupoFilter,
  setEventoGrupos,
  setGiraTransporteGrupos,
} from "../../services/giraGruposService";
import MultiSelectDropdown from "../../components/ui/MultiSelectDropdown";
import EventGruposAssignModal from "../../components/agenda/EventGruposAssignModal";

import { toast } from "sonner";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";

function formatStopRuleCount(count, inferredCount = 0) {
  if (inferredCount > 0 && count > 0) return `${count} y ${inferredCount} inf.`;
  if (inferredCount > 0) return `${inferredCount} inf.`;
  return String(count);
}

function stopRuleLineClass(count, inferredCount = 0, { mobile = false } = {}) {
  if (count === 0 && inferredCount > 0) {
    return mobile
      ? "bg-sky-100 text-sky-800"
      : "text-sky-800 opacity-100 font-bold bg-sky-100 rounded-sm py-[1px]";
  }
  if (count === 0) {
    return mobile
      ? "bg-amber-100 text-amber-800"
      : "text-amber-800 opacity-100 font-bold bg-amber-100 rounded-sm py-[1px]";
  }
  if (inferredCount > 0) {
    return mobile ? "bg-sky-50 text-sky-800" : "text-sky-800 opacity-90 font-bold";
  }
  return mobile ? "opacity-70" : "opacity-60";
}

function stopBoardChipClass({ total, inferred, alert, direction }) {
  if (total > 0) {
    return direction === "up"
      ? "bg-emerald-100 text-emerald-700 border-emerald-200"
      : "bg-rose-100 text-rose-700 border-rose-200";
  }
  if (inferred > 0) {
    return "bg-sky-100 text-sky-700 border-sky-200";
  }
  if (alert) {
    return "bg-orange-100 text-orange-700 border-orange-300 animate-pulse";
  }
  return "bg-white text-slate-300 border-slate-100 hover:border-slate-300";
}

function summarizeBoardTotals(summary, isMediosPropios) {
  const total = (summary || []).reduce((acc, curr) => acc + (curr.count || 0), 0);
  const inferred = (summary || []).reduce(
    (acc, curr) => acc + (curr.inferredCount || 0),
    0,
  );
  const alert =
    (summary || []).some((s) => s.count === 0 && !(s.inferredCount > 0)) &&
    !isMediosPropios;
  return { total, inferred, alert };
}

function stopBoardHeadcount(total, inferred, alert) {
  if (total > 0 && inferred > 0) return `${total} y ${inferred} inf.`;
  if (total > 0) return total;
  if (inferred > 0) return `${inferred} inf.`;
  if (alert) return null;
  return "+";
}

export default function GirasTransportesManager({
  supabase,
  gira,
  giraGrupos = [],
  filterGrupoIds = [],
  includeGeneralEvents = false,
}) {
  const { confirm, dialog } = useConfirmDialog();
  const {
    summary: rawSummary,
    routeRules,
    admissionRules,
    transportes: transportsList,
    loading: rosterLoading,
    refresh,
    roster,
  } = useLogistics(supabase, gira);

  // --- FILTRO MAESTRO DE PASAJEROS: Solo activos (ni ausentes ni bajas) ---
  const passengerList = useMemo(() => {
    return (rawSummary || []).filter(
      (p) => p.estado_gira !== "ausente" && p.estado_gira !== "baja",
    );
  }, [rawSummary]);

  const [shiftModal, setShiftModal] = useState({
    isOpen: false,
    transportId: null,
    transportName: "",
  });

  const [selectedEventIds, setSelectedEventIds] = useState(new Set());
  const [lastSelectedEventId, setLastSelectedEventId] = useState(null);

  const clearSelection = () => {
    setSelectedEventIds(new Set());
    setLastSelectedEventId(null);
  };

  const handleEventSelectionToggle = (evtId, checked, orderedEvents, withRange) => {
    setSelectedEventIds((prev) => {
      const next = new Set(prev);
      if (!withRange || !lastSelectedEventId) {
        if (checked) next.add(evtId);
        else next.delete(evtId);
        return next;
      }

      const currentIndex = orderedEvents.findIndex((e) => e.id === evtId);
      const anchorIndex = orderedEvents.findIndex((e) => e.id === lastSelectedEventId);
      if (currentIndex === -1 || anchorIndex === -1) {
        if (checked) next.add(evtId);
        else next.delete(evtId);
        return next;
      }

      const start = Math.min(currentIndex, anchorIndex);
      const end = Math.max(currentIndex, anchorIndex);
      orderedEvents.slice(start, end + 1).forEach((e) => {
        if (checked) next.add(e.id);
        else next.delete(e.id);
      });
      return next;
    });
    setLastSelectedEventId(evtId);
  };

  const handleApplyShiftSchedule = async (offset) => {
    if (selectedEventIds.size > 0) {
      const vehicleIds = new Set();
      for (const [tid, evts] of Object.entries(transportEvents || {})) {
        if ((evts || []).some((evt) => selectedEventIds.has(evt.id))) {
          vehicleIds.add(String(tid));
        }
      }
      if (vehicleIds.size > 1) {
        toast.message(
          "Las paradas seleccionadas son de varios vehículos. Mové los horarios de a un vehículo.",
        );
        return;
      }
    }
    const tId = shiftModal.transportId;
    const allTransportEvents = transportEvents[tId] || [];

    const eventsToMove = allTransportEvents.filter((e) =>
      selectedEventIds.size > 0 ? selectedEventIds.has(e.id) : true,
    );

    if (eventsToMove.length === 0) return toast.message("No hay eventos seleccionados");

    setLoading(true);
    try {
      const updatePromises = eventsToMove.map((evt) => {
        const currentFullDate = new Date(
          `${evt.fecha}T${evt.hora_inicio || "00:00:00"}`,
        );

        let newDate = addDays(currentFullDate, offset.days);
        newDate = addHours(newDate, offset.hours);
        newDate = addMinutes(newDate, offset.minutes);

        const patch = {
          fecha: format(newDate, "yyyy-MM-dd"),
          hora_inicio: format(newDate, "HH:mm:ss"),
        };

        // Mantener el desfase de "hora hasta" respecto de "hora desde"
        if (evt.hora_fin) {
          const finFullDate = new Date(
            `${evt.fecha}T${String(evt.hora_fin).length <= 5 ? `${evt.hora_fin}:00` : evt.hora_fin}`,
          );
          if (!Number.isNaN(finFullDate.getTime())) {
            let newFin = addDays(finFullDate, offset.days);
            newFin = addHours(newFin, offset.hours);
            newFin = addMinutes(newFin, offset.minutes);
            patch.hora_fin = format(newFin, "HH:mm:ss");
          }
        }

        return supabase.from("eventos").update(patch).eq("id", evt.id);
      });

      await Promise.all(updatePromises);

      setShiftModal({ isOpen: false, transportId: null, transportName: "" });
      await fetchData();
      refresh();
      clearSelection();
    } catch (error) {
      console.error(error);
      toast.error("Error al mover los horarios");
    } finally {
      setLoading(false);
    }
  };

  const giraId = gira?.id;

  const [updatingFields, setUpdatingFields] = useState(new Set());
  const [successFields, setSuccessFields] = useState(new Set());
  const [errorFields, setErrorFields] = useState(new Set());

  const getInputClass = (id, field) => {
    const key = `${id}-${field}`;
    if (errorFields.has(key)) return "border-rose-500 bg-rose-50 text-rose-900";
    if (successFields.has(key))
      return "border-emerald-500 bg-emerald-50 text-emerald-900";
    if (updatingFields.has(key))
      return "border-amber-500 bg-amber-50 text-amber-900";
    return "border-transparent hover:border-slate-300 focus:border-indigo-500 bg-transparent";
  };
  const [transports, setTransports] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [locationsList, setLocationsList] = useState([]);
  const [regionsList, setRegionsList] = useState([]);
  const [localitiesList, setLocalitiesList] = useState([]);
  const [musiciansList, setMusiciansList] = useState([]);
  const [transportEvents, setTransportEvents] = useState({});
  const gruposCombustible = useMemo(
    () =>
      (transports || []).map((t) => ({
        id: t.id,
        nombre: t.transportes?.nombre || "",
        icon: t.transportes?.icon || "",
        tipoCombustible: t.transportes?.tipo_combustible || null,
        eventos: transportEvents[t.id] || [],
      })),
    [transports, transportEvents],
  );
  const combustibleDeTransportes = useCombustibleDeTransportes(gruposCombustible);
  const [transportGruposMap, setTransportGruposMap] = useState(() => new Map());
  const [gruposAssignTarget, setGruposAssignTarget] = useState(null);
  const hasGiraGrupos = (giraGrupos || []).length > 0;
  const giraGrupoOptions = useMemo(
    () =>
      (giraGrupos || []).map((g) => ({
        value: Number(g.id),
        label: g.nombre,
        color: g.color,
      })),
    [giraGrupos],
  );
  const [paxLocalities, setPaxLocalities] = useState({});
  const [loading, setLoading] = useState(false);
  const [selectionBusy, setSelectionBusy] = useState(false);

  const selectedStops = useMemo(() => {
    const stops = [];
    const transportIds = new Set();
    for (const [tId, events] of Object.entries(transportEvents || {})) {
      for (const evt of events || []) {
        if (!selectedEventIds.has(evt.id)) continue;
        stops.push(evt);
        transportIds.add(String(tId));
      }
    }
    return { stops, transportIds };
  }, [transportEvents, selectedEventIds]);

  const [infoListModal, setInfoListModal] = useState({
    isOpen: false,
    title: "",
    list: [],
    transportId: null,
    allowInternalToggle: false,
    showInternal: false,
  });

  const [admissionModal, setAdmissionModal] = useState({
    isOpen: false,
    transportId: null,
  });

  const [stopsExportModal, setStopsExportModal] = useState({
    isOpen: false,
    transportId: null,
  });

  const InfoListModal = () => {
    if (!infoListModal.isOpen) return null;
    const isValidationMode = !!infoListModal.transportId;
    const transportCategoriaById = Object.fromEntries(
      (transports || []).map((t) => [
        String(t.id),
        String(t.categoria_logistica || "PASAJEROS").toUpperCase(),
      ]),
    );

    const renderContent = () => {
      const grouped = {};
      infoListModal.list.forEach((p) => {
        const locName =
          p.localidades_residencia?.localidad ||
          p._loc_residencia?.localidad ||
          paxLocalities[p.id] ||
          "Sin registro de localidad";
        if (!grouped[locName]) grouped[locName] = [];
        grouped[locName].push(p);
      });

      return (
        <div className="space-y-3">
          {Object.keys(grouped)
            .sort((a, b) => a.localeCompare(b, "es"))
            .map((locName) => (
              <details key={locName} open className="group rounded-lg border border-slate-200 bg-white">
                <summary className="list-none cursor-pointer bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between rounded-t-lg">
                  <span className="truncate">{locName}</span>
                  <span className="flex items-center gap-2 shrink-0">
                    <span className="bg-white px-2 py-0.5 rounded text-slate-500 border text-[10px]">
                      {grouped[locName].length}
                    </span>
                    <IconChevronDown
                      size={14}
                      className="text-slate-400 group-open:hidden"
                    />
                    <IconChevronUp
                      size={14}
                      className="text-slate-400 hidden group-open:block"
                    />
                  </span>
                </summary>
                <ul className="divide-y divide-slate-100">
                  {grouped[locName]
                    .sort((a, b) =>
                      seatingApellidoNombre(a).localeCompare(
                        seatingApellidoNombre(b),
                        "es",
                      ),
                    )
                    .map((p) => {
                      const personTransports = p.logistics?.transports || [];
                      const trData = personTransports.find(
                        (t) => String(t.id) === String(infoListModal.transportId),
                      );
                      const missingUp = isValidationMode && !trData?.subidaId;
                      const missingDown = isValidationMode && !trData?.bajadaId;

                      return (
                        <li
                          key={p.id}
                          className="py-2 px-3 text-sm flex items-start justify-between gap-3 hover:bg-slate-50"
                        >
                          <span className="font-semibold text-slate-700">
                            {seatingApellidoNombre(p)}
                          </span>
                          <div className="flex flex-col items-end gap-1">
                            {personTransports
                              .filter((tr) => {
                                if (isValidationMode || infoListModal.showInternal) {
                                  return true;
                                }
                                const categoria = String(
                                  tr.categoria_logistica ||
                                    transportCategoriaById[String(tr.id)] ||
                                    "PASAJEROS",
                                ).toUpperCase();
                                return categoria !== "INTERNO";
                              })
                              .map((tr, idx) => {
                              const categoria =
                                String(
                                  tr.categoria_logistica ||
                                    transportCategoriaById[String(tr.id)] ||
                                    "PASAJEROS",
                                ).toUpperCase();
                              const chipClass =
                                categoria === "INTERNO"
                                  ? "bg-sky-50 text-sky-700 border-sky-200"
                                  : categoria === "LOGISTICO"
                                    ? "bg-amber-50 text-amber-700 border-amber-200"
                                    : "bg-indigo-50 text-indigo-700 border-indigo-200";
                              return (
                                <span
                                  key={`${p.id}-${tr.id}-${idx}`}
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${chipClass}`}
                                >
                                  <IconBus size={10} />
                                  {tr.nombre}
                                  {tr.detalle ? ` (${tr.detalle})` : ""}
                                </span>
                              );
                            })}
                            {missingUp && (
                              <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-bold">
                                <IconAlertTriangle size={10} /> Falta Subida
                              </span>
                            )}
                            {missingDown && (
                              <span className="inline-flex items-center gap-1 bg-orange-50 text-orange-700 border border-orange-200 px-2 py-0.5 rounded text-[10px] font-bold">
                                <IconAlertTriangle size={10} /> Falta Bajada
                              </span>
                            )}
                          </div>
                        </li>
                      );
                    })}
                </ul>
              </details>
            ))}
        </div>
      );
    };

    return (
      <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[80vh] flex flex-col animate-in zoom-in-95">
          <div className="p-4 border-b flex justify-between items-center bg-slate-50 rounded-t-lg">
            <h3 className="font-bold text-slate-700">{infoListModal.title}</h3>
            <button
              onClick={() =>
                setInfoListModal({ ...infoListModal, isOpen: false })
              }
              className="text-slate-400 hover:text-slate-600"
            >
              <IconX size={20} />
            </button>
          </div>
          {!isValidationMode && infoListModal.allowInternalToggle && (
            <div className="px-4 py-2 border-b bg-white flex justify-end">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!infoListModal.showInternal}
                  onChange={(e) =>
                    setInfoListModal({
                      ...infoListModal,
                      showInternal: e.target.checked,
                    })
                  }
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Mostrar transporte interno
              </label>
            </div>
          )}
          <div className="p-4 overflow-y-auto flex-1 bg-white/50">
            {infoListModal.list.length === 0 ? (
              <p className="text-center text-slate-500 italic">
                La lista está vacía.
              </p>
            ) : (
              renderContent()
            )}
          </div>
          <div className="p-3 border-t bg-slate-50 rounded-b-lg text-right">
            <button
              onClick={() =>
                setInfoListModal({ ...infoListModal, isOpen: false })
              }
              className="px-4 py-2 bg-slate-200 text-slate-700 rounded text-xs font-bold hover:bg-slate-300"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    );
  };

  const [newTransp, setNewTransp] = useState({
    id_transporte: "",
    detalle: "",
    costo: "",
    capacidad: "",
    id_chofer: "",
  });
  const [showAddTransportForm, setShowAddTransportForm] = useState(false);
  const [transportTypeFilter, setTransportTypeFilter] = useState(
    new Set(["PASAJEROS", "LOGISTICO", "INTERNO"]),
  );
  const [combinedStopsModal, setCombinedStopsModal] = useState({
    isOpen: false,
    selectedTransportIds: [],
    exportFormat: "pdf",
  });
  const [activeTransportId, setActiveTransportId] = useState(null);
  const [editingTransportId, setEditingTransportId] = useState(null);

  const [editFormData, setEditFormData] = useState({
    id_transporte: "",
    detalle: "",
    patente: "",
    capacidad: "",
    costo: "",
    categoria_logistica: "PASAJEROS",
    id_chofer: "",
    es_oficial: false,
  });
  const [vehicleDocsModal, setVehicleDocsModal] = useState({
    isOpen: false,
    transportId: null,
    vehicleId: null,
    transportLabel: "",
    currentUrl: "",
  });
  const [vehicleDocUploading, setVehicleDocUploading] = useState(false);
  const [vehicleDocDragging, setVehicleDocDragging] = useState(false);
  const [choferDocsModal, setChoferDocsModal] = useState({
    isOpen: false,
    choferLabel: "",
    link_carnet: "",
    link_dni_img: "",
  });
  const [choferPicker, setChoferPicker] = useState({
    transportId: null,
    search: "",
  });
  const choferPickerRef = useRef(null);
  const [editingEventId, setEditingEventId] = useState(null);
  const [newEvent, setNewEvent] = useState({
    fecha: "",
    hora: "",
    hora_fin: "",
    id_locacion: null,
    descripcion: "",
    id_tipo_evento: String(CATEGORIAS_TRANSPORTE.PASAJEROS),
  });

  const deleteTransportTargetRef = useRef(null);
  const [deleteTransportModal, setDeleteTransportModal] = useState({
    isOpen: false,
    eventCount: 0,
  });

  const [cnrtModal, setCnrtModal] = useState({
    isOpen: false,
    transportId: null,
  });
  const [roadmapModal, setRoadmapModal] = useState({
    isOpen: false,
    transportId: null,
  });
  const [boardingModal, setBoardingModal] = useState({
    isOpen: false,
    transportId: null,
    initialFilter: "all",
  });

  const openBoardingModal = (transportId, { filter = "all" } = {}) => {
    setBoardingModal({
      isOpen: true,
      transportId,
      initialFilter: filter,
    });
  };

  const closeBoardingModal = () => {
    setBoardingModal({
      isOpen: false,
      transportId: null,
      initialFilter: "all",
    });
  };
  const [exportingFirmasTransportId, setExportingFirmasTransportId] =
    useState(null);
  const [activeDetailEventId, setActiveDetailEventId] = useState(null);
  const [itineraryModal, setItineraryModal] = useState({
    isOpen: false,
    transportId: null,
  });
  const [rulesModal, setRulesModal] = useState({
    isOpen: false,
    event: null,
    type: null,
    transportId: null,
  });
  const [passengersModal, setPassengersModal] = useState({
    isOpen: false,
    transportId: null,
  });
  const locationOptions = useMemo(
    () =>
      locationsList.map((l) => {
        const labelText =
          l.ciudad && l.ciudad !== "Sin ciudad"
            ? `${l.nombre} (${l.ciudad})`
            : l.nombre;

        return {
          id: l.id,
          label: labelText,
          subLabel: l.direccion || l.ciudad,
        };
      }),
    [locationsList],
  );
  const choferOptions = useMemo(() => {
    const byId = new Map();
    [...(musiciansList || []), ...(roster || [])].forEach((m) => {
      if (!m?.id) return;
      if (byId.has(String(m.id))) return;
      byId.set(String(m.id), {
        value: String(m.id),
        label: seatingApellidoNombre(m) || `Integrante #${m.id}`,
        dni: m.dni || "",
      });
    });
    return Array.from(byId.values()).sort((a, b) =>
      a.label.localeCompare(b.label, "es"),
    );
  }, [musiciansList, roster]);

  useEffect(() => {
    const onClickOutside = (event) => {
      if (!choferPicker.transportId) return;
      if (
        choferPickerRef.current?.contains(event.target) ||
        event.target.closest(".chofer-picker-portal")
      ) {
        return;
      }
      setChoferPicker({ transportId: null, search: "" });
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [choferPicker.transportId]);

  const coverageStats = useMemo(() => {
    if (!passengerList || passengerList.length === 0)
      return { none: [], single: [], multiple: [], internal: [] };

    const nonInternalTransportIds = new Set(
      (transports || [])
        .filter(
          (t) =>
            String(t.categoria_logistica || "PASAJEROS").toUpperCase() !==
            "INTERNO",
        )
        .map((t) => String(t.id)),
    );
    const internalTransportIds = new Set(
      (transports || [])
        .filter(
          (t) =>
            String(t.categoria_logistica || "PASAJEROS").toUpperCase() ===
            "INTERNO",
        )
        .map((t) => String(t.id)),
    );
    const stats = { none: [], single: [], multiple: [], internal: [] };
    passengerList.forEach((p) => {
      // Nota: El filtro de 'ausente' ya se hizo en el useMemo de passengerList
      const transportsForPax = p.logistics?.transports || [];
      const coveredCount = transportsForPax.filter((t) =>
        nonInternalTransportIds.has(String(t.id)),
      ).length;
      const hasInternal = transportsForPax.some((t) =>
        internalTransportIds.has(String(t.id)),
      );

      if (hasInternal) stats.internal.push(p);

      const count = coveredCount;
      if (count === 0) stats.none.push(p);
      else if (count === 1) stats.single.push(p);
      else stats.multiple.push(p);
    });
    return stats;
  }, [passengerList, transports]);

  const filteredTransports = useMemo(() => {
    if (!transportTypeFilter || transportTypeFilter.size === 0) return [];
    const grupoFilterOn =
      hasGiraGrupos &&
      hasEditorialGrupoFilter(filterGrupoIds, includeGeneralEvents);
    const selectedGrupoSet = new Set(
      (filterGrupoIds || []).map(Number).filter(Number.isFinite),
    );

    const filtered = (transports || []).filter((t) => {
      if (
        !transportTypeFilter.has(
          String(t.categoria_logistica || "PASAJEROS").toUpperCase(),
        )
      ) {
        return false;
      }
      if (!grupoFilterOn) return true;

      const vehicleGrupoIds = transportGruposMap.get(Number(t.id)) || [];
      // Vehículo etiquetado: solo si intersecta los grupos tildados.
      if (vehicleGrupoIds.length > 0) {
        if (selectedGrupoSet.size === 0) return false;
        return vehicleGrupoIds.some((id) => selectedGrupoSet.has(Number(id)));
      }

      const events = transportEvents[t.id] || [];
      // Vehículo general: visible con Actividades Tutti o si alguna parada es del grupo filtrado.
      if (includeGeneralEvents) return true;
      return events.some((evt) =>
        eventPassesEditorialGrupoFilter(evt, filterGrupoIds, false),
      );
    });

    return filtered.sort((a, b) => {
      const aFirst = sortEventsBySchedule(transportEvents[a.id] || [])[0];
      const bFirst = sortEventsBySchedule(transportEvents[b.id] || [])[0];
      if (!aFirst && !bFirst) return 0;
      if (!aFirst) return 1;
      if (!bFirst) return -1;
      return `${aFirst.fecha || ""}${aFirst.hora_inicio || ""}`.localeCompare(
        `${bFirst.fecha || ""}${bFirst.hora_inicio || ""}`,
      );
    });
  }, [
    transports,
    transportTypeFilter,
    transportEvents,
    hasGiraGrupos,
    filterGrupoIds,
    includeGeneralEvents,
    transportGruposMap,
  ]);

  const toggleTransportTypeFilter = (key) => {
    setTransportTypeFilter((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  useEffect(() => {
    if (giraId) fetchData();
  }, [giraId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [catData, locData, regData, cityData, musDataInfo] =
        await Promise.all([
          supabase.from("transportes").select("*").order("nombre"),
          supabase
            .from("locaciones")
            .select("id, nombre, direccion, localidades(localidad)")
            .order("nombre"),
          supabase.from("regiones").select("id, region"),
          supabase
            .from("localidades")
            .select("id, localidad, id_region")
            .order("localidad"),
          supabase
            .from("integrantes")
            .select(
              "id, nombre, apellido, nombre_preferencia, apellido_preferencia, dni, link_carnet, link_dni_img, genero, fecha_nac, nacionalidad, id_localidad, localidades(localidad)",
            ),
        ]);

      setCatalog(catData.data || []);
      setRegionsList(regData.data || []);
      setLocalitiesList(cityData.data || []);
      setMusiciansList(musDataInfo.data || []);
      setPaxLocalities(
        (musDataInfo.data || []).reduce(
          (acc, m) => ({ ...acc, [m.id]: m.localidades?.localidad || "" }),
          {},
        ),
      );
      setLocationsList(
        (locData.data || []).map((l) => ({
          id: l.id,
          nombre: l.nombre,
          direccion: l.direccion,
          ciudad: l.localidades?.localidad || "Sin ciudad",
        })),
      );

      const { data: list } = await supabase
        .from("giras_transportes")
        .select(
          `id, detalle, costo, capacidad_maxima, patente, id_transporte, id_chofer, categoria_logistica, km_internos, km_por_unidad, transportes ( id, nombre, patente, icon, documentacion, es_oficial, km_por_unidad, tipo_combustible ), chofer:integrantes!giras_transportes_id_chofer_fkey ( id, nombre, apellido, nombre_preferencia, apellido_preferencia, dni, link_carnet, link_dni_img )`,
        )
        .eq("id_gira", giraId)
        .order("id");

      setTransports(list || []);

      if (list && list.length > 0) {
        const tIds = list.map((t) => t.id);
        const { data: evts } = await supabase
          .from("eventos")
          .select(
            `id, fecha, hora_inicio, hora_fin, descripcion, id_tipo_evento, visible_agenda, id_gira_transporte, id_locacion, is_deleted, locaciones(id_localidad, nombre, direccion, localidades(id, localidad)), eventos_grupos ( id_grupo, giras_grupos ( id, nombre, color ) )`,
          )
          .in("id_gira_transporte", tIds)
          .eq("is_deleted", false)
          .order("fecha", { ascending: true })
          .order("hora_inicio", { ascending: true });

        const map = {};
        evts?.forEach((e) => {
          if (!map[e.id_gira_transporte]) map[e.id_gira_transporte] = [];
          map[e.id_gira_transporte].push(e);
        });
        setTransportEvents(map);

        const { map: gMap } = await fetchGiraTransportesGruposMap(supabase, tIds);
        setTransportGruposMap(gMap);
        refresh();
      } else {
        setTransportEvents({});
        setTransportGruposMap(new Map());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const openShiftFromSelection = () => {
    if (selectedStops.transportIds.size > 1) {
      toast.message(
        "Las paradas seleccionadas son de varios vehículos. Mové los horarios de a un vehículo.",
      );
      return;
    }
    const tId = [...selectedStops.transportIds][0];
    if (!tId) return;
    const transport = transports.find((row) => String(row.id) === String(tId));
    setShiftModal({
      isOpen: true,
      transportId: transport?.id ?? tId,
      transportName: transport?.detalle || "Transporte",
    });
  };

  const patchStopsLocal = (ids, patch) => {
    const idSet = new Set(ids.map((id) => String(id)));
    setTransportEvents((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(next)) {
        next[key] = (next[key] || []).map((evt) =>
          idSet.has(String(evt.id)) ? { ...evt, ...patch } : evt,
        );
      }
      return next;
    });
  };

  const toggleSelectionVisibility = async () => {
    const ids = selectedStops.stops.map((evt) => evt.id);
    if (!ids.length || selectionBusy) return;
    const allHidden = selectedStops.stops.every(
      (evt) => evt.visible_agenda === false,
    );
    const nextVisible = allHidden;
    setSelectionBusy(true);
    patchStopsLocal(ids, { visible_agenda: nextVisible });
    const { error } = await supabase
      .from("eventos")
      .update({ visible_agenda: nextVisible })
      .in("id", ids);
    setSelectionBusy(false);
    if (error) {
      console.error(error);
      toast.error("No se pudo actualizar la visibilidad");
      fetchData();
      return;
    }
    toast.success(
      nextVisible
        ? "Paradas visibles en la agenda"
        : "Paradas ocultas en la agenda",
    );
  };

  const changeSelectionEventType = async (typeId) => {
    const ids = selectedStops.stops.map((evt) => evt.id);
    if (!ids.length || selectionBusy) return;
    const meta = getTransportEventTypeMeta(typeId);
    setSelectionBusy(true);
    patchStopsLocal(ids, { id_tipo_evento: typeId });
    const { error } = await supabase
      .from("eventos")
      .update({ id_tipo_evento: typeId })
      .in("id", ids);
    setSelectionBusy(false);
    if (error) {
      console.error(error);
      toast.error("No se pudo cambiar el tipo de evento");
      fetchData();
      return;
    }
    toast.success(
      `Tipo actualizado a ${meta?.nombre || "el tipo elegido"} en ${ids.length} parada${ids.length === 1 ? "" : "s"}.`,
    );
  };

  const refreshLocationsList = useCallback(async () => {
    const { data: locData, error } = await supabase
      .from("locaciones")
      .select("id, nombre, direccion, localidades(localidad)")
      .order("nombre");
    if (error) {
      console.error(error);
      return;
    }
    setLocationsList(
      (locData || []).map((l) => ({
        id: l.id,
        nombre: l.nombre,
        direccion: l.direccion,
        ciudad: l.localidades?.localidad || "Sin ciudad",
      })),
    );
  }, [supabase]);

  const handleUpdateEvent = async (eventId, field, value) => {
    const key = `${eventId}-${field}`;

    const newEventsMap = { ...transportEvents };
    for (const tId in newEventsMap) {
      const idx = newEventsMap[tId].findIndex((e) => e.id === eventId);
      if (idx !== -1) {
        newEventsMap[tId][idx] = { ...newEventsMap[tId][idx], [field]: value };
        break;
      }
    }
    setTransportEvents(newEventsMap);

    setUpdatingFields((prev) => new Set(prev).add(key));
    setSuccessFields((prev) => {
      const n = new Set(prev);
      n.delete(key);
      return n;
    });
    setErrorFields((prev) => {
      const n = new Set(prev);
      n.delete(key);
      return n;
    });

    try {
      await supabase
        .from("eventos")
        .update({ [field]: value })
        .eq("id", eventId);

      setSuccessFields((prev) => new Set(prev).add(key));

      setTimeout(() => {
        setSuccessFields((prev) => {
          const n = new Set(prev);
          n.delete(key);
          return n;
        });
      }, 2000);
    } catch (e) {
      console.error(e);
      setErrorFields((prev) => {
        const n = new Set(prev);
        n.delete(key);
        return n;
      });
      fetchData();
    } finally {
      setUpdatingFields((prev) => {
        const n = new Set(prev);
        n.delete(key);
        return n;
      });
    }
  };

  const applyDetailCommand = (eventId, editorId, command) => {
    const el = document.getElementById(editorId);
    if (!el) return;
    el.focus();
    document.execCommand(command, false, null);
    handleUpdateEvent(eventId, "descripcion", el.innerHTML);
  };

  const getEventRulesSummary = (eventId, type, transportId) => {
    if (!routeRules) return [];

    const relevantRules = routeRules.filter((r) => {
      if (String(r.id_transporte_fisico) !== String(transportId)) return false;
      if (type === "up") return String(r.id_evento_subida) === String(eventId);
      if (type === "down")
        return String(r.id_evento_bajada) === String(eventId);
      return false;
    });

    return relevantRules.map((r) => {
      const scopeNorm = normalize(r.alcance);

      // Hop-aware (paridad FIMBA summarizeOfrnStopRules): contar quien matchea
      // *esta* regla en este extremo. No exigir subidaId/bajadaId ganador
      // (primera/última de calculateLogisticsSummary) — si no, hops intermedios
      // y altas multi-leg quedan en 0 hasta un reload manual.
      const actualPassengers = passengerList.filter((p) => {
        if (p?.estado_gira === "ausente" || p?.estado_gira === "baja") {
          return false;
        }
        if (!matchesRule(r, p, localitiesList)) return false;
        const tr = p.logistics?.transports?.find(
          (t) => String(t.id) === String(transportId),
        );
        return Boolean(tr);
      });
      const actualIds = new Set(actualPassengers.map((p) => String(p.id)));
      const count = actualPassengers.length;

      const inferredCount =
        scopeNorm === "localidad"
          ? passengerList.filter((p) => {
              if (actualIds.has(String(p.id))) return false;
              if (!viaticosDiffersFromResidencia(p)) return false;
              const tr = p.logistics?.transports?.find(
                (t) => String(t.id) === String(transportId),
              );
              if (!tr) return false;
              return matchesRule(
                r,
                personWithViaticosAsResidence(p),
                localitiesList,
              );
            }).length
          : 0;

      let label = "";
      const scope = r.alcance;
      if (scope === "General") label = "Todos";
      else if (scope === "Persona") {
        const p = roster?.find((mus) => String(mus.id) === String(r.id_integrante));
        label = p ? seatingApellido(p) : "Individual";
      } else if (scope === "Region") {
        const reg = regionsList.find(
          (x) => String(x.id) === String(r.id_region),
        );
        label = reg ? reg.region : "Región";
      } else if (scope === "Localidad") {
        const loc = localitiesList.find(
          (x) => String(x.id) === String(r.id_localidad),
        );
        label = loc ? loc.localidad : "Loc";
      } else if (scope === "Categoria") {
        label = r.target_ids?.[0] || "Categoría";
      } else if (scope === "Grupo") {
        const gid = r.target_ids?.[0];
        const g = (giraGrupos || []).find((x) => String(x.id) === String(gid));
        label = g?.nombre || "Grupo";
      } else {
        label = scope;
      }

      return { label, count, inferredCount };
    }).sort((a, b) =>
      String(a.label || "").localeCompare(String(b.label || ""), "es", {
        sensitivity: "base",
      }),
    );
  };

  const handleInsertItinerary = async (template, startDate, startTime) => {
    const tId = itineraryModal.transportId;
    if (!tId || !template || !startDate || !startTime) return;

    setLoading(true);
    try {
      const transportRow = transports.find((x) => x.id === tId);
      const defaultTipo = eventTypeIdForCategoria(transportRow?.categoria_logistica);
      const tramos = (template.plantillas_recorridos_tramos || []).sort(
        (a, b) => a.orden - b.orden,
      );
      let currentDateTime = new Date(`${startDate}T${startTime}`);
      const eventsToCreate = [];

      if (tramos.length > 0) {
        const primerTramo = tramos[0];
        eventsToCreate.push({
          fecha: format(currentDateTime, "yyyy-MM-dd"),
          hora: format(currentDateTime, "HH:mm:ss"),
          id_locacion: primerTramo.id_locacion_origen,
          descripcion: primerTramo.nota || "Inicio Recorrido",
          id_tipo_evento: primerTramo.id_tipo_evento || defaultTipo,
          suben: primerTramo.ids_localidades_suben || [],
          subenInd: primerTramo.ids_integrantes_suben || [],

          bajan: [],
          bajanInd: [],
        });
      }

      tramos.forEach((tramo, index) => {
        currentDateTime = addMinutes(
          currentDateTime,
          tramo.duracion_minutos || 60,
        );
        const siguienteTramo = tramos[index + 1];

        eventsToCreate.push({
          fecha: format(currentDateTime, "yyyy-MM-dd"),
          hora: format(currentDateTime, "HH:mm:ss"),
          id_locacion: tramo.id_locacion_destino,
          descripcion: siguienteTramo
            ? siguienteTramo.nota || "Escala"
            : "Fin de Recorrido",
          id_tipo_evento: siguienteTramo
            ? siguienteTramo.id_tipo_evento || defaultTipo
            : defaultTipo,

          bajan: tramo.ids_localidades_bajan || [],
          bajanInd: tramo.ids_integrantes_bajan || [],

          suben: siguienteTramo
            ? siguienteTramo.ids_localidades_suben || []
            : [],
          subenInd: siguienteTramo
            ? siguienteTramo.ids_integrantes_suben || []
            : [],
        });
      });

      for (const evtData of eventsToCreate) {
        const { data: eventDB, error } = await supabase
          .from("eventos")
          .insert([
            {
              id_gira: giraId,
              id_gira_transporte: tId,
              id_locacion: evtData.id_locacion,
              fecha: evtData.fecha,
              hora_inicio: evtData.hora,
              descripcion: evtData.descripcion,
              id_tipo_evento: evtData.id_tipo_evento,
              convocados: [],
            },
          ])
          .select()
          .single();

        if (error) throw error;
        const eventId = eventDB.id;

        if (hasGiraGrupos) {
          const defaultGrupos = transportGruposMap.get(Number(tId)) || [];
          if (defaultGrupos.length > 0) {
            await setEventoGrupos(supabase, eventId, defaultGrupos);
          }
        }

        const routeRulesToInsert = [];

        const addRules = (ids, type, scope) => {
          if (!ids || ids.length === 0) return;
          ids.forEach((id) => {
            const rule = {
              id_gira: giraId,
              id_transporte_fisico: tId,
              alcance: scope,
              [scope === "Localidad" ? "id_localidad" : "id_integrante"]: id,
              prioridad: scope === "Persona" ? 5 : 3,
            };
            if (type === "subida") rule.id_evento_subida = eventId;
            else rule.id_evento_bajada = eventId;
            routeRulesToInsert.push(rule);
          });
        };

        addRules(evtData.suben, "subida", "Localidad");
        addRules(evtData.bajan, "bajada", "Localidad");

        addRules(evtData.subenInd, "subida", "Persona");
        addRules(evtData.bajanInd, "bajada", "Persona");

        if (routeRulesToInsert.length > 0) {
          await supabase
            .from("giras_logistica_rutas")
            .insert(routeRulesToInsert);
        }
      }

      fetchData();
      refresh();
      setItineraryModal({ isOpen: false, transportId: null });
    } catch (e) {
      console.error(e);
      toast.error("Error al insertar itinerario: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTransport = async () => {
    if (!newTransp.id_transporte) return toast.message("Selecciona tipo");
    const catalogRow = catalog.find(
      (c) => String(c.id) === String(newTransp.id_transporte),
    );
    await supabase.from("giras_transportes").insert([
      {
        id_gira: giraId,
        id_transporte: parseInt(newTransp.id_transporte),
        detalle: newTransp.detalle,
        patente: catalogRow?.patente || null,
        costo: parseFloat(newTransp.costo) || 0,
        capacidad_maxima: newTransp.capacidad
          ? parseInt(newTransp.capacidad)
          : null,
        id_chofer: newTransp.id_chofer ? parseInt(newTransp.id_chofer, 10) : null,
      },
    ]);
    setNewTransp({
      id_transporte: "",
      detalle: "",
      costo: "",
      capacidad: "",
      id_chofer: "",
    });
    setShowAddTransportForm(false);
    fetchData();
  };

  const handleToggleCombinedTransport = (transportId, checked) => {
    setCombinedStopsModal((prev) => {
      const current = new Set(prev.selectedTransportIds);
      if (checked) current.add(transportId);
      else current.delete(transportId);
      return { ...prev, selectedTransportIds: Array.from(current) };
    });
  };

  const handleExportCombinedStops = async () => {
    const selectedIds = combinedStopsModal.selectedTransportIds || [];
    if (selectedIds.length < 2) {
      toast.message("Selecciona al menos 2 transportes.");
      return;
    }

    const rows = buildCombinedStopsExportRows({
      selectedTransportIds: selectedIds,
      transports,
      transportEvents,
    });

    if (rows.length === 0) {
      toast.message("No hay paradas para exportar.");
      return;
    }

    await exportCombinedStops({
      rows,
      exportFormat: combinedStopsModal.exportFormat,
      giraId,
    });

    setCombinedStopsModal({ isOpen: false, selectedTransportIds: [], exportFormat: "pdf" });
  };

  const openDeleteTransportModal = async (transportId) => {
    deleteTransportTargetRef.current = transportId;
    const toastId = toast.loading("Preparando confirmación…");
    const n = await countEventosByGiraTransporte(supabase, transportId);
    toast.dismiss(toastId);
    setDeleteTransportModal({ isOpen: true, eventCount: n });
  };

  const closeDeleteTransportModal = () => {
    deleteTransportTargetRef.current = null;
    setDeleteTransportModal({ isOpen: false, eventCount: 0 });
  };

  const handleConfirmDeleteTransport = async () => {
    const tid = deleteTransportTargetRef.current;
    if (!tid) return;
    const toastId = toast.loading("Eliminando transporte…");
    const result = await deleteGiraTransporteCascade(supabase, tid);
    toast.dismiss(toastId);
    closeDeleteTransportModal();
    if (!result.ok) {
      toast.error(
        result.error ||
          "No se pudo eliminar el transporte. Revisa vínculos en la base de datos.",
      );
      return;
    }
    toast.success("Transporte y eventos de traslado eliminados correctamente");
    await fetchData();
    refresh();
  };

  const handleSaveEvent = async (transportId) => {
    if (!newEvent.fecha || !newEvent.hora || !newEvent.id_locacion)
      return toast.message("Fecha, hora y lugar obligatorios");

    setLoading(true);
    try {
      const payload = {
        id_gira: giraId,
        id_gira_transporte: transportId,
        fecha: newEvent.fecha,
        hora_inicio: newEvent.hora,
        hora_fin: newEvent.hora_fin || null,
        id_locacion: newEvent.id_locacion,
        descripcion: newEvent.descripcion || "",
        id_tipo_evento: parseInt(newEvent.id_tipo_evento),
        convocados: [],
      };

      if (String(editingEventId).startsWith("new-")) {
        const { data: created, error } = await supabase
          .from("eventos")
          .insert([payload])
          .select()
          .single();
        if (error) throw error;
        if (hasGiraGrupos && created?.id) {
          const defaultGrupos = transportGruposMap.get(Number(transportId)) || [];
          await setEventoGrupos(supabase, created.id, defaultGrupos);
        }
      } else {
        await supabase.from("eventos").update(payload).eq("id", editingEventId);
      }

      setEditingEventId(null);
      setNewEvent({
        fecha: "",
        hora: "",
        hora_fin: "",
        id_locacion: null,
        descripcion: "",
        id_tipo_evento: String(CATEGORIAS_TRANSPORTE.PASAJEROS),
      });
      await fetchData();
      refresh();
    } catch (e) {
      toast.error("Error al guardar");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveVehicleGrupos = async (transportId, grupoIds) => {
    const ids = (grupoIds || []).map(Number).filter(Number.isFinite);
    const { error } = await setGiraTransporteGrupos(supabase, transportId, ids);
    if (error) {
      toast.error("No se pudieron guardar los grupos del vehículo: " + error.message);
      return;
    }
    setTransportGruposMap((prev) => {
      const next = new Map(prev);
      next.set(Number(transportId), ids);
      return next;
    });
    toast.success("Grupos del vehículo actualizados");
  };

  const handleApplyVehicleGruposToStops = async (transportId) => {
    const events = transportEvents[transportId] || [];
    if (events.length === 0) {
      toast.info("No hay paradas para actualizar.");
      return;
    }
    if (
      !(await confirm({
        title: "Aplicar grupos",
        message: `¿Aplicar los grupos del vehículo a las ${events.length} parada(s)? Se reemplazan las etiquetas actuales de cada parada.`,
        confirmText: "Aplicar",
      }))
    ) {
      return;
    }
    const grupoIds = transportGruposMap.get(Number(transportId)) || [];
    setLoading(true);
    try {
      const { error } = await applyTransporteGruposToEventos(
        supabase,
        events.map((e) => e.id),
        grupoIds,
      );
      if (error) throw error;
      toast.success("Grupos aplicados a las paradas");
      await fetchData();
    } catch (e) {
      toast.error("No se pudieron aplicar los grupos: " + (e?.message || e));
    } finally {
      setLoading(false);
    }
  };

  const startEditEvent = (evt) => {
    setEditingEventId(evt.id || "new");
    setNewEvent({
      fecha: evt.fecha || "",
      hora: evt.hora_inicio || "",
      hora_fin: evt.hora_fin || "",
      id_locacion: evt.id_locacion || null,
      descripcion: evt.descripcion || "",
      id_tipo_evento: evt.id_tipo_evento
        ? evt.id_tipo_evento.toString()
        : String(CATEGORIAS_TRANSPORTE.PASAJEROS),
    });
  };

  const cancelEdit = () => {
    setEditingEventId(null);
    setNewEvent({
      fecha: "",
      hora: "",
      hora_fin: "",
      id_locacion: null,
      descripcion: "",
      id_tipo_evento: String(CATEGORIAS_TRANSPORTE.PASAJEROS),
    });
  };

  const beginNewStopForTransport = (transport) => {
    setEditingEventId(`new-${transport.id}`);
    setNewEvent({
      fecha: gira.fecha_inicio || format(new Date(), "yyyy-MM-dd"),
      hora: "08:00:00",
      hora_fin: "",
      id_locacion: null,
      descripcion: "",
      id_tipo_evento: String(eventTypeIdForCategoria(transport.categoria_logistica)),
    });
  };

  const handleDeleteEvent = async (eventId) => {
    const rulesAffectingUp = (routeRules || []).filter(
      (r) => String(r.id_evento_subida) === String(eventId),
    );
    const rulesAffectingDown = (routeRules || []).filter(
      (r) => String(r.id_evento_bajada) === String(eventId),
    );
    const totalAffected = rulesAffectingUp.length + rulesAffectingDown.length;

    if (totalAffected > 0) {
      const message =
        `⚠️ ADVERTENCIA DE INTEGRIDAD \n\n` +
        `Este evento se usa en ${totalAffected} reglas logísticas (subidas/bajadas).\n` +
        `Si continúas, esas reglas serán DESVINCULADAS automáticamente (se pondrán en blanco) para evitar errores.\n\n` +
        `¿Confirmas borrar el evento y limpiar las reglas asociadas?`;

      if (
        !(await confirm({
          title: "Borrar evento",
          message,
          destructive: true,
          confirmText: "Borrar",
        }))
      )
        return;
    } else {
      if (
        !(await confirm({
          title: "Borrar parada",
          message: "¿Borrar parada?",
          destructive: true,
          confirmText: "Borrar",
        }))
      )
        return;
    }

    try {
      const cleanupPromises = [];

      if (rulesAffectingUp.length > 0) {
        cleanupPromises.push(
          supabase
            .from("giras_logistica_rutas")
            .update({ id_evento_subida: null })
            .eq("id_evento_subida", eventId),
        );
      }
      if (rulesAffectingDown.length > 0) {
        cleanupPromises.push(
          supabase
            .from("giras_logistica_rutas")
            .update({ id_evento_bajada: null })
            .eq("id_evento_bajada", eventId),
        );
      }

      cleanupPromises.push(
        supabase
          .from("giras_logistica_reglas_transportes")
          .update({ id_evento_subida: null })
          .eq("id_evento_subida", eventId),
      );
      cleanupPromises.push(
        supabase
          .from("giras_logistica_reglas_transportes")
          .update({ id_evento_bajada: null })
          .eq("id_evento_bajada", eventId),
      );

      cleanupPromises.push(
        supabase
          .from("giras_logistica_reglas")
          .update({ id_evento_checkin: null })
          .eq("id_evento_checkin", eventId),
      );
      cleanupPromises.push(
        supabase
          .from("giras_logistica_reglas")
          .update({ id_evento_checkout: null })
          .eq("id_evento_checkout", eventId),
      );

      await Promise.all(cleanupPromises);

      const { error } = await supabase.from("eventos").delete().eq("id", eventId);

      if (error) {
        console.error("Error al borrar evento", { eventId, error });
        toast.error(
          "No se pudo borrar la parada. Puede haber vínculos en otras tablas.\n\nDetalle técnico: " +
            (error.message || JSON.stringify(error)),
        );
        return;
      }

      if (editingEventId === eventId) cancelEdit();
      fetchData();
      refresh();
    } catch (err) {
      console.error("Excepción al borrar evento", { eventId, err });
      toast.error(
        "Ocurrió un error inesperado al borrar la parada:\n\n" +
          (err.message || JSON.stringify(err)),
      );
    }
  };

  const handleSaveBoarding = async (personId, subidaId, bajadaId) => {
    if (!personId || !boardingModal.transportId) return;
    try {
      const { data: existingRules } = await supabase
        .from("giras_logistica_rutas")
        .select("id")
        .eq("id_transporte_fisico", boardingModal.transportId)
        .eq("alcance", "Persona")
        .eq("id_integrante", personId);

      const updates = {
        id_evento_subida: subidaId ? parseInt(subidaId) : null,
        id_evento_bajada: bajadaId ? parseInt(bajadaId) : null,
      };

      if (existingRules && existingRules.length > 0) {
        await supabase
          .from("giras_logistica_rutas")
          .update(updates)
          .eq("id", existingRules[0].id);
      } else {
        await supabase.from("giras_logistica_rutas").insert([
          {
            id_gira: giraId,
            id_transporte_fisico: boardingModal.transportId,
            alcance: "Persona",
            id_integrante: personId,
            prioridad: 5,
            ...updates,
          },
        ]);
      }
      await refresh();
    } catch (err) {
      console.error(err);
      toast.error("Error al guardar.");
      throw err;
    }
  };

  const handleDeleteBoardingRule = async (personId) => {
    if (!personId || !boardingModal.transportId) return;
    if (
      !(await confirm({
        title: "Eliminar excepción",
        message:
          "¿Eliminar la excepción personalizada y volver a la regla general?",
        destructive: true,
        confirmText: "Eliminar",
      }))
    )
      return;

    try {
      await supabase
        .from("giras_logistica_rutas")
        .delete()
        .eq("id_transporte_fisico", boardingModal.transportId)
        .eq("alcance", "Persona")
        .eq("id_integrante", personId);

      await refresh();
    } catch (err) {
      console.error(err);
      toast.error("Error al eliminar regla.");
    }
  };

  const handleExportGlobal = async () => {
    const travelingPax = passengerList.filter(
      (p) => p.logistics?.transports?.length > 0,
    );
    await downloadStyledExcel(travelingPax, `Transporte_General_Gira${giraId}.xlsx`);
  };

  const handleExportOnlyStops = async (startId, endId, exportFormat = "pdf") => {
    const tId = stopsExportModal.transportId;
    const tInfo = transports.find((t) => t.id === tId);
    const events = transportEvents[tId] || [];

    const name = tInfo.detalle || tInfo.transportes?.nombre || "Transporte";
    if (exportFormat === "excel") {
      await generateStopsOnlyExcel(name, events, startId, endId);
    } else {
      await generateStopsOnlyPdf(name, events, startId, endId);
    }

    setStopsExportModal({ isOpen: false, transportId: null });
  };

  const handleExportCNRT = async (startId, endId, exportFormat = "pdf") => {
    const currentTransportId = cnrtModal.transportId;
    if (!currentTransportId) return;

    const tInfo = transports.find((t) => t.id === currentTransportId);
    if (!tInfo) return;

    const events = transportEvents[currentTransportId] || [];
    const sortedEvts = [...events].sort((a, b) =>
      (a.fecha + a.hora_inicio).localeCompare(b.fecha + b.hora_inicio),
    );
    const startIndex = sortedEvts.findIndex((e) => String(e.id) === String(startId));
    const endIndex = sortedEvts.findIndex((e) => String(e.id) === String(endId));
    if (startIndex === -1 || endIndex === -1 || startIndex >= endIndex) {
      toast.message("Rango inválido");
      return;
    }

    const transportPassengerIds = Array.isArray(tInfo.pasajeros_ids)
      ? tInfo.pasajeros_ids.map((id) => Number(id))
      : [];
    const tPaxBase =
      transportPassengerIds.length > 0
        ? passengerList.filter((p) => transportPassengerIds.includes(Number(p.id)))
        : passengerList.filter((p) =>
            p.logistics?.transports?.some(
              (t) => String(t.id) === String(currentTransportId),
            ),
          );

    const tPax = tPaxBase.map((p) => {
      const transportData = p.logistics?.transports?.find(
        (t) => String(t.id) === String(currentTransportId),
      );
      const subidaId = transportData?.subidaId ?? startId;
      const bajadaId = transportData?.bajadaId ?? endId;
      return {
        ...p,
        cnrtStops: {
          subidaId,
          bajadaId,
          usedFallback: !transportData?.subidaId || !transportData?.bajadaId,
        },
      };
    });

    const baseName = `CNRT_${tInfo.detalle || tInfo.transportes?.nombre || "Transporte"}`;
    await downloadStyledPassengers(tPax, baseName, exportFormat);

    setCnrtModal({ isOpen: false, transportId: null });
  };

  // INTERNO: misma lista que el chip de butacas (↑ y ↓), no pasajeros_ids ni toda la orquesta.
  const getTransportPassengers = useCallback(
    (transport) =>
      getTransportOccupancyPassengers({
        passengerList,
        transport,
        routeRules,
        localities: localitiesList,
      }),
    [passengerList, routeRules, localitiesList],
  );

  const handleExportCuadroFirmasTransport = async (
    e,
    transport,
    formatOrOptions = "pdf",
  ) => {
    e?.stopPropagation();
    if (!transport?.id || exportingFirmasTransportId) return;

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

    const people = getTransportPassengers(transport)
      .map(toCuadroFirmasPerson)
      .filter(Boolean);

    const fromRoster = (roster || []).find(
      (p) => Number(p.id) === CUADRO_FIRMAS_ENCARGADO_INTEGRANTE_ID,
    );
    const encargado = fromRoster
      ? toCuadroFirmasPerson(fromRoster)
      : await fetchEncargadoCuadroFirmas(supabase);

    if (people.length === 0 && !encargado) {
      toast.error("No hay personas para el cuadro de firmas en este recorrido.");
      return;
    }

    setExportingFirmasTransportId(transport.id);
    try {
      const giraLabel = [
        gira?.nombre_gira || gira?.nomenclador,
        transport.detalle || transport.transportes?.nombre,
      ]
        .filter(Boolean)
        .join("_");
      const exporter =
        format === "docx"
          ? exportDestaquesCuadroFirmasDocx
          : exportDestaquesCuadroFirmasPdf;
      await exporter({
        people,
        encargado,
        giraLabel,
        filePrefix: "Transporte",
        supabase,
        hostDocxFile,
      });
      toast.success("Cuadro de firmas descargado.");
    } catch (err) {
      console.error("Cuadro de firmas (transporte):", err);
      toast.error(err?.message || "No se pudo generar el cuadro de firmas.");
    } finally {
      setExportingFirmasTransportId(null);
    }
  };

  const handleExportRoadmap = async (
    startId,
    endId,
    exportFormat = "pdf",
    options = {},
  ) => {
    const tId = roadmapModal.transportId;
    const tInfo = transports.find((t) => t.id === tId);
    const tPax = passengerList.filter((p) =>
      p.logistics?.transports?.some((t) => String(t.id) === String(tId)),
    );

    const exportData = buildRoadmapExportData({
      events: transportEvents[tId] || [],
      passengers: tPax,
      startId,
      endId,
      alignViaticos: !!options.alignViaticos,
      transportId: tId,
      routeRules: routeRules || [],
    });
    const name = tInfo?.detalle || tInfo?.transportes?.nombre || "Transporte";
    if (exportFormat === "excel") {
      await generateRoadmapExcel(name, exportData, paxLocalities);
    } else {
      await generateRoadmapPdf(name, exportData, paxLocalities);
    }
    setRoadmapModal({ isOpen: false, transportId: null });
  };

  // Marcar automáticamente como ocultos los eventos que sean solo de bajada (sin subidas),
  // pero solo cuando aún no tienen preferencia de visibilidad definida (visible_agenda == null)
  useEffect(() => {
    if (!routeRules || !transportEvents) return;

    Object.entries(transportEvents).forEach(([tId, events]) => {
      events.forEach((evt) => {
        const upsSummary = getEventRulesSummary(evt.id, "up", tId);
        const downsSummary = getEventRulesSummary(evt.id, "down", tId);
        const ups = summarizeBoardTotals(upsSummary, false);
        const downs = summarizeBoardTotals(downsSummary, false);

        // Por defecto: si solo hay bajadas y ninguna subida, y el evento aún no
        // tiene visible_agenda definido (null/undefined), lo marcamos como oculto.
        // Esto respeta cualquier cambio manual posterior (true/false explícito).
        // Las subidas inferidas (loc. viáticos ≠ residencia) también cuentan.
        if (
          ups.total === 0 &&
          ups.inferred === 0 &&
          downs.total > 0 &&
          (evt.visible_agenda === null || typeof evt.visible_agenda === "undefined")
        ) {
          handleUpdateEvent(evt.id, "visible_agenda", false);
        }
      });
    });
  }, [transportEvents, routeRules]);

  const startEditingTransport = (e, t) => {
    e.stopPropagation();
    setEditingTransportId(t.id);
    const catRaw = String(t.categoria_logistica || "PASAJEROS").toUpperCase();
    const categoria_logistica = ["LOGISTICO", "INTERNO", "PASAJEROS"].includes(
      catRaw,
    )
      ? catRaw
      : "PASAJEROS";
    setEditFormData({
      id_transporte: t.id_transporte ? String(t.id_transporte) : "",
      detalle: t.detalle || "",
      patente: String(t.patente || t.transportes?.patente || "").trim(),
      capacidad: t.capacidad_maxima || "",
      costo: t.costo || "",
      km_internos: t.km_internos ?? 0,
      km_por_unidad: t.km_por_unidad ?? "",
      categoria_logistica,
      id_chofer: t.id_chofer ? String(t.id_chofer) : "",
      es_oficial: t.transportes?.es_oficial === true,
    });
  };

  const cancelEditingTransport = (e) => {
    if (e) e.stopPropagation();
    setEditingTransportId(null);
  };

  const saveTransportChanges = async (e) => {
    e.stopPropagation();
    if (!editingTransportId) return;

    setLoading(true);
    const toastId = toast.loading("Guardando cambios...");

    try {
      const targetEventType = eventTypeIdForCategoria(
        editFormData.categoria_logistica,
      );
      const typeName =
        editFormData.categoria_logistica === "LOGISTICO"
          ? "Solo logístico"
          : editFormData.categoria_logistica === "INTERNO"
            ? "Traslado interno"
            : "De pasajeros";

      const patenteValue = String(editFormData.patente || "").trim() || null;
      const { error: transportError } = await supabase
        .from("giras_transportes")
        .update({
          id_transporte: editFormData.id_transporte
            ? parseInt(editFormData.id_transporte, 10)
            : null,
          detalle: editFormData.detalle,
          patente: patenteValue,
          capacidad_maxima: editFormData.capacidad
            ? parseInt(editFormData.capacidad, 10)
            : null,
          costo: parseFloat(editFormData.costo) || 0,
          km_internos: (() => {
            const n = Number(String(editFormData.km_internos ?? 0).replace(",", "."));
            return Number.isFinite(n) && n > 0 ? Math.round(n * 10) / 10 : 0;
          })(),
          km_por_unidad: (() => {
            const raw = String(editFormData.km_por_unidad ?? "").trim();
            if (!raw) return null;
            const n = Number(raw.replace(",", "."));
            return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
          })(),
          categoria_logistica: editFormData.categoria_logistica,
          id_chofer: editFormData.id_chofer
            ? parseInt(editFormData.id_chofer, 10)
            : null,
        })
        .eq("id", editingTransportId);

      if (transportError) throw transportError;

      const catalogVehicleId = editFormData.id_transporte
        ? parseInt(editFormData.id_transporte, 10)
        : null;
      if (catalogVehicleId) {
        const { error: oficialError } = await supabase
          .from("transportes")
          .update({ es_oficial: !!editFormData.es_oficial })
          .eq("id", catalogVehicleId);
        if (oficialError) throw oficialError;
      }

      const { error: eventsError, count } = await supabase
        .from("eventos")
        .update({ id_tipo_evento: targetEventType })
        .eq("id_gira_transporte", editingTransportId)
        .select("id", { count: "exact" });

      if (eventsError) throw eventsError;

      setEditingTransportId(null);
      await fetchData();
      setLoading(false);

      toast.success(
        <div className="flex flex-col gap-1">
          <span>Transporte actualizado.</span>
          <span className="text-xs opacity-90">
            Se actualizaron {count || 0} paradas al tipo <b>{typeName}</b>
          </span>
        </div>,
        { id: toastId },
      );
    } catch (error) {
      setLoading(false);
      toast.error("Error al actualizar transporte", { id: toastId });
    }
  };

  const openVehicleDocsModal = (transport) => {
    setVehicleDocsModal({
      isOpen: true,
      transportId: transport.id,
      vehicleId: transport.transportes?.id || transport.id_transporte || null,
      transportLabel: transport.detalle || transport.transportes?.nombre || "Transporte",
      currentUrl: transport.transportes?.documentacion || "",
    });
  };

  const openChoferDocsModal = (transport) => {
    const chofer = transport?.chofer;
    if (!transport?.id_chofer || !chofer) return;
    setChoferDocsModal({
      isOpen: true,
      choferLabel:
        seatingApellidoNombre(chofer) ||
        `Chofer #${transport.id_chofer}`,
      link_carnet: chofer.link_carnet || "",
      link_dni_img: chofer.link_dni_img || "",
    });
  };

  const closeChoferDocsModal = () => {
    setChoferDocsModal({
      isOpen: false,
      choferLabel: "",
      link_carnet: "",
      link_dni_img: "",
    });
  };

  const closeVehicleDocsModal = () => {
    if (vehicleDocUploading) return;
    setVehicleDocsModal({
      isOpen: false,
      transportId: null,
      vehicleId: null,
      transportLabel: "",
      currentUrl: "",
    });
  };

  const updateVehicleDocumentationUrl = async (vehicleId, nextUrl) => {
    if (!vehicleId) return;
    const { error } = await supabase
      .from("transportes")
      .update({ documentacion: nextUrl || null })
      .eq("id", vehicleId);
    if (error) throw error;
  };

  const deleteVehicleDocFile = async (url) => {
    const parsed = extractStoragePathFromUrl(url);
    if (!parsed) return;
    await supabase.storage.from(parsed.bucket).remove([parsed.path]);
  };

  const uploadVehicleDocumentation = async (file) => {
    if (!file || !vehicleDocsModal.vehicleId) return;
    setVehicleDocUploading(true);
    const oldUrl = vehicleDocsModal.currentUrl || "";
    try {
      if (oldUrl) {
        await deleteVehicleDocFile(oldUrl);
      }
      const ext = /\.([a-zA-Z0-9]{1,10})$/.exec(file.name || "")?.[1] || "pdf";
      const fileName = `transport_${vehicleDocsModal.vehicleId}_doc_${Date.now()}.${ext.toLowerCase()}`;
      const filePath = `docs/${fileName}`;
      const { error: uploadError } = await supabase.storage
        .from("musician-docs")
        .upload(filePath, file, { upsert: false, contentType: file.type || "application/pdf" });
      if (uploadError) throw uploadError;
      const {
        data: { publicUrl },
      } = supabase.storage.from("musician-docs").getPublicUrl(filePath);
      await updateVehicleDocumentationUrl(vehicleDocsModal.vehicleId, publicUrl);
      setVehicleDocsModal((prev) => ({ ...prev, currentUrl: publicUrl }));
      await fetchData();
      toast.success("Documentación del vehículo guardada");
    } catch (error) {
      console.error(error);
      toast.error("No se pudo guardar la documentación del vehículo");
    } finally {
      setVehicleDocUploading(false);
    }
  };

  const pasteVehicleDocumentation = async () => {
    try {
      const clipboardItems = await navigator.clipboard.read();
      for (const item of clipboardItems) {
        for (const type of item.types) {
          if (type.startsWith("image/") || type === "application/pdf") {
            const blob = await item.getType(type);
            const ext = type === "application/pdf" ? "pdf" : "png";
            const file = new File([blob], `vehiculo_doc.${ext}`, { type });
            await uploadVehicleDocumentation(file);
            return;
          }
        }
      }
      toast.error("No hay imagen ni PDF en el portapapeles");
    } catch (error) {
      console.error(error);
      toast.error("No se pudo leer el portapapeles");
    }
  };

  const clearVehicleDocumentation = async () => {
    if (!vehicleDocsModal.vehicleId) return;
    setVehicleDocUploading(true);
    try {
      if (vehicleDocsModal.currentUrl) {
        await deleteVehicleDocFile(vehicleDocsModal.currentUrl);
      }
      await updateVehicleDocumentationUrl(vehicleDocsModal.vehicleId, "");
      setVehicleDocsModal((prev) => ({ ...prev, currentUrl: "" }));
      await fetchData();
      toast.success("Documentación eliminada");
    } catch (error) {
      console.error(error);
      toast.error("No se pudo eliminar la documentación");
    } finally {
      setVehicleDocUploading(false);
    }
  };

  const handleVehicleDocDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setVehicleDocDragging(true);
    } else if (e.type === "dragleave") {
      setVehicleDocDragging(false);
    }
  };

  const handleVehicleDocDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setVehicleDocDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) uploadVehicleDocumentation(file);
  };

  const handleAssignChofer = async (transport, choferIdRaw) => {
    const choferId = choferIdRaw ? parseInt(choferIdRaw, 10) : null;
    try {
      const { error } = await supabase
        .from("giras_transportes")
        .update({ id_chofer: choferId })
        .eq("id", transport.id);
      if (error) throw error;

      if (choferId) {
        const { data: existingAdmission, error: admFetchError } = await supabase
          .from("giras_logistica_admision")
          .select("id, tipo")
          .eq("id_gira", giraId)
          .eq("id_transporte_fisico", transport.id)
          .eq("alcance", "Persona")
          .eq("id_integrante", choferId);
        if (admFetchError) throw admFetchError;

        const rows = existingAdmission || [];
        if (rows.length === 0) {
          const { error: admInsertError } = await supabase
            .from("giras_logistica_admision")
            .insert([
              {
                id_gira: giraId,
                id_transporte_fisico: transport.id,
                alcance: "Persona",
                tipo: "INCLUSION",
                prioridad: 5,
                id_integrante: choferId,
                id_region: null,
                id_localidad: null,
                target_ids: [],
              },
            ]);
          if (admInsertError) throw admInsertError;
        } else {
          const hasOnlyInclusions = rows.every(
            (r) => !r.tipo || String(r.tipo).toUpperCase() === "INCLUSION",
          );
          if (!hasOnlyInclusions) {
            const ids = rows.map((r) => r.id).filter(Boolean);
            if (ids.length > 0) {
              const { error: admUpdateError } = await supabase
                .from("giras_logistica_admision")
                .update({ tipo: "INCLUSION", prioridad: 5 })
                .in("id", ids);
              if (admUpdateError) throw admUpdateError;
            }
          }
        }
      }

      const choferObj =
        choferId == null
          ? null
          : (musiciansList || []).find((m) => Number(m.id) === Number(choferId)) ||
            null;

      setTransports((prev) =>
        prev.map((row) =>
          row.id === transport.id
            ? {
                ...row,
                id_chofer: choferId,
                chofer: choferObj
                  ? {
                      id: choferObj.id,
                      nombre: choferObj.nombre,
                      apellido: choferObj.apellido,
                      dni: choferObj.dni,
                      link_carnet: choferObj.link_carnet || "",
                      link_dni_img: choferObj.link_dni_img || "",
                    }
                  : null,
              }
            : row,
        ),
      );
      setChoferPicker({ transportId: null, search: "" });
      toast.success(choferId ? "Chofer asignado" : "Chofer removido");
      await refresh();
    } catch (err) {
      console.error(err);
      toast.error("No se pudo guardar el chofer");
    }
  };

  const shiftSourceEvents = transportEvents[shiftModal.transportId] || [];
  const shiftTargetEvents =
    selectedEventIds.size > 0
      ? shiftSourceEvents.filter((evt) => selectedEventIds.has(evt.id))
      : shiftSourceEvents;
  const shiftIsPartial =
    selectedEventIds.size > 0 &&
    shiftTargetEvents.length !== shiftSourceEvents.length;
  const shiftApplyLabel = shiftIsPartial
    ? `Aplicar a ${shiftTargetEvents.length} parada${shiftTargetEvents.length === 1 ? "" : "s"}`
    : "Aplicar a todos";
  const selectionAllHidden =
    selectedStops.stops.length > 0 &&
    selectedStops.stops.every((evt) => evt.visible_agenda === false);
  const selectionTypeIds = new Set(
    selectedStops.stops.map((evt) => Number(evt.id_tipo_evento)),
  );

  return (
    <div className={`h-full overflow-y-auto p-3 sm:p-4 bg-white rounded-lg shadow-sm border border-slate-200 max-w-6xl mx-auto ${selectedStops.stops.length > 0 ? "pb-24" : ""}`}>
      {dialog}
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-bold text-slate-700 flex items-center gap-2">
          <IconTruck className="text-indigo-600" /> Gestión de Transportes
        </h3>
      </div>

      <div className="mb-4 grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 w-full">
        <div
          onClick={() =>
            setInfoListModal({
              isOpen: true,
              title: "Pasajeros Asignados",
              list: coverageStats.single,
              allowInternalToggle: true,
              showInternal: false,
            })
          }
          className="bg-emerald-50 border border-emerald-100 p-3 sm:p-4 rounded-xl sm:rounded-2xl flex items-center gap-2.5 sm:gap-3 shadow-sm cursor-pointer hover:bg-emerald-100 hover:border-emerald-200 transition-all group min-w-0"
        >
          <div className="p-2 sm:p-2.5 bg-emerald-100 rounded-xl text-emerald-600 shrink-0">
            <IconCheckCircle size={20} />
          </div>
          <div className="min-w-0">
            <div className="text-lg sm:text-xl font-black text-emerald-700 leading-none">
              {coverageStats.single.length}
            </div>
            <div className="text-[9px] sm:text-[10px] text-emerald-600 font-bold uppercase tracking-tight mt-1 leading-tight">
              Asignados
            </div>
          </div>
        </div>

        <div
          onClick={() =>
            setInfoListModal({
              isOpen: true,
              title: "Pasajeros en Múltiples Transportes",
              list: coverageStats.multiple,
              allowInternalToggle: true,
              showInternal: false,
            })
          }
          className="bg-amber-50 border border-amber-100 p-3 sm:p-4 rounded-xl sm:rounded-2xl flex items-center gap-2.5 sm:gap-3 shadow-sm cursor-pointer hover:bg-amber-100 hover:border-amber-200 transition-all group min-w-0"
        >
          <div className="p-2 sm:p-2.5 bg-amber-100 rounded-xl text-amber-600 shrink-0 group-hover:scale-110 transition-transform">
            <IconTruck size={20} />
          </div>
          <div className="min-w-0">
            <div className="text-lg sm:text-xl font-black text-amber-700 leading-none">
              {coverageStats.multiple.length}
            </div>
            <div className="text-[9px] sm:text-[10px] text-amber-600 font-bold uppercase tracking-tight mt-1 leading-tight underline decoration-dashed underline-offset-4">
              <span className="sm:hidden">Multi transp.</span>
              <span className="hidden sm:inline">Más de un Transporte</span>
            </div>
          </div>
        </div>

        <div
          onClick={() =>
            setInfoListModal({
              isOpen: true,
              title: "Lista de Espera (Sin Transporte)",
              list: coverageStats.none,
              allowInternalToggle: true,
              showInternal: false,
            })
          }
          className="bg-rose-50 border border-rose-100 p-3 sm:p-4 rounded-xl sm:rounded-2xl flex items-center gap-2.5 sm:gap-3 shadow-sm cursor-pointer hover:bg-rose-100 hover:border-rose-200 transition-all group min-w-0"
        >
          <div className="p-2 sm:p-2.5 bg-rose-100 rounded-xl text-rose-600 shrink-0 group-hover:animate-bounce">
            <IconAlertTriangle size={20} />
          </div>
          <div className="min-w-0">
            <div className="text-lg sm:text-xl font-black text-rose-700 leading-none">
              {coverageStats.none.length}
            </div>
            <div className="text-[9px] sm:text-[10px] text-rose-600 font-bold uppercase tracking-tight mt-1 leading-tight underline decoration-dashed underline-offset-4">
              Sin Transporte
            </div>
          </div>
        </div>

        <div
          onClick={() =>
            setInfoListModal({
              isOpen: true,
              title: "Pasajeros en Traslado Interno",
              list: coverageStats.internal,
              allowInternalToggle: false,
              showInternal: true,
            })
          }
          className="bg-sky-50 border border-sky-100 p-3 sm:p-4 rounded-xl sm:rounded-2xl flex items-center gap-2.5 sm:gap-3 shadow-sm cursor-pointer hover:bg-sky-100 hover:border-sky-200 transition-all group min-w-0"
        >
          <div className="p-2 sm:p-2.5 bg-sky-100 rounded-xl text-sky-600 shrink-0 group-hover:scale-110 transition-transform">
            <IconBus size={20} />
          </div>
          <div className="min-w-0">
            <div className="text-lg sm:text-xl font-black text-sky-700 leading-none">
              {coverageStats.internal.length}
            </div>
            <div className="text-[9px] sm:text-[10px] text-sky-600 font-bold uppercase tracking-tight mt-1 leading-tight underline decoration-dashed underline-offset-4">
              <span className="sm:hidden">Interno</span>
              <span className="hidden sm:inline">Traslado Interno</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-4 border-b pb-3">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2">
          <button
            onClick={() => setShowAddTransportForm((v) => !v)}
            className="flex items-center justify-center gap-2 px-3 py-2 sm:py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-bold transition-colors shadow-sm"
          >
            <IconPlus size={14} /> Transporte
          </button>
          <button
            onClick={handleExportGlobal}
            className="flex items-center justify-center gap-2 px-3 py-2 sm:py-1.5 bg-green-600 hover:bg-green-700 text-white rounded text-xs font-bold transition-colors shadow-sm"
          >
            <IconDownload size={14} /> Excel General
          </button>
          <button
            onClick={() =>
              setItineraryModal({ isOpen: true, transportId: null })
            }
            className="flex items-center justify-center gap-2 px-3 py-2 sm:py-1.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded text-xs font-bold hover:bg-indigo-100"
          >
            <IconMapPin size={14} /> Gestor de Itinerarios
          </button>
          <button
            onClick={() =>
              setCombinedStopsModal({
                isOpen: true,
                selectedTransportIds: [],
                exportFormat: "pdf",
              })
            }
            className="flex items-center justify-center gap-2 px-3 py-2 sm:py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-xs font-bold hover:bg-emerald-100"
          >
            <IconList size={14} /> Paradas Combinadas
          </button>
          <DataIntegrityIndicator passengers={passengerList} />
          <div className="w-full sm:w-auto sm:ml-auto flex bg-slate-50 p-0.5 rounded-lg border border-slate-200 min-w-fit">
            {[
              { key: "PASAJEROS", label: "Pasajeros", activeColor: "text-fixed-indigo-600" },
              { key: "LOGISTICO", label: "Logistico", activeColor: "text-amber-600" },
              { key: "INTERNO", label: "Interno", activeColor: "text-sky-600" },
            ].map((opt, idx) => {
              const isActive = transportTypeFilter.has(opt.key);
              return (
                <React.Fragment key={opt.key}>
                  {idx > 0 && <div className="w-px bg-slate-200 my-1"></div>}
                  <button
                    type="button"
                    onClick={() => toggleTransportTypeFilter(opt.key)}
                    className={`flex-1 sm:flex-none px-2.5 py-1.5 sm:py-1 rounded text-[11px] font-bold transition-all ${
                      isActive
                        ? `bg-white shadow-sm border border-slate-100 ${opt.activeColor}`
                        : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    {opt.label}
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {showAddTransportForm && (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex gap-2 mb-6 items-end bg-slate-50 p-3 rounded-lg border border-slate-200">
        <div className="lg:w-1/4">
          <label className="text-[10px] font-bold text-slate-500">TIPO</label>
          <select
            className="w-full text-xs border p-2 rounded"
            value={newTransp.id_transporte}
            onChange={(e) =>
              setNewTransp({ ...newTransp, id_transporte: e.target.value })
            }
          >
            <option value="">Seleccionar...</option>
            {catalog.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
                {c.es_oficial ? " ★" : ""}
                {c.patente ? ` (${c.patente})` : ""}
              </option>
            ))}
          </select>
        </div>
        <div className="lg:flex-1">
          <label className="text-[10px] font-bold text-slate-500">
            DETALLE
          </label>
          <input
            type="text"
            className="w-full text-xs border p-2 rounded"
            placeholder="Ej: Interno 404"
            value={newTransp.detalle}
            onChange={(e) =>
              setNewTransp({ ...newTransp, detalle: e.target.value })
            }
          />
        </div>
        <div className="sm:w-28">
          <label className="text-[10px] font-bold text-slate-500">
            CAPACIDAD
          </label>
          <input
            type="number"
            min="0"
            className="w-full text-xs border p-2 rounded"
            placeholder="Opcional"
            value={newTransp.capacidad}
            onChange={(e) =>
              setNewTransp({ ...newTransp, capacidad: e.target.value })
            }
          />
        </div>
        <div className="sm:col-span-2 lg:col-span-1 lg:min-w-[220px]">
          <label className="text-[10px] font-bold text-slate-500">CHOFER</label>
          <select
            className="w-full text-xs border p-2 rounded"
            value={newTransp.id_chofer}
            onChange={(e) =>
              setNewTransp({ ...newTransp, id_chofer: e.target.value })
            }
          >
            <option value="">Sin chofer</option>
            {choferOptions.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label} {c.dni ? `(${c.dni})` : ""}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={handleAddTransport}
          className="sm:col-span-2 lg:col-span-1 bg-indigo-600 text-white p-2 rounded hover:bg-indigo-700 flex items-center justify-center min-h-[34px]"
        >
          <IconPlus size={18} />
        </button>
      </div>
      )}

      <div className="space-y-4">
        {filteredTransports.map((t) => {
          const isExpanded = activeTransportId === t.id;
          const myEventsAll = transportEvents[t.id] || [];
          const myEvents =
            hasGiraGrupos &&
            hasEditorialGrupoFilter(filterGrupoIds, includeGeneralEvents)
              ? myEventsAll.filter((evt) =>
                  eventPassesEditorialGrupoFilter(
                    evt,
                    filterGrupoIds,
                    includeGeneralEvents,
                  ),
                )
              : myEventsAll;
          const vehicleGrupoIds = transportGruposMap.get(Number(t.id)) || [];
          const isMediosPropios = String(t.id_transporte) === "9";

          const admittedPax = passengerList.filter((p) =>
            p.logistics?.transports?.some(
              (tr) => String(tr.id) === String(t.id),
            ),
          );
          const tPax = getTransportPassengers(t);
          const { people: tPassengerCount, instruments: tInstrumentSeats, butacas: totalOccupied } =
            countTransportOccupancySeats(tPax);
          const maxCap = t.capacidad_maxima || 0;

          const isOverbooked = maxCap > 0 && totalOccupied > maxCap;
          const occupancyColor = isOverbooked
            ? "text-rose-600 bg-rose-50 border-rose-200"
            : "text-indigo-600 bg-indigo-50 border-indigo-100";

          const routeRulesForTransport = (routeRules || []).filter(
            (r) => String(r.id_transporte_fisico) === String(t.id),
          );

          // 1) Pasajeros admitidos al transporte pero con faltantes de subbida/bajada
          const incompletePaxFromRoutes = admittedPax.filter((p) => {
            const tr = p.logistics?.transports?.find(
              (x) => String(x.id) === String(t.id),
            );
            return tr && (!tr.subidaId || !tr.bajadaId);
          });

          // 2) Pasajeros NO admitidos (el transporte no aparece en logistics),
          // pero que ESPECÍFICAMENTE tienen reglas de subida+bajada para este transporte
          // (localidad / persona / región / etc. según alcance de las reglas).
          const missingAdmissionPax = passengerList.filter((p) => {
            if (
              isPersonVetoedFromTransport(
                p,
                t.id,
                admissionRules,
                localitiesList,
              )
            ) {
              return false;
            }

            const tr = p.logistics?.transports?.find(
              (x) => String(x.id) === String(t.id),
            );
            if (tr) return false; // ya está admitido: pertenece al caso (1)

            const hasUp = routeRulesForTransport.some(
              (r) => r.id_evento_subida && matchesRule(r, p, localitiesList),
            );
            const hasDown = routeRulesForTransport.some(
              (r) => r.id_evento_bajada && matchesRule(r, p, localitiesList),
            );
            return hasUp && hasDown;
          });

          // Unificar sin duplicados por id
          const incompletePax = (() => {
            const map = new Map();
            [...incompletePaxFromRoutes, ...missingAdmissionPax].forEach((p) =>
              map.set(p.id, p),
            );
            return Array.from(map.values());
          })();

          const isEditing = editingTransportId === t.id;
          const transportIconName = t.transportes?.icon || "IconBus";
          const TransportIcon = TRANSPORT_ICON_MAP[transportIconName] || IconBus;
          const categoria = String(t.categoria_logistica || "PASAJEROS").toUpperCase();
          const scheduleBounds = getTransportScheduleBounds(myEvents);
          const choferDocsStatus =
            t.id_chofer && t.chofer ? getChoferDocumentationStatus(t.chofer) : null;
          const occupancySeats = {
            people: tPassengerCount,
            instruments: tInstrumentSeats,
            butacas: totalOccupied,
          };
          const occupancyLabelDesktop = formatTransportOccupancyLabel(
            occupancySeats,
            { maxCap },
          );
          const occupancyLabelMobile = formatTransportOccupancyLabel(
            occupancySeats,
            { maxCap, compact: true },
          );
          const occupancyTitle = isInternalTransportCategoria(categoria)
            ? `Traslado interno: solo quienes suben y bajan en este vehículo (${occupancyLabelDesktop})`
            : occupancyLabelDesktop;
          const cardTintClass =
            isInternalTransportCategoria(categoria)
              ? "bg-sky-50/40"
              : categoria === "LOGISTICO"
                ? "bg-amber-50/40"
                : "bg-fixed-indigo-50/10";

          return (
            <div
              key={t.id}
              className={`group border rounded-2xl transition-all duration-300 overflow-x-hidden overflow-y-visible ${isExpanded ? "border-indigo-300 shadow-xl ring-4 ring-indigo-50/50 bg-white" : `border-slate-200 ${cardTintClass} hover:border-slate-300 shadow-sm`}`}
            >
              <div
                className="p-2.5 md:p-3 cursor-pointer"
                onClick={() =>
                  !isEditing && setActiveTransportId(isExpanded ? null : t.id)
                }
              >
                <div
                  className={`w-full min-w-0 ${
                    isEditing
                      ? "flex items-start gap-2"
                      : "grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-2 gap-y-0.5 md:gap-y-0 items-center md:items-start md:grid-cols-[2.25rem_minmax(0,1fr)_14.5rem_auto] md:grid-rows-[auto_auto]"
                  }`}
                >
                  <div
                    className={`relative shrink-0 overflow-visible ${
                      isEditing ? "" : "md:row-span-2 md:self-center"
                    }`}
                  >
                    <div
                      className={`p-2 rounded-xl transition-colors ${
                        isExpanded
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 text-slate-500 group-hover:bg-indigo-100"
                      }`}
                    >
                      <TransportIcon size={20} />
                    </div>
                    {!isEditing && (
                      <TransportCornerButton
                        onClick={(e) => startEditingTransport(e, t)}
                        className="text-slate-500 hover:text-indigo-600"
                        title="Editar transporte"
                      >
                        <IconEdit size={10} />
                      </TransportCornerButton>
                    )}
                  </div>

                  {isEditing ? (
                      <TransportEditForm
                        editFormData={editFormData}
                        setEditFormData={setEditFormData}
                        catalog={catalog}
                        choferOptions={choferOptions}
                        defaultTransporteId={t.id_transporte}
                        onSave={saveTransportChanges}
                        onCancel={cancelEditingTransport}
                        combustible={{
                          entrada: combustibleDeTransportes.porId[t.id],
                          catalogo: combustibleDeTransportes.catalogo,
                          consumos: combustibleDeTransportes.consumos,
                        }}
                      />
                    ) : (
                      <>
                        <div className="hidden md:flex md:col-start-3 md:row-start-1 md:row-span-2 items-start min-w-0 w-full self-start justify-start">
                          <TransportVehicleIdentity
                            patente={
                              t.patente || t.transportes?.patente || ""
                            }
                            nombre={t.transportes?.nombre}
                            transport={t}
                            onOpenDocs={openVehicleDocsModal}
                            scheduleBounds={scheduleBounds}
                          />
                        </div>

                        <div className="md:hidden flex flex-col gap-0.5 min-w-0 col-start-2 row-start-1">
                            <h4
                              className="font-semibold text-slate-800 text-sm min-w-0 leading-snug line-clamp-2"
                              title={t.detalle || "Sin detalle"}
                            >
                              {t.detalle || "Sin detalle"}
                            </h4>
                            <TransportVehicleIdentity
                              patente={
                                t.patente || t.transportes?.patente || ""
                              }
                              nombre={t.transportes?.nombre}
                              transport={t}
                              onOpenDocs={openVehicleDocsModal}
                              scheduleBounds={scheduleBounds}
                            />
                        </div>

                        <div className="flex flex-col gap-1.5 min-w-0 col-start-1 col-span-2 md:col-start-2 md:col-span-1 md:row-start-1 md:row-span-2 md:self-start md:pr-2">
                          <h4
                            className="hidden md:block min-w-0 truncate font-semibold text-slate-800 text-sm leading-snug"
                            title={t.detalle || "Sin detalle"}
                          >
                            {t.detalle || "Sin detalle"}
                          </h4>
                          <CombustibleMontoLinea
                            compact
                            entrada={combustibleDeTransportes.porId[t.id]}
                            catalogo={combustibleDeTransportes.catalogo}
                            consumos={combustibleDeTransportes.consumos}
                            kmInternos={t.km_internos}
                            kmPorUnidad={t.km_por_unidad}
                            kmCatalogo={t.transportes?.km_por_unidad}
                          />
                          <CampoConsumoTransporte
                            transporte={t}
                            consumos={combustibleDeTransportes.consumos}
                            onGuardado={(valor) =>
                              setTransports((prev) =>
                                prev.map((row) =>
                                  row.id === t.id ? { ...row, km_por_unidad: valor } : row,
                                ),
                              )
                            }
                          />
                          <div className="flex flex-wrap items-center gap-1 min-w-0">
                          {hasGiraGrupos && (
                            <div
                              className="flex items-center gap-1 w-full sm:w-auto min-w-0"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="min-w-[8rem] max-w-[12rem]">
                                <MultiSelectDropdown
                                  compact
                                  summaryMode="names"
                                  summaryMaxNames={2}
                                  label="Grupos"
                                  placeholder="Grupos…"
                                  options={giraGrupoOptions}
                                  value={vehicleGrupoIds.map(Number)}
                                  onChange={(arr) =>
                                    handleSaveVehicleGrupos(t.id, arr.map(Number))
                                  }
                                />
                              </div>
                              <button
                                type="button"
                                title="Aplicar grupos del vehículo a todas las paradas"
                                onClick={() => handleApplyVehicleGruposToStops(t.id)}
                                className="shrink-0 px-1.5 h-7 rounded border border-indigo-200 bg-indigo-50 text-[9px] font-black uppercase text-indigo-700 hover:bg-indigo-100"
                              >
                                Aplicar
                              </button>
                            </div>
                          )}
                          <div
                            className="relative w-full sm:w-36 md:w-36 shrink-0 overflow-visible"
                            ref={
                              choferPicker.transportId === t.id
                                ? choferPickerRef
                                : null
                            }
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setChoferPicker((prev) =>
                                  prev.transportId === t.id
                                    ? { transportId: null, search: "" }
                                    : { transportId: t.id, search: "" },
                                );
                              }}
                              className={`inline-flex items-center h-5 gap-1 w-full px-2 rounded-md border text-[10px] font-medium leading-none truncate ${
                                t.id_chofer
                                  ? "border-cyan-200 bg-cyan-50 text-cyan-800"
                                  : "border-slate-200 bg-slate-50 text-slate-400"
                              }`}
                              title={
                                t.id_chofer
                                  ? t.chofer
                                    ? seatingApellidoNombre(t.chofer)
                                    : `Chofer #${t.id_chofer}`
                                  : "Asignar chofer"
                              }
                            >
                              <IconUser size={10} className="shrink-0" />
                              <span className="truncate">
                                {t.id_chofer
                                  ? t.chofer
                                    ? seatingApellidoNombre(t.chofer)
                                    : `#${t.id_chofer}`
                                  : "Sin chofer"}
                              </span>
                            </button>
                            {choferDocsStatus && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openChoferDocsModal(t);
                                }}
                                className={`absolute -top-1.5 -right-1.5 z-10 flex items-center justify-center w-3.5 h-3.5 rounded-full ring-2 ring-white shadow-sm ${
                                  choferDocsStatus === "complete"
                                    ? "bg-emerald-500 text-white"
                                    : "bg-amber-500 text-white animate-pulse"
                                }`}
                                title={
                                  choferDocsStatus === "complete"
                                    ? "Documentación del chofer completa"
                                    : "Falta carnet y/o DNI del chofer"
                                }
                              >
                                {choferDocsStatus === "complete" ? (
                                  <IconCheck size={8} />
                                ) : (
                                  <IconAlertTriangle size={8} />
                                )}
                              </button>
                            )}
                            {choferPicker.transportId === t.id && (
                              <ChoferPickerDropdown
                                anchorRef={choferPickerRef}
                                isOpen
                                search={choferPicker.search}
                                onSearchChange={(value) =>
                                  setChoferPicker((prev) => ({
                                    ...prev,
                                    search: value,
                                  }))
                                }
                                options={choferOptions}
                                currentChoferId={t.id_chofer}
                                onSelect={(choferId) =>
                                  handleAssignChofer(t, choferId)
                                }
                              />
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-1 min-w-0 w-full sm:w-auto">
                            <span
                              className={`inline-flex items-center min-h-5 px-2 py-0.5 rounded-md border text-[10px] font-bold tabular-nums leading-tight max-w-full sm:max-w-none ${occupancyColor}`}
                              title={occupancyTitle}
                            >
                              <span className="sm:hidden truncate">
                                {occupancyLabelMobile}
                              </span>
                              <span className="hidden sm:inline whitespace-nowrap">
                                {occupancyLabelDesktop}
                              </span>
                            </span>
                            {categoria === "LOGISTICO" && (
                              <span className="inline-flex items-center h-5 px-2 rounded-md border border-amber-200 bg-amber-50 text-[10px] font-bold text-amber-700 leading-none shrink-0">
                                Solo logístico
                              </span>
                            )}
                            {categoria === "INTERNO" && (
                              <span
                                className="inline-flex items-center h-5 gap-0.5 px-2 rounded-md border text-[10px] font-bold leading-none shrink-0"
                                style={{
                                  backgroundColor: "#E0F2FE",
                                  color: "#0369A1",
                                  borderColor: "#7DD3FC",
                                }}
                              >
                                <IconBus size={10} /> Trasl. interno
                              </span>
                            )}
                          </div>
                          </div>
                        </div>

                        <div className="col-span-2 md:col-start-4 md:row-start-1 md:col-span-1 md:justify-self-end md:self-start w-full md:w-auto max-md:pt-0.5">
                          <TransportCardActions
                            incompleteCount={incompletePax.length}
                            isMediosPropios={isMediosPropios}
                            isExpanded={isExpanded}
                            exportingFirmas={exportingFirmasTransportId === t.id}
                        onShowIncomplete={() =>
                          openBoardingModal(t.id, { filter: "incomplete" })
                        }
                        onAdmission={() =>
                          setAdmissionModal({ isOpen: true, transportId: t.id })
                        }
                        onBoarding={() =>
                          openBoardingModal(t.id, {
                            filter:
                              incompletePax.length > 0 && !isMediosPropios
                                ? "incomplete"
                                : "all",
                          })
                        }
                        onItinerary={() =>
                          setItineraryModal({ isOpen: true, transportId: t.id })
                        }
                        onStopsExport={() =>
                          setStopsExportModal({
                            isOpen: true,
                            transportId: t.id,
                          })
                        }
                        onShift={() => {
                          if (selectedStops.transportIds.size > 1) {
                            toast.message(
                              "Las paradas seleccionadas son de varios vehículos. Mové los horarios de a un vehículo.",
                            );
                            return;
                          }
                          setShiftModal({
                            isOpen: true,
                            transportId: t.id,
                            transportName: t.detalle,
                          });
                        }}
                        onRoadmap={() =>
                          setRoadmapModal({ isOpen: true, transportId: t.id })
                        }
                        onCnrt={() =>
                          setCnrtModal({ isOpen: true, transportId: t.id })
                        }
                        onExportFirmasPdf={() =>
                          handleExportCuadroFirmasTransport(
                            { stopPropagation: () => {} },
                            t,
                            "pdf",
                          )
                        }
                        onExportFirmasDocx={() =>
                          handleExportCuadroFirmasTransport(
                            { stopPropagation: () => {} },
                            t,
                            "docx",
                          )
                        }
                        onExportFirmasDocxMerge={(file) =>
                          handleExportCuadroFirmasTransport(
                            { stopPropagation: () => {} },
                            t,
                            { format: "docx-merge", hostDocxFile: file },
                          )
                        }
                        onDelete={() => openDeleteTransportModal(t.id)}
                          />
                        </div>
                      </>
                    )}
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-slate-100 overflow-hidden rounded-b-2xl bg-slate-50/30">
                  <div className="hidden md:block overflow-x-auto">
                    <table
                      className="w-full text-sm text-left border-separate border-spacing-0"
                      style={{ tableLayout: "fixed" }}
                    >
                      <thead className="bg-slate-100/50 text-[9px] font-black text-slate-400 uppercase tracking-widest border-b">
                        <tr>
                          <th className="p-3 text-center" style={{ width: "3%" }}>
                            <input
                              type="checkbox"
                              className="rounded border-slate-300 text-indigo-600"
                              checked={
                                myEvents.length > 0 &&
                                myEvents.every((e) =>
                                  selectedEventIds.has(e.id),
                                )
                              }
                              onChange={(e) => {
                                const next = new Set(selectedEventIds);
                                myEvents.forEach((ev) =>
                                  e.target.checked
                                    ? next.add(ev.id)
                                    : next.delete(ev.id),
                                );
                                setSelectedEventIds(next);
                              }}
                            />
                          </th>
                          <th className="p-3" style={{ width: "11%" }}>
                            Fecha
                          </th>
                          <th className="p-3" style={{ width: "8%" }}>
                            Hora desde
                          </th>
                          <th className="p-3" style={{ width: "8%" }}>
                            Hora hasta
                          </th>
                          <th className="p-3" style={{ width: "18%" }}>
                            Locación (Destino)
                          </th>
                          <th className="p-3" style={{ width: "18%" }}>
                            Detalle
                          </th>
                          <th
                            className="p-3 text-center bg-emerald-50/50 text-emerald-600 border-l border-emerald-100"
                            style={{ width: "14%" }}
                          >
                            Suben
                          </th>
                          <th
                            className="p-3 text-center bg-rose-50/50 text-rose-600 border-l border-rose-100"
                            style={{ width: "14%" }}
                          >
                            Bajan
                          </th>
                          <th className="p-3 text-right" style={{ width: "6%" }}>
                            Acciones
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {myEvents.map((evt) => {
                          const upsSummary = getEventRulesSummary(
                            evt.id,
                            "up",
                            t.id,
                          );
                          const downsSummary = getEventRulesSummary(
                            evt.id,
                            "down",
                            t.id,
                          );
                          const ups = summarizeBoardTotals(
                            upsSummary,
                            isMediosPropios,
                          );
                          const downs = summarizeBoardTotals(
                            downsSummary,
                            isMediosPropios,
                          );
                          const totalUps = ups.total;
                          const totalDowns = downs.total;
                          const upAlert = ups.alert;
                          const downAlert = downs.alert;
                          const upHeadcount = stopBoardHeadcount(
                            ups.total,
                            ups.inferred,
                            ups.alert,
                          );
                          const downHeadcount = stopBoardHeadcount(
                            downs.total,
                            downs.inferred,
                            downs.alert,
                          );

                          const rowPaint = transportStopRowPaint(
                            evt.id_tipo_evento,
                            evt.visible_agenda === false,
                          );
                          const typeDiverges = transportStopTypeDiverges(
                            evt.id_tipo_evento,
                            t.categoria_logistica,
                          );

                          return (
                            <tr
                              key={evt.id}
                              className="group transition-colors"
                              style={{ backgroundColor: rowPaint.backgroundColor }}
                            >
                              <td
                                className="p-2 text-center align-middle"
                                style={{ boxShadow: `inset 3px 0 0 ${rowPaint.accent}` }}
                              >
                                <input
                                  type="checkbox"
                                  className="rounded border-slate-300 text-indigo-600"
                                  checked={selectedEventIds.has(evt.id)}
                                  onChange={(e) => {
                                    handleEventSelectionToggle(
                                      evt.id,
                                      e.target.checked,
                                      myEvents,
                                      !!e.nativeEvent?.shiftKey,
                                    );
                                  }}
                                />
                              </td>
                              <td className="p-2 align-middle">
                                  <DateInput
                                    value={evt.fecha}
                                    onChange={(v) =>
                                      handleUpdateEvent(evt.id, "fecha", v)
                                    }
                                    showDayName={false}
                                  className={`h-7 w-full text-[11px] font-bold text-center border rounded ${getInputClass(evt.id, "fecha")}`}
                                  />
                              </td>
                              <td className="p-2 align-middle">
                                  <TimeInput
                                    value={evt.hora_inicio}
                                    onChange={(v) =>
                                      handleUpdateEvent(
                                        evt.id,
                                        "hora_inicio",
                                        v,
                                      )
                                    }
                                    className={`h-7 w-full text-[11px] font-bold text-center border rounded ${getInputClass(evt.id, "hora_inicio")}`}
                                  />
                              </td>
                              <td className="p-2 align-middle">
                                  <TimeInput
                                    value={evt.hora_fin || ""}
                                    onChange={(v) =>
                                      handleUpdateEvent(
                                        evt.id,
                                        "hora_fin",
                                        v || null,
                                      )
                                    }
                                    className={`h-7 w-full text-[11px] font-bold text-center border rounded ${getInputClass(evt.id, "hora_fin")}`}
                                  />
                              </td>
                              <td
                                className="p-2 align-middle overflow-hidden"
                                style={{ maxWidth: "100%" }}
                              >
                                <LocationSelectWithCreate
                                  supabase={supabase}
                                  options={locationOptions}
                                  value={evt.id_locacion}
                                  onChange={(v) =>
                                    handleUpdateEvent(evt.id, "id_locacion", v)
                                  }
                                  onRefresh={refreshLocationsList}
                                  placeholder="Lugar / sala"
                                  className={`min-w-0 h-7 max-h-7 w-full rounded-lg text-[10px] leading-tight [&>div:first-child>div>div]:!h-7 [&>div:first-child>div>div]:!min-h-0 [&>div:first-child>div>div]:!px-2 [&>div:first-child>div>div]:!py-0 [&>div:first-child>div>div]:!text-[10px] [&>button:last-child]:h-6 [&>button:last-child]:w-6 [&>button:last-child]:min-h-0 [&>button:last-child]:p-0 [&>button:last-child>svg]:!h-2.5 [&>button:last-child>svg]:!w-2.5 ${getInputClass(evt.id, "id_locacion")}`}
                                />
                              </td>
                              <td className="p-2 align-middle">
                                <div className="relative">
                                  {typeDiverges && (
                                    <div className="mb-1">
                                      <TransportStopTypeTag typeId={evt.id_tipo_evento} />
                                    </div>
                                  )}
                                  {activeDetailEventId === evt.id && (
                                    <div className="absolute -top-7 left-0 flex gap-1 bg-slate-50 p-0.5 rounded border border-slate-200 shadow-sm z-10">
                                      <button
                                        type="button"
                                        data-detail-id={evt.id}
                                        onMouseDown={(e) => {
                                          e.preventDefault();
                                          const el = document.getElementById(
                                            `transport-detail-${evt.id}`,
                                          );
                                          if (!el) return;
                                          el.focus();
                                          document.execCommand(
                                            "bold",
                                            false,
                                            null,
                                          );
                                          handleUpdateEvent(
                                            evt.id,
                                            "descripcion",
                                            el.innerHTML,
                                          );
                                        }}
                                        className="w-5 h-5 flex items-center justify-center rounded hover:bg-white text-[10px] font-bold text-slate-700"
                                        title="Negrita"
                                      >
                                        B
                                      </button>
                                      <button
                                        type="button"
                                        data-detail-id={evt.id}
                                        onMouseDown={(e) => {
                                          e.preventDefault();
                                          const el = document.getElementById(
                                            `transport-detail-${evt.id}`,
                                          );
                                          if (!el) return;
                                          el.focus();
                                          document.execCommand(
                                            "italic",
                                            false,
                                            null,
                                          );
                                          handleUpdateEvent(
                                            evt.id,
                                            "descripcion",
                                            el.innerHTML,
                                          );
                                        }}
                                        className="w-5 h-5 flex items-center justify-center rounded hover:bg-white text-[10px] italic text-slate-700"
                                        title="Cursiva"
                                      >
                                        I
                                      </button>
                                      <button
                                        type="button"
                                        data-detail-id={evt.id}
                                        onMouseDown={(e) => {
                                          e.preventDefault();
                                          const el = document.getElementById(
                                            `transport-detail-${evt.id}`,
                                          );
                                          if (!el) return;
                                          el.focus();
                                          document.execCommand(
                                            "underline",
                                            false,
                                            null,
                                          );
                                          handleUpdateEvent(
                                            evt.id,
                                            "descripcion",
                                            el.innerHTML,
                                          );
                                        }}
                                        className="w-5 h-5 flex items-center justify-center rounded hover:bg-white text-[10px] underline text-slate-700"
                                        title="Subrayado"
                                      >
                                        U
                                      </button>
                                    </div>
                                  )}
                                  <div
                                    id={`transport-detail-${evt.id}`}
                                    contentEditable
                                    suppressContentEditableWarning={true}
                                    className={`w-full min-h-[32px] max-h-[120px] overflow-y-auto rounded px-2 py-1.5 text-xs outline-none border bg-white ${getInputClass(evt.id, "descripcion")}`}
                                    onFocus={() => setActiveDetailEventId(evt.id)}
                                    onClick={() => setActiveDetailEventId(evt.id)}
                                    onBlur={(e) => {
                                      const html = e.currentTarget.innerHTML;
                                      // Cerrar solo si el foco no se va a un botón del toolbar de este mismo detalle
                                      setTimeout(() => {
                                        const active = document.activeElement;
                                        if (
                                          active &&
                                          active.dataset &&
                                          active.dataset.detailId ===
                                            String(evt.id)
                                        ) {
                                          return;
                                        }
                                        setActiveDetailEventId((current) =>
                                          current === evt.id ? null : current,
                                        );
                                        // Guardar solo si hubo cambios reales
                                        if ((evt.descripcion || "") !== html) {
                                          handleUpdateEvent(
                                            evt.id,
                                            "descripcion",
                                            html,
                                          );
                                        }
                                      }, 0);
                                    }}
                                    dangerouslySetInnerHTML={{
                                      __html: evt.descripcion || "",
                                    }}
                                  />
                                </div>
                              </td>
                              <td
                                className={`p-2 border-l border-emerald-50/50 align-middle ${totalUps > 0 ? "bg-emerald-50/20" : ups.inferred > 0 ? "bg-sky-50/20" : ""}`}
                              >
                                <button
                                  onClick={() =>
                                    setRulesModal({
                                      isOpen: true,
                                      event: evt,
                                      type: "up",
                                      transportId: t.id,
                                    })
                                  }
                                  className={`w-full py-1 rounded-xl border text-[10px] font-black flex flex-col items-center gap-0.5 ${stopBoardChipClass({ total: ups.total, inferred: ups.inferred, alert: upAlert, direction: "up" })}`}
                                >
                                  <div className="flex items-center gap-1 w-full justify-center">
                                    <IconUpload size={10} />{" "}
                                    {upHeadcount == null ? "0 ⚠️" : upHeadcount}
                                  </div>
                                  {upsSummary.map((s, i) => (
                                    <span
                                      key={i}
                                      title={
                                        s.inferredCount > 0
                                          ? "Pasajeros con loc. de viáticos en esta localidad (distinta de residencia)"
                                          : undefined
                                      }
                                      className={`px-1 truncate w-full text-[9px] ${stopRuleLineClass(s.count, s.inferredCount)}`}
                                    >
                                      {s.label} ({formatStopRuleCount(s.count, s.inferredCount)})
                                    </span>
                                  ))}
                                </button>
                              </td>
                              <td
                                className={`p-2 border-l border-rose-50/50 align-middle ${totalDowns > 0 ? "bg-rose-50/30" : downs.inferred > 0 ? "bg-sky-50/20" : ""}`}
                              >
                                <button
                                  onClick={() =>
                                    setRulesModal({
                                      isOpen: true,
                                      event: evt,
                                      type: "down",
                                      transportId: t.id,
                                    })
                                  }
                                  className={`w-full py-1 rounded-xl border text-[10px] font-black flex flex-col items-center gap-0.5 ${stopBoardChipClass({ total: downs.total, inferred: downs.inferred, alert: downAlert, direction: "down" })}`}
                                >
                                  <div className="flex items-center gap-1 w-full justify-center">
                                    <IconDownload size={10} />{" "}
                                    {downHeadcount == null ? "0 ⚠️" : downHeadcount}
                                  </div>
                                  {downsSummary.map((s, i) => (
                                    <span
                                      key={i}
                                      title={
                                        s.inferredCount > 0
                                          ? "Pasajeros con loc. de viáticos en esta localidad (distinta de residencia)"
                                          : undefined
                                      }
                                      className={`px-1 truncate w-full text-[9px] ${stopRuleLineClass(s.count, s.inferredCount)}`}
                                    >
                                      {s.label} ({formatStopRuleCount(s.count, s.inferredCount)})
                                    </span>
                                  ))}
                                </button>
                              </td>
                              <td className="p-2 text-right align-middle">
                                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                  {hasGiraGrupos && (
                                    <button
                                      type="button"
                                      onClick={() => setGruposAssignTarget(evt)}
                                      className={`transition-colors ${
                                        eventGrupoIdsFromEvent(evt).length > 0
                                          ? "text-indigo-600"
                                          : "text-slate-300 hover:text-indigo-500"
                                      }`}
                                      title="Asignar grupos de convocatoria"
                                    >
                                      <IconTag size={14} />
                                    </button>
                                  )}
                                  <button
                                    onClick={() =>
                                      handleUpdateEvent(
                                        evt.id,
                                        "visible_agenda",
                                        evt.visible_agenda === false ? true : false,
                                      )
                                    }
                                    className={`text-slate-300 hover:text-slate-600 transition-colors ${
                                      evt.visible_agenda === false
                                        ? "text-slate-400"
                                        : ""
                                    }`}
                                    title={
                                      evt.visible_agenda === false
                                        ? "Mostrar en agenda (todos los músicos)"
                                        : "Ocultar de agenda (pasajeros del bus y subida/bajada siguen viendo la parada)"
                                    }
                                  >
                                    {evt.visible_agenda === false ? (
                                      <IconEyeOff size={14} />
                                    ) : (
                                      <IconEye size={14} />
                                    )}
                                  </button>
                                  <button
                                    onClick={() => handleDeleteEvent(evt.id)}
                                    className="text-slate-300 hover:text-rose-500 transition-colors"
                                  >
                                    <IconTrash size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                        {/* --- BLOQUE CORREGIDO PARA AGREGAR PARADA --- */}
                        {editingEventId === `new-${t.id}` ? (
                          <tr className="bg-indigo-50/50 animate-in slide-in-from-top-1">
                            <td className="p-2 text-center align-middle">
                              <div className="w-4 h-4 mx-auto rounded border-2 border-indigo-300 border-t-transparent animate-spin" />
                            </td>
                            <td className="p-2 align-middle">
                                <DateInput
                                  value={newEvent.fecha}
                                  onChange={(v) =>
                                    setNewEvent({ ...newEvent, fecha: v })
                                  }
                                  showDayName={false}
                                  className="h-7 w-full text-[11px] font-bold text-center border-indigo-300 rounded"
                                />
                            </td>
                            <td className="p-2 align-middle">
                                <TimeInput
                                  value={newEvent.hora}
                                  onChange={(v) =>
                                    setNewEvent({ ...newEvent, hora: v })
                                  }
                                  className="h-7 w-full text-[11px] font-bold text-center border-indigo-300 rounded"
                                />
                            </td>
                            <td className="p-2 align-middle">
                                <TimeInput
                                  value={newEvent.hora_fin || ""}
                                  onChange={(v) =>
                                    setNewEvent({ ...newEvent, hora_fin: v })
                                  }
                                  className="h-7 w-full text-[11px] font-bold text-center border-indigo-300 rounded"
                                />
                            </td>
                            <td className="p-2 align-middle">
                              <LocationSelectWithCreate
                                supabase={supabase}
                                options={locationOptions}
                                value={newEvent.id_locacion}
                                onChange={(v) =>
                                  setNewEvent({ ...newEvent, id_locacion: v })
                                }
                                onRefresh={refreshLocationsList}
                                placeholder="Lugar / sala"
                                className="min-w-0 h-7 max-h-7 w-full rounded-lg border-indigo-300 text-[10px] leading-tight [&>div:first-child>div>div]:!h-7 [&>div:first-child>div>div]:!min-h-0 [&>div:first-child>div>div]:!px-2 [&>div:first-child>div>div]:!py-0 [&>div:first-child>div>div]:!text-[10px] [&>button:last-child]:h-6 [&>button:last-child]:w-6 [&>button:last-child]:min-h-0 [&>button:last-child]:p-0 [&>button:last-child>svg]:!h-2.5 [&>button:last-child>svg]:!w-2.5"
                              />
                            </td>
                            <td className="p-2 align-middle">
                              <input
                                type="text"
                                value={newEvent.descripcion}
                                onChange={(e) =>
                                  setNewEvent({
                                    ...newEvent,
                                    descripcion: e.target.value,
                                  })
                                }
                                placeholder="Nota de la parada..."
                                className="w-full h-8 rounded px-2 text-xs border border-indigo-300 outline-none focus:ring-2 focus:ring-indigo-200"
                              />
                            </td>
                            <td
                              colSpan="3"
                              className="p-2 align-middle text-center"
                            >
                              <div className="flex gap-1 justify-center">
                                <button
                                  onClick={() => handleSaveEvent(t.id)}
                                  className="flex-1 bg-indigo-600 text-white py-1.5 rounded-lg text-[10px] font-black uppercase hover:bg-indigo-700 shadow-sm"
                                >
                                  Guardar
                                </button>
                                <button
                                  onClick={cancelEdit}
                                  className="px-3 bg-slate-200 text-slate-600 py-1.5 rounded-lg text-[10px] font-black uppercase hover:bg-slate-300"
                                >
                                  <IconX size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          <tr>
                            <td colSpan="9" className="p-2 bg-slate-50/50">
                              <button
                                onClick={() => beginNewStopForTransport(t)}
                                className="w-full py-2 border-2 border-dashed border-slate-200 rounded-xl text-[10px] font-black text-slate-400 hover:border-indigo-300 hover:text-indigo-600 transition-all uppercase tracking-[0.2em] bg-white"
                              >
                                + Agregar parada
                              </button>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <div className="md:hidden p-2 space-y-2 bg-slate-50/80">
                    {myEvents.map((evt) => {
                      const upsSummary = getEventRulesSummary(
                        evt.id,
                        "up",
                        t.id,
                      );
                      const downsSummary = getEventRulesSummary(
                        evt.id,
                        "down",
                        t.id,
                      );
                      const ups = summarizeBoardTotals(
                        upsSummary,
                        isMediosPropios,
                      );
                      const downs = summarizeBoardTotals(
                        downsSummary,
                        isMediosPropios,
                      );
                      const upAlert = ups.alert;
                      const downAlert = downs.alert;
                      const upHeadcount = stopBoardHeadcount(
                        ups.total,
                        ups.inferred,
                        ups.alert,
                      );
                      const downHeadcount = stopBoardHeadcount(
                        downs.total,
                        downs.inferred,
                        downs.alert,
                      );
                      const mobileDetailEditorId = `transport-detail-mobile-${evt.id}`;

                      const rowPaint = transportStopRowPaint(
                        evt.id_tipo_evento,
                        evt.visible_agenda === false,
                      );
                      const typeDiverges = transportStopTypeDiverges(
                        evt.id_tipo_evento,
                        t.categoria_logistica,
                      );

                      return (
                        <div
                          key={evt.id}
                          className={`rounded-2xl border p-2 shadow-sm ${
                            evt.visible_agenda === false
                              ? "border-slate-300"
                              : "border-slate-200"
                          }`}
                          style={{
                            backgroundColor: rowPaint.backgroundColor,
                            borderLeftColor: rowPaint.accent,
                            borderLeftWidth: 3,
                          }}
                        >
                          {typeDiverges && (
                            <div className="mb-2">
                              <TransportStopTypeTag typeId={evt.id_tipo_evento} />
                            </div>
                          )}
                          <div className="flex gap-2">
                            <div className="min-w-0 flex-1 space-y-2">
                              <div className="grid grid-cols-3 gap-2">
                                <label className="space-y-1">
                                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                    Fecha
                                  </span>
                                  <DateInput
                                    value={evt.fecha}
                                    onChange={(v) =>
                                      handleUpdateEvent(evt.id, "fecha", v)
                                    }
                                    showDayName={false}
                                    className={`h-9 w-full text-[12px] font-bold text-center border rounded-lg bg-white ${getInputClass(evt.id, "fecha")}`}
                                  />
                                </label>
                                <label className="space-y-1">
                                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                    Hora desde
                                  </span>
                                  <TimeInput
                                    value={evt.hora_inicio}
                                    onChange={(v) =>
                                      handleUpdateEvent(
                                        evt.id,
                                        "hora_inicio",
                                        v,
                                      )
                                    }
                                    className={`h-9 w-full text-[12px] font-bold text-center border rounded-lg bg-white ${getInputClass(evt.id, "hora_inicio")}`}
                                  />
                                </label>
                                <label className="space-y-1">
                                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                    Hora hasta
                                  </span>
                                  <TimeInput
                                    value={evt.hora_fin || ""}
                                    onChange={(v) =>
                                      handleUpdateEvent(
                                        evt.id,
                                        "hora_fin",
                                        v || null,
                                      )
                                    }
                                    className={`h-9 w-full text-[12px] font-bold text-center border rounded-lg bg-white ${getInputClass(evt.id, "hora_fin")}`}
                                  />
                                </label>
                              </div>

                              <div className="block space-y-1">
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                  Locación
                                </span>
                                <LocationSelectWithCreate
                                  supabase={supabase}
                                  options={locationOptions}
                                  value={evt.id_locacion}
                                  onChange={(v) =>
                                    handleUpdateEvent(evt.id, "id_locacion", v)
                                  }
                                  onRefresh={refreshLocationsList}
                                  placeholder="Lugar / sala"
                                  className={`min-w-0 h-9 max-h-9 w-full rounded-lg text-[11px] leading-tight [&>div:first-child>div>div]:!h-9 [&>div:first-child>div>div]:!min-h-0 [&>div:first-child>div>div]:!px-2 [&>div:first-child>div>div]:!py-0 [&>div:first-child>div>div]:!text-[11px] [&>button:last-child]:h-8 [&>button:last-child]:w-8 [&>button:last-child]:min-h-0 [&>button:last-child]:p-0 [&>button:last-child>svg]:!h-3 [&>button:last-child>svg]:!w-3 ${getInputClass(evt.id, "id_locacion")}`}
                                />
                              </div>

                              <div className="block space-y-1">
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                  Detalle
                                </span>
                                <div className="relative">
                                  {activeDetailEventId === evt.id && (
                                    <div className="absolute -top-7 left-0 z-10 flex gap-1 rounded border border-slate-200 bg-slate-50 p-0.5 shadow-sm">
                                      {[
                                        { command: "bold", label: "B", className: "font-bold" },
                                        { command: "italic", label: "I", className: "italic" },
                                        { command: "underline", label: "U", className: "underline" },
                                      ].map(({ command, label, className }) => (
                                        <button
                                          key={command}
                                          type="button"
                                          data-detail-id={evt.id}
                                          onMouseDown={(e) => {
                                            e.preventDefault();
                                            applyDetailCommand(
                                              evt.id,
                                              mobileDetailEditorId,
                                              command,
                                            );
                                          }}
                                          className={`flex h-5 w-5 items-center justify-center rounded text-[10px] text-slate-700 hover:bg-white ${className}`}
                                          title={label}
                                        >
                                          {label}
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                  <div
                                    id={mobileDetailEditorId}
                                    contentEditable
                                    suppressContentEditableWarning={true}
                                    className={`min-h-[58px] max-h-[150px] w-full overflow-y-auto rounded-lg border bg-white px-2 py-1.5 text-xs outline-none ${getInputClass(evt.id, "descripcion")}`}
                                    onFocus={() => setActiveDetailEventId(evt.id)}
                                    onClick={() => setActiveDetailEventId(evt.id)}
                                    onBlur={(e) => {
                                      const html = e.currentTarget.innerHTML;
                                      setTimeout(() => {
                                        const active = document.activeElement;
                                        if (
                                          active &&
                                          active.dataset &&
                                          active.dataset.detailId ===
                                            String(evt.id)
                                        ) {
                                          return;
                                        }
                                        setActiveDetailEventId((current) =>
                                          current === evt.id ? null : current,
                                        );
                                        if ((evt.descripcion || "") !== html) {
                                          handleUpdateEvent(
                                            evt.id,
                                            "descripcion",
                                            html,
                                          );
                                        }
                                      }, 0);
                                    }}
                                    dangerouslySetInnerHTML={{
                                      __html: evt.descripcion || "",
                                    }}
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="flex w-[92px] shrink-0 flex-col gap-2">
                              <label className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 text-[9px] font-black uppercase text-slate-500">
                                <input
                                  type="checkbox"
                                  className="rounded border-slate-300 text-indigo-600"
                                  checked={selectedEventIds.has(evt.id)}
                                  onChange={(e) => {
                                    handleEventSelectionToggle(
                                      evt.id,
                                      e.target.checked,
                                      myEvents,
                                      !!e.nativeEvent?.shiftKey,
                                    );
                                  }}
                                />
                                Sel.
                              </label>

                              <button
                                onClick={() =>
                                  setRulesModal({
                                    isOpen: true,
                                    event: evt,
                                    type: "up",
                                    transportId: t.id,
                                  })
                                }
                                className={`min-h-[82px] w-full rounded-xl border px-1.5 py-2 text-[10px] font-black flex flex-col items-center justify-center gap-1 ${stopBoardChipClass({ total: ups.total, inferred: ups.inferred, alert: upAlert, direction: "up" })}`}
                              >
                                <span className="flex items-center gap-1">
                                  <IconUpload size={10} /> Suben
                                </span>
                                <span className="text-base leading-none">
                                  {upHeadcount == null ? "0" : upHeadcount}
                                </span>
                                {upsSummary.slice(0, 2).map((s, i) => (
                                  <span
                                    key={i}
                                    title={
                                      s.inferredCount > 0
                                        ? "Pasajeros con loc. de viáticos en esta localidad (distinta de residencia)"
                                        : undefined
                                    }
                                    className={`w-full truncate rounded-sm px-1 text-[8px] ${stopRuleLineClass(s.count, s.inferredCount, { mobile: true })}`}
                                  >
                                    {s.label} ({formatStopRuleCount(s.count, s.inferredCount)})
                                  </span>
                                ))}
                              </button>

                              <button
                                onClick={() =>
                                  setRulesModal({
                                    isOpen: true,
                                    event: evt,
                                    type: "down",
                                    transportId: t.id,
                                  })
                                }
                                className={`min-h-[82px] w-full rounded-xl border px-1.5 py-2 text-[10px] font-black flex flex-col items-center justify-center gap-1 ${stopBoardChipClass({ total: downs.total, inferred: downs.inferred, alert: downAlert, direction: "down" })}`}
                              >
                                <span className="flex items-center gap-1">
                                  <IconDownload size={10} /> Bajan
                                </span>
                                <span className="text-base leading-none">
                                  {downHeadcount == null ? "0" : downHeadcount}
                                </span>
                                {downsSummary.slice(0, 2).map((s, i) => (
                                  <span
                                    key={i}
                                    title={
                                      s.inferredCount > 0
                                        ? "Pasajeros con loc. de viáticos en esta localidad (distinta de residencia)"
                                        : undefined
                                    }
                                    className={`w-full truncate rounded-sm px-1 text-[8px] ${stopRuleLineClass(s.count, s.inferredCount, { mobile: true })}`}
                                  >
                                    {s.label} ({formatStopRuleCount(s.count, s.inferredCount)})
                                  </span>
                                ))}
                              </button>
                            </div>
                          </div>

                          <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
                            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                              {evt.visible_agenda === false
                                ? "Oculta en agenda"
                                : "Visible en agenda"}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() =>
                                  handleUpdateEvent(
                                    evt.id,
                                    "visible_agenda",
                                    evt.visible_agenda === false ? true : false,
                                  )
                                }
                                className={`rounded-lg border px-2 py-1 text-[10px] font-black ${
                                  evt.visible_agenda === false
                                    ? "border-slate-300 bg-white text-slate-500"
                                    : "border-slate-200 bg-slate-50 text-slate-500"
                                }`}
                                title={
                                  evt.visible_agenda === false
                                    ? "Mostrar en agenda (todos los músicos)"
                                    : "Ocultar de agenda (pasajeros del bus y subida/bajada siguen viendo la parada)"
                                }
                              >
                                {evt.visible_agenda === false ? (
                                  <IconEyeOff size={13} />
                                ) : (
                                  <IconEye size={13} />
                                )}
                              </button>
                              <button
                                onClick={() => handleDeleteEvent(evt.id)}
                                className="rounded-lg border border-rose-100 bg-rose-50 px-2 py-1 text-rose-500"
                              >
                                <IconTrash size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {editingEventId === `new-${t.id}` ? (
                      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-2 shadow-sm">
                        <div className="grid grid-cols-3 gap-2">
                          <label className="space-y-1">
                            <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">
                              Fecha
                            </span>
                            <DateInput
                              value={newEvent.fecha}
                              onChange={(v) =>
                                setNewEvent({ ...newEvent, fecha: v })
                              }
                              showDayName={false}
                              className="h-9 w-full rounded-lg border-indigo-300 text-center text-[12px] font-bold"
                            />
                          </label>
                          <label className="space-y-1">
                            <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">
                              Hora desde
                            </span>
                            <TimeInput
                              value={newEvent.hora}
                              onChange={(v) =>
                                setNewEvent({ ...newEvent, hora: v })
                              }
                              className="h-9 w-full rounded-lg border-indigo-300 text-center text-[12px] font-bold"
                            />
                          </label>
                          <label className="space-y-1">
                            <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">
                              Hora hasta
                            </span>
                            <TimeInput
                              value={newEvent.hora_fin || ""}
                              onChange={(v) =>
                                setNewEvent({ ...newEvent, hora_fin: v })
                              }
                              className="h-9 w-full rounded-lg border-indigo-300 text-center text-[12px] font-bold"
                            />
                          </label>
                        </div>
                        <div className="mt-2 block space-y-1">
                          <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">
                            Locación
                          </span>
                          <LocationSelectWithCreate
                            supabase={supabase}
                            options={locationOptions}
                            value={newEvent.id_locacion}
                            onChange={(v) =>
                              setNewEvent({ ...newEvent, id_locacion: v })
                            }
                            onRefresh={refreshLocationsList}
                            placeholder="Lugar / sala"
                            className="min-w-0 h-9 max-h-9 w-full rounded-lg border-indigo-300 text-[11px] leading-tight [&>div:first-child>div>div]:!h-9 [&>div:first-child>div>div]:!min-h-0 [&>div:first-child>div>div]:!px-2 [&>div:first-child>div>div]:!py-0 [&>div:first-child>div>div]:!text-[11px] [&>button:last-child]:h-8 [&>button:last-child]:w-8 [&>button:last-child]:min-h-0 [&>button:last-child]:p-0 [&>button:last-child>svg]:!h-3 [&>button:last-child>svg]:!w-3"
                          />
                        </div>
                        <label className="mt-2 block space-y-1">
                          <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">
                            Detalle
                          </span>
                          <input
                            type="text"
                            value={newEvent.descripcion}
                            onChange={(e) =>
                              setNewEvent({
                                ...newEvent,
                                descripcion: e.target.value,
                              })
                            }
                            placeholder="Nota de la parada..."
                            className="h-10 w-full rounded-lg border border-indigo-300 px-2 text-xs outline-none focus:ring-2 focus:ring-indigo-200"
                          />
                        </label>
                        <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
                          <button
                            onClick={() => handleSaveEvent(t.id)}
                            className="rounded-xl bg-indigo-600 py-2 text-[10px] font-black uppercase tracking-widest text-white shadow-sm hover:bg-indigo-700"
                          >
                            Guardar parada
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="rounded-xl bg-slate-200 px-3 py-2 text-slate-600 hover:bg-slate-300"
                          >
                            <IconX size={14} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => beginNewStopForTransport(t)}
                        className="w-full rounded-2xl border-2 border-dashed border-slate-200 bg-white py-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 transition-all hover:border-indigo-300 hover:text-indigo-600"
                      >
                        + Agregar parada
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <InfoListModal />

      {vehicleDocsModal.isOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-black text-slate-800 uppercase tracking-wide">
                  Documentación de vehículo
                </h4>
                <p className="text-[11px] text-slate-500">
                  {vehicleDocsModal.transportLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={closeVehicleDocsModal}
                disabled={vehicleDocUploading}
                className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <IconX size={16} />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <div
                onDragEnter={handleVehicleDocDrag}
                onDragOver={handleVehicleDocDrag}
                onDragLeave={handleVehicleDocDrag}
                onDrop={handleVehicleDocDrop}
                className={`relative h-44 rounded-3xl border-2 transition-all overflow-hidden group ${
                  vehicleDocDragging
                    ? "border-indigo-500 bg-indigo-50/60 scale-[1.01] shadow-lg"
                    : ""
                } ${
                  vehicleDocUploading
                    ? "border-orange-400 ring-4 ring-orange-50"
                    : vehicleDocsModal.currentUrl
                      ? "border-emerald-100 bg-white"
                      : "border-dashed border-slate-200 bg-slate-50 hover:border-indigo-300"
                }`}
              >
                {vehicleDocsModal.currentUrl ? (
                  <>
                    {/\.pdf(\?|$)/i.test(vehicleDocsModal.currentUrl) ? (
                      <object
                        data={`${vehicleDocsModal.currentUrl}#toolbar=0&navpanes=0`}
                        type="application/pdf"
                        className="w-full h-full pointer-events-none absolute inset-0"
                      >
                        <div className="w-full h-full flex items-center justify-center text-xs text-slate-500 px-3 text-center">
                          Vista previa limitada. Usa "Ver archivo" para abrirlo.
                        </div>
                      </object>
                    ) : (
                      <img
                        src={vehicleDocsModal.currentUrl}
                        alt="Documento vehículo"
                        className="w-full h-full object-contain p-2"
                      />
                    )}
                    <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2">
                      <a
                        href={vehicleDocsModal.currentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-2 rounded-xl bg-white text-indigo-600 text-xs font-black"
                      >
                        Ver archivo
                      </a>
                      <label className="px-3 py-2 rounded-xl bg-white text-slate-700 text-xs font-black cursor-pointer">
                        Reemplazar
                        <input
                          type="file"
                          className="hidden"
                          accept="application/pdf,image/*"
                          disabled={vehicleDocUploading}
                          onChange={(e) =>
                            uploadVehicleDocumentation(e.target.files?.[0])
                          }
                        />
                      </label>
                      <button
                        type="button"
                        onClick={clearVehicleDocumentation}
                        disabled={vehicleDocUploading}
                        className="px-3 py-2 rounded-xl bg-white text-rose-600 text-xs font-black disabled:opacity-50"
                      >
                        Eliminar
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col p-4 justify-center">
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-300 mb-2 pointer-events-none">
                      {vehicleDocUploading ? (
                        <IconLoader className="animate-spin" size={24} />
                      ) : (
                        <IconUpload size={24} className={vehicleDocDragging ? "text-indigo-500 animate-bounce" : ""} />
                      )}
                      {vehicleDocDragging && (
                        <span className="text-[9px] font-black mt-2 text-indigo-500 uppercase">
                          Soltar aquí
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={pasteVehicleDocumentation}
                        disabled={vehicleDocUploading}
                        className="bg-indigo-600 text-white py-2 rounded-xl text-[10px] font-black uppercase disabled:opacity-50"
                      >
                        Pegar
                      </button>
                      <label className="bg-white border border-slate-200 text-slate-600 py-2 rounded-xl text-[10px] font-black text-center cursor-pointer uppercase hover:bg-slate-50">
                        Subir
                        <input
                          type="file"
                          className="hidden"
                          accept="application/pdf,image/*"
                          disabled={vehicleDocUploading}
                          onChange={(e) =>
                            uploadVehicleDocumentation(e.target.files?.[0])
                          }
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                Arrastrá un archivo o usá pegar/subir. Formatos recomendados: PDF o imagen.
              </p>
            </div>
          </div>
        </div>
      )}

      {choferDocsModal.isOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-slate-800">
                  Documentación del chofer
                </h4>
                <p className="text-[11px] text-slate-500">{choferDocsModal.choferLabel}</p>
              </div>
              <button
                type="button"
                onClick={closeChoferDocsModal}
                className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <IconX size={16} />
              </button>
            </div>
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: "Carnet", url: choferDocsModal.link_carnet },
                { label: "DNI", url: choferDocsModal.link_dni_img },
              ].map(({ label, url }) => (
                <div
                  key={label}
                  className={`rounded-xl border p-3 ${
                    url
                      ? "border-emerald-100 bg-white"
                      : "border-dashed border-amber-200 bg-amber-50/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">{label}</p>
                    {url ? (
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] font-bold text-indigo-600 hover:underline"
                      >
                        Ver archivo
                      </a>
                    ) : (
                      <span className="text-[10px] font-bold text-amber-600">No cargado</span>
                    )}
                  </div>
                  {url ? (
                    /\.pdf(\?|$)/i.test(url) ? (
                      <object
                        data={`${url}#toolbar=0&navpanes=0`}
                        type="application/pdf"
                        className="w-full h-28 rounded-lg border border-slate-100 bg-slate-50"
                      />
                    ) : (
                      <img
                        src={url}
                        alt={label}
                        className="w-full h-28 object-contain rounded-lg border border-slate-100 bg-slate-50"
                      />
                    )
                  ) : (
                    <div className="h-28 rounded-lg border border-dashed border-amber-200 bg-white/60 flex items-center justify-center text-[11px] text-amber-600">
                      Pendiente en ficha del integrante
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {admissionModal.isOpen && (
        <TransportAdmissionModal
          isOpen={admissionModal.isOpen}
          onClose={() =>
            setAdmissionModal({ isOpen: false, transportId: null })
          }
          transporte={transports.find(
            (t) => t.id === admissionModal.transportId,
          )}
          roster={roster}
          regions={regionsList}
          localities={localitiesList}
          supabase={supabase}
          giraId={giraId}
          giraGrupos={giraGrupos}
          onUpdate={refresh}
        />
      )}

      {cnrtModal.isOpen && (
        <CnrtExportModal
          transport={transports.find((t) => t.id === cnrtModal.transportId)}
          events={transportEvents[cnrtModal.transportId] || []}
          onClose={() => setCnrtModal({ isOpen: false, transportId: null })}
          onExport={(sid, eid, format) => handleExportCNRT(sid, eid, format)}
        />
      )}

      {/* NUEVO MODAL PARA CRONOGRAMA */}
      {stopsExportModal.isOpen && (
        <CnrtExportModal
          title="Exportar Solo Paradas"
          transport={transports.find(
            (t) => t.id === stopsExportModal.transportId,
          )}
          events={transportEvents[stopsExportModal.transportId] || []}
          onClose={() =>
            setStopsExportModal({ isOpen: false, transportId: null })
          }
          onExport={(sid, eid, format) => handleExportOnlyStops(sid, eid, format)}
        />
      )}

      <CombinedStopsExportModal
        isOpen={combinedStopsModal.isOpen}
        transports={transports || []}
        selectedTransportIds={combinedStopsModal.selectedTransportIds}
        exportFormat={combinedStopsModal.exportFormat}
        onClose={() =>
          setCombinedStopsModal({
            isOpen: false,
            selectedTransportIds: [],
            exportFormat: "pdf",
          })
        }
        onToggleTransport={handleToggleCombinedTransport}
        onExportFormatChange={(format) =>
          setCombinedStopsModal((prev) => ({ ...prev, exportFormat: format }))
        }
        onExport={handleExportCombinedStops}
      />

      {roadmapModal.isOpen && (
        <CnrtExportModal
          title="Exportar Hoja de Ruta"
          showAlignViaticos
          transport={transports.find((t) => t.id === roadmapModal.transportId)}
          transportId={roadmapModal.transportId}
          events={transportEvents[roadmapModal.transportId] || []}
          viaticosAlignPassengers={passengerList.filter((p) =>
            p.logistics?.transports?.some(
              (t) => String(t.id) === String(roadmapModal.transportId),
            ),
          )}
          viaticosAlignRouteRules={routeRules || []}
          onClose={() => setRoadmapModal({ isOpen: false, transportId: null })}
          onExport={(sid, eid, fmt, opts) =>
            handleExportRoadmap(sid, eid, fmt, opts)
          }
        />
      )}

      {itineraryModal.isOpen && (
        <ItineraryManagerModal
          supabase={supabase}
          isOpen={itineraryModal.isOpen}
          onClose={() =>
            setItineraryModal({ isOpen: false, transportId: null })
          }
          giraId={giraId}
          transportId={itineraryModal.transportId}
          transportName={
            transports.find((t) => t.id === itineraryModal.transportId)
              ?.detalle || "Transporte"
          }
          locations={locationsList}
          localities={localitiesList}
          roster={roster}
          onApplyItinerary={handleInsertItinerary}
        />
      )}

      {boardingModal.isOpen && (
        <BoardingManagerModal
          isOpen={boardingModal.isOpen}
          onClose={closeBoardingModal}
          transportId={boardingModal.transportId}
          initialFilter={boardingModal.initialFilter}
          passengers={passengerList}
          events={transportEvents[boardingModal.transportId] || []}
          onSaveBoarding={handleSaveBoarding}
          onDeleteBoarding={handleDeleteBoardingRule}
        />
      )}

      {rulesModal.isOpen && (
        <StopRulesManager
          isOpen={rulesModal.isOpen}
          onClose={() =>
            setRulesModal({
              isOpen: false,
              event: null,
              type: null,
              transportId: null,
            })
          }
          event={rulesModal.event}
          type={rulesModal.type}
          transportId={rulesModal.transportId}
          supabase={supabase}
          giraId={giraId}
          regions={regionsList}
          localities={localitiesList}
          passengers={passengerList}
          admissionRules={admissionRules}
          routeRules={routeRules}
          giraGrupos={giraGrupos}
          sortedEvents={sortEventsBySchedule(
            transportEvents[rulesModal.transportId] || [],
          )}
          onRefresh={refresh}
        />
      )}

      <TransportShiftScheduleModal
        isOpen={shiftModal.isOpen}
        transportName={shiftModal.transportName}
        events={shiftTargetEvents}
        applyLabel={shiftApplyLabel}
        onClose={() =>
          setShiftModal({ isOpen: false, transportId: null, transportName: "" })
        }
        onApply={(offset) => {
          handleApplyShiftSchedule(offset);
        }}
      />

      <TransportSelectionBar
        count={selectedStops.stops.length}
        allHidden={selectionAllHidden}
        busy={selectionBusy}
        activeTypeIds={selectionTypeIds}
        onClear={clearSelection}
        onShift={openShiftFromSelection}
        onToggleVisibility={toggleSelectionVisibility}
        onChangeType={changeSelectionEventType}
      />

      <EventGruposAssignModal
        isOpen={!!gruposAssignTarget}
        evt={gruposAssignTarget}
        grupoOptions={giraGrupoOptions}
        supabase={supabase}
        onClose={() => setGruposAssignTarget(null)}
        onSaved={(eventId, selectedIds) => {
          setTransportEvents((prev) => {
            const next = { ...prev };
            for (const tId of Object.keys(next)) {
              next[tId] = (next[tId] || []).map((e) => {
                if (e.id !== eventId) return e;
                return {
                  ...e,
                  eventos_grupos: (selectedIds || []).map((gid) => {
                    const g = (giraGrupos || []).find(
                      (x) => Number(x.id) === Number(gid),
                    );
                    return {
                      id_grupo: Number(gid),
                      giras_grupos: g
                        ? { id: g.id, nombre: g.nombre, color: g.color }
                        : { id: Number(gid) },
                    };
                  }),
                };
              });
            }
            return next;
          });
        }}
      />

      <ConfirmModal
        isOpen={deleteTransportModal.isOpen}
        onClose={closeDeleteTransportModal}
        onConfirm={() => {
          void handleConfirmDeleteTransport();
        }}
        title="Eliminar transporte"
        message={`¿Estás seguro? Se eliminarán también ${deleteTransportModal.eventCount} evento${deleteTransportModal.eventCount === 1 ? "" : "s"} de traslado asociado${deleteTransportModal.eventCount === 1 ? "" : "s"} a este vehículo.`}
        confirmText="Eliminar"
        cancelText="Cancelar"
      />
    </div>
  );
}
