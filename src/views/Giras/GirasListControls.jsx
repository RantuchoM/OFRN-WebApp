import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  IconCalendar,
  IconColumns,
  IconInfo,
  IconList,
  IconLayoutGrid,
  IconLayoutList,
  IconMusic,
  IconMap,
  IconFilter,
  IconX,
  IconDownload,
  IconDrive,
  IconLoader,
} from "../../components/ui/Icons";
import DateRangePicker from "../../components/ui/DateRangePicker";
import AppNavLink from "../../components/ui/AppNavLink";
import GirasUbicacionFilter from "../../components/giras/GirasUbicacionFilter";

function GirasListPdfMenu({ disabled, busy, onDownload }) {
  const [open, setOpen] = useState(false);
  const [reportKind, setReportKind] = useState("list");
  const [includeConcerts, setIncludeConcerts] = useState(true);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const [panelStyle, setPanelStyle] = useState(null);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) {
      setPanelStyle(null);
      return undefined;
    }
    const place = () => {
      const rect = triggerRef.current.getBoundingClientRect();
      const width = 240;
      const left = Math.min(
        Math.max(8, rect.right - width),
        window.innerWidth - width - 8,
      );
      setPanelStyle({
        position: "fixed",
        top: rect.bottom + 6,
        left,
        width,
        zIndex: 100,
      });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointer = (e) => {
      if (triggerRef.current?.contains(e.target)) return;
      if (panelRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open]);

  const handleDownload = async () => {
    if (busy || disabled) return;
    await onDownload?.({ report: reportKind, includeConcerts });
    setOpen(false);
  };

  const panel =
    open &&
    panelStyle &&
    createPortal(
      <div
        ref={panelRef}
        role="dialog"
        aria-label="Descargar listado en PDF"
        style={panelStyle}
        className="rounded-lg border border-slate-200 bg-white p-3 shadow-xl"
      >
        <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Descargar PDF
        </p>
        <p className="mb-2 text-[11px] leading-snug text-slate-500">
          Exporta los programas visibles con los filtros actuales.
        </p>
        <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Reporte
        </p>
        <div className="mb-2 flex flex-col gap-1.5">
          <label className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-[12px] font-semibold text-slate-700 hover:bg-slate-50">
            <input
              type="radio"
              name="giras-list-pdf-kind"
              checked={reportKind === "list"}
              onChange={() => setReportKind("list")}
              className="accent-indigo-600"
            />
            Listado
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-[12px] font-semibold text-slate-700 hover:bg-slate-50">
            <input
              type="radio"
              name="giras-list-pdf-kind"
              checked={reportKind === "logistics"}
              onChange={() => setReportKind("logistics")}
              className="accent-indigo-600"
            />
            Logístico
          </label>
        </div>
        <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Conciertos
        </p>
        <div className="flex flex-col gap-1.5">
          <label className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-[12px] font-semibold text-slate-700 hover:bg-slate-50">
            <input
              type="radio"
              name="giras-list-pdf-concerts"
              checked={includeConcerts}
              onChange={() => setIncludeConcerts(true)}
              className="accent-indigo-600"
            />
            Con conciertos
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-[12px] font-semibold text-slate-700 hover:bg-slate-50">
            <input
              type="radio"
              name="giras-list-pdf-concerts"
              checked={!includeConcerts}
              onChange={() => setIncludeConcerts(false)}
              className="accent-indigo-600"
            />
            Sin conciertos
          </label>
        </div>
        <button
          type="button"
          onClick={handleDownload}
          disabled={busy || disabled}
          className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-700 disabled:cursor-default disabled:bg-slate-300"
        >
          {busy ? <IconLoader size={14} className="animate-spin" /> : <IconDownload size={14} />}
          Descargar
        </button>
      </div>,
      document.body,
    );

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          setReportKind("list");
          setIncludeConcerts(true);
          setOpen((v) => !v);
        }}
        disabled={busy || disabled}
        className={`flex items-center gap-1.5 rounded-md border px-2 py-1 transition-all disabled:cursor-default disabled:opacity-50 ${
          open
            ? "border-indigo-600 bg-indigo-600 text-slate-300"
            : "border-slate-200 bg-white text-slate-400 hover:text-slate-600"
        }`}
        title="Descargar listado en PDF"
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        {busy ? (
          <IconLoader size={16} className="animate-spin" />
        ) : (
          <IconDownload size={16} />
        )}
      </button>
      {panel}
    </>
  );
}

