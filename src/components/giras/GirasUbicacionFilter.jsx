import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  IconCheck,
  IconChevronDown,
  IconMapPin,
  IconSearch,
  IconX,
} from "../ui/Icons";
import { filterAndRankMultiTokenSearch } from "../../utils/sanitize";

/**
 * Lista con búsqueda y multiselect (una columna del panel).
 * Cada opción: { value, label, count? }.
 */
function OptionColumn({ title, options, value, onChange, placeholder }) {
  const [search, setSearch] = useState("");
  const visible = useMemo(
    () => filterAndRankMultiTokenSearch(options, (o) => [o.label], search),
    [options, search],
  );
  const selected = new Set(value.map(String));

  const toggle = (v) => {
    const key = String(v);
    onChange(
      selected.has(key)
        ? value.filter((x) => String(x) !== key)
        : [...value, v],
    );
  };

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="mb-1 flex items-center justify-between px-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          {title}
          {value.length > 0 && (
            <span className="ml-1 text-indigo-600">({value.length})</span>
          )}
        </span>
        {value.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-[10px] text-slate-400 hover:text-red-600 hover:underline"
          >
            Limpiar
          </button>
        )}
      </div>
      <div className="relative mb-1">
        <IconSearch
          size={12}
          className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded border border-slate-200 py-1 pl-6 pr-2 text-xs outline-none focus:border-indigo-400"
        />
      </div>
      <div className="max-h-56 overflow-y-auto rounded-md border border-slate-100 p-1">
        {visible.length === 0 ? (
          <div className="p-2 text-center text-xs italic text-slate-400">
            {options.length === 0 ? "Sin opciones" : "Sin resultados"}
          </div>
        ) : (
          visible.map((opt) => {
            const isSelected = selected.has(String(opt.value));
            return (
              <div
                key={opt.value}
                role="checkbox"
                aria-checked={isSelected}
                tabIndex={0}
                onClick={() => toggle(opt.value)}
                onKeyDown={(e) => {
                  if (e.key === " " || e.key === "Enter") {
                    e.preventDefault();
                    toggle(opt.value);
                  }
                }}
                className={`flex min-w-0 cursor-pointer select-none items-center gap-2 rounded px-2 py-1.5 text-xs transition-colors ${
                  isSelected
                    ? "bg-indigo-50 font-bold text-indigo-700"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    isSelected
                      ? "border-indigo-600 bg-indigo-600"
                      : "border-slate-300 bg-white"
                  }`}
                >
                  {isSelected && (
                    <IconCheck size={10} className="text-white" />
                  )}
                </span>
                <span className="min-w-0 flex-1 truncate">{opt.label}</span>
                {opt.count != null && (
                  <span className="shrink-0 text-[10px] font-medium text-slate-400">
                    {opt.count}
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

/**
 * Filtro compacto Zona + Localidad para el listado de giras.
 * Un solo botón en la barra (con contador) que abre un panel en portal con
 * ambas listas multiselect, para no ocupar lugar en el header.
 */
export default function GirasUbicacionFilter({
  zonaOptions = [],
  localidadOptions = [],
  zonas = [],
  localidades = [],
  onZonasChange,
  onLocalidadesChange,
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [panelStyle, setPanelStyle] = useState(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);

  const total = zonas.length + localidades.length;

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const margin = 8;
    const width = Math.min(560, window.innerWidth - margin * 2);
    const left = Math.max(
      margin,
      Math.min(rect.left, window.innerWidth - width - margin),
    );
    setPanelStyle({
      position: "fixed",
      top: rect.bottom + 4,
      left,
      width,
      maxHeight: window.innerHeight - rect.bottom - margin * 2,
      zIndex: 100,
    });
  };

  useLayoutEffect(() => {
    if (!isOpen) {
      setPanelStyle(null);
      return undefined;
    }
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onMouseDown = (e) => {
      if (
        !triggerRef.current?.contains(e.target) &&
        !panelRef.current?.contains(e.target)
      ) {
        setIsOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  const summary =
    total === 0
      ? "Zona / Localidad"
      : [
          zonas.length ? `${zonas.length} zona${zonas.length > 1 ? "s" : ""}` : null,
          localidades.length
            ? `${localidades.length} loc.`
            : null,
        ]
          .filter(Boolean)
          .join(" · ");

  const panel =
    isOpen &&
    panelStyle &&
    createPortal(
      <div
        ref={panelRef}
        role="dialog"
        aria-label="Filtrar por zona y localidad"
        style={panelStyle}
        className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl animate-in fade-in zoom-in-95"
      >
        <div className="flex flex-col gap-3 overflow-y-auto p-3 sm:flex-row">
          <OptionColumn
            title="Zona"
            options={zonaOptions}
            value={zonas}
            onChange={onZonasChange}
            placeholder="Buscar zona..."
          />
          <OptionColumn
            title="Localidad"
            options={localidadOptions}
            value={localidades}
            onChange={onLocalidadesChange}
            placeholder="Buscar localidad..."
          />
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-3 py-2">
          <button
            type="button"
            disabled={total === 0}
            onClick={() => {
              onZonasChange([]);
              onLocalidadesChange([]);
            }}
            className="flex items-center gap-1 text-[11px] text-red-500 hover:text-red-700 hover:underline disabled:cursor-default disabled:text-slate-300 disabled:no-underline"
          >
            <IconX size={10} /> Limpiar todo
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="rounded-md bg-indigo-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-indigo-700"
          >
            Listo
          </button>
        </div>
      </div>,
      document.body,
    );

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        title="Filtrar programas por zona y localidad"
        className={`flex h-8 w-full min-w-0 items-center gap-1.5 rounded-md border px-2 text-[11px] font-semibold md:h-7 md:w-auto ${
          total > 0
            ? "border-indigo-300 bg-white text-indigo-700"
            : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
        }`}
      >
        <IconMapPin size={14} className="shrink-0" />
        <span className="min-w-0 flex-1 truncate text-left">{summary}</span>
        <IconChevronDown
          size={12}
          className={`shrink-0 text-slate-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      {total > 0 && (
        <button
          type="button"
          onClick={() => {
            onZonasChange([]);
            onLocalidadesChange([]);
          }}
          className="shrink-0 rounded-md border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-slate-300 hover:text-slate-600"
          title="Quitar filtros de zona y localidad"
          aria-label="Quitar filtros de zona y localidad"
        >
          <IconX size={14} />
        </button>
      )}
      {panel}
    </div>
  );
}
