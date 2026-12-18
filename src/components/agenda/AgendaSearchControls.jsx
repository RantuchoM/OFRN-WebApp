import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { IconSearch, IconX } from "../ui/Icons";
import { getAccentInsensitiveHighlightRanges } from "../../utils/agendaHelpers";

const AGENDA_SEARCH_DEBOUNCE_MS = 250;

/**
 * Input aislado: el texto se pinta al instante (estado local).
 * El filtro de la agenda solo se re-calcula tras debounce, para no re-renderizar
 * toda UnifiedAgenda en cada tecla (la lag perceptual del input).
 */
export function AgendaSearchField({ onQueryChange }) {
  const [localQuery, setLocalQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const onQueryChangeRef = useRef(onQueryChange);
  const timerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    onQueryChangeRef.current = onQueryChange;
  }, [onQueryChange]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (mobileOpen) inputRef.current?.focus();
  }, [mobileOpen]);

  const commitQuery = useCallback((value, { immediate = false } = {}) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (immediate) {
      onQueryChangeRef.current(value);
      return;
    }
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      onQueryChangeRef.current(value);
    }, AGENDA_SEARCH_DEBOUNCE_MS);
  }, []);

  const handleChange = (e) => {
    const next = e.target.value;
    setLocalQuery(next);
    commitQuery(next);
  };

  const handleClear = () => {
    setLocalQuery("");
    commitQuery("", { immediate: true });
    setMobileOpen(false);
  };

  const isActive = Boolean(localQuery.trim());
  const expandedOnMobile = mobileOpen || isActive;

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className={`${
          expandedOnMobile ? "hidden" : "inline-flex"
        } md:hidden shrink-0 items-center justify-center h-9 w-9 rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm hover:bg-slate-50`}
        title="Buscar"
        aria-label="Buscar en tipo, detalle, locaciones y artistas"
        aria-expanded={expandedOnMobile}
      >
        <IconSearch size={16} />
      </button>
      <div
        className={`${expandedOnMobile ? "flex" : "hidden"} md:flex relative min-w-[7.5rem] w-0 flex-1 items-center md:min-w-0 md:w-auto md:flex-none md:shrink-0 transition-colors ${
          isActive
            ? "border-indigo-500 bg-white ring-1 ring-indigo-500/25"
            : "border-slate-200 bg-white"
        } border rounded-full shadow-sm`}
      >
        <IconSearch
          size={14}
          className="absolute left-2.5 text-slate-400 pointer-events-none"
        />
        <input
          ref={inputRef}
          type="search"
          value={localQuery}
          onChange={handleChange}
          onBlur={() => {
            if (!localQuery.trim()) setMobileOpen(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape" && !localQuery.trim()) {
              setMobileOpen(false);
              e.currentTarget.blur();
            }
          }}
          placeholder="Buscar..."
          title="Buscar en tipo, detalle, locaciones y artistas"
          aria-label="Buscar en tipo, detalle, locaciones y artistas"
          className="w-full min-w-0 md:w-[10.5rem] pl-8 pr-7 py-1.5 text-xs font-medium text-slate-700 bg-transparent rounded-full border-0 outline-none focus:ring-0 placeholder:text-slate-400"
        />
        {isActive && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleClear}
            className="absolute right-1.5 p-0.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            title="Limpiar búsqueda"
            aria-label="Limpiar búsqueda"
          >
            <IconX size={12} />
          </button>
        )}
      </div>
    </>
  );
}

/** Resalta coincidencias de búsqueda en texto plano (detalle/locación). */
export function AgendaSearchHighlight({ text, query, className = "" }) {
  const rawText = String(text ?? "");
  const ranges = getAccentInsensitiveHighlightRanges(rawText, query);
  if (!ranges.length) {
    return className ? (
      <span className={className}>{rawText}</span>
    ) : (
      <>{rawText}</>
    );
  }
  const parts = [];
  let cursor = 0;
  ranges.forEach(([start, end], idx) => {
    if (cursor < start) {
      parts.push(
        <span key={`t-${idx}`}>{rawText.slice(cursor, start)}</span>,
      );
    }
    parts.push(
      <mark
        key={`m-${idx}`}
        className="bg-yellow-200 text-yellow-900 rounded-sm px-0.5"
      >
        {rawText.slice(start, end)}
      </mark>,
    );
    cursor = end;
  });
  if (cursor < rawText.length) {
    parts.push(<span key="tail">{rawText.slice(cursor)}</span>);
  }
  return <span className={className || undefined}>{parts}</span>;
}
