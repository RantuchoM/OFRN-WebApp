import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { membershipActiveOnProgramDate } from "../../utils/ensembleMembership";
import {
  IconCheck,
  IconX,
  IconLoader,
  IconFilter,
  IconTrash,
  IconPlus,
  IconRefresh,
  IconChevronDown,
  IconSearch,
  IconAlertTriangle,
  IconSend,
} from "../../components/ui/Icons";
import {
  getProgramStyle,
  inferDefaultTourRole,
  resolveTourRoleOverride,
  stampRosterActor,
} from "../../utils/giraUtils";
import { bajaGirasIntegrantes } from "../../services/giraRosterAudit";
import { useAuth } from "../../context/AuthContext";
import NotificationQueuePanel from "../../components/giras/NotificationQueuePanel";
import RosterRolModal from "../../components/giras/RosterRolModal";
import RosterRolFuncionTags from "../../components/giras/RosterRolFuncionTags";
import DateInput from "../../components/ui/DateInput";
import { toast } from "sonner";
import { touchOrganicoConvocado } from "../../services/organicoConvocadoService";
import {
  cubreALabelFromRef,
  sanitizeFuncionPayload,
} from "../../utils/funcionGira";
import { seatingApellidoNombre } from "../../utils/integranteDisplayName";
import { normalizeForSearch, splitSearchTokens } from "../../utils/sanitize";

// --- HELPERS ---
const getMonthName = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const userTimezoneOffset = date.getTimezoneOffset() * 60000;
  const adjustedDate = new Date(date.getTime() + userTimezoneOffset);
  return new Intl.DateTimeFormat("es-ES", { month: "long" }).format(adjustedDate);
};

const formatDateDayMonth = (dateString) => {
  if (!dateString) return "-";
  const d = new Date(dateString);
  return `${d.getUTCDate().toString().padStart(2, '0')}/${(d.getUTCMonth() + 1).toString().padStart(2, '0')}`;
};

const isoFromDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const yearBounds = (year) => ({
  from: `${year}-01-01`,
  to: `${year}-12-31`,
});

/** El programa pisa el rango si empieza antes del fin y termina después del inicio. */
const programOverlapsRange = (program, from, to) => {
  if (!from || !to) return true;
  const start = program?.fecha_desde || "";
  const end = program?.fecha_hasta || program?.fecha_desde || "";
  if (!start) return false;
  const a = from <= to ? from : to;
  const b = from <= to ? to : from;
  return start <= b && end >= a;
};

// --- COMPONENTE INTERNO: DROPDOWN MULTI-SELECCIÓN ---
const MultiFilterDropdown = ({ label, options, selected, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target))
        setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const toggleOption = (val) => {
    let newSet = new Set(selected);
    if (val === "TODOS") {
        onChange(newSet.has("TODOS") ? newSet : new Set(["TODOS"]));
        setIsOpen(false);
        return;
    }
    if (newSet.has("TODOS")) newSet.delete("TODOS");
    if (newSet.has(val)) newSet.delete(val);
    else newSet.add(val);
    if (newSet.size === 0) newSet.add("TODOS");
    onChange(newSet);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold border transition-all ${
          selected.size > 0 && !selected.has("TODOS")
            ? "bg-indigo-50 border-indigo-200 text-indigo-700"
            : "bg-white border-slate-300 text-slate-600 hover:bg-slate-50"
        }`}
      >
        <IconFilter size={14} />
        {label} {selected.size > 0 && !selected.has("TODOS") && `(${selected.size})`}
        <IconChevronDown size={12} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-56 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
            <div 
                className={`p-2 border-b border-slate-50 hover:bg-slate-50 cursor-pointer text-xs font-bold ${selected.has("TODOS") ? "text-indigo-600 bg-indigo-50/50" : "text-slate-500"}`}
                onClick={() => toggleOption("TODOS")}
            >
                Todos
            </div>
            <div className="max-h-60 overflow-y-auto p-1">
                {options.map(opt => (
                    <div 
                        key={opt.value} 
                        onClick={() => toggleOption(opt.value)}
                        className="flex items-center gap-2 p-2 hover:bg-indigo-50 rounded-lg cursor-pointer"
                    >
                        <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${selected.has(opt.value) ? "bg-indigo-600 border-indigo-600" : "border-slate-300"}`}>
                            {selected.has(opt.value) && <IconCheck size={10} className="text-white" />}
                        </div>
                        <span className="text-xs text-slate-700">{opt.label}</span>
                    </div>
                ))}
            </div>
        </div>
      )}
    </div>
  );
};

