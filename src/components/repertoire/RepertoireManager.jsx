import React, { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  useDroppable,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  IconMusic,
  IconPlus,
  IconTrash,
  IconSearch,
  IconLoader,
  IconCheck,
  IconX,
  IconLink,
  IconChevronDown,
  IconChevronUp,
  IconAlertCircle,
  IconEdit,
  IconYoutube,
  IconDrive,
  IconEye,
  IconEyeOff,
  IconSettings,
  IconFilter,
  IconGripVertical,
  IconCopy,
  IconRefresh,
  IconViolin,
  IconPlay,
} from "../ui/Icons";
import MultiSelectDropdown from "../ui/MultiSelectDropdown";
import GiraGrupoChips from "../giras/GiraGrupoChips";
import {
  GIRA_GRUPO_DEFAULT_COLORS,
  fetchGiraGrupos,
  repertorioGrupoIdsFromBlock,
  repertorioGruposMetaFromBlock,
  setRepertorioGrupos,
  filterRosterForRepertorioBlock,
} from "../../services/giraGruposService";
import {
  normalizeRepertorioBlockOrden,
  seatingItemMatrixPosition,
  deleteRepertoireBlockWithDrive,
} from "../../services/giraService";
import { formatSecondsToTime, inputToSeconds } from "../../utils/time";
import { touchOrganicoConvocado } from "../../services/organicoConvocadoService";
import {
  calculateInstrumentation,
  calculateTotalDuration,
  calculateNetDuration,
  effectiveRepertorioObraDurationSeconds,
  hasRepertorioObraDurationOverride,
  mapRepertorioObrasToInstrumentationWorks,
} from "../../utils/instrumentation";
import {
  getObraEstadoMobileCardStyles,
  getObraEstadoProgramRowClass,
  getObraEstadoTitleTag,
} from "../../utils/obraEstadoStyles";
import { useDebouncedCallback } from "../../hooks/useDebouncedCallback";
import CommentsManager from "../comments/CommentsManager";
import CommentButton from "../comments/CommentButton";
import { useAuth } from "../../context/AuthContext";
import { stampRosterActor } from "../../utils/giraUtils";
import { filterAndRankMultiTokenSearch } from "../../utils/sanitize";
import WorkForm, { WysiwygEditor } from "../../views/Repertoire/WorkForm";
import RepertoireWorkPickerModal from "./RepertoireWorkPickerModal";
import AudioLinksButton from "./AudioLinksButton";
import ObraEnProgramasChip from "./ObraEnProgramasChip";
import SinScoreTag from "./SinScoreTag";
import WorkProgramHistoryModal from "./WorkProgramHistoryModal";
import { fetchObraProgramPresence } from "../../services/obraProgramHistoryService";
import { obraHasScoreRow } from "../../utils/obraScorePresence";
import ConcertoFragmentoBloque from "./ConcertoFragmentoBloque";
import { fetchConcertoPorRepertorio } from "../../utils/concertoCompeticion";
import {
  seatingApellidoInicial,
  seatingApellidoNombre,
} from "../../utils/integranteDisplayName";
import { dedupeSeatingStringItems } from "../../utils/seatingStringItemsDedupe";
import { fetchCuerdasDispositionGroups } from "../../utils/seatingCuerdasConfig";
import {
  isRepertorioPlaceholder,
  filterRepertorioObraRowsForDisplay,
  effectiveRepertorioObraTitle,
  hasRepertorioObraTitleOverride,
  normalizeRepertorioProgramTitle,
  stripRepertorioTitleHtml,
} from "../../utils/repertorioRowDisplay";
import { workHasPlayableAudio } from "../../utils/repertoireAudioTracks";
import OrganicoVientosAddField from "./OrganicoVientosAddField";
import InstrumentationBadges from "../instrumentation/InstrumentationBadges";
import {
  RepertorioPlaceholderMobileCard,
  RepertorioPlaceholderDesktopCells,
} from "./RepertorioPlaceholderRows";
import RepertorioPlaceholderManageModal from "./RepertorioPlaceholderManageModal";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";
const ModalPortal = ({ children, onClose = null, closeOnBackdrop = false }) => {
  useEffect(() => {
    if (!onClose) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onMouseDown={(event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) onClose?.();
      }}
    >
      {children}
    </div>,
    document.body,
  );
};

const normalizeSearchText = (value) =>
  String(value || "")
    .replace(/<[^>]*>?/gm, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const sanitizePreviewHtml = (content) => {
  let html = String(content || "");
  if (!html) return "";
  // El editor suele dejar tags inline vacíos dentro de bloques vacíos
  // (p.ej. <div><i>\n</i></div>), que también agregan altura.
  const EMPTY_INLINE_TAG_RE =
    /<(?:span|i|em|strong|b|u|small|font)[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/(?:span|i|em|strong|b|u|small|font)>/gi;
  let prev = "";
  while (prev !== html) {
    prev = html;
    html = html.replace(EMPTY_INLINE_TAG_RE, "");
  }
  // Luego removemos bloques vacíos al final (<div><br></div>, <p>&nbsp;</p>, etc.),
  // incluso con atributos (<div style="...">).
  html = html.replace(
    /(?:\s*<(?:div|p)[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/(?:div|p)>)+\s*$/gi,
    "",
  );
  // También cortamos <br> sueltos al final.
  html = html.replace(/(?:\s|&nbsp;|<br\s*\/?>)+$/gi, "");
  return html.trim();
};

function secondsToMmSsDurationInput(totalSeconds) {
  if (totalSeconds == null || !Number.isFinite(Number(totalSeconds))) return "";
  const n = Math.max(0, Math.floor(Number(totalSeconds)));
  const m = Math.floor(n / 60);
  const s = n % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** Celda Dur.repertorio: sin "0:00" si no hay duración (catálogo ni override > 0). */
function formatRepertorioDuracionVisible(seconds) {
  const n = Number(seconds);
  if (!Number.isFinite(n) || n <= 0) return "";
  return formatSecondsToTime(n);
}

function isBlockInDefinitionMode(rep) {
  return (
    !!rep?.en_definicion ||
    (rep?.repertorio_obras || []).some((o) => o.en_definicion)
  );
}

/** Etiqueta de curaduría para músicos (Propuesto → "En definición"). */
function getCuraduriaDisplayLabel(estadoCuraduria, { forMusician = false } = {}) {
  const estado = estadoCuraduria || "Propuesto";
  if (forMusician && estado === "Propuesto") return "En definición";
  if (forMusician && estado === "Aceptado") return "Confirmada";
  return estado;
}

function isWorkPendingCuraduria(item) {
  const estado = item.estado_curaduria || "Propuesto";
  return estado === "Propuesto";
}

/** Duración por programa: cursiva si hay override; escritorio = IconEdit al hover; móvil = IconEdit junto al tiempo; al editar, IconRefresh restaura catálogo. */
function RepertorioProgramDurationCell({ item, isEditor, updateWorkDetail, compact }) {
  const effective = effectiveRepertorioObraDurationSeconds(item);
  const hasOv = hasRepertorioObraDurationOverride(item);
  const catalogSeconds = item.obras?.duracion_segundos ?? 0;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    if (!editing) {
      setDraft(hasOv ? secondsToMmSsDurationInput(item.duracion_segundos_concierto) : "");
    }
  }, [item.id, item.duracion_segundos_concierto, editing, hasOv]);

  const revertCatalog = () => {
    updateWorkDetail(item.id, "duracion_segundos_concierto", null);
    setDraft("");
    setEditing(false);
  };

  const persistDraftAndClose = (raw) => {
    const t = String(raw ?? "").trim();
    if (!t) {
      if (hasRepertorioObraDurationOverride(item)) {
        updateWorkDetail(item.id, "duracion_segundos_concierto", null);
      }
    } else {
      updateWorkDetail(item.id, "duracion_segundos_concierto", inputToSeconds(t));
    }
    setEditing(false);
  };

  const catalogTitle = hasOv
    ? `Duración en catálogo: ${formatRepertorioDuracionVisible(catalogSeconds) || "—"}`
    : undefined;
  const spanItalic = hasOv ? "italic text-indigo-900 font-semibold" : "";

  if (!isEditor) {
    return (
      <span
        className={`font-mono tabular-nums text-[10px] text-slate-600 ${spanItalic}`}
        title={catalogTitle}
      >
        {formatRepertorioDuracionVisible(effective)}
      </span>
    );
  }

  if (compact) {
    return (
      <div className="flex flex-col items-end gap-0.5 min-w-0">
        <div className="flex items-center gap-0.5 shrink-0">
          <span
            className={`font-mono tabular-nums text-[10px] text-slate-600 ${spanItalic}`}
            title={catalogTitle}
          >
            {formatRepertorioDuracionVisible(effective)}
          </span>
          <button
            type="button"
            className="p-0.5 rounded text-slate-400 hover:text-fixed-indigo-600 shrink-0"
            title={editing ? "Guardar y cerrar" : "Editar duración solo este programa"}
            aria-label={editing ? "Guardar duración" : "Editar duración del programa"}
            onClick={() => {
              if (editing) persistDraftAndClose(draft);
              else {
                setDraft(hasOv ? secondsToMmSsDurationInput(item.duracion_segundos_concierto) : "");
                setEditing(true);
              }
            }}
          >
            <IconEdit size={11} />
          </button>
        </div>
        {editing && (
          <div className="flex items-center gap-1 justify-end w-full">
            <input
              type="text"
              className="w-[4.25rem] text-[9px] px-1 py-0.5 rounded border border-slate-200 font-mono"
              placeholder="mm:ss"
              title="Minutos (ej. 8) o mm:ss. Vacío = catálogo."
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={() => persistDraftAndClose(draft)}
              autoFocus
            />
            <button
              type="button"
              className="p-0.5 rounded text-slate-500 hover:text-emerald-600 shrink-0"
              title="Volver a la duración del catálogo"
              aria-label="Restaurar duración original"
              onMouseDown={(e) => e.preventDefault()}
              onClick={revertCatalog}
            >
              <IconRefresh size={12} />
            </button>
          </div>
        )}
      </div>
    );
  }

  if (editing) {
    return (
      <div className="flex flex-col items-center gap-1 py-0.5 w-full min-w-0 px-0.5">
        <div className="flex items-center justify-center gap-1 w-full">
          <input
            type="text"
            className="flex-1 min-w-0 max-w-[5rem] text-[10px] px-1 py-0.5 rounded border border-slate-200 font-mono text-center"
            placeholder="mm:ss"
            title="Minutos o mm:ss; vacío = obra."
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={() => persistDraftAndClose(draft)}
            autoFocus
          />
          <button
            type="button"
            className="p-0.5 rounded text-slate-500 hover:text-emerald-600 shrink-0"
            title="Volver a la duración del catálogo"
            aria-label="Restaurar duración original"
            onMouseDown={(e) => e.preventDefault()}
            onClick={revertCatalog}
          >
            <IconRefresh size={14} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="group relative flex items-center justify-center min-h-[2rem] px-6">
      <span
        className={`font-mono tabular-nums text-[10px] text-slate-600 ${spanItalic}`}
        title={catalogTitle}
      >
        {formatRepertorioDuracionVisible(effective)}
      </span>
      <button
        type="button"
        className="absolute right-0 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-fixed-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"
        title="Editar duración solo para este programa"
        aria-label="Editar duración del programa"
        onClick={() => {
          setDraft(hasOv ? secondsToMmSsDurationInput(item.duracion_segundos_concierto) : "");
          setEditing(true);
        }}
      >
        <IconEdit size={14} />
      </button>
    </div>
  );
}

/** Título por programa en HTML (negrita, cursiva, listas). No escribe obras.titulo. */
function RepertorioProgramTitleControl({
  item,
  isEditor,
  updateWorkDetail,
  variant = "inline",
  compact = false,
}) {
  const hasOv = hasRepertorioObraTitleOverride(item);
  const catalogHtml = item.obras?.titulo || "";
  const catalogPlain = stripRepertorioTitleHtml(catalogHtml);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const draftRef = useRef("");
  const skipBlurPersist = useRef(false);

  const setDraftHtml = (html) => {
    draftRef.current = html;
    setDraft(html);
  };

  useEffect(() => {
    if (!editing) {
      const next = hasOv ? String(item.titulo_concierto || "") : "";
      setDraftHtml(next);
    }
  }, [item.id, item.titulo_concierto, editing, hasOv]);

  const revertCatalog = () => {
    skipBlurPersist.current = true;
    updateWorkDetail(item.id, "titulo_concierto", null);
    setDraftHtml("");
    setEditing(false);
  };

  const persistDraftAndClose = (raw) => {
    if (skipBlurPersist.current) {
      skipBlurPersist.current = false;
      setEditing(false);
      return;
    }
    const normalized = normalizeRepertorioProgramTitle(raw, catalogHtml);
    const current = hasOv ? String(item.titulo_concierto || "").trim() : null;
    if (normalized !== current) {
      updateWorkDetail(item.id, "titulo_concierto", normalized);
    }
    setEditing(false);
  };

  const catalogTitle = hasOv
    ? `Título en catálogo: ${catalogPlain || "—"}`
    : undefined;

  const display = hasOv ? (
    <div
      className="min-w-0 border-l-2 border-indigo-300 pl-1 text-indigo-950 [&_ul]:list-disc [&_ul]:pl-4"
      title={catalogTitle}
    >
      <RichTextPreview content={effectiveRepertorioObraTitle(item)} />
    </div>
  ) : variant === "multiline" ? (
    <MultiLineTitle content={catalogHtml} />
  ) : (
    <RichTextPreview content={catalogHtml} />
  );

  if (!isEditor) return display;

  if (editing) {
    return (
      <div
        className="flex items-start gap-1 min-w-0 w-full max-w-md"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            skipBlurPersist.current = true;
            const next = hasOv ? String(item.titulo_concierto || "") : "";
            setDraftHtml(next);
            setEditing(false);
          }
        }}
      >
        <div className="flex-1 min-w-[10rem]" title="Solo este programa y su difusión. No modifica la obra.">
          <WysiwygEditor
            compact
            value={draft}
            onChange={setDraftHtml}
            onBlur={() => persistDraftAndClose(draftRef.current)}
            placeholder={catalogPlain || "Título en este programa"}
          />
        </div>
        <button
          type="button"
          className="p-0.5 rounded text-slate-500 hover:text-emerald-600 shrink-0 mt-1"
          title="Volver al título del catálogo"
          aria-label="Restaurar título original"
          onMouseDown={(e) => e.preventDefault()}
          onClick={revertCatalog}
        >
          <IconRefresh size={compact ? 12 : 14} />
        </button>
      </div>
    );
  }

  return (
    <div className="group/title inline-flex items-start gap-1 min-w-0 max-w-full">
      <div className="min-w-0">{display}</div>
      <button
        type="button"
        className={`p-0.5 rounded text-slate-400 hover:text-fixed-indigo-600 shrink-0 ${
          compact ? "" : "opacity-0 group-hover/title:opacity-100 transition-opacity"
        }`}
        title="Editar título con formato, solo para este programa"
        aria-label="Editar título del programa"
        onClick={() => {
          const next = hasOv ? String(item.titulo_concierto || "") : catalogHtml;
          setDraftHtml(next);
          setEditing(true);
        }}
      >
        <IconEdit size={compact ? 11 : 14} />
      </button>
    </div>
  );
}

// --- RENDERER DE TEXTO RICO ---
const RichTextPreview = ({ content, className = "" }) => {
  const sanitized = sanitizePreviewHtml(content);
  if (!sanitized) return null;
  return (
    <div
      className={`whitespace-pre-wrap [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4 [&_li]:ml-1 leading-tight ${className}`}
      dangerouslySetInnerHTML={{ __html: sanitized }}
    />
  );
};
// --- NUEVO: RENDERER DE TÍTULO INTELIGENTE (MULTI-LÍNEA) ---
const MultiLineTitle = ({ content }) => {
  if (!content) return null;

  // Limpieza básica
  let clean = content.replace(/^<p>|<\/p>$/g, "");

  // Separar por saltos de línea (html o texto)
  const rawParts = clean.split(/<br\s*\/?>|<\/div><div>|\n/i);
  const parts = rawParts
    .map((p) => p.replace(/<div>|<\/div>/g, ""))
    .filter((p) => p.trim() !== "");

  if (parts.length === 0) return null;

  return (
    <div className="flex flex-col text-slate-800">
      {/* Primera línea: Tamaño normal y Negrita */}
      <div
        className="text-[15px] font-bold leading-tight"
        dangerouslySetInnerHTML={{ __html: parts[0] }}
      />

      {/* Líneas subsiguientes: Más pequeñas y tenues */}
      {parts.length > 1 && (
        <div className="mt-0.5 text-[11px] font-medium opacity-60 leading-tight">
          {parts.slice(1).map((line, idx) => (
            <div key={idx} dangerouslySetInnerHTML={{ __html: line }} />
          ))}
        </div>
      )}
    </div>
  );
};

const NOTAS_STICKY_PANEL_CLASS =
  "bg-yellow-50 border border-yellow-100 text-yellow-900 rounded-lg shadow-[2px_3px_10px_rgba(234,179,8,0.22)] relative leading-tight rotate-[0.15deg]";

/** Notas por programa: stick-it en escritorio; estado local + guardado en blur (evita perder foco). */
function NotasProgramaStickyCell({ item, isEditor, updateWorkDetail, shrinkWhenEmpty = false }) {
  const editingRef = useRef(false);
  const [draft, setDraft] = useState(() => item.notas_especificas ?? "");
  const [notesFocused, setNotesFocused] = useState(false);

  useEffect(() => {
    if (!editingRef.current) {
      setDraft(item.notas_especificas ?? "");
    }
  }, [item.id, item.notas_especificas]);

  const stickyWrap = (inner) => (
    <div
      className={`${NOTAS_STICKY_PANEL_CLASS} ${shrinkWhenEmpty ? "px-2 py-1" : "p-2"}`}
    >
      <IconAlertCircle
        size={10}
        className={`absolute left-1.5 text-amber-500/75 pointer-events-none ${shrinkWhenEmpty ? "top-1.5" : "top-2"}`}
      />
      <div className="min-w-0 pl-3">{inner}</div>
    </div>
  );

  if (isEditor) {
    const showPostIt = draft.trim().length > 0 || notesFocused;
    const collapsedEmpty = shrinkWhenEmpty && !showPostIt;
    const textarea = (
      <textarea
        rows={collapsedEmpty ? 1 : shrinkWhenEmpty && showPostIt ? 1 : 3}
        spellCheck
        className={
          collapsedEmpty
            ? "w-full min-h-0 max-h-[1.35rem] resize-none overflow-hidden bg-transparent border-0 p-0 text-[10px] outline-none focus:ring-0 leading-snug text-slate-700 placeholder:text-slate-400"
            : showPostIt
              ? shrinkWhenEmpty
                ? "w-full min-h-[1.35rem] max-h-[6.5rem] resize-y overflow-y-auto bg-transparent border-0 p-0 text-[10px] outline-none focus:ring-0 leading-snug text-yellow-950 placeholder:text-amber-800/40 [field-sizing:content]"
                : "w-full min-h-[2.75rem] resize-y bg-transparent border-0 p-0 text-[10px] outline-none focus:ring-0 leading-snug text-yellow-950 placeholder:text-amber-800/40"
              : "w-full min-h-[2.75rem] resize-y bg-transparent border-0 p-0 text-[10px] outline-none focus:ring-0 leading-snug text-slate-700 placeholder:text-slate-400"
        }
        placeholder="Observaciones..."
        value={draft}
        onFocus={() => {
          editingRef.current = true;
          setNotesFocused(true);
        }}
        onBlur={() => {
          editingRef.current = false;
          setNotesFocused(false);
          const prev = item.notas_especificas ?? "";
          if (draft !== prev) {
            updateWorkDetail(item.id, "notas_especificas", draft);
          }
        }}
        onChange={(e) => setDraft(e.target.value)}
      />
    );

    return (
      <div
        className={`min-w-0 max-w-full ${collapsedEmpty || (shrinkWhenEmpty && showPostIt) ? "px-1 py-0" : "p-1"}`}
      >
        {showPostIt ? (
          stickyWrap(textarea)
        ) : (
          <div
            className={`rounded-lg border border-dashed border-slate-200 bg-white shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)] ${collapsedEmpty ? "px-1.5 py-0.5" : "p-2"}`}
          >
            {textarea}
          </div>
        )}
      </div>
    );
  }

  if (!item.notas_especificas?.trim()) {
    return (
      <span
        className={`block text-[10px] text-slate-300 italic text-center ${shrinkWhenEmpty ? "px-1 py-0" : "p-2"}`}
      >
        —
      </span>
    );
  }

  return (
    <div className={`min-w-0 ${shrinkWhenEmpty ? "px-1 py-0" : "p-1"}`}>
      {stickyWrap(
        <div
          className={`text-[10px] text-yellow-950 [&_*]:text-inherit [&_a]:underline ${shrinkWhenEmpty ? "max-h-[6.5rem] overflow-y-auto pr-0.5" : ""}`}
        >
          <RichTextPreview content={item.notas_especificas} />
        </div>,
      )}
    </div>
  );
}

