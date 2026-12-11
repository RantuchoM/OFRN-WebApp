import React from "react";
import { IconCheck, IconChevronDown, IconChevronRight } from "../ui/Icons";
import { CicloNmaCatalogHeader } from "./CicloNmaCatalogRow";

/**
 * Sección colapsable (acordeón) del catálogo NMA para un orgánico.
 * El estado abierto/cerrado vive en el padre (no se pierde al remontar el RepertoireManager).
 *
 * @param {{
 *   id: string, label: string, total: number, elegidas?: number, completas?: number,
 *   open: boolean, onToggle: (id: string) => void, children: React.ReactNode,
 * }} props
 */
function CicloNmaOrganicoSection({ id, label, total, elegidas = 0, completas = 0, open, onToggle, children }) {
  const panelId = `ciclo-nma-organico-${id}`;
  const buttonId = `${panelId}-btn`;
  return (
    <div className="border-b border-slate-100 last:border-b-0">
      <h4 className="m-0">
        <button
          type="button"
          id={buttonId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => onToggle(id)}
          className="flex w-full items-center gap-2 bg-white px-3 py-2.5 text-left transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
        >
          {open ? (
            <IconChevronDown size={16} className="shrink-0 text-slate-500" />
          ) : (
            <IconChevronRight size={16} className="shrink-0 text-slate-500" />
          )}
          <span className="min-w-0 flex-1 truncate text-sm font-bold text-slate-800">{label}</span>
          <span className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
            {elegidas > 0 ? (
              <span
                className="inline-flex items-center gap-1 rounded bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white"
                title="Obras de este orgánico elegidas por tu ensamble"
              >
                <IconCheck size={10} />
                {elegidas} {elegidas === 1 ? "elegida" : "elegidas"}
              </span>
            ) : null}
            {completas > 0 ? (
              <span
                className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700"
                title="Obras ya elegidas por 2 ensambles"
              >
                {completas} {completas === 1 ? "completa" : "completas"}
              </span>
            ) : null}
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
              {total} {total === 1 ? "obra" : "obras"}
            </span>
          </span>
        </button>
      </h4>
      {open ? (
        <div id={panelId} role="region" aria-labelledby={buttonId}>
          <CicloNmaCatalogHeader />
          {children}
        </div>
      ) : null}
    </div>
  );
}

export default React.memo(CicloNmaOrganicoSection);