export default function MusicianTourManager({
  supabase,
  musician,
  listHidden = false,
  registerLeaveGuard,
}) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [giras, setGiras] = useState([]);
  const [overrides, setOverrides] = useState({});
  const [sourcesMap, setSourcesMap] = useState({});
  const [dbMusicianData, setDbMusicianData] = useState(null);
  const [rolesList, setRolesList] = useState([]);
  const [ensembleMap, setEnsembleMap] = useState({});
  const [processingId, setProcessingId] = useState(null);
  const [savingRol, setSavingRol] = useState(false);
  const [pendingNotifications, setPendingNotifications] = useState([]);
  const [showExitConfirmModal, setShowExitConfirmModal] = useState(false);
  const notificationQueueRef = useRef(null);
  const pendingLeaveProceedRef = useRef(null);
  const pendingNotificationsRef = useRef(pendingNotifications);
  pendingNotificationsRef.current = pendingNotifications;
  const [rolModal, setRolModal] = useState(null);
  const [ausentes, setAusentes] = useState([]);
  const [programQuery, setProgramQuery] = useState("");

  const TOUR_TYPE_OPTIONS = [
    "Sinfónico",
    "Camerata Filarmónica",
    "Ensamble",
    "Jazz Band",
    "Comisión",
  ];
  const DEFAULT_SELECTED_TOUR_TYPES = new Set(
    TOUR_TYPE_OPTIONS.filter((t) => t !== "Comisión"),
  );

  // Filtros
  const [selectedTypes, setSelectedTypes] = useState(
    () => new Set(DEFAULT_SELECTED_TOUR_TYPES),
  );
  const [selectedStatuses, setSelectedStatuses] = useState(new Set(["TODOS"]));
  const [dateFrom, setDateFrom] = useState(() => isoFromDate(new Date()));
  const [dateTo, setDateTo] = useState(
    () => `${new Date().getFullYear()}-12-31`,
  );
  /** Solo programas en los que el músico está convocado (presente). */
  const [soloConvocadas, setSoloConvocadas] = useState(true);

  useEffect(() => {
    if (musician?.id) {
        fetchData();
    }
  }, [musician?.id, dateFrom, dateTo]);

  useEffect(() => {
    if (pendingNotifications.length === 0) return;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [pendingNotifications.length]);

  useEffect(() => {
    if (typeof registerLeaveGuard !== "function") return undefined;
    registerLeaveGuard((proceed) => {
      if ((pendingNotificationsRef.current || []).length === 0) {
        proceed?.();
        return;
      }
      pendingLeaveProceedRef.current = proceed;
      setShowExitConfirmModal(true);
    });
    return () => registerLeaveGuard(null);
  }, [registerLeaveGuard]);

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

  const shouldQueueConvocatoriaMail = useCallback(
    (program) =>
      program?.notificacion_inicial_enviada === true &&
      program?.notificaciones_habilitadas !== false &&
      Boolean(musician?.mail?.trim()),
    [musician?.mail],
  );

  const enqueueConvocatoriaNotification = useCallback(
    (program, variant, reason) => {
      if (!shouldQueueConvocatoriaMail(program)) return false;
      const nombreCompleto =
        `${musician.apellido || ""}, ${musician.nombre || ""}`.trim() ||
        musician.nombre_completo ||
        "Participante";
      const ctx = notifGiraContext(program);
      setPendingNotifications((prev) => [
        ...prev,
        {
          id: `musician-tour-${program.id}-${variant}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          variant,
          emails: [musician.mail.trim()],
          nombres: [nombreCompleto],
          reason,
          ...ctx,
        },
      ]);
      return true;
    },
    [musician, notifGiraContext, shouldQueueConvocatoriaMail],
  );

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Catálogos
      const [rolesRes, ensemblesRes] = await Promise.all([
        supabase.from("roles").select("id, color, orden").order("orden"),
        supabase.from("ensambles").select("id, ensamble")
      ]);
      
      if (rolesRes.data) setRolesList(rolesRes.data);
      if (ensemblesRes.data) {
        const eMap = {};
        ensemblesRes.data.forEach(e => eMap[e.id] = e.ensamble);
        setEnsembleMap(eMap);
      }

      // 2. Datos del músico
      const { data: dbMusician, error: errMus } = await supabase
        .from("integrantes")
        .select(`
            id, condicion, fecha_alta, fecha_baja, id_instr,
            instrumentos (familia, rol_gira_default),
            integrantes_ensambles (id, id_ensamble, fecha_desde, fecha_hasta)
        `)
        .eq("id", musician.id)
        .single();

      if (errMus) throw errMus;
      setDbMusicianData(dbMusician);

      // 3. Giras
      let query = supabase
        .from("programas")
        .select(
          "id, nombre_gira, subtitulo, fecha_desde, fecha_hasta, tipo, estado, mes_letra, zona, nomenclador, notificaciones_habilitadas, notificacion_inicial_enviada",
        )
        .order("fecha_desde", { ascending: true });

      const rangeStart = dateFrom <= dateTo ? dateFrom : dateTo;
      const rangeEnd = dateFrom <= dateTo ? dateTo : dateFrom;
      if (rangeStart && rangeEnd) {
        query = query
          .lte("fecha_desde", rangeEnd)
          .or(`fecha_hasta.gte.${rangeStart},fecha_hasta.is.null`);
      }

      const { data: girasData, error: errGiras } = await query;
      if (errGiras) throw errGiras;

      if (!girasData || girasData.length === 0) {
        setGiras([]);
        setLoading(false);
        return;
      }

      // 4. Fuentes y Overrides
      const giraIds = girasData.map((g) => g.id);
      
      const { data: fuentesData } = await supabase
        .from("giras_fuentes")
        .select("*")
        .in("id_gira", giraIds);

      const fMap = {};
      fuentesData?.forEach((f) => {
        if (!fMap[f.id_gira]) fMap[f.id_gira] = [];
        fMap[f.id_gira].push(f);
      });

      const { data: overridesData } = await supabase
        .from("giras_integrantes")
        .select(
          "id, id_gira, estado, rol, abona_reemplazo, abona_licencia, funcion, id_cubre_a, cubre_a:integrantes!giras_integrantes_id_cubre_a_fkey(nombre, apellido, nombre_preferencia, apellido_preferencia)",
        )
        .eq("id_integrante", musician.id)
        .in("id_gira", giraIds);

      const oMap = {};
      overridesData?.forEach((o) => {
        oMap[o.id_gira] = o;
      });

      setGiras(girasData);
      setSourcesMap(fMap);
      setOverrides(oMap);
    } catch (error) {
      console.error("Error cargando datos:", error);
    } finally {
      setLoading(false);
    }
  };

  // --- CÁLCULO DE ESTADO ---
  const processedGiras = useMemo(() => {
    if (!dbMusicianData) return [];

    const normalize = (str) => str ? String(str).toLowerCase().trim() : "";

    const instrumentoRel = dbMusicianData.instrumentos;
    const instrumentoObj = Array.isArray(instrumentoRel) ? instrumentoRel[0] : instrumentoRel;
    const myFamily = normalize(instrumentoObj?.familia);
    const isEstable = normalize(dbMusicianData.condicion) === "estable" || normalize(dbMusicianData.condicion) === "contratado"; 
    
    const ieRows = dbMusicianData.integrantes_ensambles || [];

    const fechaAlta = dbMusicianData.fecha_alta ? new Date(dbMusicianData.fecha_alta) : null;
    const fechaBaja = dbMusicianData.fecha_baja ? new Date(dbMusicianData.fecha_baja) : null;

    return giras.map((gira) => {
      const override = overrides[gira.id];
      const sources = sourcesMap[gira.id] || [];
      
      const giraInicio = gira.fecha_desde ? new Date(gira.fecha_desde) : new Date();
      const giraFin = gira.fecha_hasta ? new Date(gira.fecha_hasta) : new Date();
      giraFin.setHours(23, 59, 59, 999);
      const refProgramDesde = gira.fecha_desde;

      let isBaseCandidate = false;
      let isExcluded = false;

      sources.forEach(src => {
        if (src.tipo === "FAMILIA" && isEstable) {
            if (normalize(src.valor_texto) === myFamily) isBaseCandidate = true;
        }
        if (src.tipo === "ENSAMBLE") {
           if (ieRows.some(
             (ie) =>
               Number(ie.id_ensamble) === Number(src.valor_id) &&
               membershipActiveOnProgramDate(ie, refProgramDesde),
           )) isBaseCandidate = true;
        }
        if (src.tipo === "EXCL_ENSAMBLE") {
           if (ieRows.some(
             (ie) =>
               Number(ie.id_ensamble) === Number(src.valor_id) &&
               membershipActiveOnProgramDate(ie, refProgramDesde),
           )) isExcluded = true;
        }
      });

      let isBaseValid = false;
      if (isBaseCandidate && !isExcluded) {
         const startsBeforeEnd = !fechaAlta || fechaAlta <= giraFin;
         const endsAfterStart = !fechaBaja || fechaBaja >= giraInicio;
         if (startsBeforeEnd && endsAfterStart) isBaseValid = true;
      }

      let status = "NO_CONVOCADO";
      let situation = "NONE"; 

      if (override) {
        if (override.estado === "confirmado") {
            status = "CONVOCADO";
            // Si califica por base pero tiene override, es BASE_FORCED (Ej: se le cambió el rol)
            // Si NO califica por base, es ADICIONAL
            situation = isBaseValid ? "BASE_FORCED" : "ADDITIONAL"; 
        } else {
            status = "AUSENTE";
            situation = isBaseValid ? "BASE_ABSENT" : "IRRELEVANT_ABSENT";
        }
      } else {
        if (isBaseValid) {
            status = "CONVOCADO";
            situation = "BASE_OK";
        } else {
            status = "NO_CONVOCADO";
            situation = "NONE";
        }
      }

      return {
        ...gira,
        computedStatus: status,
        situation, 
        isBaseValid, 
        override,
        sources
      };
    });
  }, [giras, overrides, sourcesMap, dbMusicianData]);

  const searchTokens = useMemo(
    () => splitSearchTokens(programQuery),
    [programQuery],
  );
  const searching = searchTokens.length > 0;

  const filteredList = useMemo(() => {
    return processedGiras.filter((g) => {
      if (!programOverlapsRange(g, dateFrom, dateTo)) return false;
      if (searching) {
        const hay = normalizeForSearch(
          [g.nomenclador, g.mes_letra, g.nombre_gira, g.subtitulo]
            .filter(Boolean)
            .join(" "),
        );
        if (!searchTokens.every((token) => hay.includes(token))) return false;
      } else if (soloConvocadas && g.computedStatus !== "CONVOCADO") {
        return false;
      }
      if (!selectedTypes.has("TODOS") && !selectedTypes.has(g.tipo))
        return false;
      if (
        !searching &&
        !selectedStatuses.has("TODOS") &&
        !selectedStatuses.has(g.computedStatus)
      )
        return false;
      return true;
    });
  }, [
    processedGiras,
    selectedTypes,
    selectedStatuses,
    soloConvocadas,
    dateFrom,
    dateTo,
    searching,
    searchTokens,
  ]);

  // --- ACTIONS ---
  const handleAction = async (giraRow, action) => {
    if (!musician.id) return;
    const giraId = giraRow.id;
    const prevSituation = giraRow.situation;
    let queuedMail = false;
    setProcessingId(giraId);

    const currentOverride = overrides[giraId];
    const existingId = currentOverride?.id;

    try {
      if (action === "DELETE") {
        await bajaGirasIntegrantes(supabase, {
          idGira: giraId,
          actorId: user?.id,
          integranteIds: [musician.id],
        });
        const newOverrides = { ...overrides };
        delete newOverrides[giraId];
        setOverrides(newOverrides);
        touchOrganicoConvocado(supabase, giraId).catch((err) => {
          console.warn("organico_convocado:", err?.message || err);
        });

        if (prevSituation === "ADDITIONAL") {
          queuedMail =
            enqueueConvocatoriaNotification(
              giraRow,
              "BAJA",
              "Baja de la gira",
            ) || false;
        } else if (prevSituation === "BASE_ABSENT") {
          queuedMail =
            enqueueConvocatoriaNotification(giraRow, "ALTA", undefined) ||
            false;
        }
      } else {
        const targetStatus = action === "SET_PRESENT" ? "confirmado" : "ausente";
        const currentRol = currentOverride?.rol || "musico";

        const payload = stampRosterActor(
          {
            ...(existingId ? { id: existingId } : {}),
            id_gira: giraId,
            id_integrante: musician.id,
            estado: targetStatus,
            rol: currentRol,
            abona_reemplazo:
              targetStatus === "ausente"
                ? Boolean(currentOverride?.abona_reemplazo)
                : false,
            abona_licencia:
              targetStatus === "ausente"
                ? Boolean(currentOverride?.abona_licencia)
                : false,
          },
          user?.id,
        );

        const { data: savedData, error } = await supabase
          .from("giras_integrantes")
          .upsert(payload)
          .select()
          .single();
        if (error) throw error;

        setOverrides((prev) => ({ ...prev, [giraId]: savedData }));
        touchOrganicoConvocado(supabase, giraId).catch((err) => {
          console.warn("organico_convocado:", err?.message || err);
        });

        if (action === "SET_ABSENT") {
          queuedMail =
            enqueueConvocatoriaNotification(
              giraRow,
              "AUSENTE",
              "Se te marcó como ausente",
            ) || false;
        } else if (action === "SET_PRESENT") {
          queuedMail =
            enqueueConvocatoriaNotification(
              giraRow,
              "ALTA",
              "Se te convoca individualmente",
            ) || false;
        }
      }

      toast.success(
        queuedMail
          ? "Cambio guardado. La notificación quedó en cola."
          : "Cambio guardado.",
      );
    } catch (err) {
      toast.error("Error: " + err.message);
    } finally {
      setProcessingId(null);
    }
  };

  const buildMemberForRole = (giraRow) => {
    const ieRows = (dbMusicianData?.integrantes_ensambles || []).filter((ie) =>
      membershipActiveOnProgramDate(ie, giraRow?.fecha_desde),
    );
    return {
      id: musician.id,
      apellido: musician.apellido,
      nombre: musician.nombre,
      nombre_preferencia: musician.nombre_preferencia,
      apellido_preferencia: musician.apellido_preferencia,
      condicion: dbMusicianData?.condicion || musician.condicion,
      instrumentos: dbMusicianData?.instrumentos,
      integrantes_ensambles: ieRows.map((ie) => ({
        ensambles: { ensamble: ensembleMap[ie.id_ensamble] || "" },
      })),
    };
  };

  const resolvedRol = (giraRow) => {
    const member = buildMemberForRole(giraRow);
    const override = giraRow.override || overrides[giraRow.id];
    if (override?.rol) return resolveTourRoleOverride(override.rol, member);
    return inferDefaultTourRole(member);
  };

  const personForTags = (giraRow) => {
    const override = giraRow.override;
    const rol = resolvedRol(giraRow);
    return {
      ...buildMemberForRole(giraRow),
      rol_gira: rol,
      funcion_gira: override?.funcion || null,
      id_cubre_a: override?.id_cubre_a ?? null,
      cubre_a_label: cubreALabelFromRef(override?.cubre_a),
      en_giras_integrantes: Boolean(override),
    };
  };

  const loadAusentes = async (giraId) => {
    const { data, error } = await supabase
      .from("giras_integrantes")
      .select(
        "id_integrante, integrantes!giras_integrantes_id_integrante_fkey(id, apellido, nombre, apellido_preferencia, nombre_preferencia)",
      )
      .eq("id_gira", giraId)
      .eq("estado", "ausente");
    if (error) {
      console.warn("ausentes:", error.message);
      return [];
    }
    return (data || [])
      .filter((row) => row.id_integrante != null && String(row.id_integrante) !== String(musician.id))
      .map((row) => {
        const person = Array.isArray(row.integrantes)
          ? row.integrantes[0]
          : row.integrantes;
        return {
          id: row.id_integrante,
          label: seatingApellidoNombre(person) || `Integrante ${row.id_integrante}`,
          person,
        };
      });
  };

  const openRolModal = async (giraRow, mode) => {
    const person = personForTags(giraRow);
    setRolModal({ gira: giraRow, mode, musician: person });
    setAusentes([]);
    const list = await loadAusentes(giraRow.id);
    setAusentes(list);
  };

  const saveRolModal = async ({ rol, funcion, id_cubre_a }) => {
    if (!rolModal?.gira || !musician?.id) return;
    const giraRow = rolModal.gira;
    const giraId = giraRow.id;
    const mode = rolModal.mode;
    const person = rolModal.musician;
    const funcionPayload = sanitizeFuncionPayload(person, rol, funcion, id_cubre_a);
    if (funcionPayload.funcion === "reemplazo" && funcionPayload.id_cubre_a == null) {
      toast.error("Reemplazo: elegí a quién cubre.");
      return;
    }

    const currentOverride = overrides[giraId];
    const targetStatus =
      mode === "convocar" ? "confirmado" : currentOverride?.estado || "confirmado";
    setSavingRol(true);
    let queuedMail = false;
    try {
      const payload = stampRosterActor(
        {
          ...(currentOverride?.id ? { id: currentOverride.id } : {}),
          id_gira: giraId,
          id_integrante: musician.id,
          estado: targetStatus,
          rol,
          funcion: funcionPayload.funcion,
          id_cubre_a: funcionPayload.id_cubre_a,
          abona_reemplazo:
            targetStatus === "ausente"
              ? Boolean(currentOverride?.abona_reemplazo)
              : false,
          abona_licencia:
            targetStatus === "ausente"
              ? Boolean(currentOverride?.abona_licencia)
              : false,
        },
        user?.id,
      );
      const { data: savedData, error } = await supabase
        .from("giras_integrantes")
        .upsert(payload)
        .select()
        .single();
      if (error) throw error;

      const cubrePerson =
        ausentes.find((a) => String(a.id) === String(funcionPayload.id_cubre_a))
          ?.person || null;
      setOverrides((prev) => ({
        ...prev,
        [giraId]: {
          ...savedData,
          funcion: funcionPayload.funcion,
          id_cubre_a: funcionPayload.id_cubre_a,
          cubre_a: cubrePerson,
        },
      }));
      touchOrganicoConvocado(supabase, giraId).catch((err) => {
        console.warn("organico_convocado:", err?.message || err);
      });

      if (mode === "convocar") {
        queuedMail =
          enqueueConvocatoriaNotification(
            giraRow,
            "ALTA",
            "Se te convoca individualmente",
          ) || false;
      }
      toast.success(
        queuedMail
          ? "Convocatoria guardada. La notificación quedó en cola."
          : "Rol guardado.",
      );
      setRolModal(null);
    } catch (err) {
      toast.error("Error: " + (err?.message || "no se pudo guardar el rol"));
    } finally {
      setSavingRol(false);
    }
  };

  if (loading && giras.length === 0) return <div className="p-10 flex justify-center text-slate-400"><IconLoader className="animate-spin" /></div>;

  const typeOptions = TOUR_TYPE_OPTIONS.map((t) => ({ value: t, label: t }));
  const statusOptions = [{value:"CONVOCADO", label:"Convocado"}, {value:"AUSENTE", label:"Ausente"}, {value:"NO_CONVOCADO", label:"No Convocado"}];

  // Estilos de botones
  const btnBaseClass = "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all disabled:opacity-50";
  const btnOutlineClass = `${btnBaseClass} border`;
  const btnSolidClass = `${btnBaseClass} shadow-sm hover:shadow-md`;

  return (
    <>
    <div className={listHidden ? "hidden" : "space-y-4 animate-in fade-in h-full flex flex-col"}>
        {/* BARRA DE CONTROL */}
        <div className="flex flex-col gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200 shrink-0">
            <div className="relative">
              <IconSearch size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="search"
                value={programQuery}
                onChange={(e) => setProgramQuery(e.target.value)}
                placeholder="Buscar programa (nomenclador, mes, título, subtítulo)"
                className="w-full border border-slate-300 rounded-lg bg-white pl-8 pr-3 py-2 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            {searching && (
              <p className="text-[10px] text-slate-500">
                La búsqueda incluye convocados, ausentes y no convocados dentro del rango de fechas.
              </p>
            )}
            <div className="flex flex-wrap items-end gap-2">
              <div className="w-36 shrink-0">
                <DateInput label="Desde" value={dateFrom} onChange={setDateFrom} showDayName={false} />
              </div>
              <div className="w-36 shrink-0">
                <DateInput label="Hasta" value={dateTo} onChange={setDateTo} showDayName={false} />
              </div>
              <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const bounds = yearBounds(new Date().getFullYear());
                  setDateFrom(bounds.from);
                  setDateTo(bounds.to);
                }}
                className={`text-[10px] font-bold px-3 py-2 rounded-lg border uppercase tracking-wider transition-colors ${
                  dateFrom === yearBounds(new Date().getFullYear()).from &&
                  dateTo === yearBounds(new Date().getFullYear()).to
                    ? "bg-indigo-600 text-white border-indigo-700"
                    : "bg-white border-slate-300 text-slate-600 hover:bg-slate-50"
                }`}
              >
                Todo este año
              </button>
              <button
                type="button"
                onClick={() => {
                  const bounds = yearBounds(new Date().getFullYear() + 1);
                  setDateFrom(bounds.from);
                  setDateTo(bounds.to);
                }}
                className={`text-[10px] font-bold px-3 py-2 rounded-lg border uppercase tracking-wider transition-colors ${
                  dateFrom === yearBounds(new Date().getFullYear() + 1).from &&
                  dateTo === yearBounds(new Date().getFullYear() + 1).to
                    ? "bg-indigo-600 text-white border-indigo-700"
                    : "bg-white border-slate-300 text-slate-600 hover:bg-slate-50"
                }`}
              >
                Año que viene
              </button>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
            <MultiFilterDropdown label="Tipo Programa" options={typeOptions} selected={selectedTypes} onChange={setSelectedTypes} />
            <MultiFilterDropdown label="Estado" options={statusOptions} selected={selectedStatuses} onChange={setSelectedStatuses} />
            <button
              type="button"
              onClick={() => setSoloConvocadas((v) => !v)}
              className={`text-[10px] font-bold px-3 py-2 rounded-lg border uppercase tracking-wider transition-colors ${
                soloConvocadas
                  ? "bg-emerald-600 text-white border-emerald-700 shadow-sm"
                  : "bg-white border-slate-300 text-slate-600 hover:bg-slate-50"
              }`}
              title="Mostrar solo programas en los que está convocado (presente)"
            >
              Solo convocadas
            </button>
            </div>
        </div>

        {/* LISTADO */}
        <div className="flex-1 overflow-y-auto min-h-0 pr-2 custom-scrollbar">
            <div className="grid grid-cols-1 gap-3">
                {filteredList.length === 0 && (
                    <div className="text-center py-10 text-slate-400 italic">No hay programas que coincidan con los filtros.</div>
                )}
                {filteredList.map(gira => {
                    const isProcessing = processingId === gira.id;
                    const style = getProgramStyle(gira.tipo);
                    const isConvocado = gira.computedStatus === "CONVOCADO";
                    const isAusente = gira.computedStatus === "AUSENTE";
                    const abonaReemplazo = Boolean(gira.override?.abona_reemplazo);
                    const abonaLicencia = Boolean(gira.override?.abona_licencia);
                    const abonaServicio = abonaReemplazo || abonaLicencia;
                    
                    const bgClass = style.color.match(/bg-[-\w]+-\d+/)?.[0] || "bg-slate-50";
                    const borderClass = style.color.match(/border-[-\w]+-\d+/)?.[0] || "border-slate-200";
                    const textClass = style.color.match(/text-[-\w]+-\d+/)?.[0] || "text-slate-600";

                    let cardClasses = "";
                    
                    if (isAusente) {
                        cardClasses = abonaServicio
                          ? "bg-slate-100 border border-slate-200 border-l-4 border-l-slate-400"
                          : "bg-red-50 border border-red-200 border-l-4 border-l-red-400 opacity-90";
                    } else if (isConvocado) {
                        const borderDarker = borderClass.replace("200", "500").replace("border-", "border-l-");
                        cardClasses = `${bgClass} border ${borderClass} border-l-4 shadow-sm ${borderDarker}`;
                    } else {
                        cardClasses = "bg-slate-50 border border-slate-200 border-l-4 border-l-slate-300 text-slate-600";
                    }

                    const monthName = getMonthName(gira.fecha_desde);
                    const tagPerson = personForTags(gira);
                    const notConvoked = !isConvocado && !isAusente;

                    return (
                        <div key={gira.id} className={`p-4 rounded-xl transition-all shadow-sm ${cardClasses} relative group`}>
                            <div className="flex items-center justify-between gap-4">
                                
                                {/* COLUMNA IZQUIERDA: CAJA FECHA */}
                                <div className="p-2 rounded-lg bg-white/60 shadow-sm border border-black/5 shrink-0 flex flex-col items-center justify-center min-w-[3.5rem]">
                                    <span className="text-sm font-black opacity-80 leading-none">{formatDateDayMonth(gira.fecha_desde)}</span>
                                    <span className="text-[9px] font-bold uppercase opacity-50 my-0.5">al</span>
                                    <span className="text-sm font-black opacity-80 leading-none">{formatDateDayMonth(gira.fecha_hasta)}</span>
                                </div>

                                {/* COLUMNA CENTRAL: DATOS */}
                                <div className="flex-1 min-w-0">
                                    <div className={`flex items-center flex-wrap gap-2 mb-1 ${notConvoked ? "opacity-90" : "opacity-70"}`}>
                                        {!isConvocado && !isAusente && (
                                            <span className={`text-[9px] font-black uppercase tracking-wider px-1.5 rounded border bg-white ${borderClass} ${textClass}`}>
                                                {gira.tipo}
                                            </span>
                                        )}
                                        {(isConvocado || isAusente) && (
                                            <span className="text-[9px] font-black uppercase tracking-wider">
                                                {gira.tipo}
                                            </span>
                                        )}
                                        
                                        <span className="text-[9px] font-bold uppercase tracking-wider border-l border-black/20 pl-2">
                                            {gira.zona || "Sin Zona"}
                                        </span>
                                        <span className="text-[11px] font-bold uppercase tracking-wider border-l border-black/20 pl-2">
                                            {gira.mes_letra || monthName} | {gira.nomenclador || ""}
                                        </span>
                                    </div>

                                    <h4 className={`font-bold text-base truncate ${isConvocado ? "opacity-100" : "opacity-95"}`}>
                                        {gira.nombre_gira}
                                    </h4>
                                    
                                    <div className="flex flex-wrap gap-1 mt-1.5">
                                        {gira.sources.map((src, i) => {
                                            const isExclusion = src.tipo === "EXCL_ENSAMBLE";
                                            let label = src.valor_texto;
                                            if (src.tipo.includes("ENSAMBLE")) {
                                                label = ensembleMap[src.valor_id] || `Ensamble #${src.valor_id}`;
                                            }

                                            return (
                                                <span key={i} className={`text-[11px] px-1.5 rounded border flex items-center gap-1 bg-white/80 ${
                                                    isExclusion 
                                                        ? "border-red-200 text-red-400 line-through decoration-red-400" 
                                                        : "border-black/10 opacity-70"
                                                }`}>
                                                    {label}
                                                </span>
                                            )
                                        })}
                                    </div>
                                </div>

                                {/* COLUMNA DERECHA: ROL Y ACCIONES */}
                                <div className="flex items-center gap-3 shrink-0">
                                    {isAusente && (
                                      <div
                                        className="relative w-7 h-7 shrink-0"
                                        title={
                                          abonaReemplazo
                                            ? "Ausente — abona reemplazo"
                                            : abonaLicencia
                                              ? "Ausente — licencia"
                                              : "Ausente"
                                        }
                                      >
                                        <span className="w-full h-full rounded flex items-center justify-center text-[10px] font-bold bg-white text-red-600 border border-red-200 shadow-sm">
                                          A
                                        </span>
                                        {abonaReemplazo && (
                                          <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-sky-500 text-white border border-sky-600 shadow flex items-center justify-center text-[8px] font-bold leading-none">
                                            R
                                          </span>
                                        )}
                                        {abonaLicencia && (
                                          <span className="absolute -top-0.5 -left-0.5 w-3.5 h-3.5 rounded-full bg-amber-500 text-white border border-amber-600 shadow flex items-center justify-center text-[8px] font-bold leading-none">
                                            L
                                          </span>
                                        )}
                                      </div>
                                    )}
                                    
                                    {notConvoked ? (
                                      <button
                                        type="button"
                                        onClick={() => openRolModal(gira, "convocar")}
                                        disabled={isProcessing}
                                        className="min-w-[7.5rem] px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-center text-[11px] font-bold text-slate-600 hover:border-indigo-300 hover:text-indigo-700 disabled:opacity-50"
                                        title="Elegir rol y convocar"
                                      >
                                        No convocado/a
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => openRolModal(gira, "edit")}
                                        disabled={isProcessing}
                                        className="flex min-w-[7.5rem] items-center justify-center px-2 py-1.5 rounded-lg border border-black/5 bg-white/80 hover:border-indigo-300 disabled:opacity-50"
                                        title="Cambiar rol y función"
                                      >
                                        <RosterRolFuncionTags
                                          person={tagPerson}
                                          rolesList={rolesList}
                                          variant="card"
                                        />
                                      </button>
                                    )}

                                    {/* Botones de Acción */}
                                    <div>
                                        {/* Caso 1 y 2: PRESENTE (Base OK o Base Forzado) -> Botón Ausente */}
                                        {(gira.situation === "BASE_OK" || gira.situation === "BASE_FORCED") && (
                                            <div className="flex gap-1">
                                                {/* Si es FORZADO (cambio de rol), botón Restaurar pequeño opcional o usar DELETE */}
                                                {/* Para simplificar, si está presente, botón Ausente. Si se quiere borrar el rol custom, hay que ponerlo ausente y luego restaurar, o bien agregar un botón de reset si es forced */}
                                                
                                                {/* Decisión: Si es BASE_FORCED, mostramos Restaurar (Borrar) para volver a base pura */}
                                                {gira.situation === "BASE_FORCED" && (
                                                    <button type="button" onClick={() => handleAction(gira, "DELETE")} disabled={isProcessing} className={`${btnOutlineClass} text-slate-400 border-slate-200 hover:bg-slate-100 hover:text-slate-600 bg-white`} title="Restaurar rol original">
                                                        {isProcessing ? <IconLoader className="animate-spin" size={14}/> : <IconRefresh size={14}/>}
                                                    </button>
                                                )}

                                                <button type="button" onClick={() => handleAction(gira, "SET_ABSENT")} disabled={isProcessing} className={`${btnOutlineClass} text-red-600 border-red-200 hover:bg-red-50 bg-white`} title="Marcar Ausente">
                                                    {isProcessing ? <IconLoader className="animate-spin" size={14}/> : <IconX size={14}/>} 
                                                    <span className="hidden sm:inline">Marcar Ausente</span>
                                                </button>
                                            </div>
                                        )}

                                        {gira.situation === "ADDITIONAL" && (
                                            <button type="button" onClick={() => handleAction(gira, "DELETE")} disabled={isProcessing} className={`${btnOutlineClass} text-slate-500 border-slate-300 hover:bg-slate-100 hover:text-red-600 bg-white`} title="Eliminar adicional">
                                                {isProcessing ? <IconLoader className="animate-spin" size={14}/> : <IconTrash size={14}/>}
                                                <span className="hidden sm:inline">Borrar</span>
                                            </button>
                                        )}

                                        {gira.situation === "BASE_ABSENT" && (
                                            <button type="button" onClick={() => handleAction(gira, "DELETE")} disabled={isProcessing} className={`${btnOutlineClass} text-emerald-600 border-emerald-200 hover:bg-emerald-50 bg-white`} title="Quitar Ausente">
                                                {isProcessing ? <IconLoader className="animate-spin" size={14}/> : <IconRefresh size={14}/>}
                                                <span className="hidden sm:inline">Restaurar</span>
                                            </button>
                                        )}

                                        {gira.situation === "NONE" && (
                                            <button type="button" onClick={() => openRolModal(gira, "convocar")} disabled={isProcessing} className={`${btnSolidClass} bg-indigo-600 text-white hover:bg-indigo-700`}>
                                                {isProcessing ? <IconLoader className="animate-spin" size={14}/> : <IconPlus size={14}/>} 
                                                <span className="hidden sm:inline">Sumar Adicional</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>

      <RosterRolModal
        musician={rolModal?.musician || null}
        rolesList={rolesList}
        ausentes={ausentes}
        saving={savingRol}
        title={rolModal?.mode === "convocar" ? "Convocar" : "Cambiar rol"}
        confirmLabel={rolModal?.mode === "convocar" ? "Convocar" : "Guardar"}
        onClose={() => setRolModal(null)}
        onSave={saveRolModal}
      />

    </div>

      {pendingNotifications.length > 0 && (
        <NotificationQueuePanel
          ref={notificationQueueRef}
          pendingTasks={pendingNotifications}
          paused={showExitConfirmModal}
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

      {showExitConfirmModal &&
        createPortal(
          <div className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 transform transition-all border border-slate-100 mx-4">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-amber-100 text-amber-600 rounded-full shrink-0">
                  <IconAlertTriangle size={24} />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-800">
                    Notificaciones pendientes
                  </h3>
                  <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                    Hay correos sin enviar. No se puede cerrar la ficha hasta enviarlos o cancelarlos.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const proceed = pendingLeaveProceedRef.current;
                    pendingLeaveProceedRef.current = null;
                    await notificationQueueRef.current?.sendAllNow?.();
                    setShowExitConfirmModal(false);
                    proceed?.();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
                >
                  <IconSend size={18} />
                  Enviar todo ahora
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const proceed = pendingLeaveProceedRef.current;
                    pendingLeaveProceedRef.current = null;
                    notificationQueueRef.current?.cancelAll?.();
                    setShowExitConfirmModal(false);
                    proceed?.();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  <IconTrash size={16} />
                  Cancelar todos y salir
                </button>
                <button
                  type="button"
                  onClick={() => {
                    pendingLeaveProceedRef.current = null;
                    setShowExitConfirmModal(false);
                  }}
                  className="w-full px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
                >
                  Permanecer aquí
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}