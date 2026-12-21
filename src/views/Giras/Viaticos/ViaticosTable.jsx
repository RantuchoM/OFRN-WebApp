import React, { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import {
  IconTrash,
  IconAlertTriangle,
  IconCheck,
  IconHistory,
  IconRefresh,
  IconEdit,
  IconScissors,
  IconLayers,
  IconMapPin,
} from "../../../components/ui/Icons";
import SeguimientoColorSelect, {
  seguimientoColorRowBgClass,
} from "../../../components/viaticos/SeguimientoColorSelect";
import "./ViaticosSheet.css";
import { seatingApellidoNombre } from "../../../utils/integranteDisplayName";
import RosterRolFuncionTags from "../../../components/giras/RosterRolFuncionTags";
import {
  VIATICOS_SORT_APELLIDO,
  VIATICOS_SORT_ROL,
  buildViaticosTableEntries,
  readViaticosSortMode,
  writeViaticosSortMode,
} from "../../../utils/viaticosRowSort";
import {
  anticipoCustomDiffersFromCalc,
  getAnticipoCalculado,
} from "../../../utils/viaticosAnticipo";
import RenunciaViaticosExportOption from "./RenunciaViaticosExportOption";
import {
  canMergeTramoGroup,
  getTramoGroupRows,
  isTramoViaticoRow,
  parseEtiquetaTramo,
  resolveLugarComisionAutoForRow,
} from "../../../utils/viaticosParadasIntegrante";
import { resolveViaticoRowLogData } from "../../../utils/viaticosLogisticsSchedule";
import { resolveCheckPatenteOficial } from "../../../utils/transporteOficial";
import TransporteOficialBadge from "../../../components/giras/transport/TransporteOficialBadge";
import {
  blockNumberInputWheel,
  numberInputWheelRef,
} from "../../../utils/blockNumberInputWheel";
import DiasComputablesHelp from "./DiasComputablesHelp";
import { defaultMotivoViaticosForPerson } from "../../../utils/viaticosExportMotivoLugar";
import { BotonCalculadoraCombustible } from "../../../components/giras/transport/CalculadoraCombustibleModal";
import { useCombustibleDeTransportes } from "../../../hooks/useCombustibleDeTransportes";

// --- HELPERS DE FORMATO ---
const formatDateShort = (dateStr) => {
  if (!dateStr) return "-";
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}`;
};

const formatTimeShort = (timeStr) => {
  if (!timeStr) return "-";
  return timeStr.slice(0, 5);
};

const formatTimestamp = (isoStr) => {
  if (!isoStr) return "-";
  const date = new Date(isoStr);
  return `${date.getDate()}/${date.getMonth() + 1} ${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}`;
};

const formatTransportName = (name) => {
  if (!name) return null;
  return name.length > 15 ? name.slice(0, 15) + "..." : name;
};

/** Tag: horario heredado de la localidad (viáticos/residencia), no de regla personal. */
function LocalidadLogisticsTag({ visible, localidadNombre }) {
  if (!visible) return null;
  const label = String(localidadNombre || "").trim();
  const title = label
    ? `Horario de su localidad (${label}). Si tiene logística personal, esa gana.`
    : "Horario de su localidad. Si tiene logística personal, esa gana.";
  return (
    <span
      className="mt-0.5 inline-flex max-w-[110px] items-center gap-0.5 rounded-full border border-sky-200 bg-sky-50 px-1.5 py-px text-[8px] font-bold uppercase tracking-wide text-sky-700"
      title={title}
    >
      <IconMapPin size={8} className="shrink-0" />
      <span className="truncate">{label || "Localidad"}</span>
    </span>
  );
}

// Helper para detectar cambios (Backup vs Actual)
const isDiff = (valA, valB) => {
  const a = valA || "";
  const b = valB || "";
  const cleanA = a.length > 5 ? a.slice(0, 5) : a;
  const cleanB = b.length > 5 ? b.slice(0, 5) : b;
  return cleanA !== cleanB;
};

const round2 = (num) => Math.round((Number(num) + Number.EPSILON) * 100) / 100;

/** Inputs de monto: si la fila ya tiene tinte de seguimiento, el fondo del input no lo tapa. */
function moneyFillClass(rowTinted, filledClass) {
  return rowTinted ? "bg-transparent" : filledClass;
}

/** Nombre del tramo (columna etiqueta_tramo en BD). */
function TramoEtiquetaEditor({ row, onUpdateRow, getInputClass }) {
  const [editing, setEditing] = useState(false);
  const stored = String(row.etiqueta_tramo || "").trim();
  const parsed = parseEtiquetaTramo(row);
  const display =
    parsed.tramoLabel ||
    (row.tramo_orden ? `Tramo ${row.tramo_orden}` : "Tramo");

  if (editing) {
    return (
      <input
        type="text"
        autoFocus
        defaultValue={display}
        onBlur={(e) => {
          setEditing(false);
          const next = e.target.value.trim() || `Tramo ${row.tramo_orden || 1}`;
          if (next !== stored) {
            onUpdateRow(row.id, "etiqueta_tramo", next);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") setEditing(false);
        }}
        className={`mt-1 w-full min-w-0 rounded border px-1 py-0.5 text-[10px] font-semibold uppercase ${getInputClass(
          row.id,
          "etiqueta_tramo",
          "border-violet-300 bg-white text-violet-900",
        )}`}
      />
    );
  }

  return (
    <div className="mt-1.5 flex items-center gap-1 min-w-0 max-w-full">
      <span
        className="inline-flex max-w-full items-center rounded-md bg-violet-600/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-violet-800 ring-1 ring-violet-200/80 truncate"
        title={display}
      >
        {display}
      </span>
      <button
        type="button"
        title="Editar nombre del tramo"
        onClick={() => setEditing(true)}
        className="inline-flex shrink-0 items-center justify-center rounded border border-slate-200/90 bg-white p-0.5 text-slate-400 hover:border-violet-300 hover:text-violet-600"
      >
        <IconEdit size={11} />
      </button>
    </div>
  );
}

/**
 * Motivo de comisión: override persistido, o la frase de músico estable en celeste.
 * Si no hay ninguna de las dos, el placeholder muestra el motivo general de la gira.
 */
function MotivoCell({
  row,
  config,
  expanded,
  onExpand,
  onCollapse,
  onUpdateRow,
  getInputClass,
}) {
  const rolDefault = defaultMotivoViaticosForPerson(row);
  const stored = String(row.motivo || "");
  const hasOverride = stored.trim().length > 0;
  const isAuto = !hasOverride && Boolean(rolDefault);
  const [draft, setDraft] = useState(null);
  const isEditing = draft !== null;
  const displayValue = isEditing ? draft : hasOverride ? stored : rolDefault;

  const commitDraft = (raw) => {
    const next = String(raw ?? "");
    const nextTrim = next.trim();
    const autoTrim = String(rolDefault || "").trim();
    if (!nextTrim || (autoTrim && nextTrim === autoTrim)) {
      if (hasOverride) onUpdateRow(row.id, "motivo", "");
      return;
    }
    if (next !== stored) onUpdateRow(row.id, "motivo", next);
  };

  return (
    <div className="flex flex-col gap-0.5">
      <div className="relative min-h-[28px]">
        <textarea
          className={`text-xs border rounded px-1 py-1 w-full outline-none transition-all resize-y ${
            expanded
              ? "absolute left-0 top-0 z-30 min-h-[110px] w-[420px] bg-white shadow-xl border-indigo-400"
              : "h-[28px] max-h-[28px] overflow-hidden focus:border-indigo-400"
          } ${
            hasOverride
              ? "bg-white border-indigo-200 text-indigo-700 font-medium"
              : isAuto
                ? "bg-cyan-50/90 border-cyan-200 text-cyan-800"
                : "bg-slate-50 border-slate-200 text-slate-500 italic"
          } ${getInputClass(row.id, "motivo")}`}
          placeholder={rolDefault || config?.motivo || "Sin motivo"}
          value={displayValue}
          title={
            isAuto
              ? "Motivo por defecto para músico estable. Editá para personalizar."
              : hasOverride
                ? "Motivo de comisión personalizado"
                : undefined
          }
          onFocus={() => {
            setDraft(displayValue);
            onExpand(row.id);
          }}
          onBlur={() => {
            commitDraft(draft);
            setDraft(null);
            onCollapse();
          }}
          onChange={(e) => setDraft(e.target.value)}
        />
      </div>
      {hasOverride && rolDefault ? (
        <div className="flex justify-end">
          <button
            type="button"
            title="Volver al motivo por defecto de músico estable"
            className="inline-flex items-center justify-center rounded-full border border-slate-200/90 bg-white p-0.5 text-slate-400 shadow-sm hover:border-cyan-300 hover:text-cyan-700 hover:shadow"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setDraft(null);
              onUpdateRow(row.id, "motivo", "");
            }}
          >
            <IconRefresh size={7} />
          </button>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Lugar de comisión: override persistido o default celeste desde paradas del transporte.
 */
function LugarComisionCell({
  row,
  config,
  logisticsTransportsByPerson,
  allEvents,
  expanded,
  onExpand,
  onCollapse,
  onUpdateRow,
  getInputClass,
}) {
  const autoLugar = resolveLugarComisionAutoForRow(
    row,
    logisticsTransportsByPerson,
    allEvents,
  );
  const stored = String(row.lugar_comision || "").trim();
  const hasOverride = stored.length > 0;
  const resolvedDisplay = hasOverride ? row.lugar_comision || "" : autoLugar;
  const isAuto = !hasOverride && Boolean(autoLugar);
  const placeholder =
    autoLugar || config?.lugar_comision || "Lugar general";

  const [draft, setDraft] = useState(null);
  const isEditing = draft !== null;
  const displayValue = isEditing ? draft : resolvedDisplay;

  const commitDraft = (raw) => {
    const next = String(raw ?? "");
    const nextTrim = next.trim();
    const autoTrim = String(autoLugar || "").trim();
    if (!nextTrim || nextTrim === autoTrim) {
      if (hasOverride) onUpdateRow(row.id, "lugar_comision", "");
    } else if (next !== (row.lugar_comision || "")) {
      onUpdateRow(row.id, "lugar_comision", next);
    }
  };

  return (
    <div className="flex flex-col gap-0.5">
      <div className="relative min-h-[28px]">
        <textarea
          className={`text-xs border rounded px-1 py-1 w-full outline-none transition-all resize-y ${
            expanded
              ? "absolute left-0 top-0 z-30 min-h-[110px] w-[420px] bg-white shadow-xl border-indigo-400"
              : "h-[28px] max-h-[28px] overflow-hidden focus:border-indigo-400"
          } ${
            hasOverride
              ? "bg-white border-indigo-200 text-indigo-700 font-medium"
              : isAuto
                ? "bg-cyan-50/90 border-cyan-200 text-cyan-800"
                : "bg-slate-50 border-slate-200 text-slate-500 italic"
          } ${getInputClass(row.id, "lugar_comision")}`}
          placeholder={placeholder}
          value={displayValue}
          title={
            isAuto
              ? "Localidades del transporte (subida → bajada). Editá para personalizar."
              : hasOverride
                ? "Lugar de comisión personalizado"
                : undefined
          }
          onFocus={() => {
            setDraft(resolvedDisplay);
            onExpand(row.id);
          }}
          onBlur={() => {
            commitDraft(draft);
            setDraft(null);
            onCollapse();
          }}
          onChange={(e) => setDraft(e.target.value)}
        />
      </div>
      {hasOverride && (
        <div className="flex justify-end">
          <button
            type="button"
            title={
              autoLugar
                ? "Restaurar localidades del transporte"
                : "Volver al valor automático"
            }
            className="inline-flex items-center justify-center rounded-full border border-slate-200/90 bg-white p-0.5 text-slate-400 shadow-sm hover:border-cyan-300 hover:text-cyan-700 hover:shadow"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setDraft(null);
              onUpdateRow(row.id, "lugar_comision", "");
            }}
          >
            <IconRefresh size={7} />
          </button>
        </div>
      )}
    </div>
  );
}

/** Anticipo manual o calculado: mismo bloque con ojo de rendiciones on/off. */
function AnticipoEditableBlock({
  row,
  getAnticipoDisplay,
  getEffectiveSubtotal,
  getInputClass,
  onUpdateRow,
  CurrencyInput,
  rowTinted = false,
}) {
  const anticipoVal = getAnticipoDisplay(row);
  const baseCalc = getEffectiveSubtotal(row);
  const liveCalc = getAnticipoCalculado(row);
  // Solo “observar” si el personalizado difiere del cálculo vivo (p. ej. post-export
  // con cambios de transporte). Si custom ≈ calc, se ve como automático.
  const showCustomUi = anticipoCustomDiffersFromCalc(row, liveCalc);

  const commitAnticipo = (val) => {
    if (Math.abs(val - baseCalc) < 0.01) {
      onUpdateRow(row.id, "anticipo_custom", null);
    } else {
      onUpdateRow(row.id, "anticipo_custom", val);
    }
  };

  return (
    <div className="flex flex-col gap-0.5 min-w-0">
      <CurrencyInput
        value={anticipoVal}
        onCommit={commitAnticipo}
        className={`w-full min-w-0 text-right text-xs font-bold outline-none border-b rounded-sm px-1 py-0.5 ${getInputClass(
          row.id,
          "anticipo_custom",
          moneyFillClass(
            rowTinted,
            showCustomUi ? "bg-blue-100" : "bg-orange-100",
          ),
          showCustomUi ? "text-blue-800" : "text-orange-900",
        )}`}
        placeholder="0"
      />
      {showCustomUi && (
        <div className="flex justify-end">
          <button
            type="button"
            title="Actualizar al cálculo automático actual"
            className="inline-flex items-center justify-center rounded-full border border-slate-200/90 bg-white p-0.5 text-slate-400 shadow-sm hover:border-emerald-300 hover:text-emerald-600 hover:shadow"
            onClick={() => onUpdateRow(row.id, "anticipo_custom", null)}
          >
            <IconRefresh size={7} />
          </button>
        </div>
      )}
    </div>
  );
}

/** Columna Viático con rendiciones: anticipo + rendición viáticos + diff. */
function AnticipoViaticoRendicionCell({
  row,
  getAnticipoDisplay,
  getEffectiveSubtotal,
  getInputClass,
  onUpdateRow,
  showExpenses,
  CurrencyInput,
  rowTinted = false,
}) {
  const anticipoVal = getAnticipoDisplay(row);
  const numRen = parseFloat(row.rendicion_viaticos || 0);
  const diff = anticipoVal - numRen;

  return (
    <div className="flex flex-col gap-1 justify-center h-full py-1">
      <AnticipoEditableBlock
        row={row}
        getAnticipoDisplay={getAnticipoDisplay}
        getEffectiveSubtotal={getEffectiveSubtotal}
        getInputClass={getInputClass}
        onUpdateRow={onUpdateRow}
        CurrencyInput={CurrencyInput}
        rowTinted={rowTinted}
      />
      <div className="relative">
        <CurrencyInput
          value={row.rendicion_viaticos}
          onCommit={(val) => onUpdateRow(row.id, "rendicion_viaticos", val)}
          className={`w-full text-right text-xs font-bold outline-none border-b rounded-sm px-1 py-0.5 ${getInputClass(row.id, "rendicion_viaticos", moneyFillClass(rowTinted, "bg-emerald-50"), "text-emerald-900")}`}
          placeholder="0"
        />
      </div>
      {showExpenses && (
        <div
          className={`text-right text-xs border border-slate-200 bg-white px-1 rounded-sm shadow-sm ${diff < 0 ? "text-red-600 font-black" : "text-slate-500 font-bold"}`}
        >
          {diff !== 0 ? diff.toLocaleString("es-AR") : "-"}
        </div>
      )}
    </div>
  );
}

// --- COMPONENTE INPUT MONEDA INTELIGENTE (DISPLAY VS EDIT) ---
const CurrencyInput = ({
  value,
  onCommit,
  className,
  placeholder,
  readOnly = false,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [localValue, setLocalValue] = useState("");

  // Formateador visual
  const formatDisplay = (val) => {
    if (
      val === null ||
      val === undefined ||
      val === "" ||
      val === 0 ||
      val === "0"
    )
      return "";
    return Number(val).toLocaleString("es-AR");
  };

  const handleFocus = (e) => {
    if (readOnly) return;
    setIsEditing(true);
    // Al editar, mostramos el valor limpio. Si es 0, lo dejamos vacío para escribir fácil
    const rawVal =
      value === 0 || value === "0" || value === null ? "" : String(value);
    setLocalValue(rawVal);
    e.target.select(); // Seleccionar todo el texto
  };

  const handleBlur = () => {
    setIsEditing(false);
    // Si el usuario borró todo (""), asumimos 0 (null equivalent)
    const finalVal = localValue === "" ? 0 : parseFloat(localValue);

    if (isNaN(finalVal)) {
      onCommit(0); // Fallback seguridad
    } else if (finalVal !== parseFloat(value || 0)) {
      onCommit(finalVal);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") e.target.blur();
  };

  if (readOnly) {
    return (
      <div className={`${className} cursor-default`}>
        {formatDisplay(value) || "0"}
      </div>
    );
  }

  return (
    <input
      type={isEditing ? "number" : "text"} // Number en móvil, text para display
      className={className}
      value={isEditing ? localValue : formatDisplay(value)}
      onChange={(e) => setLocalValue(e.target.value)}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      onWheel={blockNumberInputWheel}
      ref={numberInputWheelRef}
      placeholder={placeholder || "0"}
    />
  );
};

// --- CONFIGURACIÓN DE COLUMNAS FINANCIERAS ---
const FINANCIAL_COLS = [
  {
    label: "Movilidad",
    exp: "gastos_movilidad",
    ren: "rendicion_transporte_otros",
  },
  {
    label: "Combustible",
    exp: "gasto_combustible",
    ren: "rendicion_gasto_combustible",
  },
  {
    label: "Alojamiento",
    exp: "gasto_alojamiento",
    ren: "rendicion_gasto_alojamiento",
  },

  { label: "Capacit.", exp: "gastos_capacit", ren: "rendicion_gastos_capacit" },
  {
    label: "Mov. Otros",
    exp: "gastos_movil_otros",
    ren: "rendicion_gastos_movil_otros",
  },
  { label: "Otros", exp: "gasto_otros", ren: "rendicion_gasto_otros" },
];

export default function ViaticosTable({
  rows,
  selection,
  onSelectAll,
  onToggleSelection,
  onUpdateRow,
  onDeleteRow,
  showDatos = true,
  showAnticipo = true,
  showTransport,
  showExpenses,
  showRendiciones,
  config,
  updatingFields = new Set(),
  deletingRows = new Set(),
  errorFields = new Set(),
  successFields = new Set(),
  logisticsMap = {},
  logisticsTransportsByPerson = {},
  allEvents = [],
  useHistoricalCalc = false,
  onUseHistoricalCalcChange,
  onEditMusician,
  onDesdoblarViatico,
  onFusionarTramos,
  exportRenunciaViaticos = true,
  onExportRenunciaViaticosChange,
  rolesList = [],
}) {
  const [showBackup, setShowBackup] = useState(false);
  const [useHistoricalLocal, setUseHistoricalLocal] = useState(useHistoricalCalc);
  const [expandedMotivoRowId, setExpandedMotivoRowId] = useState(null);
  const [expandedLugarRowId, setExpandedLugarRowId] = useState(null);
  const [sortMode, setSortMode] = useState(readViaticosSortMode);
  const isHistorical = onUseHistoricalCalcChange ? useHistoricalCalc : useHistoricalLocal;

  const gruposCombustible = useMemo(() => {
    const byId = new Map();
    Object.values(logisticsTransportsByPerson || {}).forEach((list) => {
      (list || []).forEach((transporte) => {
        if (transporte?.id == null || byId.has(transporte.id)) return;
        byId.set(transporte.id, {
          id: transporte.id,
          idVehiculo: transporte.id_transporte ?? null,
          nombre: transporte.nombre || "",
          nombreVehiculo: transporte.nombreVehiculo || "",
          detalle: transporte.detalle || "",
          icon: transporte.icon || "",
          kmInternos: Number(transporte.km_internos) || 0,
          kmPorUnidad:
            transporte.km_por_unidad == null || transporte.km_por_unidad === ""
              ? null
              : Number(transporte.km_por_unidad),
          kmCatalogo:
            transporte.km_por_unidad_catalogo == null ||
            transporte.km_por_unidad_catalogo === ""
              ? null
              : Number(transporte.km_por_unidad_catalogo),
          tipoCombustible: transporte.tipo_combustible || null,
          eventos: (allEvents || []).filter(
            (evt) =>
              String(evt.id_gira_transporte) === String(transporte.id) &&
              evt.is_deleted !== true,
          ),
        });
      });
    });
    return [...byId.values()];
  }, [logisticsTransportsByPerson, allEvents]);
  const combustibleDeTransportes = useCombustibleDeTransportes(gruposCombustible);

  const setSortModeAndPersist = (mode) => {
    setSortMode(mode);
    writeViaticosSortMode(mode);
  };

  const tableEntries = useMemo(
    () => buildViaticosTableEntries(rows, sortMode),
    [rows, sortMode],
  );

  const setHistorical = (value) => {
    if (onUseHistoricalCalcChange) onUseHistoricalCalcChange(value);
    else setUseHistoricalLocal(value);
  };

  const cellClass = "px-2 py-2 border-b border-slate-100";

  // Valor de viático a mostrar/usar: histórico (backup) o calculado actual
  const getEffectiveSubtotal = (row) => {
    if (!isHistorical) return parseFloat(row.subtotal || 0);
    const stored = row.backup_viatico != null && row.backup_viatico !== ""
      ? parseFloat(row.backup_viatico)
      : null;
    if (stored != null && !Number.isNaN(stored)) return stored;
    const dias = parseFloat(row.backup_dias_computables ?? 0);
    const valDiario = parseFloat(row.valorDiarioCalc ?? 0);
    return round2(dias * valDiario);
  };

  // Valor del último backup (para comparar con cálculo actual). Null si no hay backup.
  const getBackupViaticoValue = (row) => {
    if (row.backup_viatico != null && row.backup_viatico !== "") {
      const v = parseFloat(row.backup_viatico);
      if (!Number.isNaN(v)) return v;
    }
    if (row.backup_dias_computables == null && !row.fecha_ultima_exportacion) return null;
    const dias = parseFloat(row.backup_dias_computables ?? 0);
    const valDiario = parseFloat(row.valorDiarioCalc ?? 0);
    return round2(dias * valDiario);
  };

  // Diferencia vs último backup: positivo = subió, negativo = bajó (solo si hay backup)
  const getViaticoDiffVsBackup = (row) => {
    const backupVal = getBackupViaticoValue(row);
    if (backupVal == null) return null;
    const current = parseFloat(row.subtotal || 0);
    const diff = round2(current - backupVal);
    return diff === 0 ? null : diff;
  };

  /** Anticipo mostrado y para totales: manual (`anticipo_custom`) o cálculo (histórico / subtotal). */
  const getAnticipoDisplay = (row) => {
    if (row.anticipo_custom != null && row.anticipo_custom !== "") {
      const v = parseFloat(row.anticipo_custom);
      if (!Number.isNaN(v)) return v;
    }
    return getEffectiveSubtotal(row);
  };

  // --- GESTIÓN DE COLORES DE ESTADO (PRIORIDAD AL FEEDBACK BD) ---
  const getInputClass = (
    rowId,
    fieldName,
    defaultBgClass = "bg-transparent",
    defaultTextClass = "text-slate-700",
  ) => {
    const key = `${rowId}-${fieldName}`;

    // 1. Estados de Base de Datos (Prioridad Alta)
    if (updatingFields.has(key))
      return `bg-yellow-100 text-yellow-900 border-yellow-300 ring-1 ring-yellow-300 transition-colors duration-200`;

    if (errorFields.has(key))
      return `bg-red-100 text-red-900 border-red-300 ring-1 ring-red-300 font-bold transition-colors duration-200`;

    if (successFields.has(key))
      return `bg-green-200 text-green-900 border-green-400 ring-1 ring-green-400 font-medium transition-colors duration-1000`;

    // 2. Estados de Diseño
    return `${defaultBgClass} ${defaultTextClass} border-transparent hover:border-slate-300 focus:border-indigo-500 transition-colors duration-300`;
  };

  // --- CÁLCULOS GLOBALES (respeta histórico si toggle activo) ---
  const totalAnticipo = rows.reduce((acc, r) => acc + getAnticipoDisplay(r), 0);
  const totalGastos = rows.reduce((acc, r) => {
    let sum = 0;
    FINANCIAL_COLS.forEach((col) => {
      sum += parseFloat(r[col.exp] || 0);
    });
    return acc + sum;
  }, 0);
  const granTotal = totalAnticipo + totalGastos;

  const selectedAtViaticoCero = rows.some(
    (r) => selection.has(r.id) && parseFloat(r.porcentaje ?? 100) === 0,
  );
  const showRenunciaExportOption =
    selection.size > 0 && selectedAtViaticoCero;

  // --- COMPONENTE DE CELDA APILADA (GASTO / RENDICION / DIFERENCIA) ---
  const StackedFinancialCell = ({
    row,
    colDef,
    isReadOnly = false,
    rowTinted = false,
  }) => {
    const fieldExp = colDef.exp;
    const fieldRen = colDef.ren;

    const estVal = row[fieldExp];
    const renVal = row[fieldRen];

    const numEst = parseFloat(estVal || 0);
    const numRen = parseFloat(renVal || 0);
    const diff = numEst - numRen;

    return (
      <div className="flex flex-col gap-1 justify-center h-full py-1">
        {/* FILA GASTO (NARANJA) */}
        {showExpenses && (
          <div className="relative">
            <CurrencyInput
              readOnly={isReadOnly}
              value={estVal}
              onCommit={(val) => {
                if (isReadOnly) return;
                onUpdateRow(row.id, fieldExp, val);
                // Si hay monto de Movilidad y no hay medio tildado, default terrestre.
                if (
                  fieldExp === "gastos_movilidad" &&
                  Number(val) > 0 &&
                  !row.check_aereo &&
                  !row.check_terrestre
                ) {
                  onUpdateRow(row.id, "check_terrestre", true);
                  toast.info(
                    "Se tildó transporte terrestre (podés cambiarlo)",
                  );
                }
              }}
              className={`w-full text-right text-xs font-bold outline-none border-b rounded-sm px-1 py-0.5 ${getInputClass(row.id, fieldExp, moneyFillClass(rowTinted, "bg-orange-50"), "text-orange-900")}`}
              placeholder="0"
            />
          </div>
        )}

        {/* FILA RENDICIÓN (VERDE) */}
        {showRendiciones && (
          <div className="relative">
            <CurrencyInput
              value={renVal}
              onCommit={(val) => onUpdateRow(row.id, fieldRen, val)}
              className={`w-full text-right text-xs font-bold outline-none border-b rounded-sm px-1 py-0.5 ${getInputClass(row.id, fieldRen, moneyFillClass(rowTinted, "bg-emerald-50"), "text-emerald-900")}`}
              placeholder="0"
            />
          </div>
        )}

        {/* FILA DIFERENCIA (CLARA Y VISIBLE) */}
        {showExpenses && showRendiciones && (
          <div
            className={`text-right text-xs border border-slate-200 bg-white px-1 rounded-sm shadow-sm ${diff < 0 ? "text-red-600 font-black" : "text-slate-500 font-bold"}`}
          >
            {diff !== 0 ? diff.toLocaleString("es-AR") : "-"}
          </div>
        )}
      </div>
    );
  };

  // --- CELDA DE TOTAL FINAL (3 FILAS) ---
  const TotalFinalCell = ({ row, rowTinted = false }) => {
    let totalEst = getAnticipoDisplay(row);
    let totalRen = parseFloat(row.rendicion_viaticos || 0);

    FINANCIAL_COLS.forEach((c) => {
      totalEst += parseFloat(row[c.exp] || 0);
      totalRen += parseFloat(row[c.ren] || 0);
    });

    const diff = totalEst - totalRen;

    return (
      <div className="flex flex-col gap-1 justify-center h-full py-1 px-1">
        {/* Total Estimado */}
        {showExpenses && (
          <div className={`text-right text-xs font-bold px-1 py-0.5 text-orange-900 rounded-sm ${moneyFillClass(rowTinted, "bg-orange-100")}`}>
            ${totalEst.toLocaleString("es-AR")}
          </div>
        )}
        {/* Total Rendido */}
        {showRendiciones && (
          <div className={`text-right text-xs font-bold px-1 py-0.5 text-emerald-900 rounded-sm ${moneyFillClass(rowTinted, "bg-emerald-100")}`}>
            ${totalRen.toLocaleString("es-AR")}
          </div>
        )}
        {/* Diferencia Final */}
        {showExpenses && showRendiciones && (
          <div
            className={`text-right text-xs border border-slate-300 bg-white px-1 rounded-sm font-black ${diff < 0 ? "text-red-600" : "text-slate-800"}`}
          >
            ${diff.toLocaleString("es-AR")}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden flex flex-col h-full">
      {/* HEADER DE TOTALES */}
      <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 flex justify-between items-center sticky top-0 z-50">
        <div className="text-xs text-slate-500 font-medium flex items-center gap-4">
          <span>{rows.length} registros</span>
          <span className="text-slate-300">|</span>
          <span>
            Anticipo: <b>${totalAnticipo.toLocaleString("es-AR")}</b>
          </span>
          <span>
            Gastos: <b>${totalGastos.toLocaleString("es-AR")}</b>
          </span>
          <span className="text-slate-300">|</span>
          <span className="text-indigo-600">
            Total Est: <b>${granTotal.toLocaleString("es-AR")}</b>
          </span>
          <span className="text-slate-300">|</span>
          <div
            className="inline-flex items-center rounded-md border border-slate-200 bg-white p-0.5 shadow-sm"
            role="group"
            aria-label="Ordenar filas"
          >
            <button
              type="button"
              onClick={() => setSortModeAndPersist(VIATICOS_SORT_APELLIDO)}
              className={`px-2 py-1 rounded text-[10px] font-bold uppercase transition-colors ${
                sortMode === VIATICOS_SORT_APELLIDO
                  ? "bg-indigo-600 text-white"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Apellido
            </button>
            <button
              type="button"
              onClick={() => setSortModeAndPersist(VIATICOS_SORT_ROL)}
              className={`px-2 py-1 rounded text-[10px] font-bold uppercase transition-colors ${
                sortMode === VIATICOS_SORT_ROL
                  ? "bg-indigo-600 text-white"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Rol
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {showRenunciaExportOption &&
            typeof onExportRenunciaViaticosChange === "function" && (
              <RenunciaViaticosExportOption
                className="max-w-xs py-1 px-2"
                checked={exportRenunciaViaticos}
                onChange={onExportRenunciaViaticosChange}
              />
            )}
          <label className="flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isHistorical}
              onChange={(e) => setHistorical(e.target.checked)}
              className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
            />
            <span className={`text-[10px] font-medium ${isHistorical ? "text-amber-800" : "text-slate-500"}`}>
              Calcular según Histórico
            </span>
          </label>
          <button
            onClick={() => setShowBackup(!showBackup)}
            className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold uppercase transition-colors ${showBackup ? "bg-amber-100 text-amber-800 border border-amber-200" : "bg-white text-slate-400 border border-slate-200 hover:text-slate-600"}`}
          >
            <IconHistory size={12} /> Backup{" "}
            {showBackup ? <IconCheck size={12} /> : null}
          </button>
        </div>
      </div>

      <div className="relative overflow-x-auto min-h-[300px] flex-1">
        <div className="inline-block min-w-full align-middle">
          <table className="w-full text-sm text-left border-separate border-spacing-0">
            <thead className="text-slate-500 font-bold uppercase text-[10px]">
              <tr>
                {/* COLUMNAS FIJAS */}
                <th className="px-3 py-3 w-10 text-center sticky top-0 left-0 z-40 bg-slate-50 border-b border-r border-slate-200 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                  <input
                    type="checkbox"
                    onChange={onSelectAll}
                    checked={selection.size === rows.length && rows.length > 0}
                    className="rounded text-indigo-600"
                  />
                </th>
                <th className="px-3 py-3 min-w-[13rem] w-52 max-w-[13rem] sticky top-0 left-[40px] z-40 bg-slate-50 border-b border-r border-slate-200 shadow-[4px_0_8px_-2px_rgba(0,0,0,0.1)]">
                  Integrante
                </th>

                {showDatos && (
                  <>
                    <th className="px-2 py-3 w-40 min-w-[120px] sticky top-0 z-30 bg-slate-50 border-b border-slate-200">
                      Cargo
                    </th>
                    <th className="px-2 py-3 w-24 sticky top-0 z-30 bg-slate-50 border-b border-slate-200">
                      Jornada
                    </th>
                    <th className="px-2 py-3 min-w-[120px] sticky top-0 z-30 bg-slate-50 border-b border-slate-200">
                      Motivo
                    </th>
                    <th className="px-2 py-3 min-w-[120px] sticky top-0 z-30 bg-slate-50 border-b border-slate-200">
                      Lugar comisión
                    </th>
                    <th className="px-2 py-3 min-w-[140px] sticky top-0 z-30 bg-slate-50 border-b border-slate-200">
                      Asiento habitual
                    </th>
                    <th className="px-2 py-3 min-w-[140px] sticky top-0 z-30 bg-slate-50 border-b border-slate-200">
                      Ciudad origen
                    </th>
                    <th className="px-1 py-3 w-12 text-center sticky top-0 z-30 bg-slate-50 border-b border-slate-200">
                      Editar
                    </th>
                  </>
                )}

                {/* LOGÍSTICA (Violeta Tenue) */}
                <th className="px-2 py-3 text-center min-w-[120px] sticky top-0 z-30 bg-indigo-50/5 text-slate-600 border-b border-r border-slate-200">
                  Salida
                </th>
                <th className="px-2 py-3 text-center min-w-[120px] sticky top-0 z-30 bg-indigo-50/5 text-slate-600 border-b border-r border-slate-200">
                  Llegada
                </th>
                <th className="px-1 py-3 text-center w-10 sticky top-0 z-30 bg-indigo-50/5 text-slate-600 border-b border-r border-slate-200">
                  Días
                </th>

                {/* BACKUP */}
                {showBackup && (
                  <>
                    <th className="px-2 py-3 text-center min-w-[100px] sticky top-0 z-30 bg-amber-50 text-amber-800 border-b border-r border-amber-100">
                      Salida (Bk)
                    </th>
                    <th className="px-2 py-3 text-center min-w-[100px] sticky top-0 z-30 bg-amber-50 text-amber-800 border-b border-r border-amber-100">
                      Llegada (Bk)
                    </th>
                    <th className="px-2 py-3 text-center w-10 sticky top-0 z-30 bg-amber-50 text-amber-800 border-b border-r border-amber-100">
                      Días
                    </th>
                  </>
                )}

                {/* ANTICIPO Y VIÁTICOS */}
                {showAnticipo && (
                  <>
                    <th className="px-1 py-3 text-center w-12 sticky top-0 z-30 bg-slate-50 border-b border-slate-200">
                      %
                    </th>
                    <th className={`px-2 py-3 text-right font-bold min-w-[100px] border-r sticky top-0 z-30 border-b ${isHistorical ? "text-amber-800 bg-amber-50 border-amber-100" : "text-indigo-800 bg-indigo-50 border-indigo-100 border-slate-200"}`}>
                      Viático
                    </th>
                  </>
                )}

                {/* TRANSPORTE */}
                {showTransport && (
                  <>
                    <th className="px-2 py-3 text-center text-blue-700 w-24 sticky top-0 z-30 bg-blue-50 border-b border-blue-100">
                      Medios
                    </th>
                    <th className="px-2 py-3 text-blue-700 w-32 sticky top-0 z-30 bg-blue-50 border-b border-blue-100">
                      Oficial
                    </th>
                    <th className="px-2 py-3 text-blue-700 w-32 sticky top-0 z-30 bg-blue-50 border-b border-blue-100">
                      Particular
                    </th>
                    <th className="px-2 py-3 text-blue-700 w-32 sticky top-0 z-30 bg-blue-50 border-b border-blue-100 border-r border-blue-200">
                      Otros
                    </th>
                  </>
                )}

                {/* GASTOS Y RENDICIONES APILADOS */}
                {(showExpenses || showRendiciones) &&
                  FINANCIAL_COLS.map((col, idx) => (
                    <th
                      key={idx}
                      className={`px-2 py-3 text-right min-w-[100px] sticky top-0 z-30 border-b
                        ${
                          showExpenses && showRendiciones
                            ? "bg-slate-100 text-slate-700 border-slate-200"
                            : showExpenses
                              ? "bg-orange-50 text-orange-800 border-orange-100"
                              : "bg-emerald-50 text-emerald-800 border-emerald-100"
                        }`}
                    >
                      {col.exp === "gasto_combustible" ? (
                        <div className="inline-flex items-center justify-end gap-1">
                          <span>{col.label}</span>
                          <BotonCalculadoraCombustible
                            grupos={gruposCombustible}
                            combustible={combustibleDeTransportes}
                          />
                        </div>
                      ) : (
                        col.label
                      )}
                    </th>
                  ))}

                {/* TOTAL FINAL A LA DERECHA */}
                {(showExpenses || showRendiciones) && (
                  <th className="px-2 py-3 text-right w-28 sticky top-0 z-30 bg-slate-800 text-white border-b border-slate-900 shadow-md">
                    TOTAL FINAL
                  </th>
                )}

                <th className="px-1 py-3 w-12 text-center sticky top-0 z-30 bg-slate-50 border-b border-l border-slate-200">
                  Color
                </th>
                <th className="px-2 py-3 w-10 sticky top-0 z-30 bg-slate-50 border-b border-slate-200"></th>
              </tr>
            </thead>

            <tbody className="text-xs">
              {tableEntries.map((entry) => {
                if (entry.type === "separator") {
                  return (
                    <tr
                      key={`sep-${entry.groupId}`}
                      className="bg-slate-100/90"
                    >
                      <td
                        colSpan={40}
                        className="border-y border-slate-200 bg-slate-100/95 p-0"
                      >
                        {/* Sticky en el wrapper (no en el td colspan): el label
                            queda fijo al scrollear horizontal; el td full-width no. */}
                        <div className="sticky left-0 z-[25] inline-flex w-max max-w-[min(100vw,28rem)] items-center gap-2 bg-slate-100 px-3 py-1.5 shadow-[4px_0_8px_-2px_rgba(0,0,0,0.08)]">
                          <span className="text-[10px] font-black uppercase tracking-wide text-slate-600">
                            {entry.label}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400">
                            ({entry.count})
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                }

                const row = entry.row;
                const isSelected = selection.has(row.id);
                const isDeleting = deletingRows.has(row.id);
                const logData = resolveViaticoRowLogData(row, logisticsMap, {
                  allEvents,
                  logisticsTransportsByPerson,
                });

                // --- LÓGICA DE ALERTAS LOGÍSTICAS (RESTAURADA) ---
                const currentFechaSalida = row.fecha_salida;
                const currentHoraSalida = row.hora_salida;
                const currentFechaLlegada = row.fecha_llegada;
                const currentHoraLlegada = row.hora_llegada;
                const currentDias = row.dias_computables;

                const diffSalida =
                  isDiff(currentFechaSalida, row.backup_fecha_salida) ||
                  isDiff(currentHoraSalida, row.backup_hora_salida);
                const diffLlegada =
                  isDiff(currentFechaLlegada, row.backup_fecha_llegada) ||
                  isDiff(currentHoraLlegada, row.backup_hora_llegada);
                const diffDias =
                  String(currentDias) !==
                  String(row.backup_dias_computables || currentDias);

                const hasBackup = !!row.fecha_ultima_exportacion;
                const highlightSalida = hasBackup && diffSalida;
                const highlightLlegada = hasBackup && diffLlegada;
                const highlightDias = hasBackup && diffDias;
                // ------------------------------------------------

                const transportNameSalida = logData?.transporte_salida;
                const transportNameLlegada = logData?.transporte_llegada;
                const esVehiculoOficial = Boolean(logData?.es_oficial);
                const checkPatenteOficial = resolveCheckPatenteOficial(
                  row.check_patente_oficial,
                  esVehiculoOficial,
                );
                const fromLocalidad = logData?.logistics_from_localidad || {};
                const locTagNombre = fromLocalidad.nombre || "";

                const hasViaticoCustom = anticipoCustomDiffersFromCalc(row);

                const esTramo = isTramoViaticoRow(row);
                const tramoGroup = esTramo ? getTramoGroupRows(rows, row) : [];
                const puedeFusionar =
                  onFusionarTramos && canMergeTramoGroup(rows, row);
                const esPrimerTramoDelGrupo =
                  puedeFusionar &&
                  tramoGroup.length > 0 &&
                  String(row.id) === String(tramoGroup[0].id);

                const hasColorMark = Boolean(row.seguimiento_color);
                const colorBg = hasColorMark
                  ? seguimientoColorRowBgClass(row.seguimiento_color)
                  : "";
                // Tinte de fila: no tapa selección ni baja de roster; sin marca = sin tinte.
                const applyRowTint =
                  Boolean(colorBg) && !row.noEstaEnRoster && !isSelected;
                const tintClass = applyRowTint ? colorBg : "";
                const defaultMoneyTdBg =
                  showExpenses && showRendiciones
                    ? "bg-slate-50/30"
                    : showExpenses
                      ? "bg-orange-50/10"
                      : "bg-emerald-50/10";

                let rowBgClass = "bg-white group-hover:bg-slate-50";
                if (row.noEstaEnRoster)
                  rowBgClass = "bg-orange-100 hover:bg-orange-200";
                else if (isSelected) rowBgClass = "bg-indigo-50";
                else if (applyRowTint) rowBgClass = tintClass;
                else if (esTramo)
                  rowBgClass = "bg-violet-50/30 group-hover:bg-violet-50/50";
                if (isDeleting)
                  rowBgClass += " opacity-50 pointer-events-none grayscale";
                const stickyBgClass = row.noEstaEnRoster
                  ? "bg-orange-100"
                  : isSelected
                    ? "bg-indigo-50"
                    : tintClass || (esTramo ? "bg-violet-50/40" : "bg-white");

                return (
                  <tr
                    key={row.id}
                    className={`transition-colors group ${rowBgClass}`}
                  >
                    {/* CHECKBOX */}
                    <td
                      className={`px-3 py-2 text-center border-b border-r border-slate-100 sticky left-0 z-20 ${stickyBgClass}`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelection(row.id)}
                        className="rounded text-indigo-600"
                      />
                    </td>

                    {/* NOMBRE */}
                    <td
                      className={`px-3 py-2 font-medium text-slate-700 border-b border-r border-slate-200 sticky left-[40px] z-20 shadow-sm min-w-[13rem] w-52 max-w-[13rem] ${stickyBgClass} ${
                        esTramo ? "border-l-[3px] border-l-violet-400" : ""
                      }`}
                    >
                      <div className="flex items-start gap-1.5 min-w-0">
                        <div className="min-w-0 flex-1">
                          <div
                            className={`truncate text-sm font-semibold leading-tight ${
                              esTramo ? "text-slate-800" : "text-slate-700"
                            }`}
                            title={seatingApellidoNombre(row)}
                          >
                            {seatingApellidoNombre(row)}
                          </div>

                          {esTramo && (
                            <TramoEtiquetaEditor
                              row={row}
                              onUpdateRow={onUpdateRow}
                              getInputClass={getInputClass}
                            />
                          )}

                          <div className="mt-0.5 min-w-0">
                            <RosterRolFuncionTags
                              person={row}
                              rolesList={rolesList}
                            />
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col items-center gap-0.5 pt-0.5">
                          {esPrimerTramoDelGrupo && (
                            <button
                              type="button"
                              title={`Fusionar ${tramoGroup.length} tramos en una fila`}
                              onClick={() => onFusionarTramos(row, tramoGroup)}
                              className="inline-flex items-center justify-center rounded-md border border-violet-200/90 bg-violet-50/80 p-1 text-violet-600 shadow-sm hover:border-violet-400 hover:bg-violet-100"
                            >
                              <IconLayers size={12} />
                            </button>
                          )}
                          {onDesdoblarViatico && !esTramo && (
                            <button
                              type="button"
                              title="Desdoblar viáticos por paradas"
                              onClick={() => onDesdoblarViatico(row)}
                              className="inline-flex items-center justify-center rounded-md border border-slate-200/90 bg-white p-1 text-slate-400 shadow-sm hover:border-violet-300 hover:text-violet-600 hover:bg-violet-50"
                            >
                              <IconScissors size={12} />
                            </button>
                          )}
                          {row.noEstaEnRoster && (
                            <span className="text-orange-600">
                              <IconAlertTriangle size={10} />
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* DATOS (Usando BlurInput interno simple si fuera necesario, pero aquí el principal es CurrencyInput. Para texto simple mantenemos el input normal con onBlur si lo prefieres, o un TextBlurInput) */}
                    {showDatos && (
                      <>
                        <td className={`${cellClass} min-w-[120px] ${tintClass}`}>
                          {(() => {
                            const defaultCargo = row.cargo || "Agente Externo";
                            return (
                          <input
                            type="text"
                            defaultValue={defaultCargo}
                            onBlur={(e) => {
                              if (e.target.value !== defaultCargo)
                                onUpdateRow(row.id, "cargo", e.target.value);
                            }}
                            className={`w-full bg-transparent outline-none text-slate-600 border-b border-transparent focus:border-indigo-500 ${getInputClass(row.id, "cargo")}`}
                          />
                            );
                          })()}
                        </td>
                        <td className={`${cellClass} ${tintClass}`}>
                          <input
                            type="text"
                            defaultValue={row.jornada_laboral || ""}
                            onBlur={(e) => {
                              if (
                                e.target.value !== (row.jornada_laboral || "")
                              )
                                onUpdateRow(
                                  row.id,
                                  "jornada_laboral",
                                  e.target.value,
                                );
                            }}
                            placeholder="-"
                            className={`w-full bg-transparent outline-none text-slate-600 border-b border-transparent focus:border-indigo-500 ${getInputClass(row.id, "jornada_laboral")}`}
                          />
                        </td>
                        <td className={`p-2 border-r border-slate-100 ${tintClass}`}>
                          <MotivoCell
                            row={row}
                            config={config}
                            expanded={expandedMotivoRowId === row.id}
                            onExpand={setExpandedMotivoRowId}
                            onCollapse={() => setExpandedMotivoRowId(null)}
                            onUpdateRow={onUpdateRow}
                            getInputClass={getInputClass}
                          />
                        </td>
                        <td className={`p-2 border-r border-slate-100 ${tintClass}`}>
                          <LugarComisionCell
                            row={row}
                            config={config}
                            logisticsTransportsByPerson={
                              logisticsTransportsByPerson
                            }
                            allEvents={allEvents}
                            expanded={expandedLugarRowId === row.id}
                            onExpand={setExpandedLugarRowId}
                            onCollapse={() => setExpandedLugarRowId(null)}
                            onUpdateRow={onUpdateRow}
                            getInputClass={getInputClass}
                          />
                        </td>
                        <td className={`${cellClass} text-xs text-slate-600 ${tintClass}`}>
                          <span className="truncate block" title={row.asiento_habitual || ""}>
                            {row.asiento_habitual || "-"}
                          </span>
                        </td>
                        <td className={`${cellClass} text-xs text-slate-600 ${tintClass}`}>
                          <span className="truncate block" title={row.ciudad_origen || ""}>
                            {row.ciudad_origen || "-"}
                          </span>
                        </td>
                        <td className={`px-2 py-2 border-b border-slate-100 text-center ${tintClass}`}>
                          <button
                            type="button"
                            title="Editar datos del músico"
                            onClick={() => onEditMusician?.(row.id_integrante)}
                            className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white p-1 text-slate-500 hover:border-indigo-300 hover:text-indigo-700"
                          >
                            <IconEdit size={14} />
                          </button>
                        </td>
                      </>
                    )}

                    {/* LOGÍSTICA: Salida / Llegada / Días quedan sin tinte de seguimiento */}
                    <td
                      className={`px-2 py-2 text-center border-b border-r border-slate-200 relative ${highlightSalida ? "bg-amber-100 text-amber-900" : "text-slate-600 bg-white"}`}
                    >
                      <div className="flex flex-col items-center">
                        <span className="font-bold text-[10px] flex items-center gap-1">
                          {formatDateShort(currentFechaSalida)}{" "}
                          <span className="opacity-40">|</span>{" "}
                          {formatTimeShort(currentHoraSalida)}
                        </span>
                        {transportNameSalida && (
                          <span className="mt-0.5 text-[8px] bg-white/70 text-slate-500 px-1.5 rounded-full border border-black/5 inline-flex items-center gap-0.5 max-w-[110px]">
                            <span className="truncate">
                              {formatTransportName(transportNameSalida)}
                            </span>
                            <TransporteOficialBadge
                              visible={esVehiculoOficial}
                              size={9}
                            />
                          </span>
                        )}
                        <LocalidadLogisticsTag
                          visible={Boolean(fromLocalidad.salida)}
                          localidadNombre={locTagNombre}
                        />
                        {highlightSalida && (
                          <div
                            className="absolute top-1 right-1 w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse"
                            title="Cambió desde la última exportación"
                          />
                        )}
                      </div>
                    </td>
                    <td
                      className={`px-2 py-2 text-center border-b border-r border-slate-200 relative ${highlightLlegada ? "bg-amber-100 text-amber-900" : "text-slate-600 bg-white"}`}
                    >
                      <div className="flex flex-col items-center">
                        <span className="font-bold text-[10px] flex items-center gap-1">
                          {formatDateShort(currentFechaLlegada)}{" "}
                          <span className="opacity-40">|</span>{" "}
                          {formatTimeShort(currentHoraLlegada)}
                        </span>
                        {transportNameLlegada && (
                          <span className="mt-0.5 text-[8px] bg-white/70 text-slate-500 px-1.5 rounded-full border border-black/5 inline-flex items-center gap-0.5 max-w-[110px]">
                            <span className="truncate">
                              {formatTransportName(transportNameLlegada)}
                            </span>
                            <TransporteOficialBadge
                              visible={esVehiculoOficial}
                              size={9}
                            />
                          </span>
                        )}
                        <LocalidadLogisticsTag
                          visible={Boolean(fromLocalidad.llegada)}
                          localidadNombre={locTagNombre}
                        />
                        {highlightLlegada && (
                          <div
                            className="absolute top-1 right-1 w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse"
                            title="Cambió desde la última exportación"
                          />
                        )}
                      </div>
                    </td>
                    <td
                      className={`px-1 py-2 text-center font-bold border-b border-r border-slate-200 ${highlightDias ? "text-amber-700 bg-amber-100" : "text-slate-700 bg-white"}`}
                    >
                      <DiasComputablesHelp
                        dias={currentDias}
                        fechaSalida={currentFechaSalida}
                        horaSalida={currentHoraSalida}
                        fechaLlegada={currentFechaLlegada}
                        horaLlegada={currentHoraLlegada}
                        segmentos={row.segmentosValorDiario}
                        porcentaje={row.porcentaje ?? 100}
                        subtotal={row.subtotal}
                      />
                    </td>

                    {/* BACKUP */}
                    {showBackup && (
                      <>
                        <td className={`px-2 py-2 text-center border-b ${tintClass || "bg-amber-50"} text-slate-500 text-[10px] select-none`}>
                          {row.backup_fecha_salida
                            ? `${formatDateShort(row.backup_fecha_salida)} ${formatTimeShort(row.backup_hora_salida)}`
                            : "-"}
                        </td>
                        <td className={`px-2 py-2 text-center border-b ${tintClass || "bg-amber-50"} text-slate-500 text-[10px] select-none`}>
                          {row.backup_fecha_llegada
                            ? `${formatDateShort(row.backup_fecha_llegada)} ${formatTimeShort(row.backup_hora_llegada)}`
                            : "-"}
                        </td>
                        <td className={`px-2 py-2 text-center border-b border-r ${tintClass || "bg-amber-50"} text-slate-500 font-bold`}>
                          {row.backup_dias_computables ?? "-"}
                        </td>
                      </>
                    )}

                    {/* ANTICIPO Y VIÁTICOS */}
                    {showAnticipo && (
                      <>
                        <td className={`px-1 py-2 text-center border-b border-slate-100 ${tintClass}`}>
                          <select
                            className="bg-transparent text-xs outline-none font-bold"
                            value={row.porcentaje ?? 100}
                            onChange={(e) =>
                              onUpdateRow(row.id, "porcentaje", e.target.value)
                            }
                          >
                            <option value="100">100%</option>
                            <option value="80">80%</option>
                            <option value="0">0%</option>
                          </select>
                        </td>

                        {/* CELDA VIÁTICO (histórico o calculado) + subida/bajada vs último backup */}
                        <td
                          className={`min-w-[100px] px-2 py-1 border-r border-b ${
                            tintClass
                              ? `${tintClass} border-slate-100`
                              : isHistorical
                                ? "bg-amber-50/80 border-amber-100 text-amber-900"
                                : `border-indigo-100 ${defaultMoneyTdBg}`
                          }`}
                        >
                          <div className="flex flex-col gap-0.5">
                            {showRendiciones ? (
                              <AnticipoViaticoRendicionCell
                                row={row}
                                getAnticipoDisplay={getAnticipoDisplay}
                                getEffectiveSubtotal={getEffectiveSubtotal}
                                getInputClass={getInputClass}
                                onUpdateRow={onUpdateRow}
                                showExpenses={showExpenses}
                                CurrencyInput={CurrencyInput}
                                rowTinted={applyRowTint}
                              />
                            ) : (
                              <AnticipoEditableBlock
                                row={row}
                                getAnticipoDisplay={getAnticipoDisplay}
                                getEffectiveSubtotal={getEffectiveSubtotal}
                                getInputClass={getInputClass}
                                onUpdateRow={onUpdateRow}
                                CurrencyInput={CurrencyInput}
                                rowTinted={applyRowTint}
                              />
                            )}
                            {!showRendiciones &&
                              hasViaticoCustom && (
                                <div
                                  className="text-[9px] font-medium text-right leading-tight text-blue-700 tabular-nums"
                                  title="Cálculo actual (distinto del anticipo congelado/personalizado)"
                                >
                                  calc.{" "}
                                  {getAnticipoCalculado(row).toLocaleString(
                                    "es-AR",
                                  )}
                                </div>
                              )}
                            {(() => {
                              const diff = getViaticoDiffVsBackup(row);
                              if (diff == null) return null;
                              const isUp = diff > 0;
                              return (
                                <div
                                  className={`text-[9px] font-medium text-right ${isUp ? "text-emerald-600" : "text-red-600"}`}
                                  title={isUp ? `Subió $${Math.abs(diff).toLocaleString("es-AR")} vs último backup` : `Bajó $${Math.abs(diff).toLocaleString("es-AR")} vs último backup`}
                                >
                                  {isUp ? "↑" : "↓"} ${Math.abs(diff).toLocaleString("es-AR")}
                                </div>
                              );
                            })()}
                          </div>
                        </td>
                      </>
                    )}

                    {/* TRANSPORTE */}
                    {showTransport && (
                      <>
                        <td className={`px-2 py-2 border-b border-slate-100 text-center ${tintClass}`}>
                          <div className="flex flex-col gap-1 text-[9px]">
                            <label>
                              <input
                                type="checkbox"
                                checked={row.check_aereo || false}
                                onChange={(e) =>
                                  onUpdateRow(
                                    row.id,
                                    "check_aereo",
                                    e.target.checked,
                                  )
                                }
                              />{" "}
                              Aéreo
                            </label>
                            <label>
                              <input
                                type="checkbox"
                                checked={row.check_terrestre || false}
                                onChange={(e) =>
                                  onUpdateRow(
                                    row.id,
                                    "check_terrestre",
                                    e.target.checked,
                                  )
                                }
                              />{" "}
                              Terr.
                            </label>
                          </div>
                        </td>
                        <td className={`px-2 py-2 border-b border-slate-100 ${tintClass}`}>
                          <div className="flex flex-col gap-1 text-[9px]">
                            <label
                              className="font-bold text-slate-500 inline-flex items-center gap-1"
                              title={
                                esVehiculoOficial
                                  ? "Marcado automáticamente: vehículo oficial"
                                  : undefined
                              }
                            >
                              <input
                                type="checkbox"
                                checked={checkPatenteOficial}
                                disabled={esVehiculoOficial}
                                onChange={(e) =>
                                  onUpdateRow(
                                    row.id,
                                    "check_patente_oficial",
                                    e.target.checked,
                                  )
                                }
                              />{" "}
                              OFICIAL
                              <TransporteOficialBadge
                                visible={esVehiculoOficial}
                                size={10}
                              />
                            </label>
                            <div className="bg-slate-100 px-1 rounded text-center font-mono inline-flex items-center justify-center gap-0.5">
                              {logData?.patente || "-"}
                              <TransporteOficialBadge
                                visible={esVehiculoOficial}
                                size={10}
                              />
                            </div>
                          </div>
                        </td>
                        <td className={`px-2 py-2 border-b border-slate-100 ${tintClass}`}>
                          <div className="flex flex-col gap-1 text-[9px]">
                            <label className="text-slate-500">
                              <input
                                type="checkbox"
                                checked={row.check_patente_particular}
                                onChange={(e) =>
                                  onUpdateRow(
                                    row.id,
                                    "check_patente_particular",
                                    e.target.checked,
                                  )
                                }
                              />{" "}
                              Part.
                            </label>
                            <input
                              type="text"
                              placeholder="Patente"
                              defaultValue={row.patente_particular || ""}
                              onBlur={(e) => {
                                if (
                                  e.target.value !==
                                  (row.patente_particular || "")
                                )
                                  onUpdateRow(
                                    row.id,
                                    "patente_particular",
                                    e.target.value,
                                  );
                              }}
                              className={`bg-slate-50 rounded px-1 w-full ${getInputClass(row.id, "patente_particular")}`}
                            />
                          </div>
                        </td>
                        {/* Otros (detalle de texto) */}
                        <td className={`px-2 py-2 border-b border-r border-slate-200 ${tintClass}`}>
                          <div className="flex flex-col gap-1 text-[9px] items-stretch">
                            <span className="text-slate-500 font-semibold">
                              Otros (detalle)
                            </span>
                            <input
                              type="text"
                              placeholder="Ej: Taxi, Remis, Otro"
                              defaultValue={row.transporte_otros || ""}
                              onBlur={(e) => {
                                if (e.target.value !== (row.transporte_otros || "")) {
                                  onUpdateRow(
                                    row.id,
                                    "transporte_otros",
                                    e.target.value,
                                  );
                                }
                              }}
                              className={`bg-white border rounded px-1 py-0.5 text-[10px] ${getInputClass(
                                row.id,
                                "transporte_otros",
                              )}`}
                            />
                          </div>
                        </td>
                      </>
                    )}

                    {/* GASTOS Y RENDICIONES APILADOS */}
                    {(showExpenses || showRendiciones) &&
                      FINANCIAL_COLS.map((col, idx) => (
                        <td
                          key={idx}
                          className={`px-1 py-1 border-b border-slate-100 ${
                            tintClass || defaultMoneyTdBg
                          }`}
                        >
                          <StackedFinancialCell
                            row={row}
                            colDef={col}
                            rowTinted={applyRowTint}
                          />
                        </td>
                      ))}

                    {/* TOTAL FINAL */}
                    {(showExpenses || showRendiciones) && (
                      <td className={`px-1 py-1 border-b border-slate-200 border-l ${tintClass || "bg-slate-50"}`}>
                        <TotalFinalCell row={row} rowTinted={applyRowTint} />
                      </td>
                    )}

                    <td
                      className={`px-1 py-1.5 border-b border-l border-slate-100 ${stickyBgClass}`}
                    >
                      <SeguimientoColorSelect
                        compact
                        value={row.seguimiento_color}
                        disabled={isDeleting}
                        onChange={(next) =>
                          onUpdateRow(row.id, "seguimiento_color", next)
                        }
                      />
                    </td>

                    <td className={`px-2 py-2 text-center border-b border-slate-100 ${tintClass}`}>
                      <button
                        onClick={() => onDeleteRow(row.id)}
                        disabled={isDeleting}
                        className="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-colors disabled:opacity-50"
                      >
                        <IconTrash size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
