import React from "react";
import {
  IconAlertTriangle,
  IconCheck,
  IconExternalLink,
  IconFileText,
  IconLoader,
  IconPlay,
  IconPlus,
  IconX,
} from "../ui/Icons";
import { formatSecondsToTime } from "../../utils/time";
import {
  CICLO_NMA_MATERIAL_ESTADOS,
  CICLO_NMA_MAX_ENSAMBLES,
  cicloNmaComposerLabel,
  cicloNmaFuenteTexto,
  cicloNmaInstitucionLabel,
  cicloNmaNotasLegibles,
  cicloNmaOrganicoLabel,
  cicloNmaPlainTitle,
  normalizeCicloNmaInstitucion,
} from "../../utils/cicloCamaraNma";
import { workHasAudioLinks, workHasPlayableAudio } from "../../utils/repertoireAudioTracks";
import AudioLinksButton from "./AudioLinksButton";
import { cicloNmaHasScoreMaterial } from "./CicloNmaScoreModal";
import { RichTextPreview } from "./RepertoireWorkPickerModal";

/**
 * Grilla compartida por la fila y el encabezado (lg+). Columnas de ancho fijo:
 * obra (flexible) | duración | acciones (Play + Score + Seleccionar) | elegida por.
 */
export const CICLO_NMA_ROW_GRID =
  "lg:grid lg:grid-cols-[minmax(0,1fr)_3.5rem_16.75rem_12.5rem] lg:flex-nowrap lg:gap-x-3";
/** Acciones: Play (2rem) | Score / Sin material (7rem) | Seleccionar / Quitar / Completa (7rem). */
const ACTIONS_GRID = "grid shrink-0 grid-cols-[2rem_7rem_7rem] items-center gap-1.5";

/** Encabezado de columnas del catálogo (solo desktop; alineado con `CicloNmaCatalogRow`). */
export function CicloNmaCatalogHeader() {
  return (
    <div
      className={`hidden items-center border-b border-slate-100 bg-slate-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400 ${CICLO_NMA_ROW_GRID}`}
    >
      <span>Obra</span>
      <span className="text-right">Dur.</span>
      <span className="text-center">Acciones</span>
      <span>Elegida por</span>
    </div>
  );
}

/** Chips con los ensambles que ya eligieron la obra (siempre visibles para todos). */
export function CicloNmaOcupantesChips({ ocupantes = [], ownEnsembleId = null, compact = false }) {
  if (ocupantes.length === 0) {
    return <span className="text-[10px] italic text-slate-400">Sin elegir</span>;
  }
  return (
    <span
      className={`inline-flex items-center gap-1 ${compact ? "min-w-0 max-w-full" : ""} flex-wrap`}
    >
      {compact ? null : (
        <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
          Elegida por
        </span>
      )}
      {ocupantes.map((o) => {
        const own = ownEnsembleId != null && Number(o.id_ensamble) === Number(ownEnsembleId);
        return (
          <span
            key={o.id_ensamble}
            className={`rounded border px-1.5 py-0.5 text-[10px] font-bold leading-none ${
              compact ? "min-w-0 max-w-[6rem] truncate" : ""
            } ${
              own
                ? "border-indigo-300 bg-indigo-600 text-white"
                : "border-slate-200 bg-slate-100 text-slate-700"
            }`}
            title={own ? "Tu ensamble" : `Elegida por ${o.ensamble}`}
          >
            {o.ensamble}
          </span>
        );
      })}
    </span>
  );
}

/**
 * Fila del catálogo NMA. Botón de elección solo para el ensamble propio
 * (admin/curador pueden forzar un 3.er ensamble).
 */
