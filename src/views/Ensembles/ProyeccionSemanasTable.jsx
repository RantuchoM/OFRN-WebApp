import React, { useMemo, useState } from "react";
import { getProgramTypeColor } from "../../utils/giraUtils";
import {
  buildSemanasMatrix,
  buildWeeksRange,
  formatEnsayosTotal,
  formatProgramaMesNomenclador,
  mondayOfIso,
  toIsoDate,
  weekMonthShort,
} from "../../utils/proyeccionAnioGrid";

/** "2027-03-18" → "18/03" */
function dayMonth(iso) {
  const s = toIsoDate(iso);
  return s ? `${s.slice(8, 10)}/${s.slice(5, 7)}` : "";
}

/**
 * Vista semanal (Admin, prueba): ensambles (filas) × semanas lunes–domingo
 * (columnas). Cada celda lista, por programa, «n * mes_letra | nomenclador»
 * con n = ensayos de esa semana (1 exclusivo, 0.5 compartido).
 */
export default function ProyeccionSemanasTable({
  columns,
  programs,
  ensayoRows,
  dateStart,
  dateEnd,
  today,
  onSelectEnsemble,
}) {
  const weeks = useMemo(
    () => buildWeeksRange(dateStart, dateEnd),
    [dateStart, dateEnd],
  );
  const programsById = useMemo(
    () => new Map(programs.map((p) => [Number(p.id), p])),
    [programs],
  );
  const matrix = useMemo(
    () => buildSemanasMatrix({ programs, ensayoRows, weeks }),
    [programs, ensayoRows, weeks],
  );
  const currentWeek = mondayOfIso(today);
  const [endingExpanded, setEndingExpanded] = useState(
    () =>
      typeof window === "undefined" ||
      !window.matchMedia("(max-width: 767px)").matches,
  );

  // Programas cuya fecha_hasta cae en cada semana (lun–dom).
  const endingByWeek = useMemo(() => {
    const map = new Map();
    for (const p of programs) {
      const hasta = toIsoDate(p.fecha_hasta);
      if (!hasta) continue;
      const wk = mondayOfIso(hasta);
      if (!map.has(wk)) map.set(wk, []);
      map.get(wk).push(p);
    }
    return map;
  }, [programs]);

  // Grupos de meses para la fila superior del encabezado (por lunes de cada semana).
  const monthGroups = useMemo(() => {
    const groups = [];
    for (const w of weeks) {
      const m = `${w.start.slice(0, 4)}-${w.start.slice(5, 7)}`;
      const last = groups[groups.length - 1];
      if (last && last.m === m) last.span += 1;
      else groups.push({ m, label: `${weekMonthShort(w.start)} ${w.start.slice(2, 4)}`, span: 1 });
    }
    return groups;
  }, [weeks]);

  const stickyHead = "sticky z-20 bg-slate-50";

  if (!weeks.length) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
        Rango de fechas inválido.
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-slate-200 bg-white shadow-sm">
      <table className="border-separate border-spacing-0 text-[11px]">
        <thead>
          <tr>
            <th
              rowSpan={3}
              className={`${stickyHead} left-0 top-0 z-30 min-w-[5.5rem] border-b border-r border-slate-200 px-1.5 py-2 text-left font-bold text-slate-700 md:min-w-[9rem] md:px-2`}
            >
              Ensamble
              <button
                type="button"
                onClick={() => setEndingExpanded((v) => !v)}
                aria-pressed={endingExpanded}
                title="Mostrar u ocultar los programas que terminan cada semana"
                className="mt-1 block rounded border border-slate-300 bg-white px-1.5 py-px text-[10px] font-bold text-slate-600"
              >
                Fines {endingExpanded ? "▴" : "▾"}
              </button>
            </th>
            {monthGroups.map((g) => (
              <th
                key={g.m}
                colSpan={g.span}
                className={`${stickyHead} top-0 h-6 border-b border-r border-slate-200 px-1 py-0 text-center text-[10px] font-black uppercase tracking-wide text-slate-500`}
              >
                {g.label}
              </th>
            ))}
          </tr>
          <tr>
            {weeks.map((w) => (
              <th
                key={w.key}
                className={`${stickyHead} top-6 h-6 min-w-[7.5rem] border-b border-r border-slate-200 px-1 py-1 text-center font-bold tabular-nums ${
                  w.key === currentWeek
                    ? "bg-indigo-100 text-indigo-800"
                    : "text-slate-700"
                }`}
                title={`Semana ${w.start} → ${w.end}`}
              >
                {w.label}
              </th>
            ))}
          </tr>
          <tr>
            {weeks.map((w) => {
              const ending = endingByWeek.get(w.key) || [];
              return (
                <th
                  key={w.key}
                  className={`${stickyHead} top-12 border-b border-r border-slate-200 px-1 py-0.5 text-center align-top font-normal ${
                    w.key === currentWeek ? "bg-indigo-50" : ""
                  }`}
                >
                  {ending.length === 0 ? (
                    <span className="text-slate-300">·</span>
                  ) : !endingExpanded ? (
                    <button
                      type="button"
                      onClick={() => setEndingExpanded(true)}
                      title={`Terminan: ${ending
                        .map(
                          (p) =>
                            `${formatProgramaMesNomenclador(p)} (${dayMonth(p.fecha_hasta)})`,
                        )
                        .join(", ")}`}
                      className="rounded border border-slate-300 bg-white px-1.5 py-px text-[10px] font-bold text-slate-600"
                    >
                      {ending.length} fin{ending.length === 1 ? "" : "es"}
                    </button>
                  ) : (
                    <div className="flex flex-col gap-0.5">
                      {ending.map((p) => (
                        <div
                          key={p.id}
                          title={`Termina el ${toIsoDate(p.fecha_hasta)} · ${p.nombre_gira || ""}`}
                          className={`truncate rounded border px-1 py-px text-[10px] font-semibold ${getProgramTypeColor(p.tipo)}`}
                        >
                          {formatProgramaMesNomenclador(p)}
                          <span className="ml-1 tabular-nums opacity-70">
                            ({dayMonth(p.fecha_hasta)})
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {columns.map((e) => (
            <tr key={e.id}>
              <td className="sticky left-0 z-10 border-b border-r border-slate-200 bg-white px-2 py-1.5 align-top">
                <button
                  type="button"
                  onClick={() => onSelectEnsemble?.(e.id)}
                  className="rounded text-left font-semibold text-slate-800 hover:text-indigo-700"
                  title={`Ver proyección de ${e.ensamble}`}
                >
                  {e.ensamble}
                </button>
                <div className="text-[10px] tabular-nums text-slate-400">
                  {formatEnsayosTotal(matrix.totalByEnsamble.get(Number(e.id)) || 0)}{" "}
                  ensayos
                </div>
              </td>
              {weeks.map((w) => {
                const entries = [
                  ...(matrix.cells.get(`${Number(e.id)}:${w.key}`) || []),
                ].sort((a, b) => {
                  const pa = programsById.get(a.programId);
                  const pb = programsById.get(b.programId);
                  return String(pa?.fecha_desde || "9999").localeCompare(
                    String(pb?.fecha_desde || "9999"),
                  );
                });
                return (
                  <td
                    key={w.key}
                    className={`border-b border-r border-slate-100 px-1 py-1 align-top ${
                      w.key === currentWeek ? "bg-indigo-50/40" : ""
                    }`}
                  >
                    {entries.length === 0 ? (
                      <span className="text-slate-300">·</span>
                    ) : (
                      <div className="flex flex-col gap-0.5">
                        {entries.map((en) => {
                          const prog = programsById.get(en.programId);
                          const label = formatProgramaMesNomenclador(prog);
                          return (
                            <div
                              key={en.programId ?? "none"}
                              onClick={() => onSelectEnsemble?.(e.id)}
                              title={`${e.ensamble} · ${w.label}: ${en.exclusive} exclusivo${en.exclusive === 1 ? "" : "s"} + ${en.shared} compartido${en.shared === 1 ? "" : "s"}×0.5 = ${formatEnsayosTotal(en.total)}${prog?.nombre_gira ? ` · ${prog.nombre_gira}` : ""}`}
                              className={`cursor-pointer truncate rounded border px-1 py-px text-[10px] font-semibold tabular-nums ${getProgramTypeColor(prog?.tipo)}`}
                            >
                              {formatEnsayosTotal(en.total)} * {label}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
