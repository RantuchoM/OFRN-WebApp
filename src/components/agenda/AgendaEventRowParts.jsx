import React from "react";
import {
  IconCheck,
  IconEye,
  IconEyeOff,
  IconTag,
  IconTrash,
  IconBus,
  IconBusGrande,
  IconTruck,
  IconCar,
  IconVan,
  IconPlane,
  IconCalculator,
  IconExternalLink,
} from "../ui/Icons";
import AppNavLink from "../ui/AppNavLink";
import { getProgramBadgeClasses } from "../../utils/giraUtils";
import { eventGruposMetaFromEvent } from "../../services/giraGruposService";
import { resolveEventFimbaPropuestas } from "../../utils/fimbaAgendaConsulta";
import VenueStatusPin from "../ui/VenueStatusPin";
import LocacionNombreSpan, {
  resolveLocacionNombre,
} from "../locations/LocacionNombreSpan";
import { getGoogleMapsUrl } from "../../utils/agendaHelpers";
import { AgendaSearchHighlight } from "./AgendaSearchControls";

export const TRANSPORT_ICON_MAP = {
  IconBus,
  IconBusGrande,
  IconTruck,
  IconCar,
  IconVan,
  IconPlane,
  IconCalculator,
  Bus: IconBus,
  BusGrande: IconBusGrande,
  Truck: IconTruck,
  Car: IconCar,
  Van: IconVan,
  Plane: IconPlane,
  Calculator: IconCalculator,
};

/** En paradas de transporte: ojo = `visible_agenda` (mismo toggle que GirasTransportesManager). */
export function AgendaEventAdminToggle({
  evt,
  isTransportEvent,
  canEditAdmin,
  isTechnicianRole,
  onToggleVisibleAgenda,
  onToggleTechnica,
  compact = false,
}) {
  const iconSize = compact ? 10 : 12;

  if (isTransportEvent && canEditAdmin) {
    const hidden = evt.visible_agenda === false;
    return (
      <button
        type="button"
        onClick={(e) => onToggleVisibleAgenda(e, evt.id, hidden)}
        className={`flex items-center gap-1 rounded border transition-all text-[9px] font-bold uppercase ${
          compact ? "px-1 py-0.5" : "px-1.5 py-0.5"
        } ${
          hidden
            ? "bg-slate-700 text-white border-slate-700"
            : "bg-transparent text-slate-300 border-transparent hover:text-slate-500"
        }`}
        title={
          hidden
            ? "Mostrar en agenda (todos los músicos)"
            : "Ocultar de agenda (pasajeros del bus y subida/bajada siguen viendo la parada)"
        }
      >
        {hidden ? (
          compact ? (
            "TÉC"
          ) : (
            <>
              <IconEyeOff size={10} strokeWidth={4} />
              <span>TÉC</span>
            </>
          )
        ) : (
          <IconEye size={iconSize} />
        )}
      </button>
    );
  }

  if (canEditAdmin) {
    return (
      <button
        type="button"
        onClick={(e) => onToggleTechnica(e, evt.id, evt.tecnica)}
        className={`flex items-center gap-1 px-1.5 py-0.5 rounded border transition-all text-[9px] font-bold uppercase ${
          evt.tecnica
            ? "bg-slate-700 text-white border-slate-700"
            : "bg-transparent text-slate-300 border-transparent"
        }`}
        title={evt.tecnica ? "Quitar marca técnica" : "Marcar como técnico"}
      >
        {evt.tecnica ? (
          <>
            <IconEyeOff size={10} strokeWidth={4} />
            <span>TÉC</span>
          </>
        ) : (
          <IconEye size={12} />
        )}
      </button>
    );
  }

  if (isTechnicianRole && evt.tecnica) {
    return (
      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-800 text-white text-[9px] font-bold uppercase">
        TÉC
      </span>
    );
  }

  return null;
}

