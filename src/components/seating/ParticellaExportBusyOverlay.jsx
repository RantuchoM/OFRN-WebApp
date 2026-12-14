import React, { useEffect, useRef } from "react";
import { IconCheck, IconExternalLink, IconLoader, IconX } from "../ui/Icons";

/**
 * Overlay a pantalla completa del modal durante exportación.
 * Bloquea interacción, advierte no cerrar la pestaña y lista PDFs ya capitalizados.
 */
export default function ParticellaExportBusyOverlay({
  current = 0,
  total = 0,
  label = "",
  title = "Exportando particellas…",
  showWarning = true,
  /** @type {{ title: string, link?: string|null, error?: string, downloadedLocal?: boolean, isFolder?: boolean }[]} */
  completedItems = [],
}) {
  const pct =
    total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;
  const listRef = useRef(null);
  const doneCount = (completedItems || []).filter(
    (r) => !r.error && !r.isFolder,
  ).length;

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [completedItems?.length]);

  return (
    <div
      className="absolute inset-0 z-[110] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
      role="status"
      aria-live="polite"
      aria-busy="true"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex w-full max-w-md max-h-[min(85vh,36rem)] flex-col rounded-xl border border-slate-200 bg-white px-5 py-5 shadow-2xl">
        <div className="mb-3 flex shrink-0 items-center gap-2.5">
          <IconLoader className="shrink-0 animate-spin text-indigo-600" size={20} />
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-800">{title}</p>
            <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
              {label || "Procesando"}
              {total > 0 ? (
                <span className="tabular-nums text-slate-400">
                  {" "}
                  · {current}/{total}
                </span>
              ) : null}
            </p>
          </div>
        </div>

        <div className="mb-1.5 flex shrink-0 justify-between text-[11px]">
          <span className="font-medium text-slate-600">Progreso</span>
          <span className="tabular-nums text-slate-500">{pct}%</span>
        </div>
        <div className="mb-3 h-2.5 shrink-0 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-indigo-500 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        {(completedItems || []).length > 0 ? (
          <div className="mb-3 flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-emerald-100 bg-emerald-50/60">
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-emerald-100 px-2.5 py-1.5">
              <span className="text-[10px] font-black uppercase tracking-wide text-emerald-800">
                Completos
              </span>
              <span className="tabular-nums text-[10px] font-bold text-emerald-700">
                {doneCount}
              </span>
            </div>
            <ul
              ref={listRef}
              className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-2 py-1.5"
            >
              {(completedItems || []).map((r, idx) => (
                <li
                  key={`${r.title}-${idx}`}
                  className="flex items-start gap-1.5 rounded px-1 py-1 text-[11px] leading-snug"
                >
                  {r.error ? (
                    <IconX
                      size={12}
                      className="mt-0.5 shrink-0 text-red-500"
                    />
                  ) : (
                    <IconCheck
                      size={12}
                      className="mt-0.5 shrink-0 text-emerald-600"
                    />
                  )}
                  <span className="min-w-0 flex-1">
                    <span
                      className={
                        r.error
                          ? "font-medium text-red-700"
                          : "font-medium text-slate-800"
                      }
                    >
                      {r.title}
                    </span>
                    {r.error ? (
                      <span className="mt-0.5 block text-[10px] text-red-600">
                        {r.error}
                      </span>
                    ) : r.link ? (
                      <a
                        href={r.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-semibold text-indigo-600 hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {r.isFolder ? "Abrir carpeta" : "Ver en Drive"}
                        <IconExternalLink size={10} />
                      </a>
                    ) : r.downloadedLocal ? (
                      <span className="mt-0.5 block text-[10px] text-emerald-700">
                        Descargado
                      </span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {showWarning ? (
          <p className="mt-auto shrink-0 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-center text-[11px] font-semibold leading-snug text-amber-900">
            No cierres esta pestaña ni este modal hasta que termine. Si
            cambiás de pestaña el trabajo sigue (el spinner puede verse
            quieto). En Drive cada PDF se sube apenas está listo.
          </p>
        ) : null}
      </div>
    </div>
  );
}
