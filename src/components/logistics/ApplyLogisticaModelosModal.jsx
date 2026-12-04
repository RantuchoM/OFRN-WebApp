import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { IconX, IconCheck, IconHotel, IconArrowLeft } from "../ui/Icons";
import DateInput from "../ui/DateInput";
import { listLogisticaReglasModelos } from "../../services/logisticaReglasModelosService";
import { getMealServiceStyle } from "../../utils/mealLogistics";
import {
  HORA_ULTIMO_CONCIERTO_OPTIONS,
  MODELO_CATEGORIA_OPTIONS,
  MODELO_ZONA_OPTIONS,
  addOffsetToDate,
  applyModelosToGira,
  formatModeloHora,
} from "../../utils/logisticaReglasModelos";

function formatDateBrief(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = String(dateStr).slice(0, 10).split("-");
  const date = new Date(`${dateStr}T00:00:00`);
  const dayName = date.toLocaleDateString("es-ES", { weekday: "short" });
  return `${dayName} ${day}/${month}/${year.slice(2)}`;
}

function catLabel(val) {
  return MODELO_CATEGORIA_OPTIONS.find((o) => o.val === val)?.label || val;
}

function StayPreviewCard({ side, fecha, hora, extra }) {
  if (!fecha) {
    return (
      <div className="flex min-h-[56px] w-full items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-white px-2 py-2 text-[10px] font-black uppercase text-slate-400">
        Vincular
      </div>
    );
  }
  const isEarly = side === "checkin" && extra;
  const isLate = side === "checkout" && extra;
  const label = isEarly
    ? "Early check-in"
    : isLate
      ? "Late check-out"
      : side === "checkin"
        ? "Check-In"
        : "Check-Out";
  const border = isEarly
    ? "border-sky-500"
    : isLate
      ? "border-orange-500"
      : "border-teal-400";
  const tag = isEarly
    ? "bg-sky-50 text-sky-800 border-sky-200"
    : isLate
      ? "bg-orange-50 text-orange-800 border-orange-200"
      : "bg-teal-50 text-teal-800 border-teal-200";
  const h = formatModeloHora(hora);
  return (
    <div
      className={`relative flex min-h-[56px] w-full flex-col items-center justify-center rounded-lg border-2 bg-white px-2 py-2 text-center shadow-sm ${border}`}
    >
      <span
        className={`absolute right-1 top-1 rounded border px-1 text-[8px] font-black uppercase ${
          extra
            ? side === "checkin"
              ? "border-sky-600 bg-sky-600 text-white"
              : "border-orange-600 bg-orange-600 text-white"
            : "border-slate-200 bg-slate-50 text-slate-400"
        }`}
      >
        {side === "checkin" ? "Early" : "Late"}
      </span>
      <span
        className={`rounded-md border px-2 py-0.5 text-[11px] font-black uppercase tracking-wide ${tag}`}
      >
        {label}
      </span>
      <div className="mt-1 text-[11px] font-bold leading-tight text-slate-900">
        {formatDateBrief(fecha)}
        {h ? ` · ${h}` : ""}
      </div>
    </div>
  );
}

function MealPreviewCard({ servicio, fecha }) {
  if (!servicio || !fecha) {
    return (
      <div className="flex min-h-[56px] w-full items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-white text-[10px] font-black uppercase text-slate-400">
        —
      </div>
    );
  }
  const style = getMealServiceStyle(servicio);
  return (
    <div
      className={`flex min-h-[56px] w-full flex-col items-center justify-center rounded-lg border-2 px-2 py-2 text-center shadow-sm ${style.card}`}
    >
      <span
        className={`rounded-md border px-2 py-0.5 text-[11px] font-black uppercase tracking-wide ${style.tag}`}
      >
        {servicio}
      </span>
      <div className={`mt-1 text-[11px] font-bold leading-tight ${style.date}`}>
        {formatDateBrief(fecha)}
      </div>
    </div>
  );
}