function CicloNmaCatalogRow({
  item,
  ocupantes = [],
  ownEnsembleId = null,
  canAct = false,
  canForce = false,
  /** Admin/curador: ven además las notas internas de carga (en ámbar). Coordinadores: nunca. */
  showInternal = false,
  /** Mostrar las notas del catálogo bajo la obra. Coordinación: false (nunca). Solo Curaduría lo activa. */
  mostrarNotas = false,
  busy = false,
  noProgram = false,
  onToggle,
  onPlay,
  onScore,
}) {
  const obra = item.obra;
  const title = cicloNmaPlainTitle(obra?.titulo); // texto plano: tooltips / aria / fallback
  const composer = cicloNmaComposerLabel(obra);
  const own = ownEnsembleId != null && ocupantes.some((o) => Number(o.id_ensamble) === Number(ownEnsembleId));
  const full = ocupantes.length >= CICLO_NMA_MAX_ENSAMBLES;
  const duration = Number(obra?.duracion_segundos) || 0;
  const material = CICLO_NMA_MATERIAL_ESTADOS[item.materialEstado] || null;
  const hasAudio = workHasPlayableAudio(obra);
  const hasLinks = workHasAudioLinks(obra);
  const hasScore = cicloNmaHasScoreMaterial(obra);
  const instituciones = [...new Set((item.instituciones || []).map(normalizeCicloNmaInstitucion))];

  const {
    texto: notasTexto,
    textoInterno: notasInternas,
    aproximada: duracionAproximada,
  } = cicloNmaNotasLegibles(item.notas);

  const durationNode =
    duration > 0 ? (
      <span
        className="whitespace-nowrap font-mono text-[11px] tabular-nums text-slate-500"
        title={duracionAproximada ? "Duración aproximada" : undefined}
      >
        {duracionAproximada ? "≈ " : ""}
        {formatSecondsToTime(duration)}
      </span>
    ) : (
      <span
        className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800"
        title="Sin duración cargada"
      >
        sin dur.
      </span>
    );

  let action;
  if (own) {
    action = {
      label: "Quitar",
      icon: <IconX size={12} />,
      cls: "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100",
      disabled: !canAct,
      force: false,
      title: canAct ? "Quitar de la selección de tu ensamble" : "Solo el coordinador de este ensamble puede quitarla",
    };
  } else if (full) {
    action =
      canForce && canAct
        ? {
            label: "Forzar",
            icon: <IconAlertTriangle size={12} />,
            cls: "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100",
            disabled: false,
            force: true,
            title: "Curaduría: agregar como 3.er ensamble (excepción)",
          }
        : {
            label: "Completa",
            icon: <IconCheck size={12} />,
            cls: "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed",
            disabled: true,
            force: false,
            title: "Esta obra ya fue elegida por 2 ensambles",
          };
  } else {
    action = {
      label: "Seleccionar",
      icon: <IconPlus size={12} />,
      cls: "border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700",
      disabled: !canAct,
      force: false,
      title: canAct ? "Agregar a la selección de tu ensamble" : "Solo el coordinador de este ensamble puede elegir",
    };
  }
  if (noProgram) action = { ...action, disabled: true, title: "Este ensamble no tiene programa Ciclo de Cámara II" };

  return (
    <div
      className={`flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-slate-100 px-3 py-2.5 ${CICLO_NMA_ROW_GRID} ${
        own ? "bg-indigo-50/60" : ""
      }`}
    >
      <div className="w-full min-w-0 lg:w-auto">
        <div className="flex items-start gap-x-2">
          {/* Mismo renderer que RepertoireManager: HTML interpretado y saltos de línea respetados. */}
          <div className="min-w-0 flex-1" title={title}>
            {title ? (
              <RichTextPreview
                content={obra?.titulo}
                className="line-clamp-6 break-words text-sm font-bold text-slate-800"
              />
            ) : (
              <span className="text-sm font-bold text-slate-800">{`Obra ${item.idObra}`}</span>
            )}
          </div>
          {/* Móvil: la duración va inline; en desktop tiene su propia columna. */}
          <span className="shrink-0 pt-0.5 lg:hidden">{durationNode}</span>
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
          {composer ? <span className="font-medium text-slate-600">{composer}</span> : null}
          {item.organicos.map((o) => (
            <span
              key={o}
              className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-600"
            >
              {cicloNmaOrganicoLabel(o)}
            </span>
          ))}
          {instituciones.map((inst) => (
            <span
              key={inst}
              className="rounded border border-teal-200 bg-teal-50 px-1.5 py-0.5 text-[9px] font-bold text-teal-800"
              title={cicloNmaInstitucionLabel(inst)}
            >
              {inst}
            </span>
          ))}
          {material && item.materialEstado !== "completo" ? (
            <span
              className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800"
              title={mostrarNotas && notasTexto ? notasTexto : material.label}
            >
              {material.short}
            </span>
          ) : null}
        </div>
        {mostrarNotas && notasTexto ? (
          <p
            className="mt-0.5 line-clamp-2 break-words text-[10px] italic leading-snug text-slate-400"
            title={notasTexto}
          >
            {notasTexto}
          </p>
        ) : null}
        {mostrarNotas && showInternal && notasInternas ? (
          <p
            className="mt-0.5 line-clamp-2 break-words text-[10px] leading-snug text-amber-700"
            title={`Nota interna (solo admin/curaduría): ${notasInternas}`}
          >
            <span className="font-bold">Interno:</span> {notasInternas}
          </p>
        ) : null}
        <p className="sr-only">{cicloNmaFuenteTexto(item.instituciones)}</p>
      </div>

      <div className="hidden text-right lg:block">{durationNode}</div>

      <div className={`ml-auto lg:ml-0 ${ACTIONS_GRID}`}>
        {!hasAudio && hasLinks ? (
          /* Sin audio reproducible en el player (Drive/YouTube) pero con links (SoundCloud, Spotify, listas…): abrir en pestaña / menú. */
          <AudioLinksButton
            links={obra?.link_youtube}
            title="Escuchar (abre link externo)"
            ariaLabel="Escuchar"
            className="inline-flex h-8 w-full items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <IconExternalLink size={14} />
          </AudioLinksButton>
        ) : (
          <button
            type="button"
            onClick={() => onPlay?.(item)}
            disabled={!hasAudio}
            title={hasAudio ? "Escuchar" : "Sin audio"}
            aria-label="Escuchar"
            className="inline-flex h-8 w-full items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <IconPlay size={14} />
          </button>
        )}
        <button
          type="button"
          onClick={() => onScore?.(item)}
          title={hasScore ? "Ver score y partes" : "Sin material"}
          aria-label="Ver score"
          className={`inline-flex h-8 w-full min-w-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2 text-[11px] font-bold ${
            hasScore
              ? "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              : "border-slate-200 bg-slate-50 text-slate-400"
          }`}
        >
          <IconFileText size={14} className="shrink-0" />
          <span className="truncate">{hasScore ? "Score" : "Sin material"}</span>
        </button>
        <button
          type="button"
          onClick={() => onToggle?.(item, { seleccionar: !own, forzar: action.force })}
          disabled={action.disabled || busy}
          title={action.title}
          className={`inline-flex h-8 w-full min-w-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2 text-[11px] font-bold transition-colors disabled:opacity-60 ${action.cls}`}
        >
          <span className="shrink-0">{busy ? <IconLoader size={12} /> : action.icon}</span>
          <span className="truncate">{action.label}</span>
        </button>
      </div>

      <div className="flex w-full min-w-0 flex-wrap items-center gap-x-2 gap-y-1 border-t border-slate-100 pt-2 lg:w-auto lg:flex-col lg:items-start lg:border-t-0 lg:pt-0">
        <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400 lg:hidden">Elegida por</span>
        <CicloNmaOcupantesChips compact ocupantes={ocupantes} ownEnsembleId={ownEnsembleId} />
        <span
          className={`inline-flex w-fit items-center whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-bold ${
            full
              ? "bg-rose-100 text-rose-700"
              : ocupantes.length === 1
                ? "bg-amber-100 text-amber-800"
                : "bg-emerald-100 text-emerald-700"
          }`}
        >
          {full ? `Completa ${ocupantes.length}/${CICLO_NMA_MAX_ENSAMBLES}` : `${ocupantes.length}/${CICLO_NMA_MAX_ENSAMBLES}`}
        </span>
      </div>
    </div>
  );
}

export default React.memo(CicloNmaCatalogRow);
