import React from "react";
import {
  getObraEstadoBadgeClass,
  getObraEstadoProgramRowClass,
  normalizeObraEstado,
} from "../../utils/obraEstadoStyles";
import { stripHtml } from "../../utils/eventDisplayUtils";

export const DESTINATION_MODES = {
  APPEND: "append",
  REPLACE: "replace",
  CREATE: "create",
};

export function composerLabelFromObra(obra) {
  const fromJoin = (obra?.obras_compositores || [])
    .filter((oc) => {
      const rol = String(oc?.rol || "").toLowerCase().trim();
      return !rol || rol === "compositor";
    })
    .map((oc) => oc?.compositores?.apellido)
    .filter(Boolean);
  if (fromJoin.length) return fromJoin.join(" / ");

  const legacy = obra?.compositores;
  if (Array.isArray(legacy)) {
    return legacy
      .map((c) => c?.apellido)
      .filter(Boolean)
      .join(" / ");
  }
  if (legacy?.apellido) return legacy.apellido;
  return "";
}

export function plainWorkTitle(value) {
  return stripHtml(value).trim() || "Sin título";
}

/**
 * Destino de carga (bloque existente / reemplazar / nuevo) + lista destildable con color por estado.
 */
export default function RepertoireDestinationConfirm({
  blocks = [],
  destinationMode,
  onDestinationModeChange,
  selectedBlockId,
  onSelectedBlockIdChange,
  newBlockName,
  onNewBlockNameChange,
  works = [],
  selectedKeys,
  onToggleKey,
  emptyHint = "No hay obras para cargar.",
}) {
  const hasBlocks = blocks.length > 0;
  const selectedCount = works.filter((w) => selectedKeys.has(w.key)).length;

  return (
    <div className="space-y-4">
      <div>
        <label className="text-[10px] font-bold uppercase text-slate-400 mb-2 block">
          Destino
        </label>
        <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50/80 p-3">
          {hasBlocks ? (
            <>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="repertoire-destination-mode"
                  className="mt-1"
                  checked={destinationMode === DESTINATION_MODES.APPEND}
                  onChange={() =>
                    onDestinationModeChange(DESTINATION_MODES.APPEND)
                  }
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-slate-700">
                    Agregar al final de un bloque
                  </span>
                  <span className="block text-[11px] text-slate-500">
                    Conserva las obras que ya tiene el bloque.
                  </span>
                </span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="repertoire-destination-mode"
                  className="mt-1"
                  checked={destinationMode === DESTINATION_MODES.REPLACE}
                  onChange={() =>
                    onDestinationModeChange(DESTINATION_MODES.REPLACE)
                  }
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-slate-700">
                    Reemplazar un bloque
                  </span>
                  <span className="block text-[11px] text-slate-500">
                    Vacía el bloque elegido y carga solo estas obras.
                  </span>
                </span>
              </label>
            </>
          ) : null}

          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="radio"
              name="repertoire-destination-mode"
              className="mt-1"
              checked={
                destinationMode === DESTINATION_MODES.CREATE || !hasBlocks
              }
              onChange={() => onDestinationModeChange(DESTINATION_MODES.CREATE)}
            />
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-bold text-slate-700">
                Crear un bloque nuevo
              </span>
              <span className="block text-[11px] text-slate-500">
                Las obras van a un bloque recién creado.
              </span>
            </span>
          </label>

          {destinationMode !== DESTINATION_MODES.CREATE && hasBlocks ? (
            <select
              className="w-full mt-1 text-xs p-2 border border-slate-300 rounded-lg bg-white outline-none focus:border-indigo-500"
              value={selectedBlockId || ""}
              onChange={(e) => onSelectedBlockIdChange(e.target.value)}
            >
              <option value="">Elegí un bloque…</option>
              {blocks.map((b) => (
                <option key={b.id} value={String(b.id)}>
                  {b.nombre || `Bloque ${b.id}`}
                  {typeof b.count === "number" ? ` (${b.count})` : ""}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              className="w-full mt-1 text-xs p-2 border border-indigo-300 rounded-lg bg-white outline-none focus:border-indigo-500 ring-1 ring-indigo-100"
              placeholder="Nombre del bloque (ej: Repertorio)"
              value={newBlockName}
              onChange={(e) => onNewBlockNameChange(e.target.value)}
            />
          )}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <label className="text-[10px] font-bold uppercase text-slate-400">
            Previsualización
          </label>
          <span className="text-[10px] font-bold text-slate-500">
            {selectedCount}/{works.length} obras
          </span>
        </div>
        {works.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-6 text-center">
            {emptyHint}
          </p>
        ) : (
          <ul className="space-y-1.5 max-h-56 overflow-y-auto">
            {works.map((work, idx) => {
              const checked = selectedKeys.has(work.key);
              const estado = normalizeObraEstado(work.estado);
              return (
                <li key={work.key}>
                  <label
                    className={`flex items-start gap-2.5 rounded-lg border px-2.5 py-2 cursor-pointer transition-colors ${
                      checked
                        ? getObraEstadoProgramRowClass(estado)
                        : "bg-slate-50 border-slate-100 opacity-55"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="mt-1 accent-indigo-600"
                      checked={checked}
                      onChange={() => onToggleKey(work.key)}
                    />
                    <span className="font-mono text-[10px] text-slate-400 w-5 shrink-0 pt-0.5 text-center">
                      {idx + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-slate-800 leading-snug">
                          {plainWorkTitle(work.title)}
                        </span>
                        <span
                          className={`shrink-0 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full border ${getObraEstadoBadgeClass(
                            estado,
                          )}`}
                        >
                          {estado}
                        </span>
                      </span>
                      <span className="block text-[11px] text-slate-500 mt-0.5 truncate">
                        {work.composer || "Sin compositor"}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
