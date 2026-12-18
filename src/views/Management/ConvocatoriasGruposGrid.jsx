import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  IconAlertTriangle,
  IconChevronDown,
  IconLoader,
  IconSend,
  IconTrash,
} from "../../components/ui/Icons";
import DateRangePicker from "../../components/ui/DateRangePicker";
import NotificationQueuePanel from "../../components/giras/NotificationQueuePanel";
import RosterBajaModal from "../../components/giras/RosterBajaModal";
import { useAuth } from "../../context/AuthContext";
import { fetchRosterForGira } from "../../hooks/useGiraRoster";
import {
  commitGroupSourceChange,
  fuentesToSets,
  previewGroupSourceChange,
} from "../../services/giraFuentesGrupos";
import ProgramaHeaderTooltip from "../../components/giras/ProgramaHeaderTooltip";
import { registerConvocatoriasGruposLeaveGuard, requestConvocatoriasGruposLeave } from "../../utils/convocatoriasGruposLeaveGuard";
import { isCamerataEnsambleRow } from "../../utils/convocatoriaEnsambleViews";
import { isProduccionParticipanteLabel } from "../../utils/participantesSort";
import {
  endOfCurrentYearLocal,
  programOverlapsDateRange,
  toLocalDateString,
} from "../../utils/giraDateRange";
import { getProgramStyle, isGiraCancelada } from "../../utils/giraUtils";
import {
  ENSAMBLE_FAMILIA_OPTIONS,
  attachEnsambleCfIds,
  classifyProgramaEnsambleConvocatoria,
  listEnsamblesForServiciosReport,
} from "../../utils/serviciosEnsambleReport";

const TYPE_OPTIONS = [
  "Sinfónico",
  "Camerata Filarmónica",
  "Jazz Band",
  "Ensamble",
  "Comisión",
];
const DEFAULT_TYPES = new Set([
  "Sinfónico",
  "Camerata Filarmónica",
  "Jazz Band",
]);

const COLUMN_WASH = {
  Sinfónico: "bg-fixed-indigo-50/50",
  "Camerata Filarmónica": "bg-fuchsia-50/60",
  "Jazz Band": "bg-amber-50/70",
  Ensamble: "bg-emerald-50/60",
  Comisión: "bg-sky-50/80",
};

const STATE_CLASS = {
  no: "bg-slate-100 text-slate-600 border-slate-300",
  si: "bg-emerald-50 text-emerald-800 border-emerald-300",
  familia: "bg-fixed-indigo-50 text-fixed-indigo-800 border-fixed-indigo-300",
  cf: "bg-fuchsia-50 text-fuchsia-800 border-fuchsia-300",
  ensamble: "bg-emerald-50 text-emerald-800 border-emerald-300",
  excluido: "bg-red-50 text-red-700 border-red-300",
};

const STATE_LABEL = {
  no: "No",
  si: "Sí",
  familia: "Familia",
  cf: "CF",
  ensamble: "Ensamble",
  excluido: "Excluido",
};

function shortDate(iso) {
  if (!iso) return "";
  const [year, month, day] = String(iso).slice(0, 10).split("-");
  if (!day || !month) return "";
  return `${day}/${month}${year ? "" : ""}`;
}

function programWithSets(program, sets) {
  return {
    ...program,
    giras_fuentes: [
      ...[...sets.ensembles].map((id) => ({ tipo: "ENSAMBLE", valor_id: id })),
      ...[...sets.families].map((valor) => ({
        tipo: "FAMILIA",
        valor_texto: valor,
      })),
      ...[...sets.exclEnsembles].map((id) => ({
        tipo: "EXCL_ENSAMBLE",
        valor_id: id,
      })),
    ],
  };
}

