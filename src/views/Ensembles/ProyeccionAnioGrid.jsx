import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  IconAlertTriangle,
  IconEdit,
  IconExternalLink,
  IconLoader,
  IconMusic,
  IconMusicSystemBracket,
  IconX,
} from "../../components/ui/Icons";
import DateRangePicker from "../../components/ui/DateRangePicker";
import RepertoireManager from "../../components/repertoire/RepertoireManager";
import {
  formatProgramSelectLabel,
  getProgramTypeColor,
} from "../../utils/giraUtils";
import {
  endOfCurrentYearLocal,
  programOverlapsDateRange,
  toLocalDateString,
} from "../../utils/giraDateRange";
import { attachEnsambleCfIds } from "../../utils/serviciosEnsambleReport";
import { integranteKey } from "../../utils/integranteIds";
import { useEnsayosConflictoImpact } from "../../hooks/useEnsayosConflictoImpact";
import {
  ENSAYO_CONFLICTO_BG,
  ENSAYO_CONFLICTO_COLOR,
} from "../../utils/serviciosEnsayosConflicto";
import { buildProyeccionConvocatoriaMap } from "../../utils/proyeccionConvocatoria";
import {
  MAX_PROGRAMAS_POR_ENSAYO,
  MOBILE_PROYECCION_ENSAYOS,
  assocKey,
  bracketAfterColumnIndex,
  buildProyeccionDatePresets,
  countProgramsOnEnsayo,
  firstSelectedEnsayoColumnIndex,
  formatIntegrantesConvocadosTag,
  groupEnsayosByMonth,
  groupFuentesByGiraId,
  inProgramWindow,
  programEnsayoShareStats,
  programsByEnsayoFromAssoc,
  sliceUpcomingEnsayos,
  toIsoDate,
} from "../../utils/proyeccionAnioGrid";

const EMPTY_CONVOCATORIA_MAP = new Map();

