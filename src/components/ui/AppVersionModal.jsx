import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import {
  formatBuildDateTime,
  formatBuildIdShort,
} from "../../utils/appVersionInfo";
import { IconInfo, IconX } from "./Icons";

function VersionBlock({ entry, badge = null, muted = false }) {
  if (!entry?.buildId) return null;
  const when = formatBuildDateTime(entry.builtAt || entry.seenAt);
  return (
    <div
      className={`rounded-xl border px-3 py-2.5 ${
        muted
          ? "border-slate-100 bg-slate-50"
          : "border-indigo-100 bg-indigo-50"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          {when ? (
            <p
              className={`text-sm font-bold ${muted ? "text-slate-700" : "text-slate-900"}`}
            >
              {when}
            </p>
          ) : (
            <p className="text-sm font-bold text-slate-500">Sin fecha</p>
          )}
          <p className="mt-0.5 font-mono text-xs font-semibold text-slate-500">
            {formatBuildIdShort(entry.buildId)}
          </p>
        </div>
        {badge ? (
          <span className="shrink-0 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-white">
            {badge}
          </span>
        ) : null}
      </div>
      {entry.ref ? (
        <p className="mt-1 text-xs font-medium text-slate-500">
          Rama <span className="font-semibold text-slate-700">{entry.ref}</span>
        </p>
      ) : null}
      {entry.message ? (
        <p className="mt-1 text-xs leading-snug text-slate-600">{entry.message}</p>
      ) : null}
    </div>
  );
}

export default function AppVersionModal({
  isOpen,
  onClose,
  current = null,
  remote = null,
  history = [],
  remoteLoading = false,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const remoteDiffers =
    remote?.buildId && current?.buildId && remote.buildId !== current.buildId;
  const older = (history || []).filter(
    (item) => item.buildId && item.buildId !== current?.buildId,
  );

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-3 backdrop-blur-sm animate-in fade-in duration-200 sm:p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        className="w-full max-w-sm overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-version-modal-title"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <IconInfo size={18} />
            </div>
            <div className="min-w-0">
              <h2
                id="app-version-modal-title"
                className="text-base font-bold text-slate-900"
              >
                Versión de la app
              </h2>
              <p className="text-xs font-medium text-slate-400">
                Build en esta pestaña
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Cerrar"
          >
            <IconX size={18} />
          </button>
        </div>

        <div className="space-y-3 px-4 py-3">
          <VersionBlock entry={current} badge="Actual" />

          {remoteLoading ? (
            <p className="text-xs font-medium text-slate-400">
              Consultando el servidor…
            </p>
          ) : null}

          {remoteDiffers ? (
            <div className="space-y-1.5">
              <p className="text-[11px] font-black uppercase tracking-wide text-amber-700">
                En el servidor
              </p>
              <VersionBlock entry={remote} muted />
            </div>
          ) : null}

          {older.length > 0 ? (
            <div className="space-y-1.5">
              <p className="text-[11px] font-black uppercase tracking-wide text-slate-400">
                Vistas en este dispositivo
              </p>
              <ul className="max-h-48 space-y-2 overflow-y-auto pr-0.5">
                {older.map((item) => (
                  <li key={item.buildId}>
                    <VersionBlock entry={item} muted />
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-xs font-medium text-slate-400">
              Todavía no hay otras versiones registradas en este navegador.
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