function applySetsAction(sets, row, action) {
  const next = {
    ensembles: new Set(sets.ensembles),
    exclEnsembles: new Set(sets.exclEnsembles),
    families: new Set(sets.families),
  };
  if (row.kind === "familia") {
    if (action === "convocar") next.families.add(row.id);
    if (action === "descartar") next.families.delete(row.id);
    return next;
  }
  const id = Number(row.id);
  if (action === "convocar") {
    next.ensembles.add(id);
    next.exclEnsembles.delete(id);
  } else if (action === "descartar") {
    next.ensembles.delete(id);
  } else if (action === "excluir") {
    next.exclEnsembles.add(id);
  } else if (action === "quitar") {
    next.exclEnsembles.delete(id);
  }
  return next;
}

function ensembleState(program, ensamble) {
  const cls = classifyProgramaEnsambleConvocatoria(program, ensamble);
  if (cls.status === "excluido") return "excluido";
  if (cls.via === "ENSAMBLE") return "ensamble";
  if (cls.via === "FAMILIA") return "familia";
  if (cls.via === "CF") return "cf";
  return "no";
}

function isSiNoRow(row) {
  return row.kind === "familia" || row.kind === "cf" || row.binary === true;
}

function groupState(program, row, sets) {
  if (row.kind === "familia") {
    return sets.families.has(row.id) ? "si" : "no";
  }
  if (row.kind === "cf" || row.binary === true) {
    const id = Number(row.id);
    return sets.ensembles.has(id) && !sets.exclEnsembles.has(id) ? "si" : "no";
  }
  return ensembleState(program, row.ensamble);
}

function cellModel(program, row) {
  const sets = fuentesToSets(program.giras_fuentes);
  const state = groupState(program, row, sets);
  const resultState = (action) => {
    const next = applySetsAction(sets, row, action);
    const nextProgram = programWithSets(program, next);
    if (isSiNoRow(row)) {
      return groupState(nextProgram, row, next);
    }
    return ensembleState(nextProgram, row.ensamble);
  };

  let actions = [];
  if (isSiNoRow(row)) {
    actions =
      state === "si"
        ? [{ id: "descartar", label: "Descartar", result: "no" }]
        : [{ id: "convocar", label: "Convocar", result: "si" }];
  } else if (state === "excluido") {
    actions = [
      { id: "quitar", label: "Quitar exclusión", result: resultState("quitar") },
    ];
  } else if (state === "ensamble") {
    actions = [
      { id: "descartar", label: "Descartar", result: resultState("descartar") },
    ];
  } else if (state === "familia" || state === "cf") {
    actions = [{ id: "excluir", label: "Excluir", result: "excluido" }];
  } else {
    actions = [{ id: "convocar", label: "Convocar", result: "ensamble" }];
  }

  return { state, label: STATE_LABEL[state] || state, actions, sets };
}

