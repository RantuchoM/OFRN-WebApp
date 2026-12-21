import React, { useEffect, useState } from "react";
import { IconCheck, IconX } from "../../ui/Icons";
import ConsumoUnidadToggle from "../../ui/ConsumoUnidadToggle";
import TransporteOficialBadge from "./TransporteOficialBadge";
import CombustibleMontoLinea from "./CombustibleMontoLinea";
import { useConsumoUnidadVista } from "../../../hooks/useConsumoUnidadVista";
import {
  etiquetaConsumoVista,
  kmPorUnidadDesdeVista,
  textoConsumoVista,
  unidadCombustibleDeTipo,
} from "../../../utils/combustibleRuta";

const EDIT_CATEGORIA_OPTIONS = [
  { key: "PASAJEROS", label: "Pasajeros", activeClass: "text-slate-800" },
  { key: "LOGISTICO", label: "Solo logístico", activeClass: "text-amber-700" },
  { key: "INTERNO", label: "Trasl. interno", activeClass: "text-violet-700" },
];

export default function TransportEditForm({
  editFormData,
  setEditFormData,
  catalog,
  choferOptions,
  defaultTransporteId,
  onSave,
  onCancel,
  combustible,
}) {
  const [consumoVistaUnidad, setConsumoVistaUnidad] = useConsumoUnidadVista();
  const [consumoVistaTexto, setConsumoVistaTexto] = useState("");
  const [editandoConsumo, setEditandoConsumo] = useState(false);
  const vehiculoCatalogo = catalog.find(
    (c) =>
      String(c.id) ===
      String(editFormData.id_transporte || defaultTransporteId),
  );
  const unidadFuel = unidadCombustibleDeTipo(vehiculoCatalogo?.tipo_combustible);
  const unidadConsumo = etiquetaConsumoVista(consumoVistaUnidad, unidadFuel);

  useEffect(() => {
    if (editandoConsumo) return;
    setConsumoVistaTexto(
      textoConsumoVista(editFormData.km_por_unidad, consumoVistaUnidad),
    );
  }, [editFormData.km_por_unidad, consumoVistaUnidad, editandoConsumo]);

  const aplicarConsumoVista = (raw) => {
    setConsumoVistaTexto(raw);
    if (String(raw ?? "").trim() === "") {
      setEditFormData({ ...editFormData, km_por_unidad: "" });
      return;
    }
    const km = kmPorUnidadDesdeVista(
      raw,
      consumoVistaUnidad,
      editFormData.km_por_unidad,
    );
    if (km == null) return;
    setEditFormData({ ...editFormData, km_por_unidad: String(km) });
  };

  return (
    <div className="flex-1 min-w-0 space-y-3" onClick={(e) => e.stopPropagation()}>
      <div className="grid grid-cols-1 sm:grid-cols-[10rem_1fr] gap-2 sm:gap-3">
        <div>
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1 block">
            Vehículo
          </label>
          <select
            className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-indigo-200 outline-none"
            value={editFormData.id_transporte || defaultTransporteId}
            onChange={(e) => {
              const id = e.target.value;
              const selected = catalog.find((c) => String(c.id) === String(id));
              setEditFormData({
                ...editFormData,
                id_transporte: id,
                es_oficial: !!selected?.es_oficial,
                // Si no hay override de gira, heredar patente del catálogo
                patente:
                  String(editFormData.patente || "").trim() ||
                  selected?.patente ||
                  "",
              });
            }}
          >
            {catalog.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
                {c.es_oficial ? " ★ oficial" : ""}
                {c.patente ? ` (${c.patente})` : ""}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1 block">
            Nombre del recorrido
          </label>
          <input
            type="text"
            value={editFormData.detalle}
            onChange={(e) =>
              setEditFormData({ ...editFormData, detalle: e.target.value })
            }
            className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-200 outline-none"
            placeholder="Ej: Bus 1 — Ida a Córdoba"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        <div>
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1 block">
            Patente
          </label>
          <input
            type="text"
            value={editFormData.patente || ""}
            onChange={(e) =>
              setEditFormData({
                ...editFormData,
                patente: e.target.value.toUpperCase(),
              })
            }
            className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-sm font-mono tracking-wide focus:ring-2 focus:ring-indigo-200 outline-none"
            placeholder="ABC123"
            maxLength={12}
          />
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1 block">
            Capacidad
          </label>
          <input
            type="number"
            min="0"
            value={editFormData.capacidad}
            onChange={(e) =>
              setEditFormData({ ...editFormData, capacidad: e.target.value })
            }
            className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-200 outline-none"
            placeholder="Butacas"
          />
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1 block">
            Km internos
          </label>
          <input
            type="number"
            min="0"
            step="1"
            value={editFormData.km_internos ?? 0}
            onChange={(e) =>
              setEditFormData({ ...editFormData, km_internos: e.target.value })
            }
            className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-200 outline-none"
            placeholder="0"
            title="Se suman al kilómetro de la ruta antes de calcular litros y pesos"
          />
        </div>
        <div className="col-span-2">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1 block">
            Consumo
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              step="0.1"
              value={consumoVistaTexto}
              onFocus={() => setEditandoConsumo(true)}
              onChange={(e) => aplicarConsumoVista(e.target.value)}
              onBlur={() => setEditandoConsumo(false)}
              className="w-full min-w-0 border border-indigo-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-200 outline-none"
              placeholder={unidadConsumo}
              title="Consumo de este vehículo en la gira. Vacío usa el catálogo o el perfil."
            />
            <span className="shrink-0 text-[10px] font-semibold text-slate-500 whitespace-nowrap">
              {unidadConsumo}
            </span>
          </div>
          <div className="mt-1.5">
            <ConsumoUnidadToggle
              value={consumoVistaUnidad}
              onChange={(next) => {
                setEditandoConsumo(false);
                setConsumoVistaUnidad(next);
              }}
            />
          </div>
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1 block">
            Costo
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={editFormData.costo}
            onChange={(e) =>
              setEditFormData({ ...editFormData, costo: e.target.value })
            }
            className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-200 outline-none"
            placeholder="$"
          />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1 block">
            Chofer
          </label>
          <select
            className="w-full border border-indigo-200 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-indigo-200 outline-none"
            value={editFormData.id_chofer || ""}
            onChange={(e) =>
              setEditFormData({ ...editFormData, id_chofer: e.target.value })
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
      </div>

      {combustible ? (
        <CombustibleMontoLinea
          entrada={combustible.entrada}
          catalogo={combustible.catalogo}
          consumos={combustible.consumos}
          kmInternos={editFormData.km_internos}
          kmPorUnidad={editFormData.km_por_unidad}
          kmCatalogo={vehiculoCatalogo?.km_por_unidad}
        />
      ) : null}

      <label className="flex items-center gap-2 cursor-pointer select-none">
        <input
          type="checkbox"
          className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
          checked={!!editFormData.es_oficial}
          onChange={(e) =>
            setEditFormData({ ...editFormData, es_oficial: e.target.checked })
          }
        />
        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
          Vehículo oficial
          <TransporteOficialBadge visible={!!editFormData.es_oficial} size={12} />
        </span>
      </label>

      <div>
        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5 block">
          Categoría
        </label>
        <div
          className="inline-flex w-full sm:w-auto rounded-lg border border-slate-200 bg-slate-100 p-0.5"
          role="group"
        >
          {EDIT_CATEGORIA_OPTIONS.map(({ key, label, activeClass }) => {
            const active = editFormData.categoria_logistica === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() =>
                  setEditFormData({ ...editFormData, categoria_logistica: key })
                }
                className={`flex-1 sm:flex-none px-3 py-1.5 rounded-md text-xs font-bold transition-all whitespace-nowrap ${
                  active
                    ? `bg-white shadow-sm ${activeClass}`
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 pt-0.5">
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 transition-colors"
        >
          <IconCheck size={14} />
          Guardar
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold hover:bg-slate-200 transition-colors"
        >
          <IconX size={14} />
          Cancelar
        </button>
      </div>
    </div>
  );
}