function useIsMobileProyeccion(breakpointPx = 768) {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(`(max-width: ${breakpointPx - 1}px)`).matches;
  });
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpointPx - 1}px)`);
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [breakpointPx]);
  return isMobile;
}

function formatProgramMobileCode(program) {
  const mes = String(program?.mes_letra ?? "").trim();
  const nom = String(program?.nomenclador ?? "").trim();
  const code = [mes, nom].filter(Boolean).join(" | ");
  return code || String(program?.nombre_gira ?? "").trim() || "—";
}

function sliceTime(t) {
  return t ? String(t).slice(0, 5) : "";
}

function dayLabel(fecha) {
  const iso = toIsoDate(fecha);
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0);
  const wd = dt.toLocaleDateString("es-AR", { weekday: "short" });
  return `${wd} ${String(d).padStart(2, "0")}`;
}

/**
 * Grilla programa × ensayo. Tilde = eventos_programas_asociados.
 * Filtro de fechas (DateRangePicker como GirasView); default desde = hoy.
 */
export default function ProyeccionAnioGrid({
  supabase,
  ensemble,
  dateStart: dateStartProp,
  dateEnd: dateEndProp,
  onDateRangeChange,
  programs = [],
  programsLoading = false,
  /** IDs de integrantes del ensamble activo (para convocatoria parcial). */
  memberIds = [],
  onEditEnsayo,
}) {
  const queryClient = useQueryClient();
  const [repertoireProgram, setRepertoireProgram] = useState(null);
  const [pendingKeys, setPendingKeys] = useState(() => new Set());
  const isMobile = useIsMobileProyeccion();

  const today = toLocalDateString();
  const defaultEnd = endOfCurrentYearLocal();
  const dateStart = toIsoDate(dateStartProp) || today;
  const dateEnd = toIsoDate(dateEndProp) || defaultEnd;
  /** Límite inferior de tilde: 1/1 del año del «desde» (o hoy si no hay desde). */
  const tildeFrom = `${dateStart.slice(0, 4)}-01-01`;

  const datePresets = useMemo(() => buildProyeccionDatePresets(new Date()), []);

  const ensambleId = ensemble?.id != null ? Number(ensemble.id) : null;

  /** En móvil pedimos desde hoy hasta fin de año para armar «próximos N». */
  const ensayosFetchStart = isMobile ? today : dateStart;
  const ensayosFetchEnd = isMobile
    ? dateEnd > today
      ? dateEnd
      : defaultEnd
    : dateEnd;

  const activeMembersSet = useMemo(() => {
    const set = new Set();
    for (const id of memberIds || []) {
      const key = integranteKey(id);
      if (key) set.add(key);
    }
    return set;
  }, [memberIds]);

  const programsInRange = useMemo(
    () =>
      (programs || []).filter((p) =>
        programOverlapsDateRange(p, dateStart, dateEnd, undefined, {
          calendarOnly: true,
        }),
      ),
    [programs, dateStart, dateEnd],
  );

  const queryKey = useMemo(
    () => [
      "proyeccion-anio",
      ensambleId,
      ensayosFetchStart,
      ensayosFetchEnd,
      isMobile ? "m" : "d",
    ],
    [ensambleId, ensayosFetchStart, ensayosFetchEnd, isMobile],
  );

  const { data, isLoading, isFetching } = useQuery({
    queryKey,
    enabled: ensambleId != null,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data: rows, error } = await supabase
        .from("eventos_ensambles")
        .select(
          `
          id_ensamble,
          eventos (
            id, fecha, hora_inicio, hora_fin, descripcion, id_tipo_evento,
            id_locacion, is_deleted, tecnica,
            ensayo_pese_conflicto, ensayo_pese_conflicto_justificacion,
            eventos_programas_asociados ( id_programa )
          )
        `,
        )
        .eq("id_ensamble", ensambleId)
        .eq("eventos.id_tipo_evento", 13)
        .eq("eventos.tecnica", false)
        .gte("eventos.fecha", ensayosFetchStart)
        .lte("eventos.fecha", ensayosFetchEnd)
        .order("fecha", { ascending: true, foreignTable: "eventos" });

      if (error) throw error;

      const byId = new Map();
      const assoc = new Set();
      const epaByEvent = new Map(); // id_evento → Map<id_programa, { id_programa }>
      for (const row of rows || []) {
        const e = row.eventos;
        if (!e || e.is_deleted) continue;
        if (!byId.has(e.id)) {
          byId.set(e.id, {
            id: e.id,
            fecha: e.fecha,
            hora_inicio: e.hora_inicio,
            hora_fin: e.hora_fin,
            descripcion: e.descripcion,
            id_tipo_evento: e.id_tipo_evento,
            id_locacion: e.id_locacion,
            ensayo_pese_conflicto: e.ensayo_pese_conflicto,
            ensayo_pese_conflicto_justificacion:
              e.ensayo_pese_conflicto_justificacion,
            eventos_ensambles: [{ id_ensamble: ensambleId }],
          });
          epaByEvent.set(e.id, new Map());
        }
        const epaMap = epaByEvent.get(e.id);
        for (const epa of e.eventos_programas_asociados || []) {
          if (epa?.id_programa == null) continue;
          const pid = epa.id_programa;
          epaMap.set(Number(pid), { id_programa: pid });
          assoc.add(assocKey(e.id, pid));
        }
      }
      for (const [eid, ev] of byId) {
        ev.eventos_programas_asociados = [
          ...(epaByEvent.get(eid)?.values() || []),
        ];
      }

      const ensayos = [...byId.values()].sort((a, b) => {
        const fa = toIsoDate(a.fecha) || "";
        const fb = toIsoDate(b.fecha) || "";
        if (fa !== fb) return fa.localeCompare(fb);
        return String(a.hora_inicio || "").localeCompare(
          String(b.hora_inicio || ""),
        );
      });

      return { ensayos, associations: [...assoc] };
    },
  });

  const ensayosAll = data?.ensayos || [];
  const ensayos = useMemo(
    () =>
      isMobile
        ? sliceUpcomingEnsayos(
            ensayosAll,
            today,
            MOBILE_PROYECCION_ENSAYOS,
          )
        : ensayosAll,
    [ensayosAll, isMobile, today],
  );

  const { impactByEventId, pendingIds: pendingConflictoIds } =
    useEnsayosConflictoImpact({
      supabase,
      events: ensayos,
      fechaDesde: ensayosFetchStart,
      fechaHasta: ensayosFetchEnd,
      includeTuttiN: false,
      enabled: ensambleId != null && ensayos.length > 0,
    });

  /** En móvil solo filas que pueden tildarse en los ensayos visibles. */
  const visiblePrograms = useMemo(() => {
    if (!isMobile) return programsInRange;
    if (ensayos.length === 0) return [];
    return programsInRange.filter((p) =>
      ensayos.some((ev) => inProgramWindow(p, ev.fecha, tildeFrom)),
    );
  }, [isMobile, programsInRange, ensayos, tildeFrom]);

  const programIdsKey = useMemo(
    () =>
      visiblePrograms
        .map((p) => Number(p.id))
        .filter(Number.isFinite)
        .sort((a, b) => a - b)
        .join(","),
    [visiblePrograms],
  );

  const associationSet = useMemo(
    () => new Set(data?.associations || []),
    [data?.associations],
  );

  const programsByEnsayo = useMemo(
    () => programsByEnsayoFromAssoc(associationSet),
    [associationSet],
  );

  const programRowStats = useMemo(() => {
    const map = new Map();
    for (const p of visiblePrograms) {
      map.set(Number(p.id), programEnsayoShareStats(p.id, programsByEnsayo));
    }
    return map;
  }, [visiblePrograms, programsByEnsayo]);

  const monthGroups = useMemo(() => groupEnsayosByMonth(ensayos), [ensayos]);

  const bracketByProgramId = useMemo(() => {
    const map = new Map();
    for (const p of visiblePrograms) {
      map.set(Number(p.id), bracketAfterColumnIndex(ensayos, p));
    }
    return map;
  }, [visiblePrograms, ensayos]);

  /** Primera columna tildada por programa (−1 = ninguna). */
  const firstSelectedColByProgram = useMemo(() => {
    const map = new Map();
    for (const p of visiblePrograms) {
      map.set(
        Number(p.id),
        firstSelectedEnsayoColumnIndex(ensayos, p.id, associationSet),
      );
    }
    return map;
  }, [visiblePrograms, ensayos, associationSet]);

  const memberIdsKey = useMemo(
    () => [...activeMembersSet].sort().join(","),
    [activeMembersSet],
  );

  /**
   * Convocatoria:
   * - grupo = fuentes (ENS/FAM/CF − EXCL)
   * - n del tag = roster seating ∩ miembros (solo parciales; gi no alcanza)
   */
  const { data: convocatoriaByProgramId, isLoading: convocatoriaLoading } =
    useQuery({
      queryKey: [
        "proyeccion-convocatoria",
        ensambleId,
        programIdsKey,
        memberIdsKey,
      ],
      enabled: Boolean(supabase && ensambleId && programIdsKey),
      staleTime: 5 * 60 * 1000,
      queryFn: async () => {
        const ids = programIdsKey
          .split(",")
          .map(Number)
          .filter(Number.isFinite);
        const byId = new Map(
          (visiblePrograms || []).map((p) => [Number(p.id), p]),
        );
        const [ensRes, cfRes, fuentesRes] = await Promise.all([
          supabase
            .from("ensambles")
            .select("id, ensamble, id_familia")
            .eq("id", ensambleId)
            .maybeSingle(),
          supabase
            .from("ensambles_cf")
            .select("id_ensamble, id_ensamble_cf")
            .eq("id_ensamble", ensambleId),
          supabase
            .from("giras_fuentes")
            .select("id_gira, tipo, valor_id, valor_texto")
            .in("id_gira", ids),
        ]);
        if (ensRes.error) throw ensRes.error;
        if (cfRes.error) throw cfRes.error;
        if (fuentesRes.error) throw fuentesRes.error;

        const ensambleRich = attachEnsambleCfIds(
          [ensRes.data || { id: ensambleId, ensamble: ensemble?.ensamble }],
          cfRes.data || [],
        )[0];

        return buildProyeccionConvocatoriaMap({
          supabase,
          programs: ids.map((id) => {
            const p = byId.get(id);
            return {
              id,
              fecha_desde: p?.fecha_desde ?? null,
              fecha_hasta: p?.fecha_hasta ?? null,
            };
          }),
          ensamble: ensambleRich,
          fuentesByGira: groupFuentesByGiraId(fuentesRes.data || []),
          memberKeys: activeMembersSet,
        });
      },
    });

  const convocatoriaMap = convocatoriaByProgramId || EMPTY_CONVOCATORIA_MAP;

  /**
   * Marca como vencidas las cachés que dependen de las asociaciones, SIN
   * refetch inmediato: la grilla ya se actualizó de forma optimista y las
   * demás vistas (Lista, combinada) se refrescan al abrirse. Antes se
   * refetcheaban `rehearsals` y `coordinator-programs` (roster por programa)
   * en cada tilde y la casilla parpadeaba hasta que terminaban.
   */
  const invalidate = useCallback(() => {
    queryClient.invalidateQueries({
      queryKey: ["proyeccion-anio"],
      refetchType: "none",
    });
    queryClient.invalidateQueries({
      queryKey: ["rehearsals"],
      refetchType: "none",
    });
  }, [queryClient]);

  const toggleMutation = useMutation({
    mutationFn: async ({ idEvento, idPrograma, checked }) => {
      if (checked) {
        const { data: existingAll, error: countErr } = await supabase
          .from("eventos_programas_asociados")
          .select("id_programa")
          .eq("id_evento", idEvento);
        if (countErr) throw countErr;
        const linked = new Set(
          (existingAll || []).map((r) => Number(r.id_programa)),
        );
        if (
          !linked.has(Number(idPrograma)) &&
          linked.size >= MAX_PROGRAMAS_POR_ENSAYO
        ) {
          throw new Error(
            `Máximo ${MAX_PROGRAMAS_POR_ENSAYO} programas por ensayo`,
          );
        }
        if (!linked.has(Number(idPrograma))) {
          const { error } = await supabase
            .from("eventos_programas_asociados")
            .insert({ id_evento: idEvento, id_programa: idPrograma });
          if (error) throw error;
        }
      } else {
        const { error } = await supabase
          .from("eventos_programas_asociados")
          .delete()
          .eq("id_evento", idEvento)
          .eq("id_programa", idPrograma);
        if (error) throw error;
      }
    },
    onMutate: async ({ idEvento, idPrograma, checked }) => {
      const key = assocKey(idEvento, idPrograma);
      setPendingKeys((prev) => new Set(prev).add(key));
      // Optimista: la casilla cambia al instante y no vuelve atrás.
      await queryClient.cancelQueries({ queryKey });
      const prevData = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, (old) => {
        if (!old) return old;
        const next = new Set(old.associations || []);
        if (checked) next.add(key);
        else next.delete(key);
        // `ensayos` conserva su identidad (no re-dispara conflicto/columnas).
        return { ...old, associations: [...next] };
      });
      return { prevData };
    },
    onSuccess: () => {
      invalidate();
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prevData) queryClient.setQueryData(queryKey, ctx.prevData);
      toast.error(err?.message || "No se pudo actualizar la asociación");
    },
    onSettled: (_d, _e, vars) => {
      const key = assocKey(vars.idEvento, vars.idPrograma);
      setPendingKeys((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    },
  });

  const openExternalRepertoire = (programId) => {
    const params = new URLSearchParams();
    params.set("tab", "giras");
    params.set("view", "REPERTOIRE");
    params.set("giraId", String(programId));
    window.open(`/?${params.toString()}`, "_blank", "noopener,noreferrer");
  };

  if (!ensemble) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-sm text-slate-500">
        Elegí un solo ensamble para ver la proyección.
      </div>
    );
  }

  const stickyProgClass = isMobile
    ? "sticky left-0 z-10 w-[4.75rem] min-w-[4.75rem] max-w-[4.75rem]"
    : "sticky left-0 z-10 max-w-[18rem]";
  const stickyProgHeadClass = isMobile
    ? "sticky left-0 top-0 z-30 w-[4.75rem] min-w-[4.75rem] max-w-[4.75rem]"
    : "sticky left-0 top-0 z-30 min-w-[14rem] max-w-[18rem]";
  const colSpanEmpty = Math.max(
    1,
    ensayos.length + (isMobile ? 1 : 2),
  );

  return (
    <div className="flex h-full min-h-0 flex-col gap-2 p-2 md:p-3">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <div
          className={`flex min-w-0 items-center gap-2 ${isMobile ? "flex-nowrap" : "flex-wrap"}`}
        >
          <h3
            className={`min-w-0 truncate font-bold text-slate-800 ${isMobile ? "text-xs" : "text-sm"}`}
          >
            {isMobile ? ensemble.ensamble : `Proyección · ${ensemble.ensamble}`}
          </h3>
          {!isMobile && (
            <DateRangePicker
              start={dateStart}
              end={dateEnd}
              presets={datePresets}
              onChange={({ start, end }) => {
                onDateRangeChange?.({
                  start: start || today,
                  end: end || "",
                });
              }}
              className="shrink-0"
            />
          )}
          {(programsLoading || (isFetching && !isLoading)) && (
            <IconLoader
              size={14}
              className="shrink-0 animate-spin text-slate-400"
            />
          )}
        </div>
      </div>

      {programsLoading || isLoading ? (
        <div className="flex flex-1 items-center justify-center gap-2 text-sm text-slate-500">
          <IconLoader size={18} className="animate-spin" />
          {programsLoading && isLoading
            ? "Cargando programas y ensayos…"
            : programsLoading
              ? "Cargando programas…"
              : "Cargando ensayos…"}
        </div>
      ) : visiblePrograms.length === 0 && ensayos.length === 0 ? (
        <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
          No hay programas ni ensayos para {ensemble.ensamble}
          {isMobile ? " desde hoy." : " en el rango."}
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="border-separate border-spacing-0 text-[11px]">
            <thead>
              <tr>
                <th
                  rowSpan={2}
                  className={`${stickyProgHeadClass} border-b border-r border-slate-200 bg-slate-50 ${isMobile ? "px-1.5 py-1.5 text-[10px]" : "px-2 py-2"} text-left font-bold text-slate-600`}
                >
                  Prog.
                </th>
                {!isMobile && (
                  <th
                    rowSpan={2}
                    className="sticky left-[14rem] top-0 z-30 min-w-[4.5rem] border-b border-r border-slate-200 bg-slate-50 px-1.5 py-2 text-center font-bold text-slate-600"
                    title="Exclusivos ×1 + compartidos ×0.5"
                  >
                    Ensayos
                  </th>
                )}
                {monthGroups.map((g) => (
                  <th
                    key={g.key}
                    colSpan={g.ensayos.length}
                    className={`sticky top-0 z-20 border-b border-r border-slate-200 bg-slate-100 px-1 py-1 text-center font-bold uppercase tracking-wide text-slate-600 ${isMobile ? "text-[9px]" : "text-[10px]"}`}
                  >
                    {isMobile
                      ? g.label.replace(/\s+de\s+\d{4}$/i, "")
                      : g.label}
                  </th>
                ))}
              </tr>
              <tr>
                {ensayos.map((ev) => {
                  const nProg = countProgramsOnEnsayo(programsByEnsayo, ev.id);
                  const impact = impactByEventId.get(Number(ev.id));
                  const inConflicto = pendingConflictoIds.has(Number(ev.id));
                  const conflictoLabels = (impact?.overlappingGiras || [])
                    .map((g) => g.label)
                    .filter(Boolean);
                  const conflictoTitle = inConflicto
                    ? `Ensayo en conflicto${
                        conflictoLabels.length
                          ? `: ${conflictoLabels.join(", ")}`
                          : ""
                      }`
                    : undefined;
                  return (
                    <th
                      key={ev.id}
                      className={`sticky top-8 z-20 border-b border-r px-0.5 py-1 align-bottom ${
                        isMobile
                          ? "min-w-[2.5rem]"
                          : "min-w-[2.75rem] max-w-[3.25rem]"
                      } ${
                        inConflicto
                          ? "border-amber-200"
                          : "border-slate-200 bg-slate-50"
                      }`}
                      style={
                        inConflicto
                          ? { backgroundColor: ENSAYO_CONFLICTO_BG }
                          : undefined
                      }
                      title={conflictoTitle}
                    >
                      <div className="flex flex-col items-center gap-0.5">
                        {inConflicto && (
                          <span
                            className="inline-flex items-center justify-center"
                            style={{ color: ENSAYO_CONFLICTO_COLOR }}
                            title={conflictoTitle}
                          >
                            <IconAlertTriangle size={isMobile ? 10 : 12} />
                          </span>
                        )}
                        <span
                          className={`leading-tight ${
                            inConflicto ? "font-bold text-amber-900" : "text-slate-700"
                          }`}
                        >
                          {isMobile
                            ? String(toIsoDate(ev.fecha) || "").slice(8, 10)
                            : dayLabel(ev.fecha)}
                        </span>
                        {!isMobile && (
                          <span className="tabular-nums text-[10px] text-slate-500">
                            {sliceTime(ev.hora_inicio)}
                          </span>
                        )}
                        <span
                          className={`tabular-nums text-[10px] font-bold ${
                            nProg >= MAX_PROGRAMAS_POR_ENSAYO
                              ? "text-amber-700"
                              : nProg > 0
                                ? "text-indigo-600"
                                : "text-slate-300"
                          }`}
                          title={`${nProg} programa${nProg === 1 ? "" : "s"} (máx. ${MAX_PROGRAMAS_POR_ENSAYO})`}
                        >
                          {nProg}
                        </span>
                        {!isMobile && (
                          <button
                            type="button"
                            title={
                              stripTitle(ev.descripcion) ||
                              `Editar ensayo ${toIsoDate(ev.fecha)}`
                            }
                            onClick={() =>
                              onEditEnsayo?.({
                                ...ev,
                                // Programas actuales (incluye tildes optimistas).
                                eventos_programas_asociados: [
                                  ...(programsByEnsayo.get(Number(ev.id)) ||
                                    []),
                                ].map((id_programa) => ({ id_programa })),
                                isMyRehearsal: true,
                              })
                            }
                            className="rounded p-0.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <IconEdit size={12} />
                          </button>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {visiblePrograms.length === 0 ? (
                <tr>
                  <td
                    colSpan={colSpanEmpty}
                    className="px-3 py-6 text-center text-slate-500"
                  >
                    {isMobile
                      ? "Ningún programa solapa los próximos ensayos."
                      : "Ningún programa de este ensamble solapa el rango de fechas."}
                  </td>
                </tr>
              ) : (
                visiblePrograms.map((program) => {
                  const color = getProgramTypeColor(program.tipo);
                  const bracketIdx = bracketByProgramId.get(Number(program.id));
                  const firstSelectedCol =
                    firstSelectedColByProgram.get(Number(program.id)) ?? -1;
                  const rowStats = programRowStats.get(Number(program.id)) || {
                    label: "0",
                    total: 0,
                    exclusive: 0,
                    shared: 0,
                  };
                  const conv =
                    convocatoriaMap.get(Number(program.id)) || {
                      isPartial: false,
                      count: 0,
                      loading: convocatoriaLoading,
                    };
                  const rowColor = conv.isPartial
                    ? `${color} opacity-45`
                    : color;
                  const integrantesTag = conv.loading
                    ? "…"
                    : formatIntegrantesConvocadosTag(conv.count);
                  return (
                    <tr key={program.id} className="group">
                      <td
                        className={`${stickyProgClass} border-b border-r border-slate-200 ${isMobile ? "px-1.5 py-1" : "px-2 py-1.5"} ${rowColor}`}
                      >
                        <div className="flex items-start gap-1">
                          <div className="min-w-0 flex-1">
                            {isMobile ? (
                              <>
                                <div
                                  className="truncate text-[10px] font-bold leading-tight"
                                  title={formatProgramSelectLabel(program)}
                                >
                                  {formatProgramMobileCode(program)}
                                </div>
                                {program.nombre_gira &&
                                formatProgramMobileCode(program) !==
                                  String(program.nombre_gira).trim() ? (
                                  <div className="truncate text-[9px] leading-tight opacity-70">
                                    {String(program.nombre_gira).trim()}
                                  </div>
                                ) : null}
                              </>
                            ) : (
                              <div
                                className="truncate font-semibold leading-snug"
                                title={formatProgramSelectLabel(program)}
                              >
                                {formatProgramSelectLabel(program)}
                              </div>
                            )}
                            {!isMobile && (
                              <div className="mt-0.5 text-[10px] opacity-70">
                                {toIsoDate(program.fecha_desde) || "?"}
                                {" → "}
                                {toIsoDate(program.fecha_hasta) ||
                                  toIsoDate(program.fecha_desde) ||
                                  "?"}
                              </div>
                            )}
                            {conv.isPartial ? (
                              <span
                                className={`mt-0.5 inline-flex max-w-full truncate rounded border border-amber-300/80 bg-amber-50 font-bold uppercase tracking-wide text-amber-800 ${isMobile ? "px-1 py-0 text-[8px]" : "px-1.5 py-0.5 text-[9px]"}`}
                                title="El ensamble no está convocado como grupo (ENSAMBLE / familia / camerata); solo integrantes sueltos"
                              >
                                {isMobile
                                  ? `${conv.loading ? "…" : conv.count} int.`
                                  : integrantesTag}
                              </span>
                            ) : null}
                          </div>
                          {!isMobile && (
                            <div className="flex shrink-0 flex-col gap-0.5">
                              <button
                                type="button"
                                title="Ver repertorio"
                                onClick={() => setRepertoireProgram(program)}
                                className="rounded p-0.5 opacity-70 hover:bg-black/5 hover:opacity-100"
                              >
                                <IconMusic size={14} />
                              </button>
                              <button
                                type="button"
                                title="Abrir programa en Giras"
                                onClick={() =>
                                  openExternalRepertoire(program.id)
                                }
                                className="rounded p-0.5 opacity-70 hover:bg-black/5 hover:opacity-100"
                              >
                                <IconExternalLink size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                      {!isMobile && (
                        <td
                          className={`sticky left-[14rem] z-10 border-b border-r border-slate-200 px-1.5 py-1.5 text-center align-middle ${rowColor}`}
                          title={`Exclusivos: ${rowStats.exclusive} (×1) · Compartidos: ${rowStats.shared} (×0.5) · Total: ${rowStats.total}`}
                        >
                          <span className="text-[11px] font-bold tabular-nums leading-tight">
                            {rowStats.label}
                          </span>
                          {rowStats.shared > 0 ? (
                            <div className="mt-0.5 text-[9px] font-semibold tabular-nums opacity-70">
                              = {rowStats.total}
                            </div>
                          ) : null}
                        </td>
                      )}
                      {ensayos.map((ev, colIdx) => {
                        const allowed = inProgramWindow(
                          program,
                          ev.fecha,
                          tildeFrom,
                        );
                        const beforeFirstSelected =
                          allowed &&
                          firstSelectedCol >= 0 &&
                          colIdx < firstSelectedCol;
                        const inConflicto = pendingConflictoIds.has(
                          Number(ev.id),
                        );
                        const key = assocKey(ev.id, program.id);
                        const checked = associationSet.has(key);
                        const busy = pendingKeys.has(key);
                        const nOnEnsayo = countProgramsOnEnsayo(
                          programsByEnsayo,
                          ev.id,
                        );
                        const atCap =
                          !checked &&
                          nOnEnsayo >= MAX_PROGRAMAS_POR_ENSAYO;
                        const isSharedHalf =
                          checked && nOnEnsayo >= 2;
                        const showBracketEnd =
                          bracketIdx === colIdx && bracketIdx >= 0;
                        const showBracketStart =
                          firstSelectedCol === colIdx &&
                          firstSelectedCol >= 0;
                        const cellMuted =
                          !allowed || beforeFirstSelected;
                        return (
                          <td
                            key={`${program.id}-${ev.id}`}
                            className={`relative border-b border-r px-0.5 py-1 text-center ${
                              inConflicto
                                ? `border-amber-200 ${cellMuted ? "text-slate-400" : ""}`
                                : cellMuted
                                  ? "border-slate-100 bg-slate-50/80 text-slate-400"
                                  : `border-slate-100 ${rowColor}`
                            }`}
                            style={
                              inConflicto
                                ? { backgroundColor: ENSAYO_CONFLICTO_BG }
                                : undefined
                            }
                            title={
                              showBracketStart
                                ? `Inicio de ensayos (${toIsoDate(ev.fecha)})`
                                : showBracketEnd
                                  ? `Cierre del programa (${toIsoDate(program.fecha_hasta)})`
                                  : inConflicto
                                    ? "Ensayo en conflicto"
                                    : isSharedHalf
                                      ? "Ensayo compartido (cuenta ×0.5)"
                                      : atCap
                                        ? `Máximo ${MAX_PROGRAMAS_POR_ENSAYO} programas por ensayo`
                                        : beforeFirstSelected
                                          ? "Antes del primer ensayo seleccionado"
                                          : conv.isPartial && allowed
                                            ? integrantesTag
                                            : allowed
                                              ? undefined
                                              : "Fuera de la ventana del programa"
                            }
                          >
                            {showBracketStart && (
                              <span
                                aria-hidden
                                title={`Inicio de ensayos (${toIsoDate(ev.fecha)})`}
                                className="pointer-events-none absolute -left-[7px] -top-0.5 -bottom-0.5 z-[1] flex text-slate-800"
                              >
                                <IconMusicSystemBracket
                                  width={14}
                                  side="start"
                                />
                              </span>
                            )}
                            {showBracketEnd && (
                              <span
                                aria-hidden
                                title={`Cierre (${toIsoDate(program.fecha_hasta)})`}
                                className="pointer-events-none absolute -right-[7px] -top-0.5 -bottom-0.5 z-[1] flex text-slate-800"
                              >
                                <IconMusicSystemBracket
                                  width={14}
                                  side="end"
                                />
                              </span>
                            )}
                            {busy && (
                              <span
                                role="status"
                                aria-label="Guardando…"
                                className={`inline-flex items-center justify-center text-indigo-600 ${
                                  isMobile ? "h-5 w-5" : "h-3.5 w-3.5"
                                }`}
                              >
                                <IconLoader
                                  size={isMobile ? 18 : 13}
                                  className="animate-spin"
                                />
                              </span>
                            )}
                            <input
                              type="checkbox"
                              className={`cursor-pointer disabled:cursor-not-allowed disabled:opacity-30 ${
                                busy ? "hidden" : ""
                              } ${
                                isMobile ? "h-5 w-5" : "h-3.5 w-3.5"
                              } ${
                                isSharedHalf
                                  ? "accent-amber-500"
                                  : "accent-indigo-600"
                              }`}
                              checked={checked}
                              disabled={!allowed || atCap}
                              onChange={(e) => {
                                // Sin `disabled` mientras guarda (evita el parpadeo).
                                if (!allowed || busy) return;
                                const next = e.target.checked;
                                if (
                                  next &&
                                  countProgramsOnEnsayo(
                                    programsByEnsayo,
                                    ev.id,
                                  ) >= MAX_PROGRAMAS_POR_ENSAYO &&
                                  !associationSet.has(key)
                                ) {
                                  toast.error(
                                    `Máximo ${MAX_PROGRAMAS_POR_ENSAYO} programas por ensayo`,
                                  );
                                  return;
                                }
                                toggleMutation.mutate({
                                  idEvento: ev.id,
                                  idPrograma: program.id,
                                  checked: next,
                                });
                              }}
                              aria-label={`${formatProgramSelectLabel(program)} · ${toIsoDate(ev.fecha)}`}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {repertoireProgram &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
              <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-slate-800">
                    Repertorio · {formatProgramSelectLabel(repertoireProgram)}
                  </h3>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    title="Abrir en Giras"
                    onClick={() => openExternalRepertoire(repertoireProgram.id)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-white hover:text-indigo-600"
                  >
                    <IconExternalLink size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRepertoireProgram(null)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-slate-700"
                  >
                    <IconX size={18} />
                  </button>
                </div>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto p-3">
                <RepertoireManager
                  supabase={supabase}
                  programId={repertoireProgram.id}
                  giraId={repertoireProgram.id}
                  isCompact
                />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

function stripTitle(html) {
  return String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
