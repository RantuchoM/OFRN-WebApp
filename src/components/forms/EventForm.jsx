import React, { useCallback, useMemo, useState, useRef, useEffect } from "react";
import MultiSelectDropdown from "../ui/MultiSelectDropdown";
import {
  fetchGiraGrupos,
  GIRA_GRUPO_DEFAULT_COLORS,
} from "../../services/giraGruposService";
import {
  IconLoader,
  IconX,
  IconCheck,
  IconEdit,
  IconTrash,
  IconCopy,
  IconSettings,
  IconBus,
  IconTag,
  IconAlertCircle,
  IconHistory,
} from "../ui/Icons";
import DateInput from "../ui/DateInput";
import TimeInput from "../ui/TimeInput";
import SearchableSelect from "../ui/SearchableSelect";
import LocationSelectWithCreate from "./LocationSelectWithCreate";
import ConfirmModal from "../ui/ConfirmModal";
import { useAuth } from "../../context/AuthContext";
import {
  formatConcertCreatedLine,
  isConcertHistoryEvent,
} from "../../utils/eventCreationLog";
import { getTransportesByGira } from "../../services/giraService";
import {
  VENUE_STATUS_OPTIONS,
  getVenueStatusById,
} from "../../utils/venueUtils";
import { deriveAgendaPermissions } from "../../utils/agendaPermissions";
import {
  isEventosInternasEmpty,
  sanitizeEventosInternasHtml,
} from "../../utils/eventosInternas";
import { normalizeEventDescripcionHtmlForSave } from "../../utils/eventDescripcionHtml";
import { uploadEventoInternasImage } from "../../services/eventosInternasService";
import FimbaRichTextEditor from "../../views/Fimba/FimbaRichTextEditor";
import {
  defaultHoraForStayTipo,
  extraOnFromTipo,
  shouldApplyStayHoraDefault,
  stayHourCategoryPrompt,
  staySideConfig,
  staySideFromTipo,
  stayTipoForExtra,
} from "../../utils/hotelStayEvents";

const TIPO_TRANSPORTE_SALIDA = 11;
const TIPO_TRANSPORTE_LLEGADA = 12;