export function AgendaEventTagChip({ nombre, color, fallbackColor = "#6366f1" }) {
  const c = color || fallbackColor;
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black border uppercase tracking-tight w-fit max-w-full truncate"
      style={{
        backgroundColor: `${c}18`,
        color: c,
        borderColor: `${c}44`,
      }}
      title={nombre}
    >
      {nombre}
    </span>
  );
}

/** Chip de programa asociado a ensayo de ensamble → abre Repertorio de esa gira. */
export function AgendaAssociatedProgramChip({ prog }) {
  if (!prog?.id) return null;
  const badgeClasses = getProgramBadgeClasses(prog);
  const label = prog.nombre_gira || prog.nomenclador || `Programa #${prog.id}`;
  return (
    <AppNavLink
      mode="GIRAS"
      giraId={prog.id}
      view="REPERTOIRE"
      onClick={(e) => e.stopPropagation()}
      className={`text-[10px] font-bold px-1.5 py-0.5 rounded border flex items-center gap-1 max-w-full hover:brightness-95 hover:shadow-sm transition-all cursor-pointer ${badgeClasses}`}
      title={`Abrir repertorio: ${label}`}
      aria-label={`Abrir repertorio de ${label}`}
    >
      <span className="font-bold">[{prog.nomenclador || "Sin código"}]</span>
      <span className="opacity-70">|</span>
      <span className="truncate max-w-[150px] italic">{prog.nombre_gira}</span>
      <IconExternalLink size={10} className="shrink-0 opacity-70" />
    </AppNavLink>
  );
}