export default function ConvocatoriasGruposGrid({ supabase }) {
  const navigate = useNavigate();
  const { user, isEditor } = useAuth();
  const today = toLocalDateString();
  const yearEnd = endOfCurrentYearLocal();

  const [dateFrom, setDateFrom] = useState(today);
  const [dateTo, setDateTo] = useState(yearEnd);
  const [types, setTypes] = useState(() => new Set(DEFAULT_TYPES));
  const [programs, setPrograms] = useState([]);
  const [rows, setRows] = useState([]);
  const [ensemblesList, setEnsemblesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState(null);
  const [menu, setMenu] = useState(null);
  const [pendingBaja, setPendingBaja] = useState(null);
  const [pendingNotifications, setPendingNotifications] = useState([]);
  const [showExitConfirmModal, setShowExitConfirmModal] = useState(false);
  const notificationQueueRef = useRef(null);
  const pendingLeaveProceedRef = useRef(null);
  const allowLeaveRef = useRef(false);
  const tableScrollRef = useRef(null);

  const loadCatalog = useCallback(async () => {
    const [ensRes, cfRes] = await Promise.all([
      supabase
        .from("ensambles")
        .select("id, ensamble, id_familia, es_ensamble_local")
        .order("ensamble"),
      supabase.from("ensambles_cf").select("id_ensamble, id_ensamble_cf"),
    ]);
    if (ensRes.error) throw ensRes.error;
    if (cfRes.error) throw cfRes.error;
    const ensambles = attachEnsambleCfIds(ensRes.data || [], cfRes.data || []);
    const list = ensambles.map((row) => ({
      value: Number(row.id),
      label: row.ensamble,
    }));
    const familyRows = ENSAMBLE_FAMILIA_OPTIONS.map((name) => ({
      kind: "familia",
      id: name,
      label: name,
    }));
    const prod = ensambles.find((row) =>
      isProduccionParticipanteLabel(row.ensamble),
    );
    const prodRows = prod
      ? [
          {
            kind: "ensamble",
            binary: true,
            id: Number(prod.id),
            label: prod.ensamble,
            ensamble: prod,
          },
        ]
      : [];
    const cfRows = ensambles
      .filter((row) => isCamerataEnsambleRow(row))
      .sort((a, b) =>
        String(a.ensamble || "").localeCompare(String(b.ensamble || ""), "es"),
      )
      .map((row) => ({
        kind: "cf",
        id: Number(row.id),
        label: row.ensamble,
        ensamble: row,
      }));
    const regionalRows = listEnsamblesForServiciosReport(ensambles)
      .filter((row) => !isProduccionParticipanteLabel(row.ensamble))
      .map((row) => ({
        kind: "ensamble",
        id: Number(row.id),
        label: row.ensamble,
        ensamble: row,
      }));
    setEnsemblesList(list);
    setRows([
      ...familyRows,
      ...prodRows,
      { kind: "separator", id: "familias" },
      ...cfRows,
      { kind: "separator", id: "ensambles" },
      ...regionalRows,
    ]);
  }, [supabase]);

  const loadPrograms = useCallback(async () => {
    setLoading(true);
    try {
      const rangeStart = dateFrom <= dateTo ? dateFrom : dateTo;
      const rangeEnd = dateFrom <= dateTo ? dateTo : dateFrom;
      const { data, error } = await supabase
        .from("programas")
        .select(
          "id, nombre_gira, subtitulo, nomenclador, mes_letra, fecha_desde, fecha_hasta, tipo, estado, zona, notificaciones_habilitadas, notificacion_inicial_enviada, giras_fuentes(id, tipo, valor_id, valor_texto), giras_localidades(localidades(localidad))",
        )
        .lte("fecha_desde", rangeEnd)
        .or(`fecha_hasta.gte.${rangeStart},fecha_hasta.is.null`)
        .order("fecha_desde", { ascending: true });
      if (error) throw error;
      const visible = (data || []).filter(
        (program) =>
          !isGiraCancelada(program) &&
          programOverlapsDateRange(program, rangeStart, rangeEnd, today),
      );
      setPrograms(visible);
    } catch (err) {
      toast.error(err?.message || "No se pudieron cargar los programas.");
    } finally {
      setLoading(false);
    }
  }, [supabase, dateFrom, dateTo, today]);

  useEffect(() => {
    loadCatalog().catch((err) =>
      toast.error(err?.message || "No se pudieron cargar los ensambles."),
    );
  }, [loadCatalog]);

  useEffect(() => {
    loadPrograms();
  }, [loadPrograms]);

  useEffect(() => {
    if (pendingNotifications.length === 0) {
      allowLeaveRef.current = false;
      return undefined;
    }
    const handleBeforeUnload = (e) => {
      if (allowLeaveRef.current) return;
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [pendingNotifications.length]);

  useEffect(() => {
    if (pendingNotifications.length === 0) return undefined;
    return registerConvocatoriasGruposLeaveGuard((proceed) => {
      pendingLeaveProceedRef.current = proceed;
      setShowExitConfirmModal(true);
      return false;
    });
  }, [pendingNotifications.length]);

  useEffect(() => {
    if (!menu) return undefined;
    const close = () => setMenu(null);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [menu]);

  const visiblePrograms = useMemo(
    () => programs.filter((program) => types.has(program.tipo)),
    [programs, types],
  );

  const ensambleMap = useMemo(() => {
    const map = new Map();
    for (const row of ensemblesList) {
      map.set(String(row.value), row.label);
    }
    return map;
  }, [ensemblesList]);

  const goToRepertoire = (giraId) => {
    const proceed = () =>
      navigate(`/?tab=giras&view=REPERTOIRE&giraId=${giraId}`);
    if (requestConvocatoriasGruposLeave(proceed)) proceed();
  };

  const toggleType = (tipo) => {
    setTypes((prev) => {
      const next = new Set(prev);
      if (next.has(tipo)) next.delete(tipo);
      else next.add(tipo);
      return next;
    });
  };

  const commitChange = async (draft, bajaContext, altaPayload) => {
    const program = draft.program;
    const sets = draft.nextSets;
    const canNotify =
      program.notificacion_inicial_enviada === true &&
      program.notificaciones_habilitadas !== false;
    const { fuentes, tasks } = await commitGroupSourceChange(supabase, {
      giraId: program.id,
      actorId: user?.id,
      ensembles: sets.ensembles,
      families: sets.families,
      exclEnsembles: sets.exclEnsembles,
      bajaMembers: bajaContext?.affectedMembers || [],
      bajaSelectionById: bajaContext?.selectionById || {},
      bajaMotivoText: bajaContext?.motivoText || "",
      bajaMotivoId: bajaContext?.motivoId || "",
      notifyBaja: Boolean(bajaContext?.notify),
      altaMembers: altaPayload?.affectedMembers || [],
      altaSelectionById: altaPayload?.selectionById || {},
      notifyAlta: Boolean(altaPayload?.notify),
      canNotify,
    });
    setPrograms((prev) =>
      prev.map((item) =>
        item.id === program.id ? { ...item, giras_fuentes: fuentes } : item,
      ),
    );
    if (tasks.length > 0) {
      const origin = window.location.origin;
      const path = window.location.pathname;
      setPendingNotifications((prev) => [
        ...prev,
        ...tasks.map((task) => ({
          ...task,
          giraContext: {
            nombre_gira: program.nombre_gira || "",
            nomenclador: program.nomenclador || program.nombre_gira || "",
            fecha_desde: program.fecha_desde || "",
            fecha_hasta: program.fecha_hasta || "",
            zona: program.zona || "",
          },
          linkRepertorio: `${origin}${path}?tab=giras&view=REPERTOIRE&giraId=${program.id}`,
        })),
      ]);
    }
  };

  const startAction = async (program, row, action) => {
    setMenu(null);
    const key = `${program.id}:${row.kind}:${row.id}`;
    setBusyKey(key);
    try {
      const current = fuentesToSets(program.giras_fuentes);
      const nextSets = applySetsAction(current, row, action);
      const { roster } = await fetchRosterForGira(supabase, program, {
        lite: true,
      });
      const preview = await previewGroupSourceChange({
        supabase,
        gira: program,
        roster,
        ensemblesList,
        prevEnsembles: current.ensembles,
        prevExclEnsembles: current.exclEnsembles,
        prevFamilies: current.families,
        nextEnsembles: nextSets.ensembles,
        nextExclEnsembles: nextSets.exclEnsembles,
        nextFamilies: nextSets.families,
      });
      const groupUpdate = {
        program,
        nextSets,
      };
      if (preview.bajaAffected.length > 0) {
        setPendingBaja({
          action: "cambio_grupos_baja",
          affectedMembers: preview.bajaAffected,
          groupUpdate,
          chainedAlta:
            preview.altaAffected.length > 0 ? preview.altaAffected : null,
        });
        return;
      }
      if (preview.altaAffected.length > 0) {
        setPendingBaja({
          action: "cambio_grupos_alta",
          affectedMembers: preview.altaAffected,
          groupUpdate,
        });
        return;
      }
      await commitChange(groupUpdate, null, null);
      toast.success("Convocatoria actualizada.");
    } catch (err) {
      toast.error(err?.message || "No se pudo cambiar la convocatoria.");
    } finally {
      setBusyKey(null);
    }
  };

  const confirmBaja = async ({ motivoText, motivoId, notify, selectionById }) => {
    if (!pendingBaja) return;
    const { action, affectedMembers, groupUpdate, chainedAlta, bajaContext } =
      pendingBaja;
    if (action === "cambio_grupos_baja" && chainedAlta?.length) {
      setPendingBaja({
        action: "cambio_grupos_alta",
        affectedMembers: chainedAlta,
        groupUpdate,
        bajaContext: {
          affectedMembers: affectedMembers || [],
          selectionById: selectionById || {},
          motivoText,
          motivoId,
          notify,
        },
      });
      return;
    }
    setBusyKey("confirm");
    try {
      if (action === "cambio_grupos_baja") {
        await commitChange(
          groupUpdate,
          {
            affectedMembers: affectedMembers || [],
            selectionById: selectionById || {},
            motivoText,
            motivoId,
            notify,
          },
          null,
        );
      } else {
        await commitChange(groupUpdate, bajaContext, {
          affectedMembers: affectedMembers || [],
          selectionById: selectionById || {},
          notify,
        });
      }
      setPendingBaja(null);
      toast.success("Convocatoria actualizada.");
    } catch (err) {
      toast.error(err?.message || "No se pudo guardar la convocatoria.");
    } finally {
      setBusyKey(null);
    }
  };

  const openMenu = (event, program, row, model) => {
    if (!isEditor) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setMenu({
      program,
      row,
      actions: model.actions,
      top: rect.bottom + 4,
      left: Math.min(rect.left, window.innerWidth - 180),
    });
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-white">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 p-3">
        <DateRangePicker
          start={dateFrom}
          end={dateTo}
          onChange={({ start, end }) => {
            setDateFrom(start || "");
            setDateTo(end || "");
          }}
        />
        {loading && <IconLoader className="animate-spin text-slate-400" size={16} />}
        <div className="flex flex-wrap gap-1.5">
          {TYPE_OPTIONS.map((tipo) => {
            const active = types.has(tipo);
            const style = getProgramStyle(tipo);
            return (
              <button
                key={tipo}
                type="button"
                onClick={() => toggleType(tipo)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                  active ? style.color : "border-slate-200 bg-white text-slate-400"
                }`}
              >
                {style.label || tipo}
              </button>
            );
          })}
        </div>
      </div>

      <div ref={tableScrollRef} className="min-h-0 flex-1 overflow-auto">
        <table className="border-separate border-spacing-0 text-left">
          <thead>
            <tr>
              <th className="sticky left-0 top-0 z-30 min-w-[11rem] border-b border-r border-slate-200 bg-white px-3 py-2 text-[10px] font-black uppercase tracking-wide text-slate-400">
                Convocatoria
              </th>
              {visiblePrograms.map((program) => {
                const style = getProgramStyle(program.tipo);
                const title =
                  program.nomenclador || program.nombre_gira || "Programa";
                return (
                  <th
                    key={program.id}
                    className={`sticky top-0 z-20 min-w-[4.75rem] max-w-[5.5rem] border-b border-r px-1 py-2 text-center ${style.color}`}
                  >
                    <ProgramaHeaderTooltip
                      programa={program}
                      ensambleMap={ensambleMap}
                      onRepertoire={goToRepertoire}
                      scrollContainerRef={tableScrollRef}
                      openOnHover
                      triggerClassName="flex w-full flex-col items-center text-inherit"
                    >
                      <span className="text-[10px] font-bold leading-tight">
                        {shortDate(program.fecha_desde)}
                      </span>
                      <span className="mt-1 line-clamp-3 text-[10px] font-semibold leading-tight">
                        {title}
                      </span>
                    </ProgramaHeaderTooltip>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              if (row.kind === "separator") {
                return (
                  <tr key={`separator-${row.id}`}>
                    <td
                      colSpan={visiblePrograms.length + 1}
                      className="h-3 border-y border-slate-200 bg-slate-100"
                    />
                  </tr>
                );
              }
              return (
                <tr key={`${row.kind}-${row.id}`}>
                  <th className="sticky left-0 z-10 border-b border-r border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700">
                    {row.label}
                  </th>
                  {visiblePrograms.map((program) => {
                    const model = cellModel(program, row);
                    const wash = COLUMN_WASH[program.tipo] || "bg-white";
                    const key = `${program.id}:${row.kind}:${row.id}`;
                    const busy = busyKey === key;
                    return (
                      <td
                        key={program.id}
                        className={`border-b border-r border-slate-100 px-1 py-1 text-center ${wash}`}
                      >
                        <button
                          type="button"
                          disabled={!isEditor || busy}
                          onClick={(event) => openMenu(event, program, row, model)}
                          className={`inline-flex min-w-[4.2rem] items-center justify-center gap-0.5 rounded-md border px-1 py-1 text-[10px] font-bold ${STATE_CLASS[model.state]} ${
                            isEditor ? "hover:brightness-95" : "cursor-default"
                          }`}
                        >
                          {busy ? (
                            <IconLoader className="animate-spin" size={12} />
                          ) : (
                            model.label
                          )}
                          {isEditor && <IconChevronDown size={10} />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
        {!loading && visiblePrograms.length === 0 && (
          <p className="p-6 text-sm text-slate-500">
            No hay programas en este rango y tipos.
          </p>
        )}
      </div>

      {menu &&
        createPortal(
          <>
            <button
              type="button"
              aria-label="Cerrar menú"
              className="fixed inset-0 z-[100] cursor-default"
              onClick={() => setMenu(null)}
            />
            <div
              className="fixed z-[110] min-w-[9rem] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl"
              style={{ top: menu.top, left: menu.left }}
            >
              {menu.actions.map((action) => (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => startAction(menu.program, menu.row, action.id)}
                  className={`block w-full px-3 py-2 text-left text-xs font-bold ${STATE_CLASS[action.result] || STATE_CLASS.no}`}
                >
                  {action.label}
                </button>
              ))}
            </div>
          </>,
          document.body,
        )}

      <RosterBajaModal
        pendingBaja={pendingBaja}
        canNotify={
          pendingBaja?.groupUpdate?.program?.notificacion_inicial_enviada ===
            true &&
          pendingBaja?.groupUpdate?.program?.notificaciones_habilitadas !==
            false
        }
        notificationsReady={
          pendingBaja?.groupUpdate?.program?.notificaciones_habilitadas !==
          false
        }
        isEditor={isEditor}
        onClose={() => setPendingBaja(null)}
        onConfirm={confirmBaja}
        supabase={supabase}
        rosterIds={[]}
      />

      {pendingNotifications.length > 0 && (
        <NotificationQueuePanel
          ref={notificationQueueRef}
          pendingTasks={pendingNotifications}
          paused={showExitConfirmModal}
          onFlush={() => setPendingNotifications([])}
          onCancelAll={() => setPendingNotifications([])}
          onRemoveTask={(id) =>
            setPendingNotifications((prev) => prev.filter((task) => task.id !== id))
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
          <div className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-xl border border-slate-100 bg-white p-6 shadow-2xl">
              <div className="flex items-start gap-4">
                <div className="shrink-0 rounded-full bg-amber-100 p-3 text-amber-600">
                  <IconAlertTriangle size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    Notificaciones pendientes
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    Hay correos sin enviar. No se puede salir de esta pantalla hasta enviarlos o cancelarlos.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const proceed = pendingLeaveProceedRef.current;
                    pendingLeaveProceedRef.current = null;
                    allowLeaveRef.current = true;
                    await notificationQueueRef.current?.sendAllNow?.();
                    setShowExitConfirmModal(false);
                    proceed?.();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700"
                >
                  <IconSend size={18} />
                  Enviar todo ahora
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const proceed = pendingLeaveProceedRef.current;
                    pendingLeaveProceedRef.current = null;
                    allowLeaveRef.current = true;
                    notificationQueueRef.current?.cancelAll?.();
                    setShowExitConfirmModal(false);
                    proceed?.();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-100 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-200"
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
                  className="w-full rounded-lg px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
                >
                  Permanecer aquí
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
