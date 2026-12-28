import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { IconSearch } from "../ui/Icons";
import { formatServicioNumber } from "../../utils/serviciosCantidad";

export function giraServiciosTitle(summary, { tutti = false } = {}) {
  const ens = formatServicioNumber(summary.ensayos);
  const conc = formatServicioNumber(summary.conciertos);
  const total = formatServicioNumber(summary.total);
  const did =
    summary.didacticoEventos > 0
      ? ` Didácticos ${formatServicioNumber(summary.didacticoEventos)} a ½.`
      : "";
  const quien = tutti ? "Tutti (sin grupo)" : "Servicios de la gira";
  return `${quien}: ${total}. Ensayos ${ens} (${summary.ensayoEventos}). Conciertos ${conc} (${summary.conciertoEventos}).${did} Ensayo de 2 h o más = 1; más de 30 min y menos de 2 h = 0,5. Concierto = 1; didáctico = 0,5. No cuentan técnicos, eliminados, comidas, viajes ni bloques de 30 min o menos.`;
}

/** Colores de `tipos_evento`: Ensayo, Ensayo Ensamble, Concierto. Didáctico no tiene tipo propio. */
const SERVICIO_COLOR_ENSAYO = "#4090f2";
const SERVICIO_COLOR_ENSAMBLE = "#1b7c0e";
const SERVICIO_COLOR_CONCIERTO = "#dc2626";
const SERVICIO_COLOR_DIDACTICO = "#d97706";

function pushServicioTerm(terms, term) {
  if ((Number(term.value) || 0) <= 0) return;
  terms.push(term);
}

function servicioSumTerms(summary) {
  const terms = [];
  pushServicioTerm(terms, {
    key: "ens",
    label: "ens",
    value: summary.ensayosGiraFull,
    color: SERVICIO_COLOR_ENSAYO,
    title: "Ensayos de 2 h o más",
  });
  pushServicioTerm(terms, {
    key: "ens-half",
    label: "ens 0,5",
    value: summary.ensayosGiraHalf,
    color: SERVICIO_COLOR_ENSAYO,
    title: "Ensayos de más de 30 min y menos de 2 h",
  });
  pushServicioTerm(terms, {
    key: "ensamble",
    label: "ensamble",
    value: summary.ensayosEnsambleFull,
    color: SERVICIO_COLOR_ENSAMBLE,
    title: "Ensayos de ensamble de 2 h o más",
  });
  pushServicioTerm(terms, {
    key: "ensamble-half",
    label: "ensamble 0,5",
    value: summary.ensayosEnsambleHalf,
    color: SERVICIO_COLOR_ENSAMBLE,
    title: "Ensayos de ensamble de más de 30 min y menos de 2 h",
  });
  pushServicioTerm(terms, {
    key: "conc",
    label: "conc",
    value: summary.conciertoEventos,
    color: SERVICIO_COLOR_CONCIERTO,
    title: "Conciertos",
  });
  pushServicioTerm(terms, {
    key: "did",
    label: "did 0,5",
    value: summary.didacticoEventos,
    color: SERVICIO_COLOR_DIDACTICO,
    title: "Conciertos didácticos",
  });
  return terms;
}

function ServicioSuma({ summary }) {
  const terms = servicioSumTerms(summary);
  return (
    <span className="inline-flex items-center gap-1 tabular-nums whitespace-nowrap text-[11px] font-bold leading-none">
      {terms.map((term, index) => (
        <span key={term.key} className="inline-flex items-center gap-1">
          {index > 0 && (
            <span className="font-medium text-slate-300" aria-hidden="true">
              +
            </span>
          )}
          <span style={{ color: term.color }} title={term.title}>
            {formatServicioNumber(term.value)}
            <span className="ml-0.5 font-semibold">{term.label}</span>
          </span>
        </span>
      ))}
      <span className="font-medium text-slate-300" aria-hidden="true">
        =
      </span>
      <span className="inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 rounded-md bg-slate-800 text-white">
        {formatServicioNumber(summary.total)}
      </span>
    </span>
  );
}

export default function GiraServiciosCount({ summary, grupos = null }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);
  const [panelStyle, setPanelStyle] = useState(null);
  const tutti = Array.isArray(grupos);
  const title = giraServiciosTitle(summary, { tutti });

  const placePanel = useCallback(() => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const width = 420;
    const left = Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8));
    setPanelStyle({
      top: rect.bottom + 6,
      left,
      width,
    });
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    placePanel();
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event) => {
      const target = event.target;
      if (buttonRef.current?.contains(target) || panelRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", placePanel);
    document.addEventListener("mousedown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", placePanel);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open, placePanel]);

  return (
    <div className="inline-flex shrink-0 items-center gap-1">
      <div
        className="inline-flex items-center h-9 px-2 rounded-full border border-slate-200 bg-white shadow-sm"
        title={title}
        aria-label={title}
      >
        {tutti && (
          <span className="mr-1.5 uppercase tracking-wide text-[9px] font-black text-slate-400">
            Tutti
          </span>
        )}
        <ServicioSuma summary={summary} />
      </div>
      {tutti && (
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          className={`inline-flex items-center justify-center h-9 w-9 rounded-full border shadow-sm ${
            open
              ? "bg-indigo-600 border-indigo-600 text-white"
              : "bg-white border-indigo-200 text-indigo-700 hover:bg-indigo-50"
          }`}
          title="Servicios por grupo"
          aria-label="Servicios por grupo"
          aria-expanded={open}
        >
          <IconSearch size={14} />
        </button>
      )}
      {open &&
        tutti &&
        panelStyle &&
        createPortal(
          <div
            ref={panelRef}
            role="dialog"
            aria-label="Servicios por grupo"
            className="fixed z-[110] rounded-xl border border-slate-200 bg-white shadow-2xl p-2"
            style={panelStyle}
          >
            <p className="px-2 pt-1 pb-2 text-[10px] text-slate-500 leading-snug">
              Sin grupo es Tutti. Un evento en varios grupos suma en cada uno.
            </p>
            <ul className="max-h-64 overflow-y-auto">
              <li className="flex items-center justify-between gap-3 px-2 py-1.5">
                <span className="text-[11px] font-bold text-slate-500 shrink-0">
                  Tutti
                </span>
                <ServicioSuma summary={summary} />
              </li>
              {grupos.map((grupo) => (
                <li
                  key={grupo.id}
                  className="flex items-center justify-between gap-3 px-2 py-1.5"
                >
                  <span className="flex items-center gap-1.5 min-w-0 text-[11px] font-bold text-slate-800">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: grupo.color || "#94a3b8" }}
                    />
                    <span className="truncate">{grupo.nombre}</span>
                  </span>
                  <ServicioSuma summary={grupo} />
                </li>
              ))}
            </ul>
          </div>,
          document.body,
        )}
    </div>
  );
}
