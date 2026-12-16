import React, { useMemo, useState } from "react";
import { keepPreviousData, useQueries, useQuery } from "@tanstack/react-query";
import { IconLoader } from "../../components/ui/Icons";
import DateRangePicker from "../../components/ui/DateRangePicker";
import ProyeccionSemanasTable from "./ProyeccionSemanasTable";
import { proyeccionGrupoConvocatoria } from "../../utils/proyeccionConvocatoria";
import { attachEnsambleCfIds } from "../../utils/serviciosEnsambleReport";
import {
  formatProgramSelectLabel,
  getProgramTypeColor,
} from "../../utils/giraUtils";
import {
  programOverlapsDateRange,
  toLocalDateString,
} from "../../utils/giraDateRange";
import {
  PROGRAMAS_GENERALES_TIPOS,
  buildPreparacionMatrix,
  buildProyeccionDatePresets,
  formatEnsayosTotal,
  formatProgramaMesNomenclador,
  groupFuentesByGiraId,
  toIsoDate,
} from "../../utils/proyeccionAnioGrid";

const TIPO_ENSAMBLE = "Ensamble";

const TIPO_FILTERS = [
  { key: "Sinfónico", abbr: "Sinf" },
  { key: "Camerata Filarmónica", abbr: "CF" },
];

/** «Prod.» (Producción, id 500677) no se muestra en las vistas combinadas. */
const PRODUCCION_ENSAMBLE_ID = 500677;
function isProduccionEnsemble(e) {
  return (
    Number(e?.id) === PRODUCCION_ENSAMBLE_ID ||
    String(e?.ensamble || "").trim().toLowerCase() === "prod."
  );
}

/** Color de celda según intensidad (0..1) — escala índigo. */
function heatStyle(total, max) {
  if (!total || !max) return undefined;
  const ratio = Math.min(1, total / max);
  return { backgroundColor: `rgba(79, 70, 229, ${0.08 + ratio * 0.5})` };
}

/**
 * Vista combinada (Admin): programas Sinfónico/Camerata × ensambles.
 * Cada celda = ensayos de preparación del ensamble para ese programa
 * (1 por ensayo exclusivo, 0.5 por ensayo compartido).
 */