export default function EventForm({
  formData,
  setFormData,
  onSave,
  onClose,
  onDelete,
  onDuplicate,
  onOpenHistory,
  loading,
  eventTypes = [],
  locations = [],
  isNew = false,
  supabase,
  onRefreshLocations,
  giraId = null,
}) {
  const { isEditor, isManagement, roles } = useAuth();
  const { canEditEventObservacionesInternas } = useMemo(
    () => deriveAgendaPermissions(roles),
    [roles],
  );
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [stayHourPrompt, setStayHourPrompt] = useState(null);
  const stayPromptDeclinedRef = useRef({ early: false, late: false });
  const stayHoraTouchedRef = useRef(false);
  const isNewEvent = isNew || Boolean(formData?._isNew);
  const [transportesList, setTransportesList] = useState([]);
  const [isEditingVenueStatus, setIsEditingVenueStatus] = useState(false);
  const [gruposOptions, setGruposOptions] = useState([]);
  /** Path Storage para imágenes en alta (antes de tener id de evento). */
  const draftInternasKeyRef = useRef(
    `draft-${
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
    }`,
  );

  // Usar giraId del evento si el padre no pasó giraId (ej. agenda sin gira en URL)
  const effectiveGiraId = giraId ?? formData?.id_gira ?? null;

  const internasStorageKey =
    formData?.id != null && formData.id !== ""
      ? formData.id
      : draftInternasKeyRef.current;

  const uploadInternasImage = useCallback(
    (file) =>
      uploadEventoInternasImage({
        eventoId: internasStorageKey,
        file,
      }),
    [internasStorageKey],
  );

  const isTransportEventType =
    Number(formData.id_tipo_evento) === TIPO_TRANSPORTE_SALIDA ||
    Number(formData.id_tipo_evento) === TIPO_TRANSPORTE_LLEGADA;

  useEffect(() => {
    if (!supabase || effectiveGiraId == null || effectiveGiraId === "") {
      setTransportesList([]);
      return;
    }
    let cancelled = false;
    getTransportesByGira(supabase, effectiveGiraId).then((list) => {
      if (!cancelled) setTransportesList(list || []);
    });
    return () => { cancelled = true; };
  }, [supabase, effectiveGiraId]);

  useEffect(() => {
    if (!supabase || effectiveGiraId == null || effectiveGiraId === "") {
      setGruposOptions([]);
      return;
    }
    let cancelled = false;
    fetchGiraGrupos(supabase, effectiveGiraId).then(({ grupos }) => {
      if (cancelled) return;
      setGruposOptions(
        (grupos || []).map((g) => ({
          value: g.id,
          label: g.nombre,
          color: g.color || GIRA_GRUPO_DEFAULT_COLORS[0],
        })),
      );
    });
    return () => {
      cancelled = true;
    };
  }, [supabase, effectiveGiraId]);

  // Early check-in 14:00 / late check-out 10:00 si el tipo es 40/41 y la hora está vacía
  // o es un placeholder (12:00 logística, mapeo 10/14 invertido).
  useEffect(() => {
    if (!isNewEvent) return;
    if (stayHoraTouchedRef.current) return;
    if (!shouldApplyStayHoraDefault(formData.id_tipo_evento, formData.hora_inicio)) {
      return;
    }
    const canonical = defaultHoraForStayTipo(formData.id_tipo_evento);
    if (!canonical) return;
    setFormData((prev) => ({ ...prev, hora_inicio: canonical }));
  }, [isNewEvent, formData.id_tipo_evento]);

  // Al crear un evento tipo concierto (1), estado de venue por defecto "Solicitado" (id 2).
  // Si el usuario cambia a otro tipo (p. ej. tocó Concierto por error), limpiar venue.
  useEffect(() => {
    if (!isNewEvent) return;
    const isConcierto = Number(formData.id_tipo_evento) === 1;
    if (isConcierto) {
      if (formData.id_estado_venue == null || formData.id_estado_venue === "") {
        setFormData((prev) => ({ ...prev, id_estado_venue: 2 }));
      }
      return;
    }
    if (
      formData.id_estado_venue != null &&
      formData.id_estado_venue !== ""
    ) {
      setFormData((prev) => ({
        ...prev,
        id_estado_venue: null,
        venue_status_note: "",
      }));
    }
  }, [isNewEvent, formData.id_tipo_evento]);

  // En edición: si dejan de ser concierto, no conservar estado/nota de venue en el form.
  useEffect(() => {
    if (isNewEvent) return;
    if (Number(formData.id_tipo_evento) === 1) return;
    if (
      (formData.id_estado_venue != null && formData.id_estado_venue !== "") ||
      (formData.venue_status_note && String(formData.venue_status_note).trim())
    ) {
      setFormData((prev) => ({
        ...prev,
        id_estado_venue: null,
        venue_status_note: "",
      }));
    }
  }, [isNewEvent, formData.id_tipo_evento]);

  const transportOptions = useMemo(() => {
    return transportesList.map((t) => {
      const detalle = t.detalle || "";
      const nombre = t.transportes?.nombre || "";
      const label =
        detalle && nombre
          ? `${detalle} (${nombre})`
          : detalle || nombre || "Transporte";
      return { id: t.id, label };
    });
  }, [transportesList]);

  const needsTransport = isTransportEventType && !formData.id_gira_transporte;
  const hasTipoValue =
    formData.id_tipo_evento != null && formData.id_tipo_evento !== "";
  const tipoInCatalog =
    !eventTypes.length ||
    eventTypes.some(
      (t) => String(t.id) === String(formData.id_tipo_evento),
    );
  const missingTipo = !hasTipoValue;
  const invalidTipo = hasTipoValue && eventTypes.length > 0 && !tipoInCatalog;
  const missingFecha = !formData.fecha;
  const missingHora = !formData.hora_inicio;

  const blockingFields = useMemo(() => {
    const fields = [];
    if (missingTipo) {
      fields.push({
        key: "tipo",
        label: "Tipo de evento",
        message: "Elegí un tipo de evento para guardar",
      });
    } else if (invalidTipo) {
      fields.push({
        key: "tipo",
        label: "Tipo de evento",
        message: "Elegí un tipo de evento válido para guardar",
      });
    }
    if (missingFecha) {
      fields.push({
        key: "fecha",
        label: "Fecha",
        message: "Indicá la fecha para guardar",
      });
    }
    if (missingHora) {
      fields.push({
        key: "hora",
        label: "Hora de inicio",
        message: "Indicá la hora de inicio para guardar",
      });
    }
    if (needsTransport) {
      fields.push({
        key: "transporte",
        label: "Vehículo",
        message: "Elegí un vehículo de la gira para guardar",
      });
    }
    return fields;
  }, [
    missingTipo,
    invalidTipo,
    missingFecha,
    missingHora,
    needsTransport,
  ]);

  const canSave = blockingFields.length === 0;
  const tipoError = blockingFields.find((f) => f.key === "tipo");
  const fechaError = blockingFields.find((f) => f.key === "fecha");
  const horaError = blockingFields.find((f) => f.key === "hora");

  // 1. Referencia inicial y detección de cambios
  const initialData = useMemo(() => ({ ...formData }), []);
  const isDirty = useMemo(() => {
    return JSON.stringify(initialData) !== JSON.stringify(formData);
  }, [formData, initialData]);

  // 2. Opciones de ubicación
  const locationOptions = useMemo(() => {
    return locations.map((l) => ({
      id: l.id,
      label: `${l.nombre} (${l.localidades?.localidad || l.localidad?.localidad || "S/D"})`,
    }));
  }, [locations]);
  // 2. CREAR LA REFERENCIA
  const editorRef = useRef(null);

  const syncDescripcionFromEditor = () => {
    if (!editorRef.current) return;
    const cleaned = normalizeEventDescripcionHtmlForSave(
      editorRef.current.innerHTML,
    );
    if (editorRef.current.innerHTML !== cleaned) {
      editorRef.current.innerHTML = cleaned;
    }
    setFormData((prev) => ({ ...prev, descripcion: cleaned }));
  };

  // 3. FUNCIÓN CORREGIDA (Usa la ref y verifica que exista)
  const handleExecCommand = (command) => {
    // 1. Asegurar que tenemos la referencia antes de nada
    if (!editorRef.current) return;

    // 2. Ejecutar el comando. Esto modificará el DOM del div.
    document.execCommand(command, false, null);

    // 3. Forzar el foco de vuelta al editor para mantener la selección
    // (Esto es crucial para poder hacer click en "B" y luego en "I" seguido)
    editorRef.current.focus();

    // 4. Actualizar el estado manualmente leyendo el DOM actual
    syncDescripcionFromEditor();
  };

  const handleDescripcionPaste = (e) => {
    e.preventDefault();
    if (!editorRef.current) return;
    const html = e.clipboardData?.getData("text/html") || "";
    const plain = e.clipboardData?.getData("text/plain") || "";
    const fragment = html
      ? normalizeEventDescripcionHtmlForSave(html)
      : String(plain)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/\r\n|\r|\n/g, "<br>");
    document.execCommand("insertHTML", false, fragment || "");
    syncDescripcionFromEditor();
  };
  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const staySide = staySideFromTipo(formData.id_tipo_evento);
  const stayCfg = staySide ? staySideConfig(staySide) : null;
  const stayExtraOn = stayCfg
    ? extraOnFromTipo(stayCfg.side, formData.id_tipo_evento)
    : false;

  useEffect(() => {
    stayPromptDeclinedRef.current = { early: false, late: false };
  }, [staySide]);

  const handleStayExtraToggle = (nextOn) => {
    if (!stayCfg) return;
    const kind = stayCfg.side === "checkin" ? "early" : "late";
    stayPromptDeclinedRef.current[kind] = !nextOn;
    setStayHourPrompt(null);
    handleChange("id_tipo_evento", stayTipoForExtra(stayCfg.side, nextOn));
  };

  const handleTipoChange = (id) => {
    const next = id == null ? "" : id;
    const prevSide = staySideFromTipo(formData.id_tipo_evento);
    const nextSide = staySideFromTipo(next);
    if (prevSide && nextSide === prevSide && !extraOnFromTipo(nextSide, next)) {
      stayPromptDeclinedRef.current[nextSide === "checkin" ? "early" : "late"] =
        true;
    }
    if (prevSide !== nextSide) {
      stayPromptDeclinedRef.current = { early: false, late: false };
    }
    setStayHourPrompt(null);
    handleChange("id_tipo_evento", next);
  };

  const maybeStayHourPrompt = (tipoId, hora, pendingSave) => {
    const prompt = stayHourCategoryPrompt(tipoId, hora);
    if (!prompt || stayPromptDeclinedRef.current[prompt.kind]) return false;
    setStayHourPrompt({ ...prompt, pendingSave: Boolean(pendingSave) });
    return true;
  };

  const handleHoraInicioChange = (val) => {
    const prev = String(formData.hora_inicio || "").slice(0, 5);
    const next = String(val || "").slice(0, 5);
    stayHoraTouchedRef.current = true;
    handleChange("hora_inicio", val);
    if (!next || prev === next) return;
    maybeStayHourPrompt(formData.id_tipo_evento, val, false);
  };

  const eventTypeOptions = useMemo(
    () =>
      (eventTypes || []).map((t) => ({
        id: t.id,
        label: t.nombre,
        subLabel:
          t.categorias_tipos_eventos?.nombre ||
          t.categoria?.nombre ||
          t.categoria_nombre ||
          null,
        color: t.color || "#94a3b8",
      })),
    [eventTypes],
  );

  // 3. FUNCIONES DE CIERRE (Ajustadas a tu ConfirmModal)
  const emitSave = useCallback(
    (nextTipoId) => {
      const next = {
        ...formData,
        descripcion: normalizeEventDescripcionHtmlForSave(formData.descripcion),
        ...(nextTipoId != null ? { id_tipo_evento: nextTipoId } : {}),
      };
      if (
        nextTipoId != null &&
        Number(nextTipoId) !== Number(formData.id_tipo_evento)
      ) {
        setFormData(next);
      }
      onSave(next);
    },
    [formData, onSave, setFormData],
  );

  const handleAttemptSave = () => {
    if (!canSave) return;
    if (maybeStayHourPrompt(formData.id_tipo_evento, formData.hora_inicio, true)) {
      return;
    }
    const cleanedDescripcion = normalizeEventDescripcionHtmlForSave(
      formData.descripcion,
    );
    onSave({ ...formData, descripcion: cleanedDescripcion });
  };

  const handleSafeClose = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (isDirty) {
      setShowExitConfirm(true);
    } else {
      onClose(); // Si no hay cambios, cerramos directo
    }
  };

  return (
    <div
      className="bg-white w-full max-w-md rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 flex flex-col max-h-[90vh] relative"
      onClick={(e) => e.stopPropagation()}
    >
      {/* HEADER */}
      <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
        <div className="min-w-0 pr-2">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <IconEdit size={18} /> {isNewEvent ? "Nuevo Evento" : "Editar Evento"}
          </h3>
          {!isNewEvent && isConcertHistoryEvent(formData) && formatConcertCreatedLine(formData) ? (
            <p className="text-[10px] text-slate-500 mt-0.5 truncate">
              {formatConcertCreatedLine(formData)}
            </p>
          ) : null}
        </div>
        <button
          onClick={handleSafeClose}
          className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-200 transition-colors"
        >
          <IconX size={20} />
        </button>
      </div>

      {/* BODY */}
      <div className="p-5 space-y-5 overflow-y-auto">
        {blockingFields.length > 0 && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
          >
            <IconAlertCircle
              size={16}
              className="mt-0.5 shrink-0 text-red-600"
            />
            <div>
              <p className="font-bold">No se puede guardar todavía</p>
              <ul className="mt-0.5 list-disc space-y-0.5 pl-4">
                {blockingFields.map((field) => (
                  <li key={field.key}>{field.message}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
        <div className="col-span-2">
          <div className="flex justify-between items-end mb-1">
            <label className="text-[10px] uppercase font-bold text-slate-500">
              Descripción / Título
            </label>

            <div className="flex gap-1 bg-slate-100 p-0.5 rounded border border-slate-200">
              <button
                type="button"
                // onMouseDown evita que el editor pierda el foco al hacer click en el botón
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleExecCommand("bold");
                }}
                className="w-6 h-6 flex items-center justify-center rounded hover:bg-white text-slate-700 font-bold text-xs transition-colors"
                title="Negrita"
              >
                B
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleExecCommand("italic");
                }}
                className="w-6 h-6 flex items-center justify-center rounded hover:bg-white text-slate-700 italic text-xs transition-colors"
                title="Cursiva"
              >
                I
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleExecCommand("underline");
                }}
                className="w-6 h-6 flex items-center justify-center rounded hover:bg-white text-slate-700 underline text-xs transition-colors"
                title="Subrayado"
              >
                U
              </button>
            </div>
          </div>

          <div className="w-full border border-slate-300 rounded overflow-hidden focus-within:ring-2 focus-within:ring-indigo-200 focus-within:border-indigo-500 transition-all">
            <div
              ref={editorRef}
              id="rich-editor"
              contentEditable
              suppressContentEditableWarning={true}
              className="p-3 text-sm outline-none min-h-[80px] max-h-[150px] overflow-y-auto bg-white whitespace-pre-wrap text-slate-800"
              onPaste={handleDescripcionPaste}
              // CORRECCIÓN CLAVE AQUÍ:
              onInput={(e) => {
                // 1. Capturamos el valor INMEDIATAMENTE en una variable
                // No usamos e.currentTarget dentro del setFormData porque el evento puede limpiarse
                const htmlContent = e.currentTarget.innerHTML;

                // 2. Actualizamos el estado usando esa variable
                setFormData((prev) => ({ ...prev, descripcion: htmlContent }));
              }}
              // Manejo del foco inicial (solo si está vacío y tenemos datos)
              onFocus={() => {
                if (
                  editorRef.current &&
                  !editorRef.current.innerHTML &&
                  formData.descripcion
                ) {
                  editorRef.current.innerHTML =
                    normalizeEventDescripcionHtmlForSave(formData.descripcion);
                }
              }}
            />
          </div>

          {/* Efecto para cargar el valor inicial una sola vez al montar o cambiar el evento */}
          {React.useEffect(() => {
            // Solo si tenemos referencia y datos
            if (editorRef.current && formData.descripcion !== undefined) {
              const cleaned = normalizeEventDescripcionHtmlForSave(
                formData.descripcion,
              );
              // Y SOLO si el contenido visual es diferente al dato (para evitar loops)
              if (editorRef.current.innerHTML !== cleaned) {
                // Y CRUCIAL: Solo si NO estamos escribiendo en él activamente
                if (document.activeElement !== editorRef.current) {
                  editorRef.current.innerHTML = cleaned;
                }
              }
            }
          }, [formData.id, formData.descripcion])}
          {/* Dependencia formData.id para que se resetee al cambiar de evento, pero no en cada letra */}

          <p className="text-[9px] text-slate-400 mt-1 text-right">
            Escribe libremente. Usa los botones para formato. Sin color de letra
            (se limpia al pegar/guardar).
          </p>
        </div>
        <div className="flex items-stretch gap-2">
          <div className="flex-1 min-w-0 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <DateInput
                  label="Fecha*"
                  value={formData.fecha || ""}
                  onChange={(val) => handleChange("fecha", val)}
                  className={
                    fechaError
                      ? "border border-red-500 bg-white ring-1 ring-red-400"
                      : undefined
                  }
                />
                {fechaError && (
                  <p className="mt-1 text-[11px] font-medium text-red-600">
                    {fechaError.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  className={`block text-[10px] font-bold uppercase mb-1 ${
                    tipoError ? "text-red-600" : "text-slate-500"
                  }`}
                >
                  Tipo de Evento*
                </label>
                <SearchableSelect
                  options={eventTypeOptions}
                  value={formData.id_tipo_evento || null}
                  onChange={handleTipoChange}
                  placeholder="Buscar tipo..."
                  dropdownMinWidth={280}
                  invalid={Boolean(tipoError)}
                />
                {tipoError && (
                  <p className="mt-1 text-[11px] font-medium text-red-600">
                    {tipoError.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <TimeInput
                  label="Hora Inicio*"
                  value={formData.hora_inicio || ""}
                  onChange={handleHoraInicioChange}
                  className={
                    horaError
                      ? "border border-red-500 rounded text-sm bg-white ring-1 ring-red-400"
                      : undefined
                  }
                />
                {horaError && (
                  <p className="mt-1 text-[11px] font-medium text-red-600">
                    {horaError.message}
                  </p>
                )}
              </div>
              <TimeInput
                label="Hora Fin"
                value={formData.hora_fin || ""}
                onChange={(val) => handleChange("hora_fin", val)}
              />
            </div>
          </div>
          {stayCfg ? (
            <button
              type="button"
              title={stayCfg.extraTitle}
              aria-pressed={stayExtraOn}
              onClick={() => handleStayExtraToggle(!stayExtraOn)}
              className={`shrink-0 w-16 rounded-lg border-2 flex flex-col items-center justify-center gap-1 px-1 transition-colors ${
                stayExtraOn
                  ? stayCfg.side === "checkin"
                    ? "border-sky-600 bg-sky-600 text-white"
                    : "border-amber-600 bg-amber-600 text-white"
                  : "border-slate-200 bg-white text-slate-400 hover:border-slate-300 hover:text-slate-500"
              }`}
            >
              <span
                className={`w-5 h-5 rounded border flex items-center justify-center ${
                  stayExtraOn
                    ? "bg-white/20 border-white"
                    : "border-slate-300 bg-white"
                }`}
              >
                {stayExtraOn ? (
                  <IconCheck size={14} className="text-white" />
                ) : null}
              </span>
              <span className="text-[8px] font-black uppercase leading-tight text-center tracking-tight">
                {stayCfg.extraLabel}
              </span>
            </button>
          ) : null}
        </div>

        {/* Estado de venue (solo conciertos) */}
        {Number(formData.id_tipo_evento) === 1 && (
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs text-slate-700 flex items-center gap-2">
                <span
                  className="inline-block w-2 h-2 rounded-full border border-slate-200"
                  style={{
                    backgroundColor:
                      getVenueStatusById(formData.id_estado_venue)?.color ||
                      "#e5e7eb",
                  }}
                />
                <div>
                  <span className="font-bold uppercase text-[10px] text-slate-500 block">
                    Estado de Venue
                  </span>
                  <span className="text-sm">
                    {(() => {
                      const status = getVenueStatusById(
                        formData.id_estado_venue,
                      );
                      const statusText = status ? status.nombre : "Sin estado";
                      const note = formData.venue_status_note || "";
                      const noteText = note ? `Nota: ${note}` : "Sin nota";
                      return `${statusText}. ${noteText}`;
                    })()}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingVenueStatus((prev) => !prev)}
                className="text-xs font-bold px-3 py-1.5 rounded-full border border-indigo-200 text-indigo-700 bg-white hover:bg-indigo-50 hover:border-indigo-300 transition-colors"
              >
                {isEditingVenueStatus ? "Cancelar cambio" : "Cambiar estado"}
              </button>
            </div>

            {isEditingVenueStatus && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200 mt-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                    Nuevo estado
                  </label>
                  <div className="relative">
                    <div
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 rounded-md border border-slate-200 shadow-sm pointer-events-none z-10"
                      style={{
                        backgroundColor:
                          getVenueStatusById(formData.id_estado_venue)?.color ||
                          "transparent",
                      }}
                    ></div>
                    <select
                      className="w-full border border-slate-300 rounded-lg py-2 pl-7 pr-8 text-sm focus:ring-2 focus:ring-indigo-500 outline-none appearance-none bg-white cursor-pointer hover:bg-slate-50 transition-colors"
                      value={formData.id_estado_venue || ""}
                      onChange={(e) =>
                        handleChange(
                          "id_estado_venue",
                          e.target.value ? Number(e.target.value) : null,
                        )
                      }
                    >
                      <option value="">Sin estado</option>
                      {VENUE_STATUS_OPTIONS.map((status) => (
                        <option key={status.id} value={status.id}>
                          {status.nombre}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                      <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                        <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                      </svg>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                    Nota de cambio (obligatoria)
                  </label>
                  <textarea
                    rows={2}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs resize-none focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder='Ej: Solicitado. Nota: "Enviado mail a la sala"...'
                    value={formData.venue_status_note || ""}
                    onChange={(e) =>
                      handleChange("venue_status_note", e.target.value)
                    }
                  />
                </div>
              </div>
            )}
          </div>
        )}

        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
            Ubicación / Sala
          </label>
          {supabase && onRefreshLocations ? (
            <LocationSelectWithCreate
              supabase={supabase}
              options={locationOptions}
              value={formData.id_locacion}
              onChange={(val) => handleChange("id_locacion", val)}
              onRefresh={onRefreshLocations}
              placeholder="Buscar ubicación..."
            />
          ) : (
            <SearchableSelect
              options={locationOptions}
              value={formData.id_locacion}
              onChange={(val) => handleChange("id_locacion", val)}
              placeholder="Buscar ubicación..."
              className="w-full"
            />
          )}
        </div>

        {isTransportEventType && (
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 flex items-center gap-2">
              <IconBus size={14} className="text-indigo-500" />
              Vehículo de la gira *
            </label>
            {transportOptions.length === 0 ? (
              <p className="text-xs text-amber-600 py-1">
                No hay transportes cargados en esta gira. Cargá la flota en Logística.
              </p>
            ) : (
              <SearchableSelect
                options={transportOptions}
                value={formData.id_gira_transporte}
                onChange={(val) => handleChange("id_gira_transporte", val)}
                placeholder="Elegir transporte..."
                className="w-full border border-slate-300 rounded-lg"
              />
            )}
            {needsTransport && (
              <p className="text-xs text-red-600 mt-1 font-medium">
                Para eventos de Salida/Viaje o Llegada/Traslado es obligatorio elegir un vehículo.
              </p>
            )}
          </div>
        )}

        {Number(formData.id_tipo_evento) === 1 && (
          <label className="flex cursor-pointer select-none items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 group">
            <div
              className={`flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                formData.es_didactico
                  ? "border-emerald-600 bg-emerald-600"
                  : "border-slate-300 bg-white group-hover:border-emerald-400"
              }`}
            >
              {formData.es_didactico && (
                <IconCheck size={14} className="text-white" strokeWidth={3} />
              )}
            </div>
            <input
              type="checkbox"
              className="hidden"
              checked={formData.es_didactico || false}
              onChange={(e) => handleChange("es_didactico", e.target.checked)}
            />
            <div className="flex flex-col">
              <span className="text-xs font-bold uppercase text-slate-700">
                Concierto didáctico
              </span>
              <span className="text-[10px] font-medium text-slate-400">
                Cuenta como ½ servicio en el reporte de cantidad de servicios
              </span>
            </div>
          </label>
        )}

        {Number(formData.id_tipo_evento) === 1 && (
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
              Observaciones aforo
            </label>
            <textarea
              rows={3}
              className="w-full border border-slate-300 rounded-lg p-2 text-sm resize-y focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="Notas de aforo de este espectáculo…"
              value={formData.observaciones_aforo || ""}
              onChange={(e) => handleChange("observaciones_aforo", e.target.value)}
            />
            <p className="text-[9px] text-slate-400">
              Por concierto (no por sala). Distinto del aforo numérico de la locación.
            </p>
          </div>
        )}

        {(isEditor || isManagement) && (
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
            <label className="flex items-center gap-3 cursor-pointer select-none group">
              <div
                className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${formData.tecnica ? "bg-indigo-600 border-indigo-600" : "bg-white border-slate-300 group-hover:border-indigo-400"}`}
              >
                {formData.tecnica && (
                  <IconCheck size={14} className="text-white" strokeWidth={3} />
                )}
              </div>
              <input
                type="checkbox"
                className="hidden"
                checked={formData.tecnica || false}
                onChange={(e) => handleChange("tecnica", e.target.checked)}
              />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-700 uppercase flex items-center gap-1">
                  <IconSettings size={12} className="text-slate-400" /> Evento
                  Técnico
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  Visible solo para gestión técnica y producción
                </span>
              </div>
            </label>
          </div>
        )}

        {canEditEventObservacionesInternas && (
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase">
              Observaciones internas
            </label>
            <FimbaRichTextEditor
              value={formData.observaciones_internas || ""}
              onChange={(html) => handleChange("observaciones_internas", html)}
              uploadFile={uploadInternasImage}
              placeholder="Notas solo para staff…"
              emptyLabel="Sin observaciones internas"
              sanitizeHtml={sanitizeEventosInternasHtml}
              isEmptyHtml={isEventosInternasEmpty}
              className="border border-slate-200 rounded-lg overflow-hidden bg-white"
            />
            <p className="text-[9px] text-slate-400">
              Solo staff (editores / técnicos). No sale en exports públicos ni
              vistas de consulta.
            </p>
          </div>
        )}

        {effectiveGiraId != null &&
          effectiveGiraId !== "" &&
          gruposOptions.length > 0 && (
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                <IconTag size={12} /> Grupos de convocatoria
              </label>
              <MultiSelectDropdown
                placeholder="Todos (sin filtro de grupo)"
                options={gruposOptions}
                value={(formData.selectedGrupos || []).map(Number)}
                onChange={(arr) => handleChange("selectedGrupos", arr)}
              />
              <p className="text-[9px] text-slate-400">
                Vacío = visible para todo el roster. Con grupos = solo esos
                miembros (editores ven todos).
              </p>
            </div>
          )}
      </div>

      {/* FOOTER */}
      <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-between items-center shrink-0">
        <div className="flex gap-2">
          {!isNewEvent && (
            <>
              {onDelete && (
                <button
                  onClick={onDelete}
                  disabled={loading}
                  className="p-2 text-red-500 hover:bg-red-50 border border-red-200 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold"
                >
                  <IconTrash size={16} />{" "}
                  <span className="hidden sm:inline">Eliminar</span>
                </button>
              )}
              {onDuplicate && (
                <button
                  onClick={onDuplicate}
                  disabled={loading}
                  className="p-2 text-indigo-600 hover:bg-indigo-50 border border-indigo-200 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold"
                >
                  <IconCopy size={16} />{" "}
                  <span className="hidden sm:inline">Duplicar</span>
                </button>
              )}
              {onOpenHistory && (
                <button
                  type="button"
                  onClick={onOpenHistory}
                  disabled={loading}
                  className="p-2 text-indigo-600 hover:bg-indigo-50 border border-indigo-200 rounded-lg transition-colors"
                  title="Ver historial"
                  aria-label="Ver historial"
                >
                  <IconHistory size={16} />
                </button>
              )}
            </>
          )}
        </div>

        <div className="flex flex-col items-end gap-1">
          {!canSave && blockingFields[0] && (
            <p className="max-w-[220px] text-right text-[10px] font-medium text-red-600">
              {blockingFields[0].message}
            </p>
          )}
          <div className="flex gap-2">
          <button
            onClick={handleSafeClose}
            className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleAttemptSave}
            disabled={loading || !canSave}
            title={
              canSave
                ? undefined
                : blockingFields.map((f) => f.message).join(". ")
            }
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-95"
          >
            {loading ? (
              <IconLoader className="animate-spin" />
            ) : (
              <IconCheck size={18} />
            )}
            {isNewEvent ? "Crear" : "Guardar"}
          </button>
          </div>
        </div>
      </div>

      {/* MODAL DE CONFIRMACIÓN - Usando tus props: isOpen, onClose, onConfirm */}
      <ConfirmModal
        isOpen={showExitConfirm}
        onClose={() => setShowExitConfirm(false)} // 'onClose' vuelve al formulario
        onConfirm={onClose} // 'onConfirm' ejecuta el cierre real del formulario
        title="Cambios sin guardar"
        message="Tienes modificaciones pendientes. Si sales ahora, se perderán todos los cambios realizados en este evento."
        confirmText="Descartar y salir"
        cancelText="Continuar editando"
        overlayClassName="z-[10050]"
      />
      <ConfirmModal
        isOpen={Boolean(stayHourPrompt)}
        onClose={() => setStayHourPrompt(null)}
        onConfirm={() => {
          const prompt = stayHourPrompt;
          setStayHourPrompt(null);
          if (!prompt) return;
          if (prompt.pendingSave) {
            emitSave(prompt.yesTipoId);
            return;
          }
          setFormData((prev) => ({
            ...prev,
            id_tipo_evento: prompt.yesTipoId,
          }));
        }}
        title={stayHourPrompt?.title || ""}
        message={stayHourPrompt?.message || ""}
        confirmText="Sí"
        hideCancel
        overlayClassName="z-[11000]"
        secondaryAction={{
          label: "No",
          onClick: () => {
            const prompt = stayHourPrompt;
            setStayHourPrompt(null);
            if (!prompt) return;
            stayPromptDeclinedRef.current[prompt.kind] = true;
            if (prompt.pendingSave) emitSave(null);
          },
        }}
      />
    </div>
  );
}