/** Tag de grupos OFRN + chips de artista FIMBA apilados en vertical. */
export function AgendaEventGruposBlock({
  evt,
  canManage,
  onOpenAssign,
  compact = false,
}) {
  const grupos = eventGruposMetaFromEvent(evt);
  const artistas = resolveEventFimbaPropuestas(evt);
  if (!canManage && grupos.length === 0 && artistas.length === 0) return null;

  const iconSize = compact ? 10 : 12;
  const hasGrupos = grupos.length > 0;
  const hasArtistas = artistas.length > 0;

  return (
    <div className="flex items-start gap-1 min-w-0">
      {canManage && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenAssign?.(evt);
          }}
          className={`flex items-center justify-center shrink-0 rounded border transition-all ${
            compact ? "px-1 py-0.5" : "px-1.5 py-0.5"
          } ${
            hasGrupos
              ? "bg-indigo-50 text-indigo-700 border-indigo-200"
              : "bg-transparent text-slate-300 border-transparent hover:text-indigo-500"
          }`}
          title="Asignar grupos de convocatoria"
        >
          <IconTag size={iconSize} />
        </button>
      )}
      {(hasGrupos || hasArtistas) && (
        <div className="flex flex-col gap-1 min-w-0">
          {grupos.map((g) => (
            <AgendaEventTagChip
              key={`grp-${g.id}`}
              nombre={g.nombre}
              color={g.color}
            />
          ))}
          {artistas.map((p) => (
            <AgendaEventTagChip
              key={`art-${p.id}`}
              nombre={p.nombre}
              color={p.color}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function AgendaEventSelectCheck({ checked, onToggle, compact = false }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={checked ? "Quitar de la selección" : "Seleccionar evento"}
      title={checked ? "Quitar de la selección" : "Seleccionar evento"}
      onClick={(e) => {
        e.stopPropagation();
        onToggle?.();
      }}
      className={`mt-1 shrink-0 flex items-center justify-center rounded border transition-colors ${
        compact ? "h-3.5 w-3.5" : "h-4 w-4"
      } ${
        checked
          ? "bg-indigo-600 border-indigo-600 text-white"
          : "bg-white border-slate-300 text-slate-300 hover:border-indigo-400"
      }`}
    >
      <IconCheck
        size={compact ? 9 : 11}
        className={checked ? "text-white" : "opacity-40"}
      />
    </button>
  );
}

/** Una o varias locaciones de hotel en check-in/out (editores: multi-hotel). */
export function AgendaStayLocacionesBlock({
  entries,
  agendaSearchQuery,
  isDeleted,
  eventId,
  idEstadoVenue,
  venueLabel,
  supabase,
  pinSize = 14,
  nameClassName = "text-xs font-semibold",
  addressClassName = "text-[10px] text-blue-600 hover:underline truncate block w-full",
}) {
  const list = Array.isArray(entries) ? entries.filter(Boolean) : [];
  if (!list.length) return null;

  return (
    <div
      className={`flex min-w-0 items-start gap-1 ${isDeleted ? "text-orange-700" : "text-slate-500"}`}
    >
      <VenueStatusPin
        eventId={eventId}
        idEstadoVenue={idEstadoVenue}
        label={venueLabel}
        supabase={supabase}
        className="mt-0.5"
        size={pinSize}
      />
      <div className="flex flex-col min-w-0 gap-1.5">
        {list.map((entry, idx) => {
          const loc = entry?.locaciones || entry;
          const locId = entry?.id_locacion ?? loc?.id ?? null;
          const locName = loc?.nombre || entry?.hotelNombre || "";
          const locCity = loc?.localidades?.localidad;
          const locDisplayName = resolveLocacionNombre({
            nombre: locName,
            idLocacion: locId,
            locacion: loc,
          });
          const key =
            locId != null
              ? `loc-${locId}`
              : `loc-${idx}-${locDisplayName}`;
          return (
            <div key={key} className="flex flex-col min-w-0">
              <span
                className={`block min-w-0 truncate ${nameClassName} ${
                  isDeleted ? "text-orange-700" : "text-slate-700"
                }`}
              >
                {agendaSearchQuery?.trim() ? (
                  <AgendaSearchHighlight
                    text={locDisplayName}
                    query={agendaSearchQuery}
                  />
                ) : (
                  <LocacionNombreSpan
                    nombre={locName}
                    idLocacion={locId}
                    locacion={loc}
                  />
                )}
                {locCity ? (
                  <>
                    {" ("}
                    <AgendaSearchHighlight
                      text={locCity}
                      query={agendaSearchQuery}
                    />
                    )
                  </>
                ) : null}
              </span>
              {loc?.direccion ? (
                <a
                  href={getGoogleMapsUrl(loc)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={addressClassName}
                  onClick={(e) => e.stopPropagation()}
                >
                  <AgendaSearchHighlight
                    text={loc.direccion}
                    query={agendaSearchQuery}
                  />{" "}
                  ↗
                </a>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Hora + check: el tilde queda centrado bajo el texto de la hora (p. ej. 20:00). */
export function AgendaEventTimeCluster({
  horaInicio,
  horaFin,
  timeClassName,
  endClassName,
  showSelect,
  selected,
  onToggle,
  compact = false,
  checkIn = null,
}) {
  const select = showSelect ? (
    <AgendaEventSelectCheck
      checked={selected}
      onToggle={onToggle}
      compact={compact}
    />
  ) : null;

  if (checkIn) {
    return (
      <div className="inline-flex flex-col items-start font-mono">
        {checkIn}
        {select ? (
          <div className="w-[5ch] flex justify-center">{select}</div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col items-center font-mono">
      <span className={`text-sm font-bold leading-none tabular-nums ${timeClassName}`}>
        {horaInicio}
      </span>
      {horaFin ? (
        <span
          className={`mt-0.5 text-sm font-normal leading-none tabular-nums ${endClassName}`}
        >
          {horaFin}
        </span>
      ) : null}
      {select}
    </div>
  );
}

export function AgendaEventRowTrashButton({ onClick, compact = false }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(e);
      }}
      className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors"
      title="Mover a la papelera"
      aria-label="Mover a la papelera"
    >
      <IconTrash size={compact ? 14 : 16} />
    </button>
  );
}