export default function ProyeccionCombinadaGrid({
  supabase,
  ensembles = [],
  dateStart: dateStartProp,
  dateEnd: dateEndProp,
  onDateRangeChange,
  onSelectEnsemble,
}) {
  const today = toLocalDateString();
  const dateStart = toIsoDate(dateStartProp) || today;
  const dateEnd = toIsoDate(dateEndProp) || `${today.slice(0, 4)}-12-31`;
  const datePresets = useMemo(() => buildProyeccionDatePresets(new Date()), []);
  const [vista, setVista] = useState("programas"); // "programas" | "semanas"
  const [incluirEnsambles, setIncluirEnsambles] = useState(false);
  const [activeTipos, setActiveTipos] = useState(
    () => new Set(PROGRAMAS_GENERALES_TIPOS),
  );

  const columns = useMemo(
    () =>
      [...(ensembles || [])]
        .filter((e) => e?.id != null && !isProduccionEnsemble(e))
        .sort((a, b) =>
          String(a.ensamble || "").localeCompare(String(b.ensamble || ""), "es"),
        ),
    [ensembles],
  );
  const withEnsambles = vista === "semanas" && incluirEnsambles;
  const tiposQuery = useMemo(
    () =>
      withEnsambles
        ? [...PROGRAMAS_GENERALES_TIPOS, TIPO_ENSAMBLE]
        : PROGRAMAS_GENERALES_TIPOS,
    [withEnsambles],
  );
  const evStart = `${dateStart.slice(0, 4)}-01-01`;
  const evEnd = `${dateEnd.slice(0, 4)}-12-31`;

  // Programas: una sola query por rango (no depende de qué ensambles se vean).
  const {
    data: allPrograms,
    isLoading: programsLoading,
    isFetching: programsFetching,
  } = useQuery({
    // Prefijo "proyeccion-anio": se invalida al tildar/destildar en la grilla.
    queryKey: [
      "proyeccion-anio",
      "combinada-programas",
      dateStart,
      dateEnd,
      withEnsambles ? "ens" : "gen",
    ],
    enabled: Boolean(supabase),
    staleTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const { data: rows, error } = await supabase
        .from("programas")
        .select(
          "id, nombre_gira, mes_letra, nomenclador, tipo, estado, fecha_desde, fecha_hasta",
        )
        .in("tipo", tiposQuery)
        .lte("fecha_desde", dateEnd)
        .order("fecha_desde", { ascending: true });
      if (error) throw error;
      return (rows || []).filter(
        (p) =>
          String(p.estado || "").toLowerCase() !== "cancelada" &&
          programOverlapsDateRange(p, dateStart, dateEnd, undefined, {
            calendarOnly: true,
          }),
      );
    },
  });

  // Convocatoria de grupo (ENSAMBLE / FAMILIA / CF − EXCL_ENSAMBLE): mismo motor
  // que la grilla individual. Las celdas de ensambles NO convocados van en gris.
  const programIdsKey = (allPrograms || []).map((p) => p.id).join(",");
  const columnIdsKey = columns.map((e) => Number(e.id)).join(",");
  const { data: convocatoriaSrc } = useQuery({
    queryKey: ["proyeccion-anio", "combinada-convocatoria", columnIdsKey, programIdsKey],
    enabled: Boolean(supabase) && Boolean(programIdsKey) && Boolean(columnIdsKey),
    staleTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const progIds = (allPrograms || []).map((p) => Number(p.id));
      const ensIds = columns.map((e) => Number(e.id));
      const idChunks = [];
      for (let i = 0; i < progIds.length; i += 50) {
        idChunks.push(progIds.slice(i, i + 50));
      }
      const [ensRes, cfRes, ...fuentesRes] = await Promise.all([
        supabase.from("ensambles").select("id, ensamble, id_familia").in("id", ensIds),
        supabase
          .from("ensambles_cf")
          .select("id_ensamble, id_ensamble_cf")
          .in("id_ensamble", ensIds),
        ...idChunks.map((ids) =>
          supabase
            .from("giras_fuentes")
            .select("id_gira, tipo, valor_id, valor_texto")
            .in("id_gira", ids),
        ),
      ]);
      if (ensRes.error) throw ensRes.error;
      if (cfRes.error) throw cfRes.error;
      for (const r of fuentesRes) if (r.error) throw r.error;
      return {
        ensambles: attachEnsambleCfIds(ensRes.data || [], cfRes.data || []),
        fuentesByGira: groupFuentesByGiraId(
          fuentesRes.flatMap((r) => r.data || []),
        ),
      };
    },
  });

  /** `${idEnsamble}:${idPrograma}` → true si el ensamble está convocado como grupo. */
  const convocadoByCell = useMemo(() => {
    const map = new Map();
    if (!convocatoriaSrc) return map;
    for (const ens of convocatoriaSrc.ensambles) {
      for (const p of allPrograms || []) {
        const withFuentes = {
          ...p,
          giras_fuentes: convocatoriaSrc.fuentesByGira.get(Number(p.id)) || [],
        };
        map.set(
          `${Number(ens.id)}:${Number(p.id)}`,
          proyeccionGrupoConvocatoria(withFuentes, ens).isGrupo,
        );
      }
    }
    return map;
  }, [convocatoriaSrc, allPrograms]);

  // Ensayos: una query cacheada por ensamble → cambiar la selección solo
  // pide los que faltan (y evita el tope de 1000 filas de PostgREST).
  const ensayoQueries = useQueries({
    queries: columns.map((e) => ({
      queryKey: ["proyeccion-anio", "combinada-ensayos", Number(e.id), evStart, evEnd],
      enabled: Boolean(supabase),
      staleTime: 5 * 60 * 1000,
      queryFn: async () => {
        const { data: rows, error } = await supabase
          .from("eventos_ensambles")
          .select(
            `id_ensamble,
             eventos (
               id, fecha, is_deleted, id_tipo_evento, tecnica,
               eventos_programas_asociados ( id_programa )
             )`,
          )
          .eq("id_ensamble", Number(e.id))
          .eq("eventos.id_tipo_evento", 13)
          .eq("eventos.tecnica", false)
          .gte("eventos.fecha", evStart)
          .lte("eventos.fecha", evEnd);
        if (error) throw error;
        const out = [];
        for (const row of rows || []) {
          const ev = row.eventos;
          if (!ev || ev.is_deleted) continue;
          out.push({
            idEnsamble: row.id_ensamble,
            idEvento: ev.id,
            fecha: ev.fecha,
            programIds: (ev.eventos_programas_asociados || []).map(
              (x) => x.id_programa,
            ),
          });
        }
        return out;
      },
    })),
  });

  const ensayosPending = ensayoQueries.some((q) => q.isPending);
  const ensayosFetching = ensayoQueries.some((q) => q.isFetching);
  const isLoading = programsLoading || (ensayosPending && columns.length > 0);
  const isFetching = programsFetching || ensayosFetching;

  const ensayoRows = useMemo(
    () => ensayoQueries.flatMap((q) => q.data || []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ensayoQueries.map((q, i) => `${columns[i]?.id}:${q.dataUpdatedAt}`).join(",")],
  );

  const programs = useMemo(
    () =>
      (allPrograms || []).filter(
        (p) =>
          activeTipos.has(p.tipo) ||
          (withEnsambles && p.tipo === TIPO_ENSAMBLE),
      ),
    [allPrograms, activeTipos, withEnsambles],
  );

  const matrix = useMemo(
    () => buildPreparacionMatrix({ programs, ensayoRows }),
    [programs, ensayoRows],
  );

  const toggleTipo = (key) =>
    setActiveTipos((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        if (next.size === 1) return prev; // al menos uno activo
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });

  const stickyHead = "sticky top-0 z-20 bg-slate-50";

  return (
    <div className="flex h-full min-h-0 flex-col gap-2 p-2 md:p-3">
      <div className="no-scrollbar flex shrink-0 flex-nowrap items-center gap-1.5 overflow-x-auto md:flex-wrap md:gap-2 md:overflow-visible">
        <h3 className="hidden shrink-0 text-sm font-bold text-slate-800 md:block">
          Proyección combinada · programas Sinfónico / Camerata
        </h3>
        <DateRangePicker
          start={dateStart}
          end={dateEnd}
          presets={datePresets}
          onChange={({ start, end }) =>
            onDateRangeChange?.({ start: start || today, end: end || "" })
          }
          className="shrink-0"
        />
        <div className="flex shrink-0 overflow-hidden rounded border border-slate-300 text-[10px] font-black uppercase tracking-tight">
          {[
            { key: "programas", label: "Por programa", short: "Prog." },
            { key: "semanas", label: "Por semana", short: "Sem." },
          ].map((v) => (
            <button
              key={v.key}
              type="button"
              aria-pressed={vista === v.key}
              onClick={() => setVista(v.key)}
              className={`px-2 py-0.5 ${vista === v.key ? "bg-indigo-600 text-white" : "bg-white text-slate-600 hover:bg-slate-50"}`}
            >
              <span className="md:hidden">{v.short}</span>
              <span className="hidden md:inline">{v.label}</span>
            </button>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {TIPO_FILTERS.map((t) => {
            const on = activeTipos.has(t.key);
            return (
              <button
                key={t.key}
                type="button"
                aria-pressed={on}
                onClick={() => toggleTipo(t.key)}
                className={`rounded border px-2 py-0.5 text-[10px] font-black uppercase tracking-tight ${getProgramTypeColor(t.key)} ${on ? "ring-2 ring-slate-400/40 ring-offset-1" : "opacity-40 hover:opacity-70"}`}
              >
                {t.abbr}
              </button>
            );
          })}
        </div>
        {vista === "semanas" && (
          <button
            type="button"
            aria-pressed={incluirEnsambles}
            onClick={() => setIncluirEnsambles((v) => !v)}
            title="Incluir también los programas de ensamble con ensayos"
            className={`shrink-0 rounded border px-2 py-0.5 text-[10px] font-black uppercase tracking-tight ${getProgramTypeColor(TIPO_ENSAMBLE)} ${incluirEnsambles ? "ring-2 ring-slate-400/40 ring-offset-1" : "opacity-40 hover:opacity-70"}`}
          >
            Ens.
          </button>
        )}
        {isFetching && !isLoading && (
          <IconLoader size={14} className="shrink-0 animate-spin text-slate-400" />
        )}
      </div>

      <p className="hidden shrink-0 text-[11px] text-slate-500 md:block">
        {vista === "semanas" ? (
          <>
            Semanas lunes–domingo. Cada línea: <b>n * mes | nomenclador</b> del
            programa (n = ensayos de la semana).{" "}
          </>
        ) : null}
        Ensayos de preparación por ensamble: <b>1</b> por ensayo exclusivo,{" "}
        <b>0.5</b> por ensayo compartido con otro programa. Clic en una celda
        o ensamble para abrir su proyección.
        {vista === "programas" && (
          <>
            {" "}
            <span className="rounded bg-slate-200 px-1 text-slate-500">Gris</span>{" "}
            = ensamble no convocado al programa (ensamble / familia / camerata,
            menos exclusiones).
          </>
        )}
      </p>

      {columns.length === 0 ? (
        <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
          Elegí ensambles en el filtro del encabezado.
        </div>
      ) : isLoading ? (
        <div className="flex flex-1 items-center justify-center gap-2 text-sm text-slate-500">
          <IconLoader size={18} className="animate-spin" /> Cargando…
        </div>
      ) : programs.length === 0 ? (
        <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
          Ningún programa Sinfónico/Camerata solapa el rango.
        </div>
      ) : vista === "semanas" ? (
        <ProyeccionSemanasTable
          columns={columns}
          programs={programs}
          ensayoRows={ensayoRows}
          dateStart={dateStart}
          dateEnd={dateEnd}
          today={today}
          onSelectEnsemble={onSelectEnsemble}
        />
      ) : (
        <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="border-separate border-spacing-0 text-[11px]">
            <thead>
              <tr>
                <th
                  className={`${stickyHead} left-0 z-30 w-[6.5rem] min-w-[6.5rem] max-w-[6.5rem] border-b border-r border-slate-200 px-1.5 py-2 text-left font-bold text-slate-700 md:w-auto md:min-w-[14rem] md:max-w-[20rem] md:px-2`}
                >
                  <span className="md:hidden">Prog.</span>
                  <span className="hidden md:inline">Programa</span>
                </th>
                {columns.map((e) => (
                  <th
                    key={e.id}
                    className={`${stickyHead} min-w-[2.75rem] border-b border-r border-slate-200 px-0.5 py-2 text-center font-bold text-slate-700 md:min-w-[3.5rem] md:px-1`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectEnsemble?.(e.id)}
                      className="rounded px-1 hover:bg-indigo-50 hover:text-indigo-700"
                      title={`Ver proyección de ${e.ensamble}`}
                    >
                      {e.ensamble}
                    </button>
                  </th>
                ))}
                <th
                  className={`${stickyHead} min-w-[3.5rem] border-b border-slate-200 px-2 py-2 text-center font-bold text-slate-700`}
                  title="Suma de ensayos-ensamble para el programa"
                >
                  Σ
                </th>
              </tr>
            </thead>
            <tbody>
              {programs.map((program) => {
                const pid = Number(program.id);
                return (
                  <tr key={program.id}>
                    <td
                      className={`sticky left-0 z-10 w-[6.5rem] min-w-[6.5rem] max-w-[6.5rem] border-b border-r border-slate-200 px-1.5 py-1 md:w-auto md:min-w-0 md:max-w-[20rem] md:px-2 md:py-1.5 ${getProgramTypeColor(program.tipo)}`}
                    >
                      <div
                        className="truncate text-[10px] font-bold md:hidden"
                        title={formatProgramSelectLabel(program)}
                      >
                        {formatProgramaMesNomenclador(program)}
                      </div>
                      {program.nombre_gira &&
                      formatProgramaMesNomenclador(program) !==
                        String(program.nombre_gira).trim() ? (
                        <div className="truncate text-[9px] leading-tight opacity-70 md:hidden">
                          {String(program.nombre_gira).trim()}
                        </div>
                      ) : null}
                      <div
                        className="hidden truncate font-semibold md:block"
                        title={formatProgramSelectLabel(program)}
                      >
                        {formatProgramSelectLabel(program)}
                      </div>
                      <div className="mt-0.5 hidden text-[10px] opacity-70 md:block">
                        {toIsoDate(program.fecha_desde) || "?"}
                        {" → "}
                        {toIsoDate(program.fecha_hasta) ||
                          toIsoDate(program.fecha_desde) ||
                          "?"}
                      </div>
                    </td>
                    {columns.map((e) => {
                      const cell = matrix.cells.get(`${Number(e.id)}:${pid}`);
                      const total = cell?.total || 0;
                      // Gris = ensamble no convocado como grupo (ENSAMBLE/FAMILIA/CF − EXCL).
                      // Mientras carga la convocatoria no se grisa nada.
                      const notConvocado =
                        convocadoByCell.get(`${Number(e.id)}:${pid}`) === false;
                      const tituloBase =
                        total > 0
                          ? `${e.ensamble}: ${cell.exclusive} exclusivo${cell.exclusive === 1 ? "" : "s"} + ${cell.shared} compartido${cell.shared === 1 ? "" : "s"}×0.5 = ${formatEnsayosTotal(total)}`
                          : `${e.ensamble}: sin ensayos para este programa`;
                      return (
                        <td
                          key={e.id}
                          onClick={() => onSelectEnsemble?.(e.id)}
                          style={
                            notConvocado ? undefined : heatStyle(total, matrix.max)
                          }
                          title={
                            notConvocado
                              ? `${tituloBase} · no convocado como grupo`
                              : tituloBase
                          }
                          className={`cursor-pointer border-b border-r px-1 py-1 text-center hover:ring-2 hover:ring-inset hover:ring-indigo-300 ${
                            notConvocado
                              ? "border-slate-200 bg-slate-200/70 text-slate-400"
                              : "border-slate-100"
                          }`}
                        >
                          {total > 0 ? (
                            <div className="leading-tight">
                              <div
                                className={`text-xs font-bold tabular-nums ${notConvocado ? "text-slate-500" : "text-slate-900"}`}
                              >
                                {formatEnsayosTotal(total)}
                              </div>
                              {cell.shared > 0 && (
                                <div className="text-[9px] tabular-nums text-slate-600">
                                  {cell.exclusive}+{cell.shared}×½
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-300">·</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="border-b border-slate-200 bg-slate-50 px-2 py-1 text-center text-xs font-bold tabular-nums text-slate-700">
                      {formatEnsayosTotal(matrix.totalByPrograma.get(pid) || 0)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td className="sticky bottom-6 left-0 z-20 border-r border-t-2 border-slate-300 bg-slate-100 px-1.5 py-1.5 text-left text-[10px] font-black uppercase tracking-wide text-slate-700 md:px-2 md:text-[11px]">
                  <span className="md:hidden">Total</span>
                  <span className="hidden md:inline">Total ensayos</span>
                </td>
                {columns.map((e) => (
                  <td
                    key={e.id}
                    className="sticky bottom-6 z-20 border-r border-t-2 border-slate-300 bg-slate-100 px-1 py-1.5 text-center text-xs font-black tabular-nums text-indigo-800"
                  >
                    {formatEnsayosTotal(
                      matrix.totalByEnsamble.get(Number(e.id)) || 0,
                    )}
                  </td>
                ))}
                <td className="sticky bottom-6 z-20 border-t-2 border-slate-300 bg-slate-100 px-2 py-1.5 text-center text-xs font-black tabular-nums text-slate-700">
                  {formatEnsayosTotal(
                    [...matrix.totalByEnsamble.values()].reduce(
                      (a, b) => a + b,
                      0,
                    ),
                  )}
                </td>
              </tr>
              <tr>
                <td className="sticky bottom-0 left-0 z-20 border-r border-slate-200 bg-slate-50 px-1.5 py-1 text-left text-[9px] font-bold uppercase tracking-wide text-slate-500 md:px-2 md:text-[10px]">
                  <span className="md:hidden">Con ens.</span>
                  <span className="hidden md:inline">Programas con ensayo</span>
                </td>
                {columns.map((e) => (
                  <td
                    key={e.id}
                    className="sticky bottom-0 z-20 border-r border-slate-200 bg-slate-50 px-1 py-1 text-center text-[10px] font-bold tabular-nums text-slate-500"
                  >
                    {matrix.programasConEnsayoByEnsamble.get(Number(e.id)) || 0}
                    /{programs.length}
                  </td>
                ))}
                <td className="sticky bottom-0 z-20 bg-slate-50" />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