function resolveFilaDates(fila, fechaDesde, fechaHasta) {
  return {
    checkinFecha: addOffsetToDate(fechaDesde, fila.checkin_dia_offset),
    checkoutFecha: addOffsetToDate(fechaHasta, fila.checkout_dia_offset),
    inicioFecha: addOffsetToDate(fechaDesde, fila.comida_inicio_dia_offset),
    finFecha: addOffsetToDate(fechaHasta, fila.comida_fin_dia_offset),
  };
}

function ModeloPreviewTable({
  modelo,
  fechaDesde,
  fechaHasta,
  includedIds,
  onToggleFila,
}) {
  const filas = modelo?.filas || [];
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white">
      <div className="flex items-center gap-2 border-b border-slate-300 bg-white px-3 py-2">
        <h4 className="text-sm font-black uppercase text-slate-800">
          Logística
        </h4>
        <span className="rounded-md border-2 border-indigo-800 bg-indigo-600 px-2 py-0.5 text-[9px] font-black uppercase text-white">
          Preview
        </span>
        <span className="rounded bg-indigo-600 px-1.5 py-0.5 text-[9px] font-black uppercase text-white">
          {modelo.zona}
        </span>
        <span className="text-[10px] font-bold uppercase text-slate-400">
          {modelo.hora_ultimo_concierto === "mediodia" ? "Mediodía" : "Noche"}
        </span>
      </div>
      <table className="w-full min-w-[880px] border-collapse text-left text-sm">
        <thead className="bg-slate-800 text-[9px] font-black uppercase text-white">
          <tr>
            <th className="w-10 px-2 py-3 text-center">On</th>
            <th className="border-r border-white/10 px-3 py-3">Aplicación</th>
            <th className="border-r border-white/10 bg-orange-900/40 px-2 py-3 text-center">
              Check-In
            </th>
            <th className="border-r border-white/10 bg-orange-900/40 px-2 py-3 text-center">
              Check-Out
            </th>
            <th className="border-r border-white/10 bg-emerald-900/40 px-2 py-3 text-center text-emerald-200">
              Inicio
            </th>
            <th className="border-r border-white/10 bg-emerald-900/40 px-2 py-3 text-center text-emerald-200">
              Fin
            </th>
          </tr>
        </thead>
        <tbody className="divide-y-4 divide-slate-100">
          {filas.map((fila) => {
            const id = String(fila.id);
            const on = includedIds.has(id);
            const dates = resolveFilaDates(fila, fechaDesde, fechaHasta);
            return (
              <tr
                key={id}
                className={`align-top ${
                  on
                    ? "odd:bg-white even:bg-slate-50/80"
                    : "bg-slate-100/80 opacity-50"
                }`}
              >
                <td className="px-2 py-3 text-center">
                  <button
                    type="button"
                    onClick={() => onToggleFila(id)}
                    className={`inline-flex h-6 w-6 items-center justify-center rounded border ${
                      on
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-300 bg-white text-transparent"
                    }`}
                    title={on ? "Incluir" : "Excluir"}
                  >
                    <IconCheck size={12} />
                  </button>
                </td>
                <td className="border-r border-slate-200 px-3 py-2">
                  <div className="flex flex-wrap gap-1">
                    {(fila.target_categories || []).map((c) => (
                      <span
                        key={c}
                        className="rounded-md border border-purple-700 bg-purple-600 px-1.5 py-0.5 text-[10px] font-black uppercase text-white"
                      >
                        {catLabel(c)}
                      </span>
                    ))}
                    {(fila.target_localities || []).map((lid) => (
                      <span
                        key={`l-${lid}`}
                        className="rounded-md border border-cyan-700 bg-cyan-600 px-1.5 py-0.5 text-[10px] font-black uppercase text-white"
                      >
                        Loc {lid}
                      </span>
                    ))}
                    {(fila.target_ensambles || []).map((eid) => (
                      <span
                        key={`e-${eid}`}
                        className="rounded-md border border-teal-700 bg-teal-600 px-1.5 py-0.5 text-[10px] font-black uppercase text-white"
                      >
                        Ens {eid}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="border-r border-slate-200 bg-orange-50/40 p-2">
                  <StayPreviewCard
                    side="checkin"
                    fecha={dates.checkinFecha}
                    hora={fila.checkin_hora}
                    extra={fila.checkin_early}
                  />
                </td>
                <td className="border-r border-slate-200 bg-orange-50/40 p-2">
                  <StayPreviewCard
                    side="checkout"
                    fecha={dates.checkoutFecha}
                    hora={fila.checkout_hora}
                    extra={fila.checkout_late}
                  />
                </td>
                <td className="border-r border-slate-200 bg-emerald-50/40 p-2">
                  <MealPreviewCard
                    servicio={fila.comida_inicio_servicio}
                    fecha={dates.inicioFecha}
                  />
                </td>
                <td className="border-r border-slate-200 bg-emerald-50/40 p-2">
                  <MealPreviewCard
                    servicio={fila.comida_fin_servicio}
                    fecha={dates.finFecha}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function ApplyLogisticaModelosModal({
  open,
  onClose,
  supabase,
  giraId,
  defaultFechaDesde,
  defaultFechaHasta,
  onApplied,
}) {
  const [modelos, setModelos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [fechaDesde, setFechaDesde] = useState(defaultFechaDesde || "");
  const [fechaHasta, setFechaHasta] = useState(defaultFechaHasta || "");
  const [filterHora, setFilterHora] = useState("all");
  const [filterZona, setFilterZona] = useState("all");
  const [previewModelo, setPreviewModelo] = useState(null);
  const [includedFilaIds, setIncludedFilaIds] = useState(() => new Set());

  useEffect(() => {
    if (!open) return undefined;
    setFechaDesde(defaultFechaDesde || "");
    setFechaHasta(defaultFechaHasta || "");
    setFilterHora("all");
    setFilterZona("all");
    setPreviewModelo(null);
    setIncludedFilaIds(new Set());
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const data = await listLogisticaReglasModelos(supabase);
        if (!cancelled) setModelos(data);
      } catch (err) {
        console.error(err);
        toast.error(err?.message || "No se pudieron cargar modelos");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, supabase, defaultFechaDesde, defaultFechaHasta]);

  const visible = useMemo(() => {
    return modelos.filter((m) => {
      if (filterHora !== "all" && m.hora_ultimo_concierto !== filterHora) {
        return false;
      }
      if (filterZona !== "all" && m.zona !== filterZona) return false;
      return true;
    });
  }, [modelos, filterHora, filterZona]);

  const openPreview = (modelo) => {
    if (!fechaDesde || !fechaHasta) {
      toast.error("Indicá fecha Desde y Hasta antes de previsualizar");
      return;
    }
    if (fechaDesde > fechaHasta) {
      toast.error("Desde no puede ser posterior a Hasta");
      return;
    }
    setPreviewModelo(modelo);
    setIncludedFilaIds(
      new Set((modelo.filas || []).map((f) => String(f.id))),
    );
  };

  const toggleFila = (id) => {
    setIncludedFilaIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleApply = async () => {
    if (!previewModelo) return;
    if (!includedFilaIds.size) {
      toast.error("Dejá al menos una regla tildada");
      return;
    }
    setApplying(true);
    try {
      const { inserted } = await applyModelosToGira(supabase, {
        giraId,
        fechaDesde,
        fechaHasta,
        modelos: [previewModelo],
        includedFilaIds,
      });
      toast.success(
        `${inserted} bloque${inserted === 1 ? "" : "s"} creado${inserted === 1 ? "" : "s"}`,
      );
      onApplied?.();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error(err?.message || "No se pudieron aplicar los modelos");
    } finally {
      setApplying(false);
    }
  };

  if (!open) return null;

  const inPreview = Boolean(previewModelo);

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-2xl bg-slate-50 shadow-2xl ${
          inPreview ? "max-w-6xl" : "max-w-3xl"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-slate-800">
              <IconHotel size={16} className="text-indigo-500" />
              {inPreview
                ? "Previsualizar modelo"
                : "Aplicar modelos de logística"}
            </h3>
            <p className="mt-1 text-[11px] text-slate-500">
              {inPreview
                ? "Fechas reales según Desde/Hasta. Destildá las reglas que no quieras crear."
                : "Elegí Desde/Hasta y tocá un modelo para ver cómo quedará."}
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400">
            <IconX size={18} />
          </button>
        </div>

        {!inPreview && (
          <div className="flex flex-wrap items-end gap-3 border-b border-slate-200 bg-white px-4 py-3">
            <label className="min-w-[9rem] flex-1">
              <span className="mb-1 block text-[10px] font-black uppercase text-slate-500">
                Desde
              </span>
              <DateInput
                value={fechaDesde}
                onChange={setFechaDesde}
                className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm font-bold"
              />
            </label>
            <label className="min-w-[9rem] flex-1">
              <span className="mb-1 block text-[10px] font-black uppercase text-slate-500">
                Hasta
              </span>
              <DateInput
                value={fechaHasta}
                onChange={setFechaHasta}
                className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm font-bold"
              />
            </label>
            <label>
              <span className="mb-1 block text-[10px] font-black uppercase text-slate-500">
                Zona
              </span>
              <select
                value={filterZona}
                onChange={(e) => setFilterZona(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-bold"
              >
                <option value="all">Todas</option>
                {MODELO_ZONA_OPTIONS.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="mb-1 block text-[10px] font-black uppercase text-slate-500">
                Concierto
              </span>
              <select
                value={filterHora}
                onChange={(e) => setFilterHora(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-bold"
              >
                <option value="all">Todos</option>
                {HORA_ULTIMO_CONCIERTO_OPTIONS.map((o) => (
                  <option key={o.val} value={o.val}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {inPreview && (
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-4 py-2 text-[11px] font-bold text-slate-600">
            <span>
              Desde{" "}
              <strong className="text-slate-900">
                {formatDateBrief(fechaDesde)}
              </strong>
            </span>
            <span>·</span>
            <span>
              Hasta{" "}
              <strong className="text-slate-900">
                {formatDateBrief(fechaHasta)}
              </strong>
            </span>
            <span className="ml-auto text-slate-400">
              {includedFilaIds.size}/{(previewModelo.filas || []).length}{" "}
              reglas
            </span>
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {loading ? (
            <p className="p-6 text-center text-sm text-slate-400">Cargando…</p>
          ) : inPreview ? (
            <ModeloPreviewTable
              modelo={previewModelo}
              fechaDesde={fechaDesde}
              fechaHasta={fechaHasta}
              includedIds={includedFilaIds}
              onToggleFila={toggleFila}
            />
          ) : visible.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-400">
              No hay modelos. Revisá Gestión → Modelos logística.
            </p>
          ) : (
            <ul className="space-y-2">
              {visible.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => openPreview(m)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 text-left transition-colors hover:border-indigo-300 hover:bg-indigo-50"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-black text-slate-800">
                          {m.nombre}
                        </span>
                        <span className="rounded bg-indigo-600 px-1.5 py-0.5 text-[9px] font-black uppercase text-white">
                          {m.zona}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-black uppercase text-slate-500">
                          {m.hora_ultimo_concierto === "mediodia"
                            ? "Mediodía"
                            : "Noche"}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] font-bold text-slate-400">
                        {(m.filas || []).length} regla
                        {(m.filas || []).length === 1 ? "" : "s"} · clic para
                        previsualizar
                      </p>
                    </div>
                    <span className="text-[10px] font-black uppercase text-indigo-600">
                      Ver →
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 py-3">
          {inPreview ? (
            <>
              <button
                type="button"
                onClick={() => setPreviewModelo(null)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600"
              >
                <IconArrowLeft size={14} />
                Volver
              </button>
              <button
                type="button"
                disabled={applying || !includedFilaIds.size}
                onClick={handleApply}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-black uppercase text-white hover:bg-indigo-700 disabled:opacity-40"
              >
                {applying
                  ? "Aplicando…"
                  : `Aplicar ${includedFilaIds.size} regla${includedFilaIds.size === 1 ? "" : "s"}`}
              </button>
            </>
          ) : (
            <>
              <span className="text-[11px] font-bold text-slate-400">
                Tocá un modelo para previsualizar
              </span>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600"
              >
                Cerrar
              </button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