export default function GirasListControls({
  mode,
  updateView,
  showRepertoireInCards,
  setShowRepertoireInCards,
  filterDateStart,
  setFilterDateStart,
  filterDateEnd,
  setFilterDateEnd,
  filterType,
  toggleFilterType,
  filterStatus,
  toggleFilterStatus,
  filterEnsambleId = null,
  setFilterEnsambleId,
  ensambleFilterOptions = [],
  zonaFilterOptions = [],
  localidadFilterOptions = [],
  filterZonas = [],
  setFilterZonas,
  filterLocalidades = [],
  setFilterLocalidades,
  listLayout = "cards",
  setListLayout,
  expandAllConcerts = false,
  setExpandAllConcerts,
  showFiltersMobile = false,
  setShowFiltersMobile,
  showCanceladaFilter = false,
  onDownloadPdf,
  pdfBusy = false,
  pdfDisabled = false,
  onSyncNomencladores,
}) {
  const isSinfonicoActive =
    filterType.has("Sinfónico") || filterType.has("Camerata Filarmónica");
  const toggleSinfonicoGroup = () => {
    toggleFilterType("Sinfónico");
    toggleFilterType("Camerata Filarmónica");
  };

  const isCamaraActive = filterType.has("Ensamble");
  const toggleCamaraGroup = () => {
    toggleFilterType("Ensamble");
  };

  const isJazzActive = filterType.has("Jazz Band");
  const isComisionActive = filterType.has("Comisión");

  const title =
    mode === "CALENDAR"
      ? "Calendario"
      : mode === "WEEKLY"
        ? "Semanal"
        : mode === "FULL_AGENDA"
          ? "Agenda"
          : "Programas";

  const renderFilters = () => mode === "LIST" && (
    <>
      <DateRangePicker
        start={filterDateStart}
        end={filterDateEnd}
        onChange={({ start, end }) => {
          setFilterDateStart(start || "");
          setFilterDateEnd(end || "");
        }}
        className="shrink-0"
      />

      <div className="hidden h-6 w-px bg-slate-200 lg:block" />

      <div className="flex flex-wrap rounded-lg border border-slate-200 bg-slate-50 p-0.5 md:min-w-fit md:flex-nowrap">
        <button
          onClick={toggleSinfonicoGroup}
          className={`rounded px-2.5 py-0.5 text-[11px] font-bold transition-all ${
            isSinfonicoActive
              ? "border border-slate-100 bg-white text-fixed-indigo-600 shadow-sm"
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          Sinfónico
        </button>
        <div className="my-1 w-px bg-slate-200" />
        <button
          onClick={toggleCamaraGroup}
          className={`rounded px-2.5 py-0.5 text-[11px] font-bold transition-all ${
            isCamaraActive
              ? "border border-slate-100 bg-white text-emerald-600 shadow-sm"
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          Cámara
        </button>
        <div className="my-1 w-px bg-slate-200" />
        <button
          onClick={() => toggleFilterType("Jazz Band")}
          className={`rounded px-2.5 py-0.5 text-[11px] font-bold transition-all ${
            isJazzActive
              ? "border border-slate-100 bg-white text-amber-600 shadow-sm"
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          Jazz
        </button>
        <div className="my-1 w-px bg-slate-200" />
        <button
          onClick={() => toggleFilterType("Comisión")}
          className={`rounded px-2.5 py-0.5 text-[11px] font-bold transition-all ${
            isComisionActive
              ? "border border-slate-100 bg-white text-sky-600 shadow-sm"
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          Comisión
        </button>
      </div>

      <div className="hidden h-6 w-px bg-slate-200 lg:block" />

      <div className="flex flex-wrap gap-1 md:min-w-fit md:flex-nowrap">
        {(showCanceladaFilter
          ? ["Vigente", "Borrador", "Pausada", "Cancelada"]
          : ["Vigente", "Borrador", "Pausada"]
        ).map((status) => {
          const isActive = filterStatus.has(status);
          const activeClasses = {
            Vigente: "bg-green-100 text-green-700 border-green-200",
            Borrador: "bg-slate-200 text-slate-700 border-slate-300",
            Pausada: "bg-amber-100 text-amber-700 border-amber-200",
            Cancelada: "bg-rose-100 text-rose-700 border-rose-200",
          };
          return (
            <button
              key={status}
              onClick={() => toggleFilterStatus(status)}
              className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider transition-all ${
                isActive
                  ? activeClasses[status]
                  : "border-slate-200 bg-white text-slate-300 hover:border-slate-300"
              }`}
              title={`Filtrar ${status}`}
            >
              {status.slice(0, 3)}
            </button>
          );
        })}
      </div>

      {setFilterEnsambleId && ensambleFilterOptions.length > 0 && (
        <>
          <div className="hidden h-6 w-px bg-slate-200 lg:block" />
          <div className="flex w-full items-center gap-1 md:w-auto md:min-w-[11rem] md:max-w-[15rem]">
            <select
              value={filterEnsambleId ?? ""}
              onChange={(e) => {
                const v = e.target.value;
                setFilterEnsambleId(v === "" ? null : Number(v));
              }}
              className={`h-8 min-w-0 flex-1 rounded-md border bg-white px-2 text-[11px] font-semibold md:h-7 ${
                filterEnsambleId != null
                  ? "border-indigo-300 text-indigo-700"
                  : "border-slate-200 text-slate-500"
              }`}
              title="Programas donde el ensamble está convocado (directo, por familia o por CF)"
              aria-label="Filtrar por ensamble convocado"
            >
              <option value="">Ensamble…</option>
              {ensambleFilterOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.subLabel ? `${opt.label} (${opt.subLabel})` : opt.label}
                </option>
              ))}
            </select>
            {filterEnsambleId != null && (
              <button
                type="button"
                onClick={() => setFilterEnsambleId(null)}
                className="shrink-0 rounded-md border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-slate-300 hover:text-slate-600"
                title="Quitar filtro de ensamble"
                aria-label="Quitar filtro de ensamble"
              >
                <IconX size={14} />
              </button>
            )}
          </div>
        </>
      )}

      {setFilterZonas &&
        setFilterLocalidades &&
        (zonaFilterOptions.length > 0 ||
          localidadFilterOptions.length > 0 ||
          filterZonas.length > 0 ||
          filterLocalidades.length > 0) && (
          <>
            <div className="hidden h-6 w-px bg-slate-200 lg:block" />
            <GirasUbicacionFilter
              className="w-full md:w-auto md:max-w-[13rem] md:shrink-0"
              zonaOptions={zonaFilterOptions}
              localidadOptions={localidadFilterOptions}
              zonas={filterZonas}
              localidades={filterLocalidades}
              onZonasChange={setFilterZonas}
              onLocalidadesChange={setFilterLocalidades}
            />
          </>
        )}
    </>
  );

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex w-full min-w-0 items-center gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-800">
            {mode === "CALENDAR" ? (
              <IconCalendar className="text-indigo-600" />
            ) : mode === "WEEKLY" ? (
              <IconColumns className="text-indigo-600" />
            ) : mode === "FULL_AGENDA" ? (
              <IconMusic className="text-indigo-600" />
            ) : (
              <IconMap className="text-indigo-600" />
            )}
            <span className="hidden xl:inline">{title}</span>
          </h2>

          <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
            {[
              { id: "LIST", icon: IconList, title: "Lista" },
              { id: "CALENDAR", icon: IconCalendar, title: "Mes" },
              { id: "WEEKLY", icon: IconColumns, title: "Semana" },
              { id: "FULL_AGENDA", icon: IconInfo, title: "Info" },
            ].map((v) => (
              <AppNavLink
                key={v.id}
                tab="giras"
                view={v.id === "LIST" ? null : v.id}
                className={`rounded-md p-1 transition-all ${
                  mode === v.id
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-slate-400 hover:text-slate-600"
                }`}
                title={v.title}
              >
                <v.icon size={16} />
              </AppNavLink>
            ))}
          </div>
          {mode === "LIST" && setListLayout && (
            <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
              {[
                { id: "cards", icon: IconLayoutGrid, title: "Tarjetas" },
                { id: "table", icon: IconLayoutList, title: "Tabla" },
              ].map((layout) => {
                const active = listLayout === layout.id;
                return (
                  <button
                    key={layout.id}
                    type="button"
                    onClick={() => setListLayout(layout.id)}
                    className={`flex items-center gap-1 rounded-md px-1.5 py-1 transition-all ${
                      active
                        ? "bg-white text-indigo-600 shadow-sm"
                        : "text-slate-400 hover:text-slate-600"
                    }`}
                    title={layout.title}
                    aria-pressed={active}
                  >
                    <layout.icon size={16} />
                    <span className="hidden text-[10px] font-bold lg:inline">
                      {layout.title}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {mode === "LIST" && (
            <button
              type="button"
              onClick={() => setShowFiltersMobile?.((open) => !open)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold md:hidden ${
                showFiltersMobile
                  ? "border-slate-800 bg-slate-800 text-white"
                  : "border-slate-200 bg-white text-slate-600"
              }`}
              aria-expanded={showFiltersMobile}
            >
              <IconFilter size={14} />
              Filtros
            </button>
          )}
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          {mode === "LIST" && onDownloadPdf && (
            <GirasListPdfMenu
              disabled={pdfDisabled}
              busy={pdfBusy}
              onDownload={onDownloadPdf}
            />
          )}
          <button
            onClick={() => setShowRepertoireInCards(!showRepertoireInCards)}
            className={`flex items-center gap-1.5 rounded-md border px-2 py-1 transition-all ${
              showRepertoireInCards
                ? "border-indigo-600 bg-indigo-600"
                : "border-slate-200 bg-white text-slate-400 hover:text-slate-600"
            }`}
            title={
              listLayout === "table"
                ? "Ver repertorio"
                : "Ver Repertorio en tarjetas"
            }
          >
            <IconMusic
              size={16}
              className={showRepertoireInCards ? "text-slate-300" : ""}
            />
          </button>
          {mode === "LIST" && listLayout === "table" && setExpandAllConcerts && (
            <button
              type="button"
              onClick={() => setExpandAllConcerts(!expandAllConcerts)}
              className={`flex items-center gap-1.5 rounded-md border px-2 py-1 transition-all ${
                expandAllConcerts
                  ? "border-indigo-600 bg-indigo-600"
                  : "border-slate-200 bg-white text-slate-400 hover:text-slate-600"
              }`}
              title={
                expandAllConcerts
                  ? "Ocultar todos los conciertos"
                  : "Desplegar todos los conciertos"
              }
              aria-pressed={expandAllConcerts}
            >
              <IconCalendar
                size={16}
                className={expandAllConcerts ? "text-slate-300" : ""}
              />
            </button>
          )}
          {onSyncNomencladores && (
            <button
              id="btn-sync-global"
              type="button"
              onClick={onSyncNomencladores}
              className="hidden items-center justify-center rounded-full border border-indigo-200 bg-indigo-50 p-1.5 text-indigo-600 transition-colors hover:bg-indigo-100 sm:flex"
              title="Actualizar nomencladores y carpetas en Drive"
            >
              <IconDrive size={18} />
            </button>
          )}
        </div>
      </div>

      {mode === "LIST" && (
        <>
          <div className="hidden w-full flex-wrap items-center gap-2 md:flex">
            {renderFilters()}
          </div>
          {showFiltersMobile && (
            <div className="flex w-full flex-col gap-2 md:hidden">
              {renderFilters()}
            </div>
          )}
        </>
      )}
    </div>
  );
}
