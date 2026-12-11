import React, { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";
import { useCicloNmaData } from "../../hooks/useCicloNmaData";
import { IconAlertTriangle, IconCheck, IconLoader, IconPlus, IconSearch, IconX } from "../ui/Icons";
import { toggleCicloNmaObraConDrive } from "../../services/cicloCamaraNmaService";
import { formatSecondsToTime } from "../../utils/time";
import { RichTextPreview } from "./RepertoireWorkPickerModal";
import {
  CICLO_NMA_MAX_ENSAMBLES,
  CICLO_NMA_ORGANICOS,
  cicloNmaComposerLabel,
  cicloNmaErrorMessage,
  cicloNmaNotasLegibles,
  cicloNmaOrganicoLabel,
  cicloNmaPlainTitle,
} from "../../utils/cicloCamaraNma";

const normalizeText = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/**
 * Curaduría: matriz global obra × ensamble (quién eligió qué) con override para curador/admin.
 * Quitar/agregar acá escribe en el bloque de repertorio del programa Ciclo II del ensamble.
 */
export default function CicloNmaGlobalMatrix({ supabase, ensembles = [] }) {
  const { user, isAdmin, isCurador } = useAuth();
  const { confirm, dialog } = useConfirmDialog();
  const canOverride = !!(isAdmin || isCurador);

  const ids = useMemo(
    () => (ensembles || []).map((e) => Number(e.id)).filter(Number.isFinite),
    [ensembles],
  );
  const { catalogo, ocupacionPorObra, programasPorEnsamble, isLoading, isLoadingProgramas, error, refreshOcupacion } =
    useCicloNmaData(supabase, ids);

  const columns = useMemo(
    () =>
      (ensembles || [])
        .filter((e) => programasPorEnsamble.get(Number(e.id)) != null)
        .sort((a, b) => String(a.ensamble).localeCompare(String(b.ensamble), "es")),
    [ensembles, programasPorEnsamble],
  );

  const [organico, setOrganico] = useState("todos");
  const [estado, setEstado] = useState("todas");
  const [search, setSearch] = useState("");
  const [busyKey, setBusyKey] = useState(null);
  const [actionError, setActionError] = useState(null);

  const rows = useMemo(() => {
    const tokens = normalizeText(search).split(/\s+/).filter(Boolean);
    return catalogo.filter((item) => {
      if (organico !== "todos" && !item.organicos.includes(organico)) return false;
      const n = (ocupacionPorObra.get(item.idObra) || []).length;
      if (estado === "libres" && n !== 0) return false;
      if (estado === "una" && n !== 1) return false;
      if (estado === "completas" && n < CICLO_NMA_MAX_ENSAMBLES) return false;
      if (tokens.length > 0) {
        const hay = normalizeText(
          `${cicloNmaPlainTitle(item.obra?.titulo)} ${cicloNmaComposerLabel(item.obra)}`,
        );
        if (!tokens.every((t) => hay.includes(t))) return false;
      }
      return true;
    });
  }, [catalogo, organico, estado, search, ocupacionPorObra]);

  const totals = useMemo(() => {
    const map = new Map();
    for (const col of columns) map.set(Number(col.id), { count: 0, seconds: 0 });
    for (const item of catalogo) {
      for (const o of ocupacionPorObra.get(item.idObra) || []) {
        const t = map.get(Number(o.id_ensamble));
        if (!t) continue;
        t.count += 1;
        t.seconds += Number(item.obra?.duracion_segundos) || 0;
      }
    }
    return map;
  }, [catalogo, columns, ocupacionPorObra]);

  const handleCell = useCallback(
    async (item, ensamble, own, full) => {
      const title = cicloNmaPlainTitle(item.obra?.titulo) || "la obra";
      const forzar = !own && full;
      if (forzar) {
        const ok = await confirm({
          title: "Forzar tercer ensamble",
          message: `«${title}» ya fue elegida por 2 ensambles. ¿Agregarla igualmente a ${ensamble.ensamble}? Es una excepción a la regla de máximo 2 por obra.`,
          confirmText: "Agregar igualmente",
        });
        if (!ok) return;
      }
      const key = `${item.idObra}:${ensamble.id}`;
      setBusyKey(key);
      setActionError(null);
      try {
        await toggleCicloNmaObraConDrive(supabase, {
          idObra: item.idObra,
          idEnsamble: ensamble.id,
          seleccionar: !own,
          idIntegrante: user?.id,
          forzar,
          idPrograma: programasPorEnsamble.get(Number(ensamble.id)),
        });
        toast.success(
          own
            ? `«${title}» quitada de ${ensamble.ensamble}`
            : `«${title}» agregada a ${ensamble.ensamble}`,
        );
      } catch (err) {
        const message = cicloNmaErrorMessage(err);
        setActionError(message);
        toast.error(message);
      } finally {
        setBusyKey(null);
        refreshOcupacion();
      }
    },
    [supabase, user?.id, confirm, refreshOcupacion, programasPorEnsamble],
  );

  if (isLoading || isLoadingProgramas) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
        <IconLoader size={18} /> Cargando matriz…
      </div>
    );
  }
  if (error) {
    return (
      <div className="m-4 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
        No se pudo cargar la matriz: {cicloNmaErrorMessage(error)}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-3 md:p-4">
      {dialog}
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
            aria-label="Buscar en la matriz"
            className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-7 pr-2 text-xs text-slate-700"
          />
        </div>
        <select
          value={organico}
          onChange={(e) => setOrganico(e.target.value)}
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
          value={estado}
          onChange={(e) => setEstado(e.target.value)}
          aria-label="Filtrar por ocupación"
          className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700"
        >
          <option value="todas">Toda ocupación</option>
          <option value="libres">Sin elegir (0/2)</option>
          <option value="una">Elegidas por 1 (1/2)</option>
          <option value="completas">Completas (2/2)</option>
        </select>
        <span className="text-[11px] text-slate-400">
          {rows.length} de {catalogo.length} obras
        </span>
      </div>

      {canOverride ? (
        <p className="text-[11px] text-slate-500">
          Como curaduría podés tocar cualquier celda para agregar o quitar la obra de ese ensamble
          (agregar a una obra completa es una excepción y pide confirmación).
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

      {catalogo.length === 0 ? (
        <p className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
          El catálogo todavía no tiene obras cargadas.
        </p>
      ) : (
        <div className="max-h-[70vh] overflow-auto rounded-lg border border-slate-200">
          <table className="min-w-full border-collapse text-xs">
            <thead className="sticky top-0 z-10 bg-slate-50 text-[10px] font-bold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="sticky left-0 z-20 w-[18rem] min-w-[18rem] max-w-[18rem] border-b border-slate-200 bg-slate-50 px-3 py-2 text-left">
                  Obra
                </th>
                <th className="w-16 min-w-[4rem] border-b border-slate-200 px-2 py-2 text-center">Cupo</th>
                {columns.map((c) => (
                  <th key={c.id} className="w-24 min-w-[6rem] max-w-[6rem] truncate border-b border-slate-200 px-2 py-2 text-center" title={c.ensamble}>
                    {c.ensamble}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => {
                const ocup = ocupacionPorObra.get(item.idObra) || [];
                const full = ocup.length >= CICLO_NMA_MAX_ENSAMBLES;
                return (
                  <tr key={item.idObra} className="border-b border-slate-100 hover:bg-slate-50/70">
                    <td className="sticky left-0 z-10 w-[18rem] min-w-[18rem] max-w-[18rem] bg-white px-3 py-1.5">
                      <div className="font-bold text-slate-800" title={cicloNmaPlainTitle(item.obra?.titulo)}>
                        {cicloNmaPlainTitle(item.obra?.titulo) ? (
                          <RichTextPreview
                            content={item.obra?.titulo}
                            className="line-clamp-2 break-words"
                          />
                        ) : (
                          `Obra ${item.idObra}`
                        )}
                      </div>
                      <div className="truncate text-[10px] text-slate-500">
                        {cicloNmaComposerLabel(item.obra)}
                        {Number(item.obra?.duracion_segundos) > 0
                          ? ` · ${cicloNmaNotasLegibles(item.notas).aproximada ? "≈ " : ""}${formatSecondsToTime(Number(item.obra.duracion_segundos))}`
                          : " · sin duración"}
                        {" · "}
                        {item.organicos.map(cicloNmaOrganicoLabel).join(" / ")}
                      </div>
                    </td>
                    <td className="w-16 min-w-[4rem] px-2 py-1.5 text-center">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          full
                            ? "bg-rose-100 text-rose-700"
                            : ocup.length === 1
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {ocup.length}/{CICLO_NMA_MAX_ENSAMBLES}
                      </span>
                    </td>
                    {columns.map((col) => {
                      const own = ocup.some((o) => Number(o.id_ensamble) === Number(col.id));
                      const key = `${item.idObra}:${col.id}`;
                      const busy = busyKey === key;
                      const disabled = !canOverride || busy;
                      return (
                        <td key={col.id} className="w-24 min-w-[6rem] px-1 py-1 text-center">
                          <button
                            type="button"
                            disabled={disabled}
                            onClick={() => handleCell(item, col, own, full)}
                            title={
                              own
                                ? `Quitar de ${col.ensamble}`
                                : full
                                  ? `Forzar en ${col.ensamble} (excepción)`
                                  : `Agregar a ${col.ensamble}`
                            }
                            aria-label={`${own ? "Quitar" : "Agregar"} ${col.ensamble}`}
                            className={`inline-flex h-7 w-9 items-center justify-center rounded border text-[11px] font-bold transition-colors disabled:cursor-default ${
                              own
                                ? "border-indigo-300 bg-indigo-600 text-white hover:bg-indigo-700"
                                : full
                                  ? "border-slate-100 bg-slate-50 text-slate-300 hover:border-amber-300 hover:text-amber-600"
                                  : "border-slate-200 bg-white text-slate-300 hover:border-indigo-300 hover:text-indigo-600"
                            }`}
                          >
                            {busy ? (
                              <IconLoader size={12} />
                            ) : own ? (
                              <IconCheck size={13} />
                            ) : (
                              <IconPlus size={12} />
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="sticky bottom-0 z-10 bg-slate-50 text-[10px] font-bold text-slate-600">
              <tr>
                <td className="sticky left-0 z-20 border-t border-slate-200 bg-slate-50 px-3 py-2">
                  Obras NMA elegidas · minutos
                </td>
                <td className="border-t border-slate-200" />
                {columns.map((col) => {
                  const t = totals.get(Number(col.id)) || { count: 0, seconds: 0 };
                  const minutes = Math.round(t.seconds / 60);
                  return (
                    <td key={col.id} className="w-24 min-w-[6rem] whitespace-nowrap border-t border-slate-200 px-2 py-2 text-center tabular-nums">
                      {t.count} · {minutes}′
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}


