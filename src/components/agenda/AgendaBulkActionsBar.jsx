import React from "react";
import { createPortal } from "react-dom";
import { IconTrash, IconEyeOff, IconTag, IconX } from "../ui/Icons";

export default function AgendaBulkActionsBar({
  count,
  onDelete,
  onHide,
  onTagGrupos,
  gruposDisabled = false,
  gruposReason = "",
  hideDisabled = false,
  hideReason = "",
  onClear,
  busy = false,
}) {
  if (count < 1) return null;
  return createPortal(
    <div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[90] flex flex-wrap items-center justify-center gap-2 px-3 py-2 bg-slate-900 text-white rounded-xl shadow-2xl border border-slate-700 max-w-[calc(100vw-1.5rem)]"
      role="status"
      aria-live="polite"
    >
      <span className="text-xs font-bold px-1">
        {count} seleccionado{count === 1 ? "" : "s"}
      </span>
      <button
        type="button"
        onClick={onDelete}
        disabled={busy}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-bold disabled:opacity-50"
      >
        <IconTrash size={14} />
        Eliminar
      </button>
      <button
        type="button"
        onClick={onHide}
        disabled={busy || hideDisabled}
        title={hideDisabled ? hideReason : "Ocultar en agenda"}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-bold disabled:opacity-50"
      >
        <IconEyeOff size={14} />
        Ocultar
      </button>
      <button
        type="button"
        onClick={onTagGrupos}
        disabled={busy || gruposDisabled}
        title={
          gruposDisabled
            ? gruposReason
            : "Etiqueta de grupo de convocatoria"
        }
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold disabled:opacity-50"
      >
        <IconTag size={14} />
        Etiqueta de grupo
      </button>
      <button
        type="button"
        onClick={onClear}
        disabled={busy}
        className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-300"
        title="Limpiar selección"
        aria-label="Limpiar selección"
      >
        <IconX size={16} />
      </button>
    </div>,
    document.body,
  );
}
