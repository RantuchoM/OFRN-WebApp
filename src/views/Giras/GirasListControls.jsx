import React from "react";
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
} from "../../components/ui/Icons";
import DateRangePicker from "../../components/ui/DateRangePicker";
import AppNavLink from "../../components/ui/AppNavLink";
import GirasUbicacionFilter from "../../components/giras/GirasUbicacionFilter";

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
}) {
  // --- LÓGICA DE GRUPOS UNIFICADOS ---

  // 1. Sinfónico + Camerata
  const isSinfonicoActive =
    filterType.has("Sinfónico") || filterType.has("Camerata Filarmónica");
  const toggleSinfonicoGroup = () => {
    // Alternamos ambos valores para que funcionen como un solo bloque
    toggleFilterType("Sinfónico");
    toggleFilterType("Camerata Filarmónica");
  };

  // 2. Cámara (Ensamble)
  const isCamaraActive = filterType.has("Ensamble");
  const toggleCamaraGroup = () => {
    toggleFilterType("Ensamble");
  };

  // 3. Jazz Band (Directo)
  const isJazzActive = filterType.has("Jazz Band");
  const isComisionActive = filterType.has("Comisión");
  return (
    <div className="flex flex-wrap items-center gap-3 w-full">
      {/* 1. TÍTULO Y VISTAS */}
      <div className="flex items-center gap-2 mr-auto sm:mr-0">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          {mode === "CALENDAR" ? (
            <IconCalendar className="text-indigo-600" />
          ) : mode === "WEEKLY" ? (
            <IconColumns className="text-indigo-600" />
          ) : mode === "FULL_AGENDA" ? (
            <IconMusic className="text-indigo-600" />
          ) : (
            <IconMap className="text-indigo-600" />
          )}
          <span className="hidden xl:inline">
            {mode === "CALENDAR"
              ? "Calendario"
              : mode === "WEEKLY"
                ? "Semanal"
                : mode === "FULL_AGENDA"
                  ? "Agenda"
                  : "Programas"}
          </span>
        </h2>

        {/* Selector de Vistas Compacto */}
        <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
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
              className={`p-1 rounded-md transition-all ${
                mode === v.id
                  ? "bg-white shadow-sm text-indigo-600"
                  : "text-slate-400 hover:text-slate-600"
              }`}
              title={v.title}
            >
              <v.icon size={16} />
            </AppNavLink>
          ))}
        </div>
        {mode === "LIST" && setListLayout && (
          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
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
                      ? "bg-white shadow-sm text-indigo-600"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                  title={layout.title}
                  aria-pressed={active}
                >
                  <layout.icon size={16} />
                  <span className="hidden lg:inline text-[10px] font-bold">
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
            className={`md:hidden inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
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
      {/* VER OBRAS (Al final) */}
     <div className="ml-auto flex items-center gap-1">
     <button
        onClick={() => setShowRepertoireInCards(!showRepertoireInCards)}
        className={`px-2 py-1 rounded-md border transition-all flex items-center gap-1.5 ${
          showRepertoireInCards
            ? "bg-indigo-600 border-indigo-600" // Fondo Indigo sólido
            : "bg-white border-slate-200 text-slate-400 hover:text-slate-600"
        }`}
        title={
          listLayout === "table" ? "Ver repertorio" : "Ver Repertorio en tarjetas"
        }
      >
        <IconMusic 
          size={16} 
          // Aplicamos color Slate claro explícitamente al ícono cuando está activo
          className={showRepertoireInCards ? "text-slate-300" : ""} 
        />
      </button>
      {mode === "LIST" && listLayout === "table" && setExpandAllConcerts && (
        <button
          type="button"
          onClick={() => setExpandAllConcerts(!expandAllConcerts)}
          className={`px-2 py-1 rounded-md border transition-all flex items-center gap-1.5 ${
            expandAllConcerts
              ? "bg-indigo-600 border-indigo-600"
              : "bg-white border-slate-200 text-slate-400 hover:text-slate-600"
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
     </div>

      {/* SEPARADOR */}
      <div className="h-6 w-px bg-slate-200 hidden md:block"></div>

      {/* 2. CONTROLES DE FILTRO (Solo en modo Lista) */}
      {mode === "LIST" && (
        <div
          className={`${
            showFiltersMobile ? "flex" : "hidden"
          } w-full basis-full flex-col gap-2 md:flex md:w-auto md:basis-auto md:flex-1 md:flex-row md:items-center md:gap-3 md:overflow-x-auto md:pb-0`}
        >
          {/* FECHAS */}
          <DateRangePicker
            start={filterDateStart}
            end={filterDateEnd}
            onChange={({ start, end }) => {
              setFilterDateStart(start || "");
              setFilterDateEnd(end || "");
            }}
            className="shrink-0"
          />

          <div className="h-6 w-px bg-slate-200 hidden lg:block"></div>

          {/* TIPOS UNIFICADOS */}
          <div className="flex flex-wrap bg-slate-50 p-0.5 rounded-lg border border-slate-200 md:min-w-fit md:flex-nowrap">
            <button
              onClick={toggleSinfonicoGroup}
              className={`px-2.5 py-0.5 rounded text-[11px] font-bold transition-all ${
                isSinfonicoActive
                  ? "bg-white text-fixed-indigo-600 shadow-sm border border-slate-100"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              Sinfónico
            </button>
            <div className="w-px bg-slate-200 my-1"></div>
            <button
              onClick={toggleCamaraGroup}
              className={`px-2.5 py-0.5 rounded text-[11px] font-bold transition-all ${
                isCamaraActive
                  ? "bg-white text-emerald-600 shadow-sm border border-slate-100"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              Cámara
            </button>
            <div className="w-px bg-slate-200 my-1"></div>
            <button
              onClick={() => toggleFilterType("Jazz Band")}
              className={`px-2.5 py-0.5 rounded text-[11px] font-bold transition-all ${
                isJazzActive
                  ? "bg-white text-amber-600 shadow-sm border border-slate-100"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              Jazz
            </button>
            <div className="w-px bg-slate-200 my-1"></div>
            <button
              onClick={() => toggleFilterType("Comisión")}
              className={`px-2.5 py-0.5 rounded text-[11px] font-bold transition-all ${
                isComisionActive
                  ? "bg-white text-sky-600 shadow-sm border border-slate-100"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              Comisión
            </button>
          </div>
              
          <div className="h-6 w-px bg-slate-200 hidden lg:block"></div>

          {/* ESTADOS */}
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
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border transition-all ${
                    isActive
                      ? activeClasses[status]
                      : "bg-white border-slate-200 text-slate-300 hover:border-slate-300"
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
              <div className="h-6 w-px bg-slate-200 hidden lg:block"></div>
              <div className="flex w-full items-center gap-1 md:w-auto md:min-w-[11rem] md:max-w-[15rem]">
                <select
                  value={filterEnsambleId ?? ""}
                  onChange={(e) => {
                    const v = e.target.value;
                    setFilterEnsambleId(v === "" ? null : Number(v));
                  }}
                  className={`min-w-0 flex-1 h-8 md:h-7 rounded-md border px-2 text-[11px] font-semibold bg-white ${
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
                      {opt.subLabel
                        ? `${opt.label} (${opt.subLabel})`
                        : opt.label}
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
                <div className="h-6 w-px bg-slate-200 hidden lg:block"></div>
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
        </div>
      )}
    </div>
  );
}