// --- COMPONENTE INTERNO: SELECTOR DE SOLISTA ---
const SoloistSelect = ({ currentId, musicians, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapperRef = useRef(null);
  const selectedMusician = musicians.find((m) => m.id === currentId);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = filterAndRankMultiTokenSearch(
    musicians,
    (m) => [
      m.apellido,
      m.nombre,
      m.apellido_preferencia,
      m.nombre_preferencia,
      seatingApellidoNombre(m),
    ],
    search,
  );

  return (
    <div className="relative w-full" ref={wrapperRef}>
      {!isOpen ? (
        <div
          onClick={() => setIsOpen(true)}
          className="w-full text-[10px] text-slate-700 truncate cursor-pointer hover:bg-fixed-indigo-50 p-1 rounded border border-transparent hover:border-fixed-indigo-100 min-h-[24px] flex items-center"
        >
          {selectedMusician ? (
            <span className="font-bold text-fixed-indigo-700">
              {seatingApellidoNombre(selectedMusician)}
            </span>
          ) : (
            <span className="text-slate-400 italic">- Seleccionar -</span>
          )}
        </div>
      ) : (
        <div className="absolute top-0 left-0 w-64 bg-white border border-fixed-indigo-200 shadow-xl rounded z-50 animate-in zoom-in-95 duration-100">
          <input
            type="text"
            autoFocus
            placeholder="Buscar apellido..."
            className="w-full p-2 text-xs border-b border-slate-100 outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="max-h-48 overflow-y-auto">
            <div
              onClick={() => {
                onChange(null);
                setIsOpen(false);
              }}
              className="p-2 text-xs text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer border-b border-slate-50 italic"
            >
              - Quitar Solista -
            </div>
            {filtered.map((m) => (
              <div
                key={m.id}
                onClick={() => {
                  onChange(m.id);
                  setIsOpen(false);
                }}
                className={`p-2 text-xs cursor-pointer hover:bg-fixed-indigo-50 flex justify-between ${
                  currentId === m.id
                    ? "bg-fixed-indigo-50 font-bold text-fixed-indigo-700"
                    : "text-slate-600"
                }`}
              >
                <span>
                  {seatingApellidoNombre(m)}
                </span>
                <span className="text-[9px] text-slate-400 ml-2 truncate max-w-[80px]">
                  {m.instrumentos?.instrumento}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};


const getWorkComposerFromRelations = (work) => {
  const rels = work?.obras_compositores || [];
  const compRel = rels.find((r) => r.rol === "compositor") || rels[0];
  const c = compRel?.compositores;
  if (!c) return null;
  return { id: c.id, apellido: c.apellido, nombre: c.nombre };
};

function QuickWorkRow({
  rep,
  definitionMode,
  isEditor,
  user,
  supabase,
  addWorkToBlock,
  fetchFullRepertoire,
  setQuickEntryFollowup,
}) {
  const MIN_SEARCH_LEN = 2;
  const MIN_TITLE_SEARCH_LEN = 4;
  const [composerInput, setComposerInput] = useState("");
  const [composerOptions, setComposerOptions] = useState([]);
  const [activeComposerIndex, setActiveComposerIndex] = useState(-1);
  const [selectedComposer, setSelectedComposer] = useState(null);
  const [showComposerDropdown, setShowComposerDropdown] = useState(false);
  const [searchingComposer, setSearchingComposer] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [instrumentacion, setInstrumentacion] = useState("");
  const [duracion, setDuracion] = useState("");
  const [saving, setSaving] = useState(false);
  const [isNewWorkForComposer, setIsNewWorkForComposer] = useState(false);
  const [workOptions, setWorkOptions] = useState([]);
  const [programPresenceById, setProgramPresenceById] = useState(() => new Map());
  const [historyWork, setHistoryWork] = useState(null);
  const [activeWorkIndex, setActiveWorkIndex] = useState(-1);
  const [showWorkDropdown, setShowWorkDropdown] = useState(false);
  const [searchingWork, setSearchingWork] = useState(false);
  const [selectedWork, setSelectedWork] = useState(null);
  const composerInputRef = useRef(null);
  const workInputRef = useRef(null);
  const [composerDropdownPos, setComposerDropdownPos] = useState(null);
  const [workDropdownPos, setWorkDropdownPos] = useState(null);
  const [arrangerInput, setArrangerInput] = useState("");
  const [arrangerOptions, setArrangerOptions] = useState([]);
  const [activeArrangerIndex, setActiveArrangerIndex] = useState(-1);
  const [selectedArranger, setSelectedArranger] = useState(null);
  const [showArrangerDropdown, setShowArrangerDropdown] = useState(false);
  const [searchingArranger, setSearchingArranger] = useState(false);
  const arrangerInputRef = useRef(null);
  const [arrangerDropdownPos, setArrangerDropdownPos] = useState(null);
  const getDropdownPosition = (inputRef, minWidth = 260) => {
    if (!inputRef?.current) return null;
    const rect = inputRef.current.getBoundingClientRect();
    const margin = 8;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const width = Math.min(
      Math.max(rect.width, minWidth),
      Math.max(180, viewportWidth - margin * 2),
    );
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;
    /** Preferir debajo del campo; solo arriba si abajo no entra una lista mínima y hay hueco claro arriba. */
    const minBelowPx = 100;
    const placeAbove =
      spaceBelow < minBelowPx &&
      spaceAbove >= minBelowPx + 32 &&
      spaceAbove > spaceBelow + 16;
    const maxHeight = Math.max(
      100,
      placeAbove ? spaceAbove - margin - 8 : spaceBelow - margin - 8,
    );
    let left = rect.left;
    if (left + width > viewportWidth - margin) left = viewportWidth - margin - width;
    if (left < margin) left = margin;
    if (placeAbove) {
      return {
        left,
        width,
        maxHeight,
        bottom: viewportHeight - rect.top + 4,
      };
    }
    return {
      left,
      width,
      maxHeight,
      top: rect.bottom + 4,
    };
  };

  const debouncedSearchComposer = useDebouncedCallback(
    async (query) => {
      const trimmed = query.trim();
      if (trimmed.length < 2) {
        setComposerOptions([]);
        setSearchingComposer(false);
        setShowComposerDropdown(false);
        return;
      }

      let apellido = trimmed;
      let nombre = "";
      if (trimmed.includes(",")) {
        const parts = trimmed.split(",");
        apellido = parts[0].trim();
        nombre = parts[1]?.trim() || "";
      }

      try {
        let q = supabase
          .from("compositores")
          .select("id, apellido, nombre")
          .order("apellido")
          .limit(8);
        if (apellido) q = q.ilike("apellido", `${apellido}%`);
        if (nombre) q = q.ilike("nombre", `${nombre}%`);
        const { data, error } = await q;
        if (error) {
          console.error("Error buscando compositores:", error);
          setComposerOptions([]);
        } else {
          setComposerOptions(data || []);
        }
      } catch (e) {
        console.error("Error buscando compositores:", e);
        setComposerOptions([]);
      } finally {
        setSearchingComposer(false);
        setShowComposerDropdown(true);
      }
    },
    300,
  );

  const debouncedSearchArranger = useDebouncedCallback(
    async (query) => {
      const trimmed = query.trim();
      if (trimmed.length < 2) {
        setArrangerOptions([]);
        setSearchingArranger(false);
        setShowArrangerDropdown(false);
        return;
      }

      let apellido = trimmed;
      let nombre = "";
      if (trimmed.includes(",")) {
        const parts = trimmed.split(",");
        apellido = parts[0].trim();
        nombre = parts[1]?.trim() || "";
      }

      try {
        let q = supabase
          .from("compositores")
          .select("id, apellido, nombre")
          .order("apellido")
          .limit(8);
        if (apellido) q = q.ilike("apellido", `${apellido}%`);
        if (nombre) q = q.ilike("nombre", `${nombre}%`);
        const { data, error } = await q;
        if (error) {
          console.error("Error buscando arregladores:", error);
          setArrangerOptions([]);
        } else {
          setArrangerOptions(data || []);
        }
      } catch (e) {
        console.error("Error buscando arregladores:", e);
        setArrangerOptions([]);
      } finally {
        setSearchingArranger(false);
        setShowArrangerDropdown(true);
      }
    },
    300,
  );

  const applyComposerFromWork = (work) => {
    const comp = getWorkComposerFromRelations(work);
    if (!comp?.id) return;
    setSelectedComposer(comp);
    setComposerInput(`${comp.apellido}${comp.nombre ? `, ${comp.nombre}` : ""}`);
  };

  const debouncedSearchWorks = useDebouncedCallback(
    async (composerId, rawTitle) => {
      const clean = (rawTitle || "").trim();
      if (!composerId && clean.length < MIN_TITLE_SEARCH_LEN) {
        setWorkOptions([]);
        setIsNewWorkForComposer(false);
        setSearchingWork(false);
        setShowWorkDropdown(false);
        return;
      }
      try {
        let query;
        if (composerId) {
          query = supabase
            .from("obras")
            .select(
              "id, titulo, duracion_segundos, instrumentacion, link_drive, link_youtube, observaciones, obras_compositores!inner(id_compositor, rol, compositores(id, apellido, nombre))",
            )
            .eq("obras_compositores.id_compositor", composerId)
            .eq("obras_compositores.rol", "compositor")
            .order("titulo")
            .limit(20);
          if (clean.length >= MIN_SEARCH_LEN) {
            query = query.ilike("titulo", `%${clean}%`);
          }
        } else {
          query = supabase
            .from("obras")
            .select(
              "id, titulo, duracion_segundos, instrumentacion, link_drive, link_youtube, observaciones, obras_compositores(rol, compositores(id, apellido, nombre))",
            )
            .ilike("titulo", `%${clean}%`)
            .order("titulo")
            .limit(20);
        }

        const { data, error } = await query;
        if (error) {
          console.warn("Error buscando obras del compositor:", error);
          setWorkOptions([]);
          setIsNewWorkForComposer(false);
          return;
        }
        const list = data || [];
        setWorkOptions(list);
        setIsNewWorkForComposer(!(list.length > 0 && clean.length >= 3));
        setShowWorkDropdown(true);
        const presenceIds = list.map((w) => w.id).filter(Boolean);
        if (presenceIds.length > 0) {
          fetchObraProgramPresence(supabase, presenceIds)
            .then((presenceMap) => setProgramPresenceById(presenceMap))
            .catch((err) => {
              console.warn("QuickWorkRow: program presence", err);
              setProgramPresenceById(new Map());
            });
        } else {
          setProgramPresenceById(new Map());
        }
      } catch (e) {
        console.warn("Error buscando obras del compositor:", e);
        setWorkOptions([]);
        setProgramPresenceById(new Map());
        setIsNewWorkForComposer(false);
      } finally {
        setSearchingWork(false);
      }
    },
    400,
  );

  useEffect(() => {
    if (!showComposerDropdown) {
      setComposerDropdownPos(null);
      return undefined;
    }
    const updatePosition = () => setComposerDropdownPos(getDropdownPosition(composerInputRef, 260));
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [showComposerDropdown]);

  useEffect(() => {
    if (!showWorkDropdown) {
      setWorkDropdownPos(null);
      return undefined;
    }
    const updatePosition = () => setWorkDropdownPos(getDropdownPosition(workInputRef, 420));
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [showWorkDropdown]);

  useEffect(() => {
    if (!showArrangerDropdown) {
      setArrangerDropdownPos(null);
      return undefined;
    }
    const updatePosition = () => setArrangerDropdownPos(getDropdownPosition(arrangerInputRef, 260));
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [showArrangerDropdown]);

  const handleComposerChange = (e) => {
    const val = e.target.value;
    setComposerInput(val);
    setSelectedComposer(null);
    setSelectedWork(null);
    setSelectedArranger(null);
    setWorkOptions([]);
    setShowWorkDropdown(false);
    setIsNewWorkForComposer(false);
    if (val.trim().length >= MIN_SEARCH_LEN) {
      setSearchingComposer(true);
      debouncedSearchComposer(val);
    } else {
      setComposerOptions([]);
      setShowComposerDropdown(false);
    }
  };

  const handleComposerSelect = (comp) => {
    setSelectedComposer(comp);
    setComposerInput(`${comp.apellido}, ${comp.nombre}`);
    setShowComposerDropdown(false);
    setActiveComposerIndex(-1);
    setSelectedWork(null);
    setWorkOptions([]);
    setShowWorkDropdown(false);
    setIsNewWorkForComposer(false);
  };

  const handleQuickCreateComposerFromInput = async () => {
    const raw = composerInput.trim();
    if (!raw) return;

    let apellido = raw;
    let nombre = "";
    if (raw.includes(",")) {
      const parts = raw.split(",");
      apellido = parts[0].trim();
      nombre = parts[1]?.trim() || "";
    }
    if (!apellido) return;

    try {
      // Buscar si ya existe uno igual
      let qComp = supabase
        .from("compositores")
        .select("id, apellido, nombre")
        .eq("apellido", apellido)
        .limit(1);
      if (nombre) {
        qComp = qComp.eq("nombre", nombre);
      } else {
        qComp = qComp.is("nombre", null);
      }
      const { data: existing, error: findError } = await qComp;
      if (findError) {
        console.error("Error buscando compositor para creación rápida:", findError);
      }

      let comp = existing && existing.length > 0 ? existing[0] : null;
      if (!comp) {
        const payload = { apellido, nombre: nombre || null };
        const { data: newComp, error: insertError } = await supabase
          .from("compositores")
          .insert([payload])
          .select()
          .single();
        if (insertError) {
          console.error("Error creando compositor rápido:", insertError);
          return;
        }
        comp = newComp;
      }

      setSelectedComposer(comp);
      setComposerInput(`${comp.apellido}${comp.nombre ? `, ${comp.nombre}` : ""}`);
      setComposerOptions([]);
      setShowComposerDropdown(false);
    } catch (e) {
      console.error("Error en creación rápida de compositor:", e);
    }
  };

  const handleArrangerChange = (e) => {
    const val = e.target.value;
    setArrangerInput(val);
    setSelectedArranger(null);
    if (val.trim().length >= MIN_SEARCH_LEN) {
      setSearchingArranger(true);
      debouncedSearchArranger(val);
    } else {
      setArrangerOptions([]);
      setShowArrangerDropdown(false);
    }
  };

  const handleArrangerSelect = (comp) => {
    setSelectedArranger(comp);
    setArrangerInput(`${comp.apellido}, ${comp.nombre}`);
    setShowArrangerDropdown(false);
    setActiveArrangerIndex(-1);
  };

  useEffect(() => {
    if (!showComposerDropdown || composerOptions.length === 0) {
      setActiveComposerIndex(-1);
      return;
    }
    setActiveComposerIndex(0);
  }, [showComposerDropdown, composerOptions]);

  useEffect(() => {
    if (!showWorkDropdown || workOptions.length === 0) {
      setActiveWorkIndex(-1);
      return;
    }
    setActiveWorkIndex(0);
  }, [showWorkDropdown, workOptions]);

  useEffect(() => {
    if (!showArrangerDropdown || arrangerOptions.length === 0) {
      setActiveArrangerIndex(-1);
      return;
    }
    setActiveArrangerIndex(0);
  }, [showArrangerDropdown, arrangerOptions]);

  const handleInsertExistingWork = async (work) => {
    if (!isEditor || saving) return;
    if (!selectedComposer) applyComposerFromWork(work);

    setSaving(true);
    try {
      await addWorkToBlock(work.id, rep.id);

      setComposerInput("");
      setSelectedComposer(null);
      setComposerOptions([]);
      setShowComposerDropdown(false);
      setTitulo("");
      setInstrumentacion("");
      setDuracion("");
      setWorkOptions([]);
      setShowWorkDropdown(false);
      setSelectedWork(null);
      setArrangerInput("");
      setSelectedArranger(null);
      setArrangerOptions([]);
      setShowArrangerDropdown(false);
      setIsNewWorkForComposer(false);

      // No se abre el modal de follow-up porque la obra ya existe
      fetchFullRepertoire();
    } catch (e) {
      console.error("Error insertando obra existente:", e);
      alert("No se pudo insertar la obra seleccionada. Intenta nuevamente.");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async () => {
    if (!isEditor || saving) return;
    const composerText = composerInput.trim();
    const hasComposer = !!selectedComposer || !!composerText;

    if (!hasComposer || !titulo.trim()) {
      alert("Completa al menos Compositor y Título para crear la obra.");
      return;
    }

    setSaving(true);
    try {
      let composerId = selectedComposer?.id || null;
      let composerApellido = selectedComposer?.apellido || "";
      let composerNombre = selectedComposer?.nombre || "";

      if (selectedWork && composerId) {
        const insertedRepObra = await addWorkToBlock(selectedWork.id, rep.id);

        setComposerInput("");
        setSelectedComposer(null);
        setComposerOptions([]);
        setShowComposerDropdown(false);
        setTitulo("");
        setInstrumentacion("");
        setDuracion("");
        setWorkOptions([]);
        setShowWorkDropdown(false);
        setSelectedWork(null);
        setIsNewWorkForComposer(false);

        setQuickEntryFollowup({
          obraId: selectedWork.id,
          repertorioObraId: insertedRepObra?.id ?? null,
          titulo: selectedWork.titulo,
          composerLabel:
            composerApellido || composerNombre
              ? `${composerApellido}${composerNombre ? `, ${composerNombre}` : ""}`
              : "",
          link_drive: selectedWork.link_drive || "",
          link_youtube: selectedWork.link_youtube || "",
          observaciones: selectedWork.observaciones || "",
        estado: selectedWork.estado || "Solicitud",
        comentarios: selectedWork.comentarios || "",
          notas_especificas: "",
        });

        fetchFullRepertoire();
        return;
      }

      if (!composerId) {
        let apellido = composerText;
        let nombre = "";
        if (composerText.includes(",")) {
          const parts = composerText.split(",");
          apellido = parts[0].trim();
          nombre = parts[1]?.trim() || "";
        }
        if (!apellido) {
          throw new Error("El apellido del compositor es obligatorio.");
        }

        let qComp = supabase
          .from("compositores")
          .select("id, apellido, nombre")
          .eq("apellido", apellido)
          .limit(1);
        if (nombre) {
          qComp = qComp.eq("nombre", nombre);
        } else {
          qComp = qComp.is("nombre", null);
        }
        const { data: existing } = await qComp;

        if (existing && existing.length > 0) {
          composerId = existing[0].id;
          composerApellido = existing[0].apellido;
          composerNombre = existing[0].nombre;
        } else {
          const { data: newComp, error: compError } = await supabase
            .from("compositores")
            .insert([{ apellido, nombre }])
            .select()
            .single();
          if (compError) throw compError;
          composerId = newComp.id;
          composerApellido = newComp.apellido;
          composerNombre = newComp.nombre;
        }
      }

      const tituloHtml = `<p>${titulo}</p>`;
      const payload = {
        titulo: tituloHtml,
        duracion_segundos: inputToSeconds(duracion),
        instrumentacion: instrumentacion || null,
        estado: "Solicitud",
        id_usuario_carga: user?.id ?? null,
      };

      const { data: newWork, error: obraError } = await supabase
        .from("obras")
        .insert([payload])
        .select()
        .single();
      if (obraError) throw obraError;

      const newWorkId = newWork.id;

      const relaciones = [
        {
          id_obra: newWorkId,
          id_compositor: composerId,
          rol: "compositor",
        },
      ];
      if (selectedArranger?.id) {
        relaciones.push({
          id_obra: newWorkId,
          id_compositor: selectedArranger.id,
          rol: "arreglador",
        });
      }
      const { error: relError } = await supabase.from("obras_compositores").insert(relaciones);
      if (relError) throw relError;

      const insertedRepObra = await addWorkToBlock(newWorkId, rep.id);

      setComposerInput("");
      setSelectedComposer(null);
      setComposerOptions([]);
      setShowComposerDropdown(false);
      setTitulo("");
      setInstrumentacion("");
      setDuracion("");
      setWorkOptions([]);
      setShowWorkDropdown(false);
      setSelectedWork(null);
      setArrangerInput("");
      setSelectedArranger(null);
      setArrangerOptions([]);
      setShowArrangerDropdown(false);
      setIsNewWorkForComposer(false);

      setQuickEntryFollowup({
        obraId: newWorkId,
        repertorioObraId: insertedRepObra?.id ?? null,
        titulo: tituloHtml,
        composerLabel:
          composerApellido || composerNombre
            ? `${composerApellido}${composerNombre ? `, ${composerNombre}` : ""}`
            : "",
        link_drive: newWork.link_drive || "",
        link_youtube: newWork.link_youtube || "",
        observaciones: newWork.observaciones || "",
        estado: newWork.estado || "Solicitud",
        comentarios: newWork.comentarios || "",
        notas_especificas: "",
      });

      fetchFullRepertoire();
    } catch (e) {
      console.error("Error en creación rápida de obra:", e);
      alert("No se pudo crear la obra. Intenta nuevamente.");
    } finally {
      setSaving(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      if (showComposerDropdown || showWorkDropdown || showArrangerDropdown) {
        e.preventDefault();
        setShowComposerDropdown(false);
        setShowWorkDropdown(false);
        setShowArrangerDropdown(false);
      }
      return;
    }

    if (showComposerDropdown && composerOptions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveComposerIndex((prev) => (prev + 1) % composerOptions.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveComposerIndex((prev) =>
          prev <= 0 ? composerOptions.length - 1 : prev - 1,
        );
        return;
      }
    }
    if (showWorkDropdown && workOptions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveWorkIndex((prev) => (prev + 1) % workOptions.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveWorkIndex((prev) =>
          prev <= 0 ? workOptions.length - 1 : prev - 1,
        );
        return;
      }
    }
    if (showArrangerDropdown && arrangerOptions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveArrangerIndex((prev) => (prev + 1) % arrangerOptions.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveArrangerIndex((prev) =>
          prev <= 0 ? arrangerOptions.length - 1 : prev - 1,
        );
        return;
      }
    }

    if (e.key === "Enter") {
      e.preventDefault();
      if (showComposerDropdown) {
        if (composerOptions.length > 0) {
          const target = composerOptions[Math.max(0, activeComposerIndex)];
          if (target) handleComposerSelect(target);
          return;
        }
        if (composerInput.trim().length >= MIN_SEARCH_LEN) {
          handleQuickCreateComposerFromInput();
          return;
        }
      }
      if (showWorkDropdown && workOptions.length > 0) {
        const target = workOptions[Math.max(0, activeWorkIndex)];
        if (target) {
          const cleanTitle = (target.titulo || "").replace(/<[^>]*>?/gm, "") || "";
          if (!selectedComposer) applyComposerFromWork(target);
          setSelectedWork(target);
          setTitulo(cleanTitle);
          setShowWorkDropdown(false);
          setIsNewWorkForComposer(false);
          return;
        }
      }
      if (showArrangerDropdown && arrangerOptions.length > 0) {
        const target = arrangerOptions[Math.max(0, activeArrangerIndex)];
        if (target) {
          handleArrangerSelect(target);
          return;
        }
      }
      handleSubmit();
    }
  };

  return (
    <>
    <tr className="bg-white/80 border-t border-slate-200">
      <td className="p-1 text-center text-slate-300">
        <IconPlus size={12} />
      </td>
      <td className="p-1 text-center text-[10px] text-slate-400 font-bold">
        Nueva
      </td>
      <td className="p-1 text-center text-slate-300">+</td>
      <td className="min-w-0 p-1 align-middle">
        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-start sm:gap-2">
          <div className="relative min-w-0 max-w-[42%] shrink">
            <input
              type="text"
              value={composerInput}
              onChange={handleComposerChange}
              onKeyDown={handleKeyDown}
              placeholder="Compositor (Apellido, Nombre)"
              ref={composerInputRef}
              className="w-full px-2 py-1 text-[11px] border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-fixed-indigo-500 focus:border-fixed-indigo-500 bg-white"
            />
            {searchingComposer && (
              <div className="absolute right-1 top-1.5">
                <IconLoader size={12} className="animate-spin text-slate-400" />
              </div>
            )}
            {showComposerDropdown &&
              composerDropdownPos &&
              (composerOptions.length > 0 || composerInput.trim().length >= 2) &&
              createPortal(
                <div
                  className="fixed z-[13000] bg-white border border-slate-200 rounded shadow-lg overflow-y-auto text-xs min-w-[220px]"
                  style={{
                    left: composerDropdownPos.left,
                    width: composerDropdownPos.width,
                    maxHeight: composerDropdownPos.maxHeight,
                    ...(composerDropdownPos.top != null
                      ? { top: composerDropdownPos.top, bottom: "auto" }
                      : { bottom: composerDropdownPos.bottom, top: "auto" }),
                  }}
                >
                  {composerOptions.map((c, index) => (
                    <div
                      key={c.id}
                      className={`px-2 py-1 cursor-pointer flex justify-between items-center ${index === activeComposerIndex ? "bg-fixed-indigo-50" : "hover:bg-fixed-indigo-50"}`}
                      onMouseEnter={() => setActiveComposerIndex(index)}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleComposerSelect(c);
                      }}
                    >
                      <span className="text-[11px] text-slate-700">
                        {c.apellido}, {c.nombre}
                      </span>
                    </div>
                  ))}
                  {composerOptions.length === 0 && composerInput.trim().length >= 2 && (
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleQuickCreateComposerFromInput();
                      }}
                      className="w-full text-left px-2 py-1 border-t border-slate-100 text-fixed-indigo-600 text-[10px] font-semibold hover:bg-fixed-indigo-50"
                    >
                      + Crear "{composerInput.trim()}"
                    </button>
                  )}
                </div>,
                document.body,
              )}
          </div>
          <div className="relative flex min-w-0 flex-1 flex-col gap-1">
            <input
              type="text"
              value={titulo}
              onChange={(e) => {
                const val = e.target.value;
                setTitulo(val);
                setSelectedWork(null);
                const trimmed = val.trim();
                if (selectedComposer) {
                  if (trimmed.length >= MIN_SEARCH_LEN || trimmed.length === 0) {
                    setSearchingWork(true);
                    debouncedSearchWorks(selectedComposer.id, val);
                  } else {
                    setWorkOptions([]);
                    setShowWorkDropdown(false);
                    setIsNewWorkForComposer(false);
                  }
                } else if (trimmed.length >= MIN_TITLE_SEARCH_LEN) {
                  setSearchingWork(true);
                  debouncedSearchWorks(null, val);
                } else {
                  setWorkOptions([]);
                  setShowWorkDropdown(false);
                  setIsNewWorkForComposer(false);
                }
              }}
              onFocus={() => {
                const trimmed = titulo.trim();
                if (selectedComposer) {
                  setSearchingWork(true);
                  debouncedSearchWorks(selectedComposer.id, titulo);
                } else if (trimmed.length >= MIN_TITLE_SEARCH_LEN) {
                  setSearchingWork(true);
                  debouncedSearchWorks(null, titulo);
                }
              }}
              onKeyDown={handleKeyDown}
              placeholder="Título de la obra"
              ref={workInputRef}
              className="w-full px-2 py-1 text-[11px] border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-fixed-indigo-500 focus:border-fixed-indigo-500 bg-white"
            />
            {selectedComposer && titulo.trim().length >= MIN_SEARCH_LEN && isNewWorkForComposer && (
              <span className="inline-flex items-center gap-1 text-[9px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5 w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Nueva obra para este compositor
              </span>
            )}
            {showWorkDropdown &&
              workDropdownPos &&
              (workOptions.length > 0 ||
                (selectedComposer && titulo.trim().length >= MIN_SEARCH_LEN) ||
                (!selectedComposer && titulo.trim().length >= MIN_TITLE_SEARCH_LEN)) &&
              createPortal(
                <div
                  className="fixed z-[13000] bg-white border border-slate-200 rounded shadow-lg overflow-y-auto text-xs"
                  style={{
                    left: workDropdownPos.left,
                    width: workDropdownPos.width,
                    maxHeight: workDropdownPos.maxHeight,
                    ...(workDropdownPos.top != null
                      ? { top: workDropdownPos.top, bottom: "auto" }
                      : { bottom: workDropdownPos.bottom, top: "auto" }),
                  }}
                >
                  <div className="px-2 py-1 border-b border-slate-100 text-[10px] font-bold uppercase text-slate-500 flex items-center justify-between">
                    <span>Obras del archivo</span>
                    {searchingWork && (
                      <IconLoader size={10} className="animate-spin text-slate-400" />
                    )}
                  </div>
                  {workOptions.map((w, index) => {
                    const cleanTitle = (w.titulo || "").replace(/<[^>]*>?/gm, "") || "";
                    const workComposer = getWorkComposerFromRelations(w);
                    const composerLabel = workComposer
                      ? `${workComposer.apellido}${workComposer.nombre ? `, ${workComposer.nombre}` : ""}`
                      : "";
                    const organico =
                      String(w.instrumentacion || "").trim() ||
                      calculateInstrumentation(w.obras_particellas || []) ||
                      "";
                    return (
                      <div
                        key={w.id}
                        className={`w-full px-2 py-1.5 flex items-center gap-2 ${index === activeWorkIndex ? "bg-fixed-indigo-50" : "hover:bg-fixed-indigo-50"}`}
                        onMouseEnter={() => setActiveWorkIndex(index)}
                      >
                        <div className="flex items-center gap-1 shrink-0">
                          {w.link_drive ? (
                            <a
                              href={w.link_drive}
                              target="_blank"
                              rel="noreferrer"
                              title="Abrir carpeta en Drive"
                              onMouseDown={(e) => e.stopPropagation()}
                              className="p-1 rounded-full text-blue-600 hover:text-white hover:bg-blue-600 bg-blue-50"
                            >
                              <IconDrive size={12} />
                            </a>
                          ) : null}
                          <button
                            type="button"
                            title="Copiar título en la fila (crear nueva obra)"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              if (!selectedComposer) applyComposerFromWork(w);
                              setSelectedWork(w);
                              setTitulo(cleanTitle);
                              setShowWorkDropdown(false);
                              setIsNewWorkForComposer(false);
                            }}
                            className="p-1 rounded-full text-slate-400 hover:text-fixed-indigo-600 hover:bg-fixed-indigo-50"
                          >
                            <IconCopy size={12} />
                          </button>
                          <button
                            type="button"
                            title="Insertar esta obra en el bloque"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              handleInsertExistingWork(w);
                            }}
                            className="p-1 rounded-full text-fixed-indigo-600 hover:text-white hover:bg-fixed-indigo-600 bg-fixed-indigo-50"
                          >
                            <IconPlus size={12} />
                          </button>
                        </div>
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleInsertExistingWork(w);
                          }}
                          className="flex-1 text-left flex flex-col gap-0.5 min-w-0"
                        >
                          <span className="flex items-baseline justify-between gap-2 min-w-0">
                            <span
                              className="font-semibold text-[11px] text-slate-800 truncate"
                              title={cleanTitle}
                            >
                              {cleanTitle}
                            </span>
                            <span className="font-mono shrink-0 text-[10px] text-slate-500">
                              {formatSecondsToTime(w.duracion_segundos || 0)}
                            </span>
                          </span>
                          {!selectedComposer && composerLabel ? (
                            <span className="truncate text-[10px] text-slate-600">
                              {composerLabel}
                            </span>
                          ) : null}
                          <span
                            className="truncate font-mono text-[10px] text-slate-500"
                            title={organico || undefined}
                          >
                            {organico || "—"}
                          </span>
                          <ObraEnProgramasChip
                            presence={programPresenceById.get(Number(w.id))}
                            size="xs"
                            onOpenHistory={() => setHistoryWork(w)}
                          />
                        </button>
                      </div>
                    );
                  })}
                  {workOptions.length === 0 &&
                    ((selectedComposer && titulo.trim().length >= MIN_SEARCH_LEN) ||
                      (!selectedComposer && titulo.trim().length >= MIN_TITLE_SEARCH_LEN)) && (
                    <div className="px-2 py-1 text-[10px] text-slate-400 border-t border-slate-100">
                      {selectedComposer
                        ? "Sin coincidencias en el archivo para este compositor."
                        : "Sin coincidencias en el archivo."}
                    </div>
                  )}
                </div>,
                document.body,
              )}
          </div>
        </div>
      </td>
      {definitionMode && <td className="p-1 bg-slate-50/40" aria-hidden />}
      <td className="p-1 text-center">
        <input
          type="text"
          value={instrumentacion}
          onChange={(e) => setInstrumentacion(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Instr."
          className="w-full px-1.5 py-1 text-[10px] border border-slate-300 rounded font-mono text-slate-600 focus:outline-none focus:ring-1 focus:ring-fixed-indigo-500 focus:border-fixed-indigo-500 bg-white"
        />
      </td>
      <td className="p-1 text-center">
        <input
          type="text"
          value={duracion}
          onChange={(e) => setDuracion(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="00:00"
          className="w-full px-1.5 py-1 text-[10px] border border-slate-300 rounded font-mono text-slate-700 text-center focus:outline-none focus:ring-1 focus:ring-fixed-indigo-500 focus:border-fixed-indigo-500 bg-white"
        />
      </td>
      {/* Columna Solista (se deja vacía en la fila rápida) */}
      <td className="p-1" />
      {/* Columna Arr.: Arreglador opcional */}
      <td className="p-1 align-middle">
        <div className="relative">
          <input
            type="text"
            value={arrangerInput}
            onChange={handleArrangerChange}
            onKeyDown={handleKeyDown}
            placeholder="Arreglador (Opcional)"
            ref={arrangerInputRef}
            className="w-full px-2 py-1 text-[11px] border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-fixed-indigo-500 focus:border-fixed-indigo-500 bg-white"
          />
          {searchingArranger && (
            <div className="absolute right-1 top-1.5">
              <IconLoader size={12} className="animate-spin text-slate-400" />
            </div>
          )}
          {showArrangerDropdown &&
            arrangerDropdownPos &&
            (arrangerOptions.length > 0 || arrangerInput.trim().length >= 2) &&
            createPortal(
                <div
                  className="fixed z-[13000] bg-white border border-slate-200 rounded shadow-lg overflow-y-auto text-xs min-w-[220px]"
                  style={{
                    left: arrangerDropdownPos.left,
                    width: arrangerDropdownPos.width,
                    maxHeight: arrangerDropdownPos.maxHeight,
                    ...(arrangerDropdownPos.top != null
                      ? { top: arrangerDropdownPos.top, bottom: "auto" }
                      : { bottom: arrangerDropdownPos.bottom, top: "auto" }),
                  }}
                >
                {arrangerOptions.map((c, index) => (
                  <div
                    key={c.id}
                    className={`px-2 py-1 cursor-pointer flex justify-between items-center ${index === activeArrangerIndex ? "bg-fixed-indigo-50" : "hover:bg-fixed-indigo-50"}`}
                    onMouseEnter={() => setActiveArrangerIndex(index)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleArrangerSelect(c);
                    }}
                  >
                    <span className="text-[11px] text-slate-700">
                      {c.apellido}, {c.nombre}
                    </span>
                  </div>
                ))}
              </div>,
              document.body,
            )}
        </div>
      </td>
      <td className="p-1" />
      <td className="p-1" />
      <td className="min-w-0 p-1 text-right">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={saving}
          className="inline-flex max-w-full items-center gap-1 rounded-full bg-fixed-indigo-600 px-3 py-1 text-[10px] font-bold text-white shadow-sm hover:bg-fixed-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? <IconLoader size={12} className="animate-spin" /> : <IconCheck size={12} />}
          Guardar
        </button>
      </td>
      <td className="p-1" />
    </tr>
    {historyWork?.id ? (
      <WorkProgramHistoryModal
        work={historyWork}
        onClose={() => setHistoryWork(null)}
        supabase={supabase}
        isEditor={!!isEditor}
        overlayClassName="z-[10050]"
      />
    ) : null}
    </>
  );
}

const REPERTORIO_GRUPOS_EMBED =
  "programas_repertorios_grupos ( id_grupo, giras_grupos ( id, nombre, color ) )";

export default function RepertoireManager({
  supabase,
  programId,
  giraId,
  initialData = [],
  isCompact = false,
  readOnly = undefined,
  onSyncArco,
  onUpdate,
  /** Opcional: se llama con los bloques tras editar un campo de una obra (duración, notas…), sin refetch. */
  onDetailChange,
  /** false = la fila con el nombre del bloque NO queda pegada arriba al scrollear (p. ej. si el padre ya tiene un header sticky que la taparía). */
  stickyBlockTitle = true,
  onPlayWork,
  onPlayBlock,
  roster = null,
  onOrganicoSave = null,
}) {
  const { user, isEditor: isGlobalEditor, isAdmin } = useAuth();
  const { confirm, dialog } = useConfirmDialog();

  const isEditor = readOnly !== undefined ? !readOnly : isGlobalEditor;
  // Notas internas (post-it) visibles para quien puede editar en general, aunque la vista esté en readOnly
  const canSeeInternalNotes = isGlobalEditor || isAdmin;
  const canSeeInstrumentationBadges =
    (isAdmin || isGlobalEditor) && Array.isArray(roster);

  const [repertorios, setRepertorios] = useState(initialData);
  const [concertoPorFila, setConcertoPorFila] = useState({});
  const [musicians, setMusicians] = useState([]);

  useEffect(() => {
    if (programId == null) {
      setConcertoPorFila({});
      return undefined;
    }
    let cancelled = false;
    fetchConcertoPorRepertorio(supabase, programId).then((result) => {
      if (cancelled || result.error) return;
      setConcertoPorFila(result.byRowId || {});
    });
    return () => {
      cancelled = true;
    };
  }, [supabase, programId]);

  const [seatingMap, setSeatingMap] = useState({});
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [syncingDrive, setSyncingDrive] = useState(false);
  const [editingBlock, setEditingBlock] = useState({ id: null, nombre: "" });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditWorkModalOpen, setIsEditWorkModalOpen] = useState(false);
  const [activeRepertorioId, setActiveRepertorioId] = useState(null);
  const [activeWorkItem, setActiveWorkItem] = useState(null);
  const [instrumentList, setInstrumentList] = useState([]);
  const [commentsState, setCommentsState] = useState(null);
  const [workFormData, setWorkFormData] = useState({});
  const [savingPosition, setSavingPosition] = useState(false);
  const [pendingDriveSyncIds, setPendingDriveSyncIds] = useState(() => new Set());
  const [dragOverId, setDragOverId] = useState(null);
  const [activeDragId, setActiveDragId] = useState(null);
  const [quickEntryFollowup, setQuickEntryFollowup] = useState(null);
  const [savingQuickLinks, setSavingQuickLinks] = useState(false);
  const [showReservaPanel, setShowReservaPanel] = useState(false);
  const [savingReserva, setSavingReserva] = useState(false);
  const [reservaDraft, setReservaDraft] = useState({
    titulo: "",
    duracion: "",
    instrumentacion: "",
    notas: "",
  });
  const [placeholderEditContext, setPlaceholderEditContext] = useState({
    item: null,
    isDefinitionMode: false,
    initialTab: "datos",
  });
  const [giraGrupos, setGiraGrupos] = useState([]);
  // --- CALCULAR MAPA DE ARCOS DISPONIBLES ---
  const arcosByWork = useMemo(() => {
    const map = {};
    repertorios.forEach((rep) => {
      rep.repertorio_obras?.forEach((item) => {
        const workId = item.obras?.id ?? item.id_obra;
        if (workId == null) return;
        const list = item.obras?.obras_arcos;
        const arr = Array.isArray(list) ? list : list != null ? [list] : [];
        map[workId] = arr;
      });
    });
    return map;
  }, [repertorios]);
  const userInstrumentId = useMemo(() => {
    if (!user || musicians.length === 0) return null;
    const me = musicians.find((m) => m.id === user.id);
    return me?.id_instr;
  }, [musicians, user]);

  useEffect(() => {
    if (!initialData.length && programId) fetchFullRepertoire();
    else if (initialData.length) {
      setRepertorios(
        initialData.map((r) => ({
          ...r,
          repertorio_obras:
            r.repertorio_obras?.sort((a, b) => a.orden - b.orden) || [],
        })),
      );
      fetchFullRepertoire();
    }
    if (musicians.length === 0) fetchMusicians();

    // CALL THE NEW FETCH
    fetchSeating();
  }, [programId, user?.id]);

  useEffect(() => {
    if (!supabase || programId == null || programId === "") {
      setGiraGrupos([]);
      return;
    }
    let cancelled = false;
    fetchGiraGrupos(supabase, programId).then(({ grupos }) => {
      if (!cancelled) setGiraGrupos(grupos || []);
    });
    return () => {
      cancelled = true;
    };
  }, [supabase, programId]);

  useEffect(() => {
    if (programId) fetchFullRepertoire();
  }, [isEditor]);

  useEffect(() => {
    if (isAddModalOpen || isEditWorkModalOpen) {
      if (instrumentList.length === 0) fetchInstruments();
    }
  }, [isAddModalOpen, isEditWorkModalOpen]);

  const fetchMusicians = async () => {
    const { data } = await supabase
      .from("integrantes")
      .select(
        "id, nombre, apellido, nombre_preferencia, apellido_preferencia, id_instr, instrumentos(instrumento)",
      )
      .order("apellido");
    if (data) setMusicians(data);
  };

  const fetchSeating = async () => {
    if (!programId) return;

    const { groups } = await fetchCuerdasDispositionGroups(supabase, programId);
    const containers = (groups[0]?.containers || []).map((c) => ({
      id: c.id,
      nombre: c.nombre,
      orden: c.orden,
    }));
    const items = (groups[0]?.containers || []).flatMap((c) =>
      (c.items || []).map((it) => ({
        id: it.id,
        id_contenedor: it.id_contenedor,
        id_musico: it.id_musico,
        orden: it.orden,
        atril_num: it.atril_num,
        lado: it.lado,
      })),
    );

    const { data: asigns } = await supabase
      .from("seating_asignaciones")
      .select("id_obra, id_particella, id_contenedor, id_musicos_asignados")
      .eq("id_programa", programId);

    setAssignments(asigns || []);

    const dedupedItems = dedupeSeatingStringItems(items || [], containers || []);
    const newMap = {};
    dedupedItems.forEach((item) => {
      if (item.id_musico) {
        const container = containers.find((c) => c.id === item.id_contenedor);

        const { atril_num: deskNumber, lado } = seatingItemMatrixPosition(
          item,
          0,
        );
        const deskSuffix = lado === 0 ? "a" : "b";

        newMap[String(item.id_musico)] = {
          containerId: item.id_contenedor,
          containerName: container?.nombre,
          desk: `${deskNumber ?? 1}${deskSuffix}`, // Resultado: "1a", "1b", etc.
        };
      }
    });
    setSeatingMap(newMap);
  };
  const MultiSoloistSelect = ({
    selectedIds = [],
    musicians,
    onAdd,
    onRemove,
    isEditor,
  }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState("");
    const wrapperRef = useRef(null);

    // Filtrar músicos seleccionados para mostrar los chips
    const selectedMusicians = musicians.filter((m) =>
      selectedIds?.includes(m.id),
    );

    // Filtrar opciones para el desplegable (excluyendo los ya seleccionados)
    const availableOptions = musicians.filter(
      (m) =>
        !selectedIds?.includes(m.id) &&
        (seatingApellidoNombre(m)
          .toLowerCase()
          .includes(search.toLowerCase()) ||
          `${m.apellido || ""} ${m.nombre || ""} ${m.apellido_preferencia || ""} ${m.nombre_preferencia || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())),
    );

    return (
      <div className="flex flex-wrap gap-1 items-center p-1" ref={wrapperRef}>
        {/* Renderizado de Chips */}
        {selectedMusicians.map((m) => (
          <div
            key={m.id}
            className="flex items-center gap-1 bg-fixed-indigo-100 text-fixed-indigo-700 px-1.5 py-0.5 rounded-full text-[9px] font-bold border border-fixed-indigo-200"
          >
            {/* Cambiamos m.apellido por m.apellido, m.nombre y aumentamos el max-w */}
            <span className="truncate max-w-[120px]">
              {seatingApellidoNombre(m)}
            </span>
            {isEditor && (
              <button
                onClick={() => onRemove(m.id)}
                className="hover:text-red-600 transition-colors"
              >
                <IconX size={10} strokeWidth={3} />
              </button>
            )}
          </div>
        ))}
        {/* Botón de Añadir / Buscador */}
        {isEditor && (
          <div className="relative">
            {!isOpen ? (
              <button
                onClick={() => setIsOpen(true)}
                className="text-[10px] text-slate-400 hover:text-fixed-indigo-600 p-1 italic"
              >
                + Añadir
              </button>
            ) : (
              <div className="absolute top-0 left-0 w-64 bg-white border border-fixed-indigo-200 shadow-xl rounded z-50">
                <input
                  type="text"
                  autoFocus
                  placeholder="Buscar..."
                  className="w-full p-2 text-xs border-b outline-none"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onBlur={() => setTimeout(() => setIsOpen(false), 200)}
                />
                <div className="max-h-40 overflow-y-auto">
                  {availableOptions.map((m) => (
                    <div
                      key={m.id}
                      onClick={() => {
                        onAdd(m.id);
                        setSearch("");
                        setIsOpen(false);
                      }}
                      className="p-2 text-xs cursor-pointer hover:bg-fixed-indigo-50 flex justify-between"
                    >
                      <span>
                        {seatingApellidoNombre(m)}
                      </span>
                      <span className="text-[9px] text-slate-400">
                        {m.instrumentos?.instrumento}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };
  const fetchInstruments = async () => {
    const { data } = await supabase
      .from("instrumentos")
      .select("id, instrumento")
      .order("id");
    if (data) setInstrumentList(data);
  };

  // src/components/repertoire/RepertoireManager.jsx

  const fetchFullRepertoire = async () => {
    if (repertorios.length === 0) setLoading(true);
    const opcionesEmbed = isEditor
      ? ", repertorio_obras_placeholder_opciones ( id, id_obra )"
      : "";
    const { data: reps, error } = await supabase
      .from("programas_repertorios")
      .select(
        `*, ${REPERTORIO_GRUPOS_EMBED}, repertorio_obras (
          id,
          id_obra,
          id_repertorio,
          orden, 
          notas_especificas, 
          ids_solistas,
          google_drive_shortcut_id, 
          excluir, 
          id_arco_seleccionado,
          duracion_segundos_concierto,
          titulo_concierto,
          en_definicion,
          estado_curaduria,
          observacion_curaduria,
          titulo_placeholder,
          instrumentacion_placeholder
          ${opcionesEmbed},
          obras (
              id, titulo, duracion_segundos, estado, link_drive, link_youtube, audios, anio_composicion, instrumentacion, observaciones, comentarios,
              obras_arcos (id, nombre, link, descripcion, id_drive_folder),
              compositores (id, apellido, nombre), 
              obras_compositores (rol, compositores(id, apellido, nombre)),
          obras_particellas (id, nombre_archivo, nota_organico, id_instrumento, url_archivo, es_solista, instrumentos (instrumento, abreviatura))
          )
      )`,
      )
      .eq("id_programa", programId)
      .order("orden", { ascending: true });

    if (error) {
      console.error("Error al cargar repertorio:", error);
      setLoading(false);
      return;
    }

    const next = reps.map((r) => ({
      ...r,
      repertorio_obras:
        r.repertorio_obras?.sort((a, b) => a.orden - b.orden) || [],
    }));
    setRepertorios(next);
    onUpdate?.(next);
    setLoading(false);
  };

  const autoSyncDrive = async () => {
    setSyncingDrive(true);
    try {
      const { data, error } = await supabase.functions.invoke("manage-drive", {
        body: {
          action: "sync_repertoire_shortcuts",
          programId: programId || giraId,
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return true;
    } catch (err) {
      console.error(err);
      return false;
    } finally {
      setSyncingDrive(false);
    }
  };

  /** Marca filas que titilan hasta que Drive confirme el orden de shortcuts. */
  const beginPendingDriveSync = (ids = []) => {
    const next = new Set(
      (Array.isArray(ids) ? ids : [ids]).filter((id) => id != null),
    );
    if (next.size === 0) return;
    setPendingDriveSyncIds(next);
  };

  const clearPendingDriveSync = () => {
    setPendingDriveSyncIds(new Set());
  };

  const renumberObrasOrden = (obras) =>
    (obras || []).map((obra, index) => ({
      ...obra,
      orden: index + 1,
    }));

  /**
   * Calcula el orden final sin tocar estado (misma regla que arrayMove / zonas de bloque).
   */
  const computeReorderedRepertorios = (
    prev,
    itemId,
    sourceRepId,
    sourceIdx,
    targetRepId,
    targetIdx,
  ) => {
    const next = prev.map((rep) => ({
      ...rep,
      repertorio_obras: [...(rep.repertorio_obras || [])],
    }));
    const sourceRep = next.find((rep) => rep.id === sourceRepId);
    const targetRep = next.find((rep) => rep.id === targetRepId);
    if (!sourceRep || !targetRep) {
      return { next: prev, affectedIds: [itemId] };
    }

    if (sourceRepId === targetRepId) {
      const before = sourceRep.repertorio_obras.map((o) => o.id);
      sourceRep.repertorio_obras = renumberObrasOrden(
        arrayMove(sourceRep.repertorio_obras, sourceIdx, targetIdx),
      );
      const affectedIds = sourceRep.repertorio_obras
        .filter((obra, index) => before[index] !== obra.id)
        .map((obra) => obra.id);
      if (!affectedIds.includes(itemId)) affectedIds.push(itemId);
      return { next, affectedIds };
    }

    const [moved] = sourceRep.repertorio_obras.splice(sourceIdx, 1);
    if (!moved) return { next: prev, affectedIds: [itemId] };
    const insertAt = Math.max(
      0,
      Math.min(targetIdx, targetRep.repertorio_obras.length),
    );
    targetRep.repertorio_obras.splice(insertAt, 0, {
      ...moved,
      id_repertorio: targetRepId,
    });
    sourceRep.repertorio_obras = renumberObrasOrden(sourceRep.repertorio_obras);
    targetRep.repertorio_obras = renumberObrasOrden(targetRep.repertorio_obras);
    return {
      next,
      affectedIds: [
        itemId,
        ...sourceRep.repertorio_obras.map((o) => o.id),
        ...targetRep.repertorio_obras.map((o) => o.id),
      ],
    };
  };

  const persistBlockOrden = async (repId, obras) => {
    for (let i = 0; i < (obras || []).length; i += 1) {
      const { error } = await supabase
        .from("repertorio_obras")
        .update({
          id_repertorio: repId,
          orden: i + 1,
        })
        .eq("id", obras[i].id);
      if (error) throw error;
    }
  };

  const handleWorkSaved = async (savedWorkId, isNew = false) => {
    if (isNew && activeRepertorioId) {
      let inserted = null;
      if (activeWorkItem?.id != null && activeWorkItem.id_obra != null) {
        inserted = await addWorkToBlockAfter(
          savedWorkId,
          activeRepertorioId,
          activeWorkItem.id,
        );
      } else {
        inserted = await addWorkToBlock(savedWorkId, activeRepertorioId);
      }
      if (inserted) {
        setActiveWorkItem({
          ...inserted,
          id_obra: savedWorkId,
          id_repertorio: activeRepertorioId,
        });
      }
      if (isAddModalOpen) setIsAddModalOpen(false);
    }
    fetchFullRepertoire();
    if (!isNew) {
      autoSyncDrive();
    }
  };

  const closeWorkFormModal = () => {
    setIsEditWorkModalOpen(false);
    setActiveWorkItem(null);
    fetchFullRepertoire();
  };

  const openEditModal = (item) => {
    if (isRepertorioPlaceholder(item)) return;
    setActiveWorkItem(item);
    setActiveRepertorioId(item.id_repertorio ?? null);
    setWorkFormData({ ...item.obras, id: item.obras.id });
    setIsEditWorkModalOpen(true);
  };

  const openPlaceholderEditModal = (item, rep, initialTab = "datos") => {
    if (!isRepertorioPlaceholder(item)) return;
    if (initialTab !== "datos" && !isEditor) return;
    setPlaceholderEditContext({
      item,
      isDefinitionMode: isBlockInDefinitionMode(rep),
      initialTab,
    });
  };

  const closePlaceholderEditModal = () => {
    setPlaceholderEditContext({
      item: null,
      isDefinitionMode: false,
      initialTab: "datos",
    });
  };

  const savePlaceholderEdit = async (updates) => {
    if (!isEditor || !placeholderEditContext.item) {
      return { error: "Sin permiso para editar el repertorio." };
    }
    const itemId = placeholderEditContext.item.id;
    setRepertorios(
      repertorios.map((r) => ({
        ...r,
        repertorio_obras: r.repertorio_obras.map((o) =>
          o.id === itemId ? { ...o, ...updates } : o,
        ),
      })),
    );
    const { error } = await supabase
      .from("repertorio_obras")
      .update(updates)
      .eq("id", itemId);
    if (error) {
      console.error("Error guardando placeholder:", error);
      fetchFullRepertoire();
      return { error: error.message || "No se pudo guardar." };
    }
    fetchFullRepertoire();
    return { ok: true };
  };

  const openCreateModal = () => {
    setActiveWorkItem(null);
    setWorkFormData({
      id: null,
      titulo: "",
      duracion_segundos: 0,
      link_drive: "",
      link_youtube: "",
      estado: "Solicitud",
    });
    setIsEditWorkModalOpen(true);
  };

  const startEditBlock = (rep) => {
    setEditingBlock({ id: rep.id, nombre: rep.nombre });
  };
  const saveBlockName = async () => {
    if (editingBlock.id == null) return; // ya guardado (Enter + blur no deben guardar dos veces)
    const nombre = editingBlock.nombre.trim();
    const blockId = editingBlock.id;
    if (!nombre) {
      setEditingBlock({ id: null, nombre: "" });
      return;
    }
    setEditingBlock({ id: null, nombre: "" });
    const actual = repertorios.find((r) => r.id === blockId);
    if (actual && actual.nombre === nombre) return;
    setRepertorios(
      repertorios.map((r) => (r.id === blockId ? { ...r, nombre } : r)),
    );
    const { error } = await supabase
      .from("programas_repertorios")
      .update({ nombre })
      .eq("id", blockId);
    if (error) {
      console.error("Error al renombrar el bloque de repertorio:", error);
      alert("No se pudo guardar el nombre del bloque.");
      fetchFullRepertoire();
    }
  };

  const handleBlockGruposChange = async (rep, grupoIds) => {
    const ids = [
      ...new Set((grupoIds || []).map(Number).filter(Number.isFinite)),
    ];
    const nextEmbed = ids.map((gid) => {
      const g = giraGrupos.find((x) => Number(x.id) === gid);
      return {
        id_grupo: gid,
        giras_grupos: g
          ? {
              id: g.id,
              nombre: g.nombre,
              color: g.color || GIRA_GRUPO_DEFAULT_COLORS[0],
            }
          : { id: gid, nombre: "", color: GIRA_GRUPO_DEFAULT_COLORS[0] },
      };
    });
    const next = repertorios.map((r) =>
      r.id === rep.id ? { ...r, programas_repertorios_grupos: nextEmbed } : r,
    );
    setRepertorios(next);
    onUpdate?.(next);
    const { error } = await setRepertorioGrupos(supabase, rep.id, ids);
    if (error) {
      console.error("Error al guardar grupos del bloque:", error);
      alert("Error al guardar los grupos del bloque.");
      fetchFullRepertoire();
    }
  };

  const handleBlockOrganicoSave = (payload) => {
    const blockId = payload?.id_repertorio;
    if (blockId == null) return;
    setRepertorios((current) =>
      current.map((r) =>
        Number(r.id) === Number(blockId)
          ? {
              ...r,
              organico_revisado: !!payload.organico_revisado,
              organico_comentario: payload.organico_comentario ?? null,
            }
          : r,
      ),
    );
    onOrganicoSave?.(payload);
  };

  const moveWork = async (repertorioId, workId, direction) => {
    if (!isEditor) return;
    const repIndex = repertorios.findIndex((r) => r.id === repertorioId);
    if (repIndex === -1) return;
    const currentRep = repertorios[repIndex];
    const obras = currentRep.repertorio_obras || [];
    if (obras.length === 0) return;
    const workIndex = obras.findIndex((o) => o.id === workId);
    if (workIndex === -1) return;
    const targetIndex = workIndex + direction;
    if (targetIndex < 0 || targetIndex >= obras.length) return;

    const { next, affectedIds } = computeReorderedRepertorios(
      repertorios,
      workId,
      repertorioId,
      workIndex,
      repertorioId,
      targetIndex,
    );
    setRepertorios(next);
    beginPendingDriveSync(affectedIds);
    setSavingPosition(true);
    try {
      const nextRep = next.find((r) => r.id === repertorioId);
      await persistBlockOrden(repertorioId, nextRep?.repertorio_obras || []);
      await autoSyncDrive();
    } catch (err) {
      console.error("Error reordenando obra:", err);
      await fetchFullRepertoire();
    } finally {
      setSavingPosition(false);
      clearPendingDriveSync();
    }
  };

  const addWorkToBlock = async (workId, targetRepertorioId = null) => {
    const repId = targetRepertorioId || activeRepertorioId;
    if (!repId) return;

    const currentRep = repertorios.find((r) => r.id === repId);
    const maxOrder =
      currentRep?.repertorio_obras?.reduce(
        (max, o) => (o.orden > max ? o.orden : max),
        0,
      ) || 0;
    const blockInDefinition = isBlockInDefinitionMode(currentRep);

    const { data: insertedRows, error } = await supabase
      .from("repertorio_obras")
      .insert([
        {
          id_repertorio: repId,
          id_obra: workId,
          orden: maxOrder + 1,
          ...(blockInDefinition ? { en_definicion: true } : {}),
        },
      ])
      .select();

    if (error) {
      console.error("Error añadiendo obra al bloque:", error);
      // Reglas del servidor (p. ej. máximo 2 ensambles por obra del Ciclo de Cámara II).
      if (/Ciclo de Cámara|ya fue elegida/i.test(error.message || "")) {
        alert(error.message);
      }
    }
    const inserted = insertedRows?.[0] || null;

    if (isAddModalOpen && !targetRepertorioId) {
      setIsAddModalOpen(false);
      fetchFullRepertoire();
    }
    autoSyncDrive();
    return inserted;
  };

  /** Alta en lote desde el picker multi-select (un solo insert + refresh). */
  const addWorksToBlock = async (workIds, destinationOrBlockId = null) => {
    const destination =
      destinationOrBlockId &&
      typeof destinationOrBlockId === "object" &&
      !Array.isArray(destinationOrBlockId)
        ? destinationOrBlockId
        : null;
    const mode = destination?.mode || "append";

    let repId = null;
    if (destination?.mode === "create") {
      repId = null;
    } else if (destination?.blockId) {
      repId = Number(destination.blockId);
    } else if (
      destinationOrBlockId != null &&
      typeof destinationOrBlockId !== "object"
    ) {
      repId = Number(destinationOrBlockId);
    } else {
      repId = activeRepertorioId;
    }

    const ids = [
      ...new Set(
        (workIds || [])
          .map((id) => Number(id))
          .filter((id) => Number.isFinite(id) && id > 0),
      ),
    ];
    if (ids.length === 0) return [];

    if (mode === "create" || !repId) {
      const name =
        String(destination?.createBlockName || "").trim() || "Repertorio";
      const { data: newBlock, error: createError } = await supabase
        .from("programas_repertorios")
        .insert([
          {
            id_programa: programId,
            nombre: name,
            orden: repertorios.length + 1,
          },
        ])
        .select()
        .single();
      if (createError) throw createError;
      repId = newBlock.id;
      setActiveRepertorioId(newBlock.id);
    }

    if (mode === "replace") {
      const { error: deleteError } = await supabase
        .from("repertorio_obras")
        .delete()
        .eq("id_repertorio", repId);
      if (deleteError) throw deleteError;
    }

    const currentRep =
      mode === "replace"
        ? null
        : repertorios.find((r) => Number(r.id) === Number(repId));
    const existingIds = new Set(
      mode === "replace"
        ? []
        : (currentRep?.repertorio_obras || [])
            .map((o) => Number(o.id_obra))
            .filter((id) => Number.isFinite(id)),
    );
    const toInsert = ids.filter((id) => !existingIds.has(id));
    if (toInsert.length === 0) {
      if (isAddModalOpen) {
        setIsAddModalOpen(false);
        fetchFullRepertoire();
      }
      return [];
    }

    const maxOrder =
      mode === "replace"
        ? 0
        : currentRep?.repertorio_obras?.reduce(
            (max, o) => (o.orden > max ? o.orden : max),
            0,
          ) || 0;
    const blockInDefinition = isBlockInDefinitionMode(
      repertorios.find((r) => Number(r.id) === Number(repId)) || currentRep,
    );
    const rows = toInsert.map((id_obra, index) => ({
      id_repertorio: repId,
      id_obra,
      orden: maxOrder + 1 + index,
      ...(blockInDefinition ? { en_definicion: true } : {}),
    }));

    const { data: insertedRows, error } = await supabase
      .from("repertorio_obras")
      .insert(rows)
      .select();

    if (error) {
      console.error("Error añadiendo obras al bloque:", error);
      throw error;
    }

    if (isAddModalOpen) {
      setIsAddModalOpen(false);
      fetchFullRepertoire();
    }
    autoSyncDrive();
    return insertedRows || [];
  };

  /** Inserta una obra en el bloque inmediatamente debajo de una fila existente (p. ej. nuevo arreglo). */
  const addWorkToBlockAfter = async (
    workId,
    targetRepertorioId,
    afterRepertorioObraId,
  ) => {
    const repId = targetRepertorioId;
    if (!repId) return null;

    const currentRep = repertorios.find((r) => r.id === repId);
    if (!currentRep) return null;

    const obras = [...(currentRep.repertorio_obras || [])].sort(
      (a, b) => a.orden - b.orden || a.id - b.id,
    );
    const afterIdx = obras.findIndex((o) => o.id === afterRepertorioObraId);
    if (afterIdx === -1) {
      return addWorkToBlock(workId, repId);
    }

    const targetIdx = afterIdx + 1;
    const nuevoOrden = targetIdx === 0 ? 0 : targetIdx + 1;
    const blockInDefinition = isBlockInDefinitionMode(currentRep);

    const { data: insertedRows, error } = await supabase
      .from("repertorio_obras")
      .insert([
        {
          id_repertorio: repId,
          id_obra: workId,
          orden: nuevoOrden,
          ...(blockInDefinition ? { en_definicion: true } : {}),
        },
      ])
      .select();

    if (error) {
      console.error("Error insertando obra debajo del original:", error);
      return null;
    }

    await normalizeRepertorioBlockOrden(supabase, repId);
    autoSyncDrive();
    return insertedRows?.[0] || null;
  };

  const addPlaceholderToBlock = async ({
    titulo,
    duracionRaw,
    instrumentacion,
    notas,
    targetRepertorioId = null,
  }) => {
    if (!isEditor) return { error: "Sin permiso para editar el repertorio." };
    const repId = targetRepertorioId || activeRepertorioId;
    const tituloTrim = String(titulo || "").trim();
    if (!repId || !tituloTrim) return { error: "Falta título o bloque activo." };

    const currentRep = repertorios.find((r) => r.id === repId);
    const maxOrder =
      currentRep?.repertorio_obras?.reduce(
        (max, o) => (o.orden > max ? o.orden : max),
        0,
      ) || 0;
    const blockInDefinition = isBlockInDefinitionMode(currentRep);
    const duracionSeg =
      String(duracionRaw || "").trim() === ""
        ? null
        : inputToSeconds(String(duracionRaw).trim());

    const payload = {
      id_repertorio: repId,
      id_obra: null,
      titulo_placeholder: tituloTrim,
      instrumentacion_placeholder: String(instrumentacion || "").trim() || null,
      notas_especificas: String(notas || "").trim() || null,
      orden: maxOrder + 1,
      duracion_segundos_concierto: duracionSeg,
      ...(blockInDefinition ? { en_definicion: true } : {}),
    };

    const { error } = await supabase.from("repertorio_obras").insert([payload]);
    if (error) {
      console.error("Error añadiendo reserva:", error);
      return { error: error.message || "No se pudo agregar la reserva." };
    }

    setShowReservaPanel(false);
    setReservaDraft({ titulo: "", duracion: "", instrumentacion: "", notas: "" });
    setIsAddModalOpen(false);
    fetchFullRepertoire();
    return { ok: true };
  };

  const removePlaceholder = async (itemId) => {
    if (!isEditor) return;
    if (
      !(await confirm({
        title: "Eliminar reserva",
        message: "¿Eliminar esta reserva de planificación? Se borrará directamente del programa.",
        destructive: true,
      }))
    ) {
      return;
    }
    try {
      setLoading(true);
      await supabase.from("repertorio_obras").delete().eq("id", itemId);
      fetchFullRepertoire();
    } catch (error) {
      console.error("Error al eliminar reserva:", error);
      alert("Error al eliminar la reserva.");
    } finally {
      setLoading(false);
    }
  };

  // --- ELIMINAR OBRA (CON LIMPIEZA DE SHORTCUTS ROBUSTA) ---
  const removeWork = async (itemId) => {
    const foundRow = repertorios
      .flatMap((r) => r.repertorio_obras || [])
      .find((o) => o.id === itemId);
    if (isRepertorioPlaceholder(foundRow)) {
      removePlaceholder(itemId);
      return;
    }

    if (!(await confirm({
      title: "Eliminar obra",
      message: "¿Eliminar esta obra del bloque de repertorio?",
      destructive: true,
    }))) return;

    // Buscar obra + bloque (la EF resuelve el nombre desde link_drive)
    let workObraId = null;
    let workBlockId = null;
    repertorios.forEach((rep) => {
      const found = rep.repertorio_obras?.find((o) => o.id === itemId);
      if (found?.obras?.id) {
        workObraId = found.obras.id;
        workBlockId = rep.id;
      }
    });

    try {
      setLoading(true);

      // 1. Quitar carpeta/shortcut de arcos de la gira para esta obra
      if (workObraId) {
        await supabase.functions.invoke("manage-drive", {
          body: {
            action: "delete_work_shortcuts",
            programId: programId || giraId,
            obraId: workObraId,
            repertoireBlockId: workBlockId || undefined,
          },
        });
      }

      // 2. Borrar registro de BD
      await supabase.from("repertorio_obras").delete().eq("id", itemId);

      // 3. Actualizar UI
      fetchFullRepertoire();
    } catch (error) {
      console.error("Error al eliminar obra:", error);
      alert("Error al eliminar obra.");
    } finally {
      setLoading(false);
    }
  };
  const addRepertoireBlock = async () => {
    const nombre = prompt("Nombre del bloque:", "Nuevo Bloque");
    if (!nombre) return;
    await supabase
      .from("programas_repertorios")
      .insert([
        { id_programa: programId, nombre, orden: repertorios.length + 1 },
      ]);
    fetchFullRepertoire();
  };

  const deleteRepertoireBlock = async (id) => {
    if (
      !(await confirm({
        title: "Eliminar bloque",
        message: "¿Eliminar bloque? Se borrarán las obras del bloque y su carpeta en Drive.",
        destructive: true,
      }))
    ) {
      return;
    }
    setLoading(true);
    try {
      await deleteRepertoireBlockWithDrive(supabase, id);
      fetchFullRepertoire();
      autoSyncDrive();
    } catch (err) {
      console.error("Error eliminando bloque:", err);
      alert(`Error: ${err.message || "No se pudo eliminar el bloque."}`);
    } finally {
      setLoading(false);
    }
  };

  const updateWorkDetail = async (itemId, field, value) => {
    if (!isEditor) return;
    const nextRepertorios = repertorios.map((r) => ({
      ...r,
      repertorio_obras: r.repertorio_obras.map((o) =>
        o.id === itemId ? { ...o, [field]: value } : o,
      ),
    }));
    setRepertorios(nextRepertorios);
    // Avisa al contenedor (p. ej. total de minutos del Ciclo de Cámara) sin esperar un refetch.
    onDetailChange?.(nextRepertorios);
    await supabase
      .from("repertorio_obras")
      .update({ [field]: value })
      .eq("id", itemId);
    if (field === "ids_solistas" && Array.isArray(value) && giraId) {
      try {
        for (const solistId of value) {
          await supabase.from("giras_integrantes").upsert(
            stampRosterActor(
              {
                id_gira: giraId,
                id_integrante: solistId,
                rol: "solista",
                estado: "confirmado",
              },
              user?.id,
            ),
            { onConflict: "id_gira, id_integrante" },
          );
        }
        touchOrganicoConvocado(supabase, giraId).catch((err) => {
          console.warn("organico_convocado:", err?.message || err);
        });
      } catch (e) {
        console.error("Error al sincronizar plantel:", e);
      }
    }
  };

  const handleQuickLinksSave = async () => {
    if (!quickEntryFollowup) return;
    const {
      obraId,
      repertorioObraId,
      link_drive,
      link_youtube,
      observaciones,
      notas_especificas,
      estado,
      comentarios,
    } = quickEntryFollowup;

    setSavingQuickLinks(true);
    try {
      if (obraId) {
        await supabase
          .from("obras")
          .update({
            link_drive: (link_drive || "").trim() || null,
            link_youtube: (link_youtube || "").trim() || null,
            observaciones: observaciones || null,
            estado: estado || null,
            comentarios: comentarios || null,
          })
          .eq("id", obraId);
      }
      if (repertorioObraId) {
        await supabase
          .from("repertorio_obras")
          .update({
            notas_especificas: notas_especificas || null,
          })
          .eq("id", repertorioObraId);
      }
      setQuickEntryFollowup(null);
      fetchFullRepertoire();
    } catch (e) {
      console.error("Error guardando enlaces rápidos:", e);
      alert("Error al guardar los enlaces rápidos.");
    } finally {
      setSavingQuickLinks(false);
    }
  };

  const getComposers = (obra) =>
    obra.obras_compositores?.length > 0
      ? obra.obras_compositores
          .filter((oc) => !oc.rol || oc.rol === "compositor")
          .map(
            (oc) => `${oc.compositores?.apellido}, ${oc.compositores?.nombre}`,
          )
          .join(" / ")
      : obra.compositores
        ? `${obra.compositores.apellido}, ${obra.compositores.nombre}`
        : "Anónimo";

  /** Lista { apellido, nombre } por compositor (p. ej. celda escritorio en dos líneas). */
  const getComposersNameParts = (obra) => {
    if (obra.obras_compositores?.length > 0) {
      return obra.obras_compositores
        .filter((oc) => !oc.rol || oc.rol === "compositor")
        .map((oc) => ({
          apellido: oc.compositores?.apellido ?? "",
          nombre: oc.compositores?.nombre ?? "",
        }));
    }
    if (obra.compositores) {
      return [
        {
          apellido: obra.compositores.apellido ?? "",
          nombre: obra.compositores.nombre ?? "",
        },
      ];
    }
    return [{ apellido: "Anónimo", nombre: "" }];
  };
  const getArranger = (obra) => {
    const arr = obra.obras_compositores?.find((oc) => oc.rol === "arreglador");
    return arr
      ? `${arr.compositores.apellido}, ${arr.compositores.nombre}`
      : "-";
  };
  // --- LÓGICA PARA IDENTIFICAR INSTRUMENTOS DE CUERDA ---
  const isStringInstrument = useMemo(() => {
    if (!user || musicians.length === 0) return false;
    const me = musicians.find((m) => m.id === user.id);
    const instr = me?.instrumentos?.instrumento?.toLowerCase() || "";
    // Detectamos si el nombre del instrumento contiene palabras clave de cuerdas
    return [
      "violín",
      "violin",
      "viola",
      "violoncello",
      "cello",
      "contrabajo",
    ].some((s) => instr.includes(s));
  }, [musicians, user]);

  const isTourStarted = !!giraId;
  const getMyPartUrl = (obra) => {
    if (!user || !assignments.length) return null;

    const userId = String(user.id);
    const mySeating = seatingMap[userId];

    const assignment = assignments.find((a) => {
      const matchObra = String(a.id_obra) === String(obra.id);
      if (!matchObra) return false;
      const matchUser = a.id_musicos_asignados?.some(
        (id) => String(id) === userId,
      );
      const matchContainer =
        mySeating?.containerId &&
        String(a.id_contenedor) === String(mySeating.containerId);
      return matchUser || matchContainer;
    });

    if (!assignment) return null;

    const myPart = obra.obras_particellas?.find(
      (p) => String(p.id) === String(assignment.id_particella),
    );

    if (!myPart) return null;

    let url = myPart.url_archivo;
    try {
      if (url?.startsWith("[")) url = JSON.parse(url)[0]?.url;
    } catch (e) {}

    return { url, name: myPart.nombre_archivo };
  };
  const renderMyPartBadge = (obra) => {
    const isDebugWork = true;

    if (!user || !assignments.length) {
      if (isDebugWork && !user)
        if (isDebugWork && !assignments.length)
          //console.log(`DEBUG BADGE [${obra.titulo}]: No hay user`);
          //console.log(`DEBUG BADGE [${obra.titulo}]: No hay assignments`);
          return null;
    }

    const userId = String(user.id);
    const mySeating = seatingMap[userId];

    const assignment = assignments.find((a) => {
      const matchObra = String(a.id_obra) === String(obra.id);
      if (!matchObra) return false;

      const matchUser = a.id_musicos_asignados?.some(
        (id) => String(id) === userId,
      );

      const matchContainer =
        mySeating?.containerId &&
        String(a.id_contenedor) === String(mySeating.containerId);

      return matchUser || matchContainer;
    });

    if (!assignment) return null;

    const myPart = obra.obras_particellas?.find(
      (p) => String(p.id) === String(assignment.id_particella),
    );

    if (!myPart) {
      return null;
    }

    const label = isStringInstrument
      ? "𝄞"
      : (myPart.nombre_archivo || "Parte").replace(/\.[^/.]+$/, "");
    let url = myPart.url_archivo;
    try {
      if (url?.startsWith("[")) url = JSON.parse(url)[0]?.url;
    } catch (e) {}

    const isGlyph = label === "𝄞";

    return (
      <a
        href={url || "#"}
        target="_blank"
        rel="noreferrer"
        onClick={(e) => !url && e.preventDefault()}
        className={`mt-1 inline-flex items-center gap-1 rounded border transition-all shadow-sm group w-fit ${
          isGlyph ? "px-1.5 py-0 min-w-[22px] justify-center" : "px-2 py-0.5"
        } ${
          url
            ? "bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-600 hover:text-white"
            : "bg-slate-100 text-slate-400 border-slate-200 cursor-help"
        }`}
        title={url ? `Abrir: ${myPart.nombre_archivo}` : "Archivo pendiente"}
      >
        {!isGlyph && (
          <IconDrive
            size={10}
            className={
              url ? "text-emerald-400 group-hover:text-white" : "opacity-50"
            }
          />
        )}
        <span
          className={`font-black uppercase tracking-tight ${isGlyph ? "text-[12px]" : "text-[9px]"}`}
        >
          {label}
        </span>
      </a>
    );
  };

  const splitNamesLabel = (value) =>
    String(value || "")
      .split("/")
      .map((part) => {
        const [apellido, ...resto] = part.split(",");
        return {
          apellido: (apellido || "").trim(),
          nombre: resto.join(",").trim(),
        };
      })
      .filter((p) => p.apellido || p.nombre);

  // --- MANEJADOR CAMBIO DE ARCO (BD + DRIVE VIA PADRE) ---
  const handleArcoSelectionChange = async (item, newArcoId, repertoireBlockId = null) => {
    // 1. Actualización optimista en BD (Repertorio)
    updateWorkDetail(item.id, "id_arco_seleccionado", newArcoId);

    // 2. Si es deselección, terminamos
    if (!newArcoId) return;

    // 3. Obtener datos del arco seleccionado
    const selectedArco = arcosByWork[item.obras.id]?.find(
      (a) => a.id == newArcoId,
    );
    if (!selectedArco) return;

    // Intentar obtener ID de Drive
    let targetId = selectedArco.id_drive_folder;
    if (!targetId && selectedArco.link) {
      const match = selectedArco.link.match(/[-\w]{25,}/);
      if (match) targetId = match[0];
    }

    if (!targetId) {
      console.warn("No hay ID de Drive para vincular shortcut.");
      return;
    }

    // 4. Delegar al padre la sincronización con Drive
    if (onSyncArco) {
      onSyncArco(
        item.obras,
        selectedArco.nombre,
        targetId,
        repertoireBlockId ?? item.id_repertorio ?? null,
      )
        .then(() => {
          // console.log("Arcos vinculados correctamente.")
        })
        .catch((err) => console.error("Error vinculando arcos:", err));
    }
  };
  // --- Crear Set de Arcos (columna Arcos en tabla) ---
  const handleCreateBowingSetForManager = async (
    workId,
    workTitle,
    nombre,
    repertoireBlockId = null,
  ) => {
    if (!onSyncArco) throw new Error("Función de sincronización no disponible.");
    const result = await onSyncArco(
      { id: workId, titulo: workTitle },
      nombre,
      null,
      repertoireBlockId,
    );
    return result;
  };

  // --- Drag & Drop: fila ordenable con handle GripVertical ---
  const SortableRepertorioRow = ({
    item,
    rep,
    idx,
    rowClassName,
    rowTitle,
    isEditor,
    isCompact,
    moveWork,
    dragOverId,
    isPendingDriveSync = false,
    isFirst = false,
    isLast = false,
    children,
  }) => {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging,
    } = useSortable({
      id: item.id,
      data: { id_repertorio: rep.id, index: idx },
    });
    const isOver = dragOverId === item.id;
    const style = {
      transform: CSS.Translate.toString(transform),
      transition,
      opacity: isDragging ? 0.5 : 1,
    };
    return (
      <tr
        ref={setNodeRef}
        style={style}
        title={
          isPendingDriveSync
            ? "Orden aplicado — sincronizando carpetas en Drive…"
            : rowTitle
        }
        className={`${rowClassName} ${
          isOver ? "ring-2 ring-inset ring-indigo-400 bg-indigo-50/80" : ""
        } ${
          isPendingDriveSync
            ? "animate-pulse bg-amber-50 ring-2 ring-inset ring-amber-400"
            : ""
        }`}
      >
        <td className="px-0 py-0.5 text-center align-middle">
          {isEditor && (
            <div className="flex flex-col items-center justify-center">
              <button
                type="button"
                onClick={() => moveWork(rep.id, item.id, -1)}
                disabled={isFirst}
                className="flex h-3.5 w-full items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:pointer-events-none disabled:opacity-25"
                title="Mover arriba"
                aria-label="Mover arriba"
              >
                <IconChevronUp size={11} />
              </button>
              <div
                {...listeners}
                {...attributes}
                className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-indigo-600 inline-flex touch-none justify-center w-full"
                title="Arrastrar para reordenar"
              >
                <IconGripVertical size={14} />
              </div>
              <button
                type="button"
                onClick={() => moveWork(rep.id, item.id, 1)}
                disabled={isLast}
                className="flex h-3.5 w-full items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:pointer-events-none disabled:opacity-25"
                title="Mover abajo"
                aria-label="Mover abajo"
              >
                <IconChevronDown size={11} />
              </button>
            </div>
          )}
        </td>
        <td className="px-0 py-1 text-center font-bold text-slate-500 tabular-nums">
          <span>{idx + 1}</span>
        </td>
        {children}
      </tr>
    );
  };

  const BLOCK_ZONE_START = (repId) => `block-${repId}-start`;
  const BLOCK_ZONE_END = (repId) => `block-${repId}-end`;

  const BlockDropZoneRow = ({ zoneId, label, colSpan }) => {
    const { setNodeRef, isOver } = useDroppable({ id: zoneId });
    return (
      <tr ref={setNodeRef}>
        <td
          colSpan={colSpan}
          className={`col-span-full min-h-[28px] py-1 px-2 border-2 border-dashed rounded text-[10px] text-slate-400 transition-colors ${
            isOver ? "border-indigo-400 bg-indigo-50 text-indigo-600" : "border-slate-200 bg-slate-50/50"
          }`}
        >
          {label}
        </td>
      </tr>
    );
  };


  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const itemId = active.id;
    const overId = over.id;
    let sourceRep = null;
    let sourceIdx = -1;
    let targetRep = null;
    let targetIdx = -1;

    for (const r of repertorios) {
      const i = (r.repertorio_obras || []).findIndex((o) => o.id === itemId);
      if (i >= 0) {
        sourceRep = r;
        sourceIdx = i;
        break;
      }
    }
    if (!sourceRep) return;

    const obras = (r) => r.repertorio_obras || [];
    if (typeof overId === "string" && overId.startsWith("block-")) {
      const parts = overId.split("-");
      const repId = parseInt(parts[1], 10);
      const zone = parts[2];
      targetRep = repertorios.find((r) => r.id === repId);
      if (!targetRep) return;
      targetIdx = zone === "start" ? 0 : obras(targetRep).length;
    } else {
      for (const r of repertorios) {
        const i = obras(r).findIndex((o) => o.id === overId);
        if (i >= 0) {
          targetRep = r;
          targetIdx = i;
          break;
        }
      }
    }
    if (!targetRep) return;

    // Ajuste mismo bloque: al sacar el ítem, el índice destino de arrayMove
    // es el índice del "over" en la lista original (dnd-kit / arrayMove).
    let optimisticTargetIdx = targetIdx;
    if (
      sourceRep.id === targetRep.id &&
      typeof overId === "string" &&
      overId.startsWith("block-") &&
      overId.endsWith("-end")
    ) {
      optimisticTargetIdx = Math.max(0, obras(sourceRep).length - 1);
    }

    const movedToOtherBlock = sourceRep.id !== targetRep.id;
    const { next, affectedIds } = computeReorderedRepertorios(
      repertorios,
      itemId,
      sourceRep.id,
      sourceIdx,
      targetRep.id,
      optimisticTargetIdx,
    );
    setRepertorios(next);
    beginPendingDriveSync(affectedIds);
    setSavingPosition(true);
    try {
      const nextSource = next.find((r) => r.id === sourceRep.id);
      const nextTarget = next.find((r) => r.id === targetRep.id);
      if (movedToOtherBlock) {
        await persistBlockOrden(sourceRep.id, nextSource?.repertorio_obras || []);
      }
      await persistBlockOrden(targetRep.id, nextTarget?.repertorio_obras || []);
      await autoSyncDrive();
    } catch (err) {
      console.error("Error reordenando obra:", err);
      await fetchFullRepertoire();
    } finally {
      setSavingPosition(false);
      clearPendingDriveSync();
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
  );

  const hasGiraGrupos = giraGrupos.length > 0;
  const giraGrupoOptions = useMemo(
    () =>
      (giraGrupos || []).map((g) => ({
        value: Number(g.id),
        label: g.nombre,
        color: g.color || GIRA_GRUPO_DEFAULT_COLORS[0],
      })),
    [giraGrupos],
  );

  const allRepertorioObraIds = useMemo(
    () =>
      repertorios.flatMap((r) =>
        filterRepertorioObraRowsForDisplay(r.repertorio_obras).map(
          (o) => o.id,
        ),
      ),
    [repertorios],
  );

  const activeDragItemData = useMemo(() => {
    if (!activeDragId) return null;
    for (const r of repertorios) {
      const item = (r.repertorio_obras || []).find((o) => o.id === activeDragId);
      if (item) return { item, rep: r };
    }
    return null;
  }, [activeDragId, repertorios]);

  return (
    <div className={containerClasses(isCompact)}>
      {dialog}
      {(savingPosition || pendingDriveSyncIds.size > 0) && (
        <div className="sticky top-0 z-20 flex items-center justify-center py-2 bg-amber-100 border-b border-amber-200 text-amber-800 text-sm font-bold shadow-sm">
          <IconLoader size={16} className="animate-spin mr-2" />
          {savingPosition && !syncingDrive
            ? "Guardando orden…"
            : "Orden aplicado — sincronizando carpetas en Drive…"}
        </div>
      )}
      {loading && repertorios.length === 0 ? (
        <div className="flex items-center justify-center gap-2 py-8 text-slate-400 text-sm">
          <IconLoader className="animate-spin" size={18} />
          Cargando repertorio…
        </div>
      ) : (
        <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={({ active }) => {
          setDragOverId(null);
          setActiveDragId(active.id);
        }}
        onDragOver={({ over }) => setDragOverId(over?.id ?? null)}
        onDragEnd={(e) => {
          setDragOverId(null);
          setActiveDragId(null);
          handleDragEnd(e);
        }}
      >
        <SortableContext items={allRepertorioObraIds} strategy={verticalListSortingStrategy}>
      {repertorios.map((rep) => {
        // Calculamos el atril para el usuario actual en este bloque (si aplica)
        const userSeating = user ? seatingMap[user.id] : null;
        const isDefinitionMode = isBlockInDefinitionMode(rep);
        const visibleObras = filterRepertorioObraRowsForDisplay(
          rep.repertorio_obras,
        );
        const obrasParaTotales = rep.repertorio_obras || [];

        return (
          <div
            key={rep.id}
            className={`flex w-full max-w-full min-w-0 flex-col items-stretch border border-slate-200 ${
              isCompact ? "mb-4 rounded shadow-sm" : "bg-white shadow-sm"
            } overflow-visible ${activeDragId ? "z-10" : ""}`}
          >
            {/* --- TÍTULO STICKY (solo esta fila; el resto del header scrollea) --- */}
            <div
              className={`${stickyBlockTitle ? "sticky top-0 z-10" : ""} flex items-center gap-2 min-w-0 px-2 py-1.5 bg-fixed-indigo-50/95 backdrop-blur-sm border-b border-slate-200`}
            >
                <IconMusic size={14} className="text-fixed-indigo-600 shrink-0" />
                {editingBlock.id === rep.id ? (
                  <input
                    autoFocus
                    type="text"
                    className="w-full min-w-0 text-xs p-1 border border-fixed-indigo-300 rounded outline-none"
                    value={editingBlock.nombre}
                    onChange={(e) =>
                      setEditingBlock({
                        ...editingBlock,
                        nombre: e.target.value,
                      })
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveBlockName();
                    }}
                    onBlur={saveBlockName}
                  />
                ) : (
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span
                      className="font-bold text-slate-800 text-xs uppercase flex items-center gap-2 group cursor-pointer min-w-0 flex-1 overflow-hidden md:flex-initial"
                      onClick={() => isEditor && startEditBlock(rep)}
                      title={isEditor ? "Clic para renombrar el bloque" : undefined}
                    >
                      <span className="truncate">{rep.nombre}</span>
                      {isEditor && (
                        <IconEdit
                          size={12}
                          className={`text-slate-400 shrink-0 ${
                            isCompact
                              ? "opacity-70"
                              : "opacity-0 group-hover:opacity-100"
                          }`}
                        />
                      )}
                    </span>

                    {isEditor && (
                      <button
                        onClick={async () => {
                          const nextValue = !isDefinitionMode;
                          setRepertorios((current) =>
                            current.map((r) =>
                              r.id === rep.id
                                ? {
                                    ...r,
                                    en_definicion: nextValue,
                                    repertorio_obras: (r.repertorio_obras || []).map(
                                      (o) => ({
                                        ...o,
                                        en_definicion: nextValue,
                                      }),
                                    ),
                                  }
                                : r,
                            ),
                          );
                          try {
                            const { error: blockError } = await supabase
                              .from("programas_repertorios")
                              .update({ en_definicion: nextValue })
                              .eq("id", rep.id);
                            if (blockError) throw blockError;

                            const obraIds = (rep.repertorio_obras || []).map(
                              (o) => o.id,
                            );
                            if (obraIds.length > 0) {
                              const { error: obrasError } = await supabase
                                .from("repertorio_obras")
                                .update({ en_definicion: nextValue })
                                .in("id", obraIds);
                              if (obrasError) throw obrasError;
                            }
                          } catch (e) {
                            console.error(
                              "Error al actualizar en_definicion del bloque:",
                              e,
                            );
                            alert(
                              "Error al actualizar el modo de definición del bloque.",
                            );
                            fetchFullRepertoire();
                          }
                        }}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold transition-colors shrink-0 ${
                          isDefinitionMode
                            ? "bg-amber-50 border-amber-300 text-amber-800"
                            : "bg-white border-slate-200 text-slate-500"
                        }`}
                        title="Controla si este bloque está en modo de definición/curaduría"
                      >
                        {isDefinitionMode ? (
                          <>
                            <IconAlertCircle size={12} className="text-amber-500" />
                            <span>Modo Definición</span>
                          </>
                        ) : (
                          <>
                            <IconCheck size={12} className="text-emerald-500" />
                            <span>Definido</span>
                          </>
                        )}
                      </button>
                    )}

                    {!isEditor && isDefinitionMode && (
                      <span
                        className="flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold bg-amber-50 border-amber-300 text-amber-800 shrink-0"
                        title="Este bloque de repertorio aún está en definición"
                      >
                        <IconAlertCircle size={12} className="text-amber-500" />
                        <span>En definición</span>
                      </span>
                    )}
                    </div>
                )}
              </div>

              <div className="bg-fixed-indigo-50/50 px-2 pb-2 pt-1 md:px-2 md:pb-2 flex flex-col gap-1.5 md:flex-row md:flex-wrap md:items-center md:justify-between border-b border-slate-200">
              {editingBlock.id !== rep.id && (
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0 md:flex-1">
                    {onPlayBlock &&
                    visibleObras.some(
                      (item) =>
                        !isRepertorioPlaceholder(item) &&
                        workHasPlayableAudio(item.obras),
                    ) ? (
                      <button
                        type="button"
                        onClick={() => onPlayBlock(rep.id)}
                        className="flex min-h-11 items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs font-bold uppercase text-indigo-700 hover:bg-indigo-50 shrink-0 md:min-h-0 md:gap-1 md:rounded md:px-2 md:py-0.5 md:text-[10px]"
                        title="Abrir playlist de este bloque"
                      >
                        <IconPlay size={14} />
                        Abrir Playlist
                      </button>
                    ) : null}

                    {hasGiraGrupos &&
                      (isEditor ? (
                        <div
                          className="min-w-[8.5rem] flex-1 max-w-full md:flex-none md:w-40 md:max-w-[11rem]"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MultiSelectDropdown
                            compact
                            summaryMode="names"
                            summaryMaxNames={2}
                            label="Grupos"
                            placeholder="Todos…"
                            options={giraGrupoOptions}
                            value={repertorioGrupoIdsFromBlock(rep)}
                            onChange={(arr) =>
                              handleBlockGruposChange(rep, arr)
                            }
                          />
                        </div>
                      ) : (
                        <GiraGrupoChips
                          grupos={repertorioGruposMetaFromBlock(rep)}
                        />
                      ))}

                    {canSeeInstrumentationBadges && (
                      <div
                        className="min-w-0 md:shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <InstrumentationBadges
                          works={mapRepertorioObrasToInstrumentationWorks(
                            rep.repertorio_obras,
                          )}
                          roster={filterRosterForRepertorioBlock(
                            roster,
                            giraGrupos,
                            rep,
                          )}
                          organicoRevisado={!!rep.organico_revisado}
                          organicoComentario={rep.organico_comentario ?? null}
                          repertorioId={rep.id}
                          supabase={supabase}
                          onOrganicoSave={handleBlockOrganicoSave}
                          scopeLabel={rep.nombre || "Bloque"}
                        />
                      </div>
                    )}

                    {/* Badge de Atril (si el usuario tiene asignación) */}
                    {userSeating && (
                      <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white border border-fixed-indigo-200 rounded text-[10px] text-fixed-indigo-700 shadow-sm animate-in fade-in shrink-0">
                        <span className="font-bold">
                          {userSeating.containerName}
                        </span>
                        <span className="text-fixed-indigo-200">|</span>
                        <span className="font-medium">
                          Atril {userSeating.desk}
                        </span>
                      </div>
                    )}
                    </div>
              )}
              <div className="flex items-center justify-between gap-2 md:justify-end md:shrink-0">
                <span className="inline-flex flex-wrap items-center gap-x-1.5 text-[10px] font-mono font-bold text-slate-600 bg-white px-1.5 py-0.5 rounded border">
                  <span className="whitespace-nowrap">
                    Total: {calculateTotalDuration(obrasParaTotales)}
                  </span>
                  {obrasParaTotales.some((o) => o.excluir) ? (
                    <span className="text-slate-500 font-normal whitespace-nowrap">
                      (Neto {calculateNetDuration(obrasParaTotales)})
                    </span>
                  ) : null}
                </span>
                {isEditor && (
                  <button
                    onClick={() => deleteRepertoireBlock(rep.id)}
                    className="text-slate-400 hover:text-red-600 p-1 shrink-0"
                  >
                    <IconTrash size={12} />
                  </button>
                )}
              </div>
            </div>
            {/* ============================================================ */}
            {/* VISTA MÓVIL: TARJETAS COMPACTAS (LESS SPACING)             */}
            {/* ============================================================ */}
            <div className="md:hidden bg-slate-50 p-2 space-y-1">
              {visibleObras.map((item, idx) => {
                if (isRepertorioPlaceholder(item)) {
                  return (
                    <RepertorioPlaceholderMobileCard
                      key={item.id}
                      item={item}
                      idx={idx}
                      isEditor={isEditor}
                      isDefinitionMode={isDefinitionMode}
                      isWorkPendingCuraduria={isWorkPendingCuraduria}
                      getCuraduriaDisplayLabel={getCuraduriaDisplayLabel}
                      onEditPlaceholder={(row, tab) =>
                        openPlaceholderEditModal(row, rep, tab)
                      }
                      moveWork={moveWork}
                      repId={rep.id}
                      visibleCount={visibleObras.length}
                      removePlaceholder={removePlaceholder}
                    />
                  );
                }

                // LÓGICA DE BORDE IZQUIERDO:
                const myPartData = getMyPartUrl(item.obras);
                // Está cargada si existe myPartData y tiene URL
                const hasUploadedPart = !!myPartData?.url;

                const estado = item.obras.estado;
                const { borderClass, cardBorderClass } =
                  getObraEstadoMobileCardStyles(estado);
                const resolvedCardStyles =
                  !estado && hasUploadedPart
                    ? {
                        borderClass: "bg-emerald-500",
                        cardBorderClass: "border-emerald-300 bg-emerald-50/40",
                      }
                    : { borderClass, cardBorderClass };

                return (
                  <div
                    key={item.id}
                    className={`rounded-lg border shadow-sm p-2 relative overflow-hidden ${resolvedCardStyles.cardBorderClass} ${
                      item.excluir
                        ? "opacity-[0.8] saturate-[0.68] grayscale-[0.18] ring-1 ring-inset ring-slate-400/60 bg-slate-100/50"
                        : ""
                    } ${
                      pendingDriveSyncIds.has(item.id)
                        ? "animate-pulse ring-2 ring-amber-400 bg-amber-50"
                        : ""
                    }`}
                    title={
                      pendingDriveSyncIds.has(item.id)
                        ? "Orden aplicado — sincronizando carpetas en Drive…"
                        : item.excluir
                          ? "Excluida de la programación"
                          : undefined
                    }
                  >
                    {/* Barra lateral de estado */}
                    <div
                      className={`absolute left-0 top-0 bottom-0 w-1 ${resolvedCardStyles.borderClass}`}
                    ></div>

                    <div className="flex gap-2 pl-2 pr-1">
                      <div className="flex-1 min-w-0">
                        {isDefinitionMode && isWorkPendingCuraduria(item) && (
                          <span className="inline-flex items-center gap-1 mb-1 text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded border border-amber-200 font-semibold uppercase tracking-wide">
                            <IconAlertCircle size={10} className="text-amber-600 shrink-0" />
                            En definición
                          </span>
                        )}

                        {/* Fila 1: Orden, Compositor, Duración */}
                        <div className="flex justify-between items-center mb-1">
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-0.5 shrink-0">
                              <span className="bg-slate-100 text-slate-500 text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full">
                                {idx + 1}
                              </span>
                              {isEditor ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateWorkDetail(
                                      item.id,
                                      "excluir",
                                      !item.excluir,
                                    )
                                  }
                                  className="rounded-full p-0.5 border border-slate-200 bg-white hover:border-red-200 shadow-sm"
                                  title={
                                    item.excluir
                                      ? "Incluir en la programación"
                                      : "Excluir de la programación"
                                  }
                                >
                                  {item.excluir ? (
                                    <IconEyeOff
                                      size={8}
                                      className="text-red-500"
                                    />
                                  ) : (
                                    <IconEye
                                      size={8}
                                      className="text-slate-400"
                                    />
                                  )}
                                </button>
                              ) : item.excluir ? (
                                <span className="rounded-full p-0.5 border border-red-100 bg-white">
                                  <IconEyeOff
                                    size={8}
                                    className="text-red-500"
                                  />
                                </span>
                              ) : null}
                              {item.excluir && (
                                <span className="text-[8px] bg-slate-200 text-slate-600 px-1 rounded border border-slate-300 font-semibold leading-none py-0.5">
                                  Excl
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide truncate max-w-[150px]">
                              {getComposers(item.obras)}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100 inline-flex items-start justify-end">
                            <RepertorioProgramDurationCell
                              item={item}
                              isEditor={isEditor}
                              updateWorkDetail={updateWorkDetail}
                              compact
                            />
                          </span>
                        </div>

                        {/* Fila 2: Título Multi-línea */}
                        <div className="mb-1">
                          <div className="flex items-center gap-1 flex-wrap">
                            <RepertorioProgramTitleControl
                              item={item}
                              isEditor={isEditor}
                              updateWorkDetail={updateWorkDetail}
                              variant="multiline"
                              compact
                            />
                            {(() => {
                              const tag = getObraEstadoTitleTag(item.obras.estado);
                              return tag ? (
                                <span className={tag.className}>{tag.label}</span>
                              ) : null;
                            })()}
                            {!obraHasScoreRow(item.obras?.obras_particellas) ? (
                              <SinScoreTag size="xs" />
                            ) : null}
                          </div>
                          {canSeeInternalNotes &&
                            (item.obras.estado === "Solicitud" ||
                              item.obras.estado === "Pendiente") &&
                            (item.obras.nota_interna ||
                              item.obras.observaciones ||
                              item.obras.comentarios) && (
                              <div className="group relative w-fit mt-1">
                                <div className="bg-yellow-100 border border-yellow-200 text-yellow-800 text-[10px] px-2 py-0.5 rounded-sm shadow-sm flex items-center gap-1 cursor-help transform -rotate-1 hover:rotate-0 transition-transform origin-left max-w-[160px]">
                                  <span className="text-[9px]">📝</span>
                                  <span className="truncate font-normal">
                                    {(item.obras.nota_interna ||
                                      item.obras.observaciones ||
                                      item.obras.comentarios)
                                      ?.replace(/<[^>]*>?/gm, "")
                                      .trim()
                                      .slice(0, 60)}
                                    {((item.obras.nota_interna ||
                                      item.obras.observaciones ||
                                      item.obras.comentarios)
                                      ?.replace(/<[^>]*>?/gm, "")
                                      .trim().length || 0) > 60
                                      ? "…"
                                      : ""}
                                  </span>
                                </div>
                                <div className="absolute left-0 top-full mt-1 hidden group-hover:block w-56 bg-yellow-50 border border-yellow-200 shadow-xl p-2 rounded text-xs font-normal text-slate-700 z-[60] whitespace-normal animate-in fade-in zoom-in-95">
                                  {(item.obras.nota_interna ||
                                    item.obras.observaciones ||
                                    item.obras.comentarios)
                                    ?.replace(/<[^>]*>?/gm, " ")
                                    .replace(/\s+/g, " ")
                                    .trim()}
                                </div>
                              </div>
                            )}
                          {getArranger(item.obras) !== "-" && (
                            <p className="text-[10px] text-slate-400 italic mt-0.5">
                              Arr: {getArranger(item.obras)}
                            </p>
                          )}
                        </div>

                        {/* Fila 3: Instrumentación + Mi Parte */}
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="text-[10px] font-mono text-slate-500 bg-slate-50 px-1 rounded">
                            {item.obras.instrumentacion ||
                              calculateInstrumentation(
                                item.obras.obras_particellas,
                              ) ||
                              "-"}
                          </span>
                          {renderMyPartBadge(item.obras)}
                        </div>

                        <ConcertoFragmentoBloque entrada={concertoPorFila[String(item.id)]} siempreAbierta />
                        {/* Fila 4: Notas (misma línea stick-it que escritorio en lectura) */}
                        {(item.notas_especificas?.trim() || isEditor) && (
                          <div className="mb-2">
                            <NotasProgramaStickyCell
                              item={item}
                              isEditor={isEditor}
                              updateWorkDetail={updateWorkDetail}
                              shrinkWhenEmpty
                            />
                          </div>
                        )}

                {/* Fila 5: Solistas */}
                        {(item.ids_solistas || item.id_solista) && (
                          <div className="flex flex-wrap items-center gap-1 mb-2">
                            {(
                              item.ids_solistas ||
                              (item.id_solista ? [item.id_solista] : [])
                            ).map((id) => {
                              const m = musicians.find((mus) => mus.id === id);
                              return m ? (
                                <span
                                  key={id}
                                  className="text-[10px] font-bold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-100"
                                >
                                  ★ {seatingApellidoNombre(m)}
                                </span>
                              ) : null;
                            })}
                          </div>
                        )}

                        {/* Fila 6: Curaduría (editores siempre; músicos solo si ya hay decisión u observación) */}
                        {isDefinitionMode &&
                          (isEditor ||
                            !isWorkPendingCuraduria(item) ||
                            !!item.observacion_curaduria?.trim()) && (
                          <div className="mb-2 mt-1 border-t border-amber-100 pt-1">
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-1">
                                <span className="text-[9px] uppercase tracking-wide text-amber-700 font-semibold">
                                  Curaduría
                                </span>
                                {item.estado_curaduria === "Aceptado" && (
                                  <IconCheck
                                    size={10}
                                    className="text-emerald-600"
                                  />
                                )}
                                {item.estado_curaduria === "Rechazado" && (
                                  <IconX size={10} className="text-red-600" />
                                )}
                                {!item.estado_curaduria ||
                                  item.estado_curaduria === "Propuesto" ? (
                                  <IconAlertCircle
                                    size={10}
                                    className="text-amber-500"
                                  />
                                ) : null}
                              </div>
                              {isEditor ? (
                                <div className="flex flex-col gap-1">
                                  <select
                                    value={item.estado_curaduria || "Propuesto"}
                                    onChange={(e) =>
                                      updateWorkDetail(
                                        item.id,
                                        "estado_curaduria",
                                        e.target.value,
                                      )
                                    }
                                    className={`w-full text-[10px] px-2 py-1 rounded border focus:outline-none focus:ring-1 ${
                                      item.estado_curaduria === "Aceptado"
                                        ? "bg-emerald-50 border-emerald-300 text-emerald-700 focus:ring-emerald-400"
                                        : item.estado_curaduria === "Rechazado"
                                          ? "bg-red-50 border-red-300 text-red-700 focus:ring-red-400"
                                          : "bg-amber-50 border-amber-300 text-amber-800 focus:ring-amber-400"
                                    }`}
                                  >
                                    <option value="Propuesto">Propuesto</option>
                                    <option value="Aceptado">Aceptado</option>
                                    <option value="Rechazado">Rechazado</option>
                                  </select>
                                  <input
                                    type="text"
                                    className="w-full text-[10px] px-2 py-1 rounded border border-slate-200 focus:outline-none focus:ring-1 focus:ring-slate-300"
                                    placeholder="Observación de curaduría..."
                                    defaultValue={item.observacion_curaduria || ""}
                                    onBlur={(e) =>
                                      updateWorkDetail(
                                        item.id,
                                        "observacion_curaduria",
                                        e.target.value,
                                      )
                                    }
                                  />
                                </div>
                              ) : (
                                <div className="flex flex-col gap-1">
                                  <span
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                                      item.estado_curaduria === "Aceptado"
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                        : item.estado_curaduria === "Rechazado"
                                          ? "bg-red-50 text-red-700 border border-red-200"
                                          : "bg-amber-50 text-amber-800 border border-amber-200"
                                    }`}
                                  >
                                    {getCuraduriaDisplayLabel(item.estado_curaduria, {
                                      forMusician: !isEditor,
                                    })}
                                  </span>
                                  {item.observacion_curaduria && (
                                    <p className="text-[10px] text-slate-600 leading-tight">
                                      {item.observacion_curaduria}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Fila 7: Botonera inferior */}
                        <div className="pt-1 border-t border-slate-50 flex justify-between items-center">
                          <div className="flex gap-3">
                            {(item.google_drive_shortcut_id ||
                              item.obras.link_drive) && (
                              <a
                                href={item.obras.link_drive}
                                target="_blank"
                                rel="noreferrer"
                                className="text-blue-600 flex items-center gap-1 text-[10px] font-medium"
                              >
                                <IconDrive size={12} /> Drive
                              </a>
                            )}
                            {item.obras.link_youtube && (
                              <AudioLinksButton
                                links={item.obras.link_youtube}
                                className="text-red-600 flex items-center gap-1 text-[10px] font-medium"
                              >
                                <IconYoutube size={12} /> Video
                              </AudioLinksButton>
                            )}
                            {onPlayWork && workHasPlayableAudio(item.obras) && (
                              <button
                                type="button"
                                onClick={() => onPlayWork(item.obras.id, rep.id)}
                                className="flex min-h-11 items-center gap-1.5 px-2 text-xs font-medium text-indigo-600 sm:min-h-0 sm:gap-1 sm:px-0 sm:text-[10px]"
                              >
                                <IconPlay size={16} /> Play
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-1">
                            <CommentButton
                              supabase={supabase}
                              entityType="OBRA"
                              entityId={item.id}
                              onClick={() =>
                                setCommentsState({
                                  type: "OBRA",
                                  id: item.id,
                                  title: item.obras.titulo,
                                })
                              }
                              className="text-slate-400 hover:text-fixed-indigo-600 p-1"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Columna de acciones (orden / editar / borrar) */}
                      {isEditor && (
                        <div className="flex flex-col items-center justify-between py-1">
                          <button
                            onClick={() => moveWork(rep.id, item.id, -1)}
                            disabled={idx === 0}
                            className="w-7 h-7 flex items-center justify-center rounded-full bg-slate-100 text-slate-700 shadow-sm hover:bg-slate-200 disabled:opacity-25"
                            title="Mover arriba"
                          >
                            <IconChevronDown size={14} className="rotate-180" />
                          </button>
                          <button
                            onClick={() => openEditModal(item)}
                            className="w-7 h-7 mt-1 mb-1 flex items-center justify-center rounded-full bg-slate-100 text-slate-700 shadow-sm hover:bg-slate-200"
                            title="Editar obra"
                          >
                            <IconEdit size={14} />
                          </button>
                          <button
                            onClick={() => moveWork(rep.id, item.id, 1)}
                            disabled={idx === visibleObras.length - 1}
                            className="w-7 h-7 flex items-center justify-center rounded-full bg-slate-100 text-slate-700 shadow-sm hover:bg-slate-200 disabled:opacity-25"
                            title="Mover abajo"
                          >
                            <IconChevronDown size={14} />
                          </button>
                          <button
                            onClick={() => removeWork(item.id)}
                            className="w-7 h-7 mt-1 flex items-center justify-center rounded-full bg-red-50 text-red-500 shadow-sm hover:bg-red-100"
                            title="Eliminar obra"
                          >
                            <IconTrash size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ============================================================ */}
            {/* VISTA ESCRITORIO: TABLA (Visible solo en md o superior)      */}
            {/* ============================================================ */}
            <div className="hidden min-w-0 w-full max-w-none pb-4 md:block md:overflow-x-auto md:overflow-y-visible">
              <table
                className={`block w-full border-collapse text-left text-xs [&_thead]:block [&_thead]:w-full [&_tbody]:block [&_tbody]:w-full [&_tr]:grid [&_tr]:w-full ${
                  isDefinitionMode
                    ? "min-w-[calc(584px+48.75rem)] [&_tr]:[grid-template-columns:26px_22px_32px_minmax(20rem,1fr)_140px_124px_90px_88px_62px_14rem_10.5rem_4.25rem]"
                    : "min-w-[calc(444px+48.75rem)] [&_tr]:[grid-template-columns:26px_22px_32px_minmax(20rem,1fr)_124px_90px_88px_62px_14rem_10.5rem_4.25rem]"
                }`}
              >
                {/* El ancho lo define el grid de cada fila (arriba, en la tabla). Estas col quedan como referencia. */}
                <colgroup>
                  <col style={{ width: "26px" }} />
                  <col style={{ width: "22px" }} />
                  <col style={{ width: "32px" }} />
                  <col style={{ width: "40%" }} />
                  {isDefinitionMode && <col style={{ width: "140px" }} />}
                  <col style={{ width: "124px" }} />
                  <col style={{ width: "90px" }} />
                  <col style={{ width: "88px" }} />
                  <col style={{ width: "62px" }} />
                  <col />
                  <col style={{ width: "188px" }} />
                  <col style={{ width: "32px" }} />
                </colgroup>

                <thead className={tableHeaderClasses(isCompact)}>
                  <tr className="border-l-2 border-transparent">
                    <th className="px-0 py-1 w-[26px]" aria-label="Arrastrar" />
                    <th className="px-0 py-1 text-center">#</th>
                    <th className="px-0 py-1 text-center">GD</th>
                    <th className="p-1">Compositor / Obra</th>
                    {isDefinitionMode && (
                      <th className="p-1 text-center">Curaduría</th>
                    )}
                    <th className="p-1 text-center">Instr.</th>
                    <th
                      className="p-1 text-center"
                      title="Cursiva = duración solo este programa. Pase el mouse para editar."
                    >
                      Dur.
                    </th>
                    <th className="p-1">Solista</th>
                    <th className="p-1">Arr.</th>
                    <th className="p-1">Notas</th>
                    <th
                      className="flex items-center justify-start px-0 py-1 text-slate-500"
                      title="Arcos, YouTube y acciones"
                      scope="col"
                    >
                      <span className="sr-only">Arcos, YouTube y acciones</span>
                      <span className="inline-flex items-center justify-start gap-0 opacity-80">
                        <IconViolin size={11} aria-hidden />
                        <IconYoutube size={11} className="opacity-70" aria-hidden />
                      </span>
                    </th>
                    <th className="flex items-center justify-center px-0 py-1 text-center">Excl.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isEditor && activeDragId && (
                    <BlockDropZoneRow
                      zoneId={BLOCK_ZONE_START(rep.id)}
                      colSpan={isDefinitionMode ? 12 : 11}
                      label={
                        (visibleObras || []).length === 0
                          ? "Soltar aquí para agregar la primera obra"
                          : "Soltar aquí para colocar al inicio"
                      }
                    />
                  )}
                  {visibleObras.map((item, idx) =>
                    isRepertorioPlaceholder(item) ? (
                      <SortableRepertorioRow
                        key={item.id}
                        item={item}
                        rep={rep}
                        idx={idx}
                        rowClassName={`group bg-violet-50/60 hover:bg-violet-50 border-l-2 border-dashed border-violet-400${
                          item.excluir
                            ? " opacity-[0.8] saturate-[0.68] grayscale-[0.18] ring-1 ring-inset ring-slate-400/60 [&_td]:bg-slate-100/45 [&_td]:text-slate-500"
                            : ""
                        }`}
                        rowTitle={
                          item.excluir
                            ? "Reserva excluida de la programación"
                            : "Reserva de planificación"
                        }
                        isEditor={isEditor}
                        isCompact={isCompact}
                        moveWork={moveWork}
                        isFirst={idx === 0}
                        isLast={idx === visibleObras.length - 1}
                        dragOverId={dragOverId}
                        isPendingDriveSync={pendingDriveSyncIds.has(item.id)}
                      >
                        <RepertorioPlaceholderDesktopCells
                          item={item}
                          isEditor={isEditor}
                          isDefinitionMode={isDefinitionMode}
                          getCuraduriaDisplayLabel={getCuraduriaDisplayLabel}
                          onEditPlaceholder={(row, tab) =>
                        openPlaceholderEditModal(row, rep, tab)
                      }
                          removePlaceholder={removePlaceholder}
                        />
                      </SortableRepertorioRow>
                    ) : (
                    <SortableRepertorioRow
                      key={item.id}
                      item={item}
                      rep={rep}
                      idx={idx}
                      rowClassName={`group ${getObraEstadoProgramRowClass(item.obras.estado)}${
                        item.excluir
                          ? " opacity-[0.8] saturate-[0.68] grayscale-[0.18] ring-1 ring-inset ring-slate-400/60 [&_td]:bg-slate-100/45 [&_td]:text-slate-500"
                          : ""
                      }`}
                      rowTitle={item.excluir ? "Excluida de la programación" : undefined}
                      isEditor={isEditor}
                      isCompact={isCompact}
                      moveWork={moveWork}
                      isFirst={idx === 0}
                      isLast={idx === visibleObras.length - 1}
                      dragOverId={dragOverId}
                      isPendingDriveSync={pendingDriveSyncIds.has(item.id)}
                    >
                      <td className="px-0 py-1 text-center">
                        {item.obras.estado === "Informativo" ? (
                          <span className="text-slate-300 text-[10px]" title="Obra informativa (sin archivo)">—</span>
                        ) : item.google_drive_shortcut_id ? (
                          item.obras.link_drive ? (
                            <a
                              href={item.obras.link_drive}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex justify-center text-slate-600 hover:text-fixed-indigo-600"
                              title="Abrir carpeta original en Drive"
                            >
                              <IconDrive className="w-3 h-3" />
                            </a>
                          ) : (
                            <IconDrive className="w-3 h-3 mx-auto text-slate-600" />
                          )
                        ) : item.obras.link_drive ? (
                          <a
                            href={item.obras.link_drive}
                            target="_blank"
                            rel="noreferrer"
                            className="block w-2 h-2 bg-amber-400 rounded-full mx-auto"
                            title="Abrir carpeta original en Drive"
                          ></a>
                        ) : (
                          <span className="text-slate-200">-</span>
                        )}
                      </td>
                      <td
                        className="min-w-0 p-1 align-middle text-slate-800"
                        title={stripRepertorioTitleHtml(effectiveRepertorioObraTitle(item))}
                      >
                        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-start sm:gap-2">
                          <div className="flex w-[6.5rem] max-w-[38%] min-w-[4.5rem] shrink flex-col items-center justify-center text-center text-slate-600">
                            <div className="flex w-full flex-col items-center justify-center gap-1">
                              <div
                                className="min-w-0 w-full space-y-1"
                                title={getComposers(item.obras)}
                              >
                                {getComposersNameParts(item.obras).map((c, i) => (
                                  <div
                                    key={i}
                                    className={`min-w-0 ${i > 0 ? "pt-1 border-t border-slate-100" : ""}`}
                                  >
                                    <div className="break-words text-[11px] font-semibold text-slate-700 leading-tight">
                                      {c.apellido}
                                    </div>
                                    {c.nombre ? (
                                      <div className="break-words text-[10px] font-medium normal-case tracking-normal text-slate-500 leading-tight">
                                        {c.nombre}
                                      </div>
                                    ) : null}
                                  </div>
                                ))}
                              </div>
                              {renderMyPartBadge(item.obras)}
                            </div>
                          </div>
                          <div className="flex min-w-[12rem] flex-1 shrink-0 basis-[12rem] flex-col gap-1">
                            <div className="flex min-w-0 flex-wrap items-center gap-1">
                              <RepertorioProgramTitleControl
                                item={item}
                                isEditor={isEditor}
                                updateWorkDetail={updateWorkDetail}
                              />
                              {(() => {
                                const tag = getObraEstadoTitleTag(item.obras.estado);
                                return tag ? (
                                  <span className={`ml-1 ${tag.className}`}>{tag.label}</span>
                                ) : null;
                              })()}
                              {!obraHasScoreRow(item.obras?.obras_particellas) ? (
                                <SinScoreTag size="xs" className="ml-1" />
                              ) : null}
                              {isDefinitionMode &&
                                isWorkPendingCuraduria(item) && (
                                  <span className="ml-1 text-[8px] bg-amber-100 text-amber-800 px-1 rounded border border-amber-200 align-text-top font-semibold">
                                    EN DEF.
                                  </span>
                                )}
                            </div>
                            {canSeeInternalNotes && (item.obras.estado === "Solicitud" || item.obras.estado === "Pendiente") && (item.obras.nota_interna || item.obras.observaciones || item.obras.comentarios) && (
                              <div className="group relative max-w-full">
                                <div className="flex max-w-full cursor-help items-center gap-1 rounded-sm border border-yellow-200 bg-yellow-100 px-2 py-0.5 text-[10px] text-yellow-800 shadow-sm transition-transform hover:rotate-0 origin-left -rotate-1">
                                  <span className="text-[9px] shrink-0">📝</span>
                                  <span className="min-w-0 truncate font-normal">
                                    {(item.obras.nota_interna || item.obras.observaciones || item.obras.comentarios)?.replace(/<[^>]*>?/gm, "").trim().slice(0, 60)}
                                    {((item.obras.nota_interna || item.obras.observaciones || item.obras.comentarios)?.replace(/<[^>]*>?/gm, "").trim().length || 0) > 60 ? "…" : ""}
                                  </span>
                                </div>
                                <div className="absolute left-0 top-full z-[60] mt-1 hidden w-56 rounded border border-yellow-200 bg-yellow-50 p-2 text-xs font-normal whitespace-normal text-slate-700 shadow-xl group-hover:block animate-in fade-in zoom-in-95">
                                  {(item.obras.nota_interna || item.obras.observaciones || item.obras.comentarios)?.replace(/<[^>]*>?/gm, " ").replace(/\s+/g, " ").trim()}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      {isDefinitionMode && (
                        <td className="p-1 text-center align-middle">
                          <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-1">
                                {item.estado_curaduria === "Aceptado" && (
                                  <IconCheck
                                    size={12}
                                    className="text-emerald-600 shrink-0"
                                  />
                                )}
                                {item.estado_curaduria === "Rechazado" && (
                                  <IconX
                                    size={12}
                                    className="text-red-600 shrink-0"
                                  />
                                )}
                                {!item.estado_curaduria ||
                                  item.estado_curaduria === "Propuesto" ? (
                                  <IconAlertCircle
                                    size={12}
                                    className="text-amber-500 shrink-0"
                                  />
                                ) : null}
                                {isEditor ? (
                                  <select
                                    value={item.estado_curaduria || "Propuesto"}
                                    onChange={(e) =>
                                      updateWorkDetail(
                                        item.id,
                                        "estado_curaduria",
                                        e.target.value,
                                      )
                                    }
                                    className={`flex-1 min-w-[80px] text-[10px] px-1.5 py-0.5 rounded border focus:outline-none focus:ring-1 ${
                                      item.estado_curaduria === "Aceptado"
                                        ? "bg-emerald-50 border-emerald-300 text-emerald-700 focus:ring-emerald-400"
                                        : item.estado_curaduria === "Rechazado"
                                          ? "bg-red-50 border-red-300 text-red-700 focus:ring-red-400"
                                          : "bg-amber-50 border-amber-300 text-amber-800 focus:ring-amber-400"
                                    }`}
                                  >
                                    <option value="Propuesto">Propuesto</option>
                                    <option value="Aceptado">Aceptado</option>
                                    <option value="Rechazado">Rechazado</option>
                                  </select>
                                ) : (
                                  <span
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                                      item.estado_curaduria === "Aceptado"
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                        : item.estado_curaduria === "Rechazado"
                                          ? "bg-red-50 text-red-700 border border-red-200"
                                          : "bg-amber-50 text-amber-800 border border-amber-200"
                                    }`}
                                  >
                                    {getCuraduriaDisplayLabel(item.estado_curaduria, {
                                      forMusician: !isEditor,
                                    })}
                                  </span>
                                )}
                              </div>
                              {isEditor && (
                                <input
                                  type="text"
                                  className="w-full text-[10px] px-1.5 py-0.5 rounded border border-slate-200 focus:outline-none focus:ring-1 focus:ring-slate-300"
                                  placeholder="Obs. curaduría…"
                                  defaultValue={item.observacion_curaduria || ""}
                                  onBlur={(e) =>
                                    updateWorkDetail(
                                      item.id,
                                      "observacion_curaduria",
                                      e.target.value,
                                    )
                                  }
                                />
                              )}
                              {!isEditor && item.observacion_curaduria && (
                                <p className="text-[10px] text-slate-600 leading-tight">
                                  {item.observacion_curaduria}
                                </p>
                              )}
                          </div>
                        </td>
                      )}
                      <td className="p-1 text-center whitespace-pre-line text-[10px] text-slate-500 font-mono">
                        {item.obras.instrumentacion ||
                          calculateInstrumentation(
                            item.obras.obras_particellas,
                          ) ||
                          "-"}
                      </td>
                      <td className="p-1 text-center align-middle min-w-0">
                        <RepertorioProgramDurationCell
                          item={item}
                          isEditor={isEditor}
                          updateWorkDetail={updateWorkDetail}
                          compact={false}
                        />
                      </td>
                      <td className="p-0 border-l border-slate-100 align-middle">
                        {isEditor ? (
                          <div className="px-1">
                            <MultiSoloistSelect
                              selectedIds={
                                item.ids_solistas ||
                                (item.id_solista ? [item.id_solista] : [])
                              }
                              musicians={musicians}
                              isEditor={true}
                              onAdd={(newId) => {
                                const current =
                                  item.ids_solistas ||
                                  (item.id_solista ? [item.id_solista] : []);
                                updateWorkDetail(item.id, "ids_solistas", [
                                  ...current,
                                  newId,
                                ]);
                              }}
                              onRemove={(removeId) => {
                                const current =
                                  item.ids_solistas ||
                                  (item.id_solista ? [item.id_solista] : []);
                                updateWorkDetail(
                                  item.id,
                                  "ids_solistas",
                                  current.filter((id) => id !== removeId),
                                );
                              }}
                            />
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-1 p-1">
                            {(
                              item.ids_solistas ||
                              (item.id_solista ? [item.id_solista] : [])
                            ).length > 0 ? (
                              (
                                item.ids_solistas ||
                                (item.id_solista ? [item.id_solista] : [])
                              ).map((id) => {
                                const m = musicians.find(
                                  (mus) => mus.id === id,
                                );
                                return m ? (
                                  <span
                                    key={id}
                                    className="text-[10px] font-bold text-fixed-indigo-700 bg-fixed-indigo-50 px-1.5 py-0.5 rounded border border-fixed-indigo-100 truncate max-w-[100px]"
                                  >
                                    {seatingApellidoInicial(m)}
                                  </span>
                                ) : null;
                              })
                            ) : (
                              <span className="text-[10px] text-slate-300 italic p-1">
                                -
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="p-1 truncate text-slate-500">
                        {getArranger(item.obras)}
                      </td>
                      <td className="w-full min-w-0 border-l border-slate-100 p-0 align-top">
                        <ConcertoFragmentoBloque entrada={concertoPorFila[String(item.id)]} siempreAbierta />
                        <NotasProgramaStickyCell
                          item={item}
                          isEditor={isEditor}
                          updateWorkDetail={updateWorkDetail}
                          shrinkWhenEmpty
                        />
                      </td>
                      <td className="overflow-hidden px-0 py-0.5 align-middle">
                        {(() => {
                          const obraArcos =
                            arcosByWork[item.obras?.id ?? item.id_obra] ?? [];
                          const arcoSel =
                            item.id_arco_seleccionado != null &&
                            item.id_arco_seleccionado !== ""
                              ? obraArcos.find(
                                  (a) =>
                                    String(a.id) ===
                                    String(item.id_arco_seleccionado),
                                )
                              : null;
                          const arcTitle =
                            arcoSel?.nombre ?? "Sin set de arcos";
                          const arcDriveHref = arcoSel?.link || null;
                          return (
                            <div className="flex min-w-0 flex-nowrap items-center justify-start gap-0">
                              <div
                                className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded transition-colors ${isEditor ? "hover:bg-slate-100/90" : ""}`}
                                title={
                                  isEditor
                                    ? `${arcTitle} · Click para elegir set`
                                    : arcTitle
                                }
                              >
                                <IconViolin
                                  size={14}
                                  className={`pointer-events-none ${item.id_arco_seleccionado ? "text-emerald-600" : "text-slate-400"}`}
                                  aria-hidden
                                />
                                {isEditor ? (
                                  <select
                                    value={item.id_arco_seleccionado || ""}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      if (val === "NEW_SET_ACTION") {
                                        const nombreSet = prompt(
                                          "Nombre para el nuevo set de arcos:",
                                          `Arcos ${new Date().getFullYear()}`,
                                        );
                                        if (!nombreSet?.trim()) return;
                                        handleCreateBowingSetForManager(
                                          item.obras?.id ?? item.id_obra,
                                          item.obras?.titulo ?? "",
                                          nombreSet.trim(),
                                          rep.id,
                                        )
                                          .then((result) => {
                                            if (result?.newArcoId) {
                                              handleArcoSelectionChange(
                                                item,
                                                result.newArcoId,
                                                rep.id,
                                              );
                                              fetchFullRepertoire();
                                            }
                                          })
                                          .catch((err) => {
                                            console.error(
                                              "Error creando set de arcos:",
                                              err,
                                            );
                                            alert(
                                              err?.message ||
                                                "Error al crear set de arcos.",
                                            );
                                          });
                                      } else {
                                        handleArcoSelectionChange(
                                          item,
                                          val === "" ? null : val,
                                          rep.id,
                                        );
                                      }
                                    }}
                                    className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                                    aria-label="Seleccionar set de arcos"
                                  >
                                    <option value="">-- Sin definir --</option>
                                    {obraArcos.map((arco) => (
                                      <option key={arco.id} value={arco.id}>
                                        {arco.nombre}
                                      </option>
                                    ))}
                                    <option disabled>──────────</option>
                                    <option value="NEW_SET_ACTION">
                                      + Crear Nuevo Set...
                                    </option>
                                  </select>
                                ) : null}
                              </div>
                              {arcDriveHref ? (
                                <a
                                  href={arcDriveHref}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="flex shrink-0 items-center justify-center rounded p-0.5 text-slate-400 hover:bg-fixed-indigo-50 hover:text-fixed-indigo-600"
                                  title="Carpeta de arcos en Drive"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <IconLink size={11} />
                                </a>
                              ) : null}
                              {item.obras.link_youtube ? (
                                <AudioLinksButton
                                  links={item.obras.link_youtube}
                                  className="flex shrink-0 items-center justify-center rounded p-0.5 text-red-600 hover:bg-red-50"
                                  title="YouTube"
                                  ariaLabel="Abrir audio / video"
                                >
                                  <IconYoutube size={13} />
                                </AudioLinksButton>
                              ) : null}
                              {onPlayWork && workHasPlayableAudio(item.obras) ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onPlayWork(item.obras.id, rep.id);
                                  }}
                                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-indigo-600 hover:bg-indigo-50 sm:h-8 sm:w-8 sm:rounded"
                                  title="Reproducir"
                                >
                                  <IconPlay size={16} />
                                </button>
                              ) : null}
                              <CommentButton
                                supabase={supabase}
                                entityType="OBRA"
                                entityId={item.id}
                                onClick={() =>
                                  setCommentsState({
                                    type: "OBRA",
                                    id: item.id,
                                    title: item.obras.titulo,
                                  })
                                }
                                className="p-0.5"
                              />
                              {isEditor ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => openEditModal(item)}
                                    className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-fixed-indigo-600"
                                    title="Editar obra"
                                  >
                                    <IconEdit size={12} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => removeWork(item.id)}
                                    className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                    title="Quitar del programa"
                                  >
                                    <IconTrash size={12} />
                                  </button>
                                </>
                              ) : null}
                            </div>
                          );
                        })()}
                      </td>
                      <td className="flex items-center justify-center p-1 text-center">
                        {isEditor ? (
                          <input
                            type="checkbox"
                            className="cursor-pointer accent-red-600"
                            checked={!!item.excluir}
                            onChange={(e) =>
                              updateWorkDetail(
                                item.id,
                                "excluir",
                                e.target.checked,
                              )
                            }
                            title="Excluir de la programación"
                          />
                        ) : item.excluir ? (
                          <span className="text-red-600 font-bold text-[10px]">
                            NO
                          </span>
                        ) : (
                          <span className="text-slate-200">-</span>
                        )}
                      </td>
                    </SortableRepertorioRow>
                    )
                  )}
                  {isEditor && activeDragId && visibleObras.length > 0 && (
                    <BlockDropZoneRow
                      zoneId={BLOCK_ZONE_END(rep.id)}
                      colSpan={isDefinitionMode ? 12 : 11}
                      label="Soltar aquí para colocar al final"
                    />
                  )}
                  {isEditor && !isCompact && (
                    <QuickWorkRow
                      rep={rep}
                      definitionMode={isDefinitionMode}
                      isEditor={isEditor}
                      user={user}
                      supabase={supabase}
                      addWorkToBlock={addWorkToBlock}
                      fetchFullRepertoire={fetchFullRepertoire}
                      setQuickEntryFollowup={setQuickEntryFollowup}
                    />
                  )}
                </tbody>
              </table>
            </div>

            {isEditor && (
              <div className="bg-slate-50 border-t p-1">
                <button
                  onClick={() => {
                    setActiveRepertorioId(rep.id);
                    setIsAddModalOpen(true);
                  }}
                  className="w-full py-1 text-slate-400 hover:text-fixed-indigo-600 text-[10px] font-bold uppercase flex justify-center gap-1 hover:bg-slate-100"
                >
                  <IconPlus size={10} /> Agregar Obra
                </button>
              </div>
            )}
          </div>
        );
      })}
        </SortableContext>

        <DragOverlay dropAnimation={null} zIndex={9998}>
          {activeDragItemData ? (
            <div className="bg-white border border-slate-200 rounded-lg shadow-xl p-2 flex items-center gap-3 min-w-[280px] pointer-events-none">
              <IconGripVertical size={16} className="text-slate-400 shrink-0" />
              <span className="text-slate-500 font-bold text-xs w-5 text-center shrink-0">#</span>
              {isRepertorioPlaceholder(activeDragItemData.item) ? (
                <>
                  <span className="text-[10px] font-bold text-violet-700 uppercase shrink-0">
                    A definir
                  </span>
                  <span className="text-[11px] font-medium text-slate-800 truncate max-w-[220px]">
                    {activeDragItemData.item.titulo_placeholder}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-[11px] text-slate-600 truncate max-w-[120px]">
                    {getComposers(activeDragItemData.item.obras)}
                  </span>
                  <span className={`text-[11px] font-medium truncate max-w-[180px] ${hasRepertorioObraTitleOverride(activeDragItemData.item) ? "text-indigo-900" : "text-slate-800"}`} title={stripRepertorioTitleHtml(effectiveRepertorioObraTitle(activeDragItemData.item))}>
                    <RichTextPreview content={effectiveRepertorioObraTitle(activeDragItemData.item)} />
                  </span>
                </>
              )}
              <span
                className={`text-[10px] font-mono text-slate-500 shrink-0 ${hasRepertorioObraDurationOverride(activeDragItemData.item) ? "italic text-indigo-800" : ""}`}
              >
                {formatRepertorioDuracionVisible(
                  effectiveRepertorioObraDurationSeconds(activeDragItemData.item),
                )}
              </span>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {!isCompact && (
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            {syncingDrive && (
              <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded">
                <IconLoader className="animate-spin inline mr-1" />
                Sincronizando carpetas de Drive
              </span>
            )}
          </div>
          {isEditor && (
            <button
              onClick={addRepertoireBlock}
              className="bg-fixed-indigo-600 text-white px-3 py-2 rounded text-sm font-bold flex items-center gap-2"
            >
              <IconPlus size={16} /> Bloque
            </button>
          )}
        </div>
      )}
        </>
      )}

      {isAddModalOpen && isEditor && (
        <RepertoireWorkPickerModal
          supabase={supabase}
          programId={programId}
          onClose={() => {
            setIsAddModalOpen(false);
            setShowReservaPanel(false);
          }}
          mode="select"
          multiSelect
          destinationBlocks={repertorios}
          defaultDestinationBlockId={activeRepertorioId}
          onSelectWorks={(workIds, _works, destination) =>
            addWorksToBlock(workIds, destination)
          }
          onSelectWork={(workId) => addWorkToBlock(workId)}
          showCreateRequest
          onCreateRequest={() => {
            setIsAddModalOpen(false);
            openCreateModal();
          }}
          allowPlaceholderReserve
          placeholderReserve={{
            open: showReservaPanel,
            onToggleOpen: () => setShowReservaPanel((v) => !v),
            draft: reservaDraft,
            onDraftChange: setReservaDraft,
            saving: savingReserva,
            onSubmit: async () => {
              setSavingReserva(true);
              const result = await addPlaceholderToBlock({
                titulo: reservaDraft.titulo,
                duracionRaw: reservaDraft.duracion,
                instrumentacion: reservaDraft.instrumentacion,
                notas: reservaDraft.notas,
              });
              setSavingReserva(false);
              if (result?.error) alert(result.error);
            },
          }}
        />
      )}

      {quickEntryFollowup && (
        <ModalPortal onClose={() => setQuickEntryFollowup(null)}>
          <div className="bg-white w-full max-w-md rounded-xl shadow-2xl p-5 overflow-hidden animate-in zoom-in-95">
            <h3 className="text-sm font-bold text-slate-800 mb-1 flex items-center gap-2">
              <IconLink size={16} className="text-fixed-indigo-600" />
              Enlaces de la nueva obra
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              ¿Deseas agregar los enlaces ahora?
            </p>
            {(quickEntryFollowup.composerLabel || quickEntryFollowup.titulo) && (
              <div className="mb-3 rounded border border-slate-200 bg-slate-50 px-3 py-2">
                <div className="text-[11px] font-semibold text-slate-600 truncate">
                  {quickEntryFollowup.composerLabel}
                </div>
                <div className="text-[11px] text-slate-700 font-medium mt-0.5 line-clamp-2">
                  <RichTextPreview content={quickEntryFollowup.titulo} />
                </div>
              </div>
            )}
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Tipo de registro
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setQuickEntryFollowup((prev) => ({
                        ...prev,
                        estado: "Solicitud",
                      }))
                    }
                    className={`flex-1 px-2 py-1.5 text-[11px] font-semibold rounded border ${
                      (quickEntryFollowup.estado || "Solicitud") === "Solicitud"
                        ? "bg-amber-50 border-amber-400 text-amber-800"
                        : "bg-white border-slate-300 text-slate-500"
                    }`}
                  >
                    Solicitud
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setQuickEntryFollowup((prev) => ({
                        ...prev,
                        estado: "Informativo",
                      }))
                    }
                    className={`flex-1 px-2 py-1.5 text-[11px] font-semibold rounded border ${
                      quickEntryFollowup.estado === "Informativo"
                        ? "bg-sky-50 border-sky-400 text-sky-700"
                        : "bg-white border-slate-300 text-slate-500"
                    }`}
                  >
                    Informativo
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Carpeta Drive de material
                </label>
                <input
                  type="text"
                  value={quickEntryFollowup.link_drive || ""}
                  onChange={(e) =>
                    setQuickEntryFollowup((prev) => ({
                      ...prev,
                      link_drive: e.target.value,
                    }))
                  }
                  placeholder="URL de carpeta en Drive..."
                  className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs outline-none focus:ring-1 focus:ring-fixed-indigo-500 focus:border-fixed-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Link Audio / Video
                </label>
                <input
                  type="text"
                  value={quickEntryFollowup.link_youtube || ""}
                  onChange={(e) =>
                    setQuickEntryFollowup((prev) => ({
                      ...prev,
                      link_youtube: e.target.value,
                    }))
                  }
                  placeholder="Spotify / YouTube..."
                  className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs outline-none focus:ring-1 focus:ring-fixed-indigo-500 focus:border-fixed-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Observaciones (públicas)
                </label>
                <textarea
                  value={quickEntryFollowup.observaciones || ""}
                  onChange={(e) =>
                    setQuickEntryFollowup((prev) => ({
                      ...prev,
                      observaciones: e.target.value,
                    }))
                  }
                  rows={3}
                  className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs outline-none focus:ring-1 focus:ring-fixed-indigo-500 focus:border-fixed-indigo-500 resize-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Comentarios (internos)
                </label>
                <textarea
                  value={quickEntryFollowup.comentarios || ""}
                  onChange={(e) =>
                    setQuickEntryFollowup((prev) => ({
                      ...prev,
                      comentarios: e.target.value,
                    }))
                  }
                  rows={3}
                  className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs outline-none focus:ring-1 focus:ring-fixed-indigo-500 focus:border-fixed-indigo-500 resize-none bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Notas específicas para este programa
                </label>
                <textarea
                  value={quickEntryFollowup.notas_especificas || ""}
                  onChange={(e) =>
                    setQuickEntryFollowup((prev) => ({
                      ...prev,
                      notas_especificas: e.target.value,
                    }))
                  }
                  rows={3}
                  className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs outline-none focus:ring-1 focus:ring-fixed-indigo-500 focus:border-fixed-indigo-500 resize-none"
                />
              </div>
            </div>
            <div className="flex justify-between gap-2 mt-4">
              <button
                type="button"
                onClick={() => setQuickEntryFollowup(null)}
                className="flex-1 py-2 text-[11px] font-bold text-slate-500 rounded border border-slate-200 hover:bg-slate-50"
              >
                Más tarde
              </button>
              <button
                type="button"
                onClick={handleQuickLinksSave}
                disabled={savingQuickLinks}
                className="flex-1 py-2 text-[11px] font-bold rounded bg-fixed-indigo-600 text-white hover:bg-fixed-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-1"
              >
                {savingQuickLinks ? (
                  <IconLoader size={14} className="animate-spin" />
                ) : (
                  <IconCheck size={14} />
                )}
                Guardar ahora
              </button>
            </div>
          </div>
        </ModalPortal>
      )}

      {/* MODAL EDITAR PLACEHOLDER */}
      {placeholderEditContext.item && (
        <RepertorioPlaceholderManageModal
          supabase={supabase}
          programId={programId}
          item={placeholderEditContext.item}
          isDefinitionMode={placeholderEditContext.isDefinitionMode}
          isEditor={isEditor}
          initialTab={placeholderEditContext.initialTab}
          onClose={closePlaceholderEditModal}
          onSave={savePlaceholderEdit}
          onDelete={removePlaceholder}
          onAssigned={() => {
            fetchFullRepertoire();
            autoSyncDrive();
          }}
        />
      )}

      {/* MODAL EDITAR (WORKFORM) */}
      {isEditWorkModalOpen && isEditor && (
        <ModalPortal onClose={closeWorkFormModal}>
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto overflow-x-hidden rounded-xl bg-white p-2 shadow-2xl animate-in zoom-in-95 sm:p-3">
            <WorkForm
              supabase={supabase}
              formData={workFormData}
              onCancel={closeWorkFormModal}
              onSave={handleWorkSaved}
              catalogoInstrumentos={instrumentList}
              context="program"
              onInsertExistingWork={async (workId) => {
                await addWorkToBlock(workId, activeRepertorioId);
              }}
            />
          </div>
        </ModalPortal>
      )}

      {commentsState && (
        <div
          className="fixed inset-0 z-[80] flex justify-end bg-black/20 backdrop-blur-[1px]"
          onClick={() => setCommentsState(null)}
        >
          <div onClick={(e) => e.stopPropagation()} className="h-full">
            <CommentsManager
              supabase={supabase}
              entityType={commentsState.type}
              entityId={commentsState.id}
              title={commentsState.title}
              onClose={() => setCommentsState(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

const containerClasses = (isCompact) =>
  isCompact
    ? "w-full min-w-0 bg-white"
    : "flex w-full min-w-0 flex-col items-stretch gap-8";
const tableHeaderClasses = (isCompact) =>
  isCompact
    ? "hidden"
    : "bg-blue-200 text-slate-700 border-b-2 border-slate-400 font-bold uppercase tracking-tight";
