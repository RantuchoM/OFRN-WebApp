import { addDays, format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { ZONA_PRESETS } from "./giraZonas";
import {
  TIPO_EVENTO_CHECKIN,
  TIPO_EVENTO_CHECKOUT,
  LABEL_CHECKIN,
  LABEL_CHECKOUT,
  LABEL_EARLY_CHECKIN,
  LABEL_LATE_CHECKOUT,
  stayFkPatch,
  stayTipoForExtra,
} from "./hotelStayEvents";
import { MEAL_SERVICES } from "./mealLogistics";

/** Offsets relativos a Desde / Hasta (ref. mental mié→sáb). */
export const MODELO_DIA_OFFSETS = [-2, -1, 0, 1, 2, 3, 4];

export const MODELO_ZONA_OPTIONS = ZONA_PRESETS;

export function modeloDiaOptions(anchor) {
  const base = anchor === "hasta" ? "Hasta" : "Desde";
  const refHint =
    anchor === "hasta"
      ? { [-1]: "vie en mié–sáb", 0: "sáb", 1: "dom", 2: "lun" }
      : { [-1]: "mar en mié–sáb", 0: "mié", 1: "jue", 2: "vie", 3: "sáb" };
  return MODELO_DIA_OFFSETS.map((offset) => {
    let label = base;
    if (offset < 0) label = `${base} ${offset}`;
    if (offset > 0) label = `${base} +${offset}`;
    const hint = refHint[offset];
    return {
      offset,
      label: hint ? `${label} (${hint})` : label,
      short:
        offset === 0
          ? base.toLowerCase()
          : offset < 0
            ? `${base.toLowerCase()}${offset}`
            : `${base.toLowerCase()}+${offset}`,
    };
  });
}

export const HORA_ULTIMO_CONCIERTO_OPTIONS = [
  { val: "noche", label: "Concierto a la noche" },
  { val: "mediodia", label: "Concierto al mediodía" },
];

export const MODELO_CATEGORIA_OPTIONS = [
  { val: "SOLISTAS", label: "Solistas" },
  { val: "DIRECTORES", label: "Directores" },
  { val: "PRODUCCION", label: "Producción" },
  { val: "EXTERNOS", label: "Externos" },
  { val: "LOCALES", label: "Locales" },
  { val: "NO_LOCALES", label: "No Locales" },
];

export const MODELO_ADD_KINDS = [
  { kind: "categoria", label: "Categoría" },
  { kind: "localidad", label: "Localidad" },
  { kind: "ensamble", label: "Ensamble" },
];

export const MODELO_MEAL_SERVICES = MEAL_SERVICES;

export function diaOffsetLabel(offset, anchor = "desde") {
  if (offset == null || offset === "") return null;
  const n = Number(offset);
  const hit = modeloDiaOptions(anchor).find((d) => d.offset === n);
  return hit?.short || (n < 0 ? `d${n}` : `d+${n}`);
}

export function formatModeloHora(hora) {
  if (!hora) return null;
  const s = String(hora).slice(0, 5);
  return /^\d{2}:\d{2}$/.test(s) ? s : null;
}

export function formatModeloStayCell({ diaOffset, extra, hora, side }) {
  const anchor = side === "checkout" ? "hasta" : "desde";
  if (diaOffset == null || diaOffset === "") {
    return { primary: "Sin hotel", secondary: null, empty: true };
  }
  const day = diaOffsetLabel(diaOffset, anchor) || `d${diaOffset}`;
  const kind =
    side === "checkin"
      ? extra
        ? "Early"
        : "Check"
      : extra
        ? "Late"
        : "Check";
  const h = formatModeloHora(hora);
  return {
    primary: `${day} · ${kind}`,
    secondary: h ? `${h} hs` : null,
    empty: false,
  };
}

export function formatModeloMealCell(servicio, diaOffset, anchor = "desde") {
  if (!servicio || diaOffset == null || diaOffset === "") {
    return { primary: "—", secondary: null, empty: true };
  }
  const day = diaOffsetLabel(diaOffset, anchor) || `d${diaOffset}`;
  return {
    primary: String(servicio).toUpperCase(),
    secondary: day,
    empty: false,
  };
}

export function addOffsetToDate(anchorYmd, offset) {
  if (!anchorYmd || offset == null || offset === "") return null;
  const base =
    typeof anchorYmd === "string"
      ? parseISO(String(anchorYmd).slice(0, 10))
      : anchorYmd;
  if (Number.isNaN(base?.getTime?.())) return null;
  return format(addDays(base, Number(offset)), "yyyy-MM-dd");
}

export function formatAnchorWeekday(anchorYmd) {
  if (!anchorYmd) return "";
  try {
    return format(parseISO(String(anchorYmd).slice(0, 10)), "EEE d/MM", {
      locale: es,
    });
  } catch {
    return String(anchorYmd).slice(0, 10);
  }
}

function normalizeHoraForDb(hora) {
  const h = formatModeloHora(hora);
  if (!h) return null;
  return `${h}:00`;
}

function filaChipLabel(fila) {
  const cats = (fila?.target_categories || [])
    .map(
      (c) =>
        MODELO_CATEGORIA_OPTIONS.find((o) => o.val === c)?.label || c,
    )
    .filter(Boolean);
  if (cats.length) return cats.join(" + ");
  const name = String(fila?.nombre || "").trim();
  return name || null;
}

function stayEventLabel(fila, side, extra) {
  const base =
    side === "checkin"
      ? extra
        ? LABEL_EARLY_CHECKIN
        : LABEL_CHECKIN
      : extra
        ? LABEL_LATE_CHECKOUT
        : LABEL_CHECKOUT;
  const name = filaChipLabel(fila);
  return name ? `${base} · ${name}` : base;
}

/** Una fila de modelo → regla + eventos CI/CO. */
export function buildRuleFromModeloFila(fila, giraId, { fechaDesde, fechaHasta }) {
  const rule = {
    id_gira: giraId,
    alcance: "Combinado",
    target_categories: [...(fila.target_categories || [])],
    target_localities: [...(fila.target_localities || [])],
    target_ensambles: [...(fila.target_ensambles || [])],
    target_regions: [...(fila.target_regions || [])],
    target_ids: [],
    comida_inicio_servicio: fila.comida_inicio_servicio || null,
    comida_inicio_fecha: addOffsetToDate(
      fechaDesde,
      fila.comida_inicio_dia_offset,
    ),
    comida_fin_servicio: fila.comida_fin_servicio || null,
    comida_fin_fecha: addOffsetToDate(fechaHasta, fila.comida_fin_dia_offset),
  };

  const events = [];

  if (fila.checkin_dia_offset != null && fila.checkin_dia_offset !== "") {
    const early = Boolean(fila.checkin_early);
    const tipo = stayTipoForExtra("checkin", early);
    events.push({
      side: "checkin",
      extra: early,
      payload: {
        id_gira: giraId,
        id_tipo_evento: tipo || TIPO_EVENTO_CHECKIN,
        fecha: addOffsetToDate(fechaDesde, fila.checkin_dia_offset),
        hora_inicio:
          normalizeHoraForDb(fila.checkin_hora) ||
          (early ? "16:00:00" : "14:00:00"),
        descripcion: stayEventLabel(fila, "checkin", early),
        visible_agenda: true,
      },
    });
  }

  if (fila.checkout_dia_offset != null && fila.checkout_dia_offset !== "") {
    const late = Boolean(fila.checkout_late);
    const tipo = stayTipoForExtra("checkout", late);
    events.push({
      side: "checkout",
      extra: late,
      payload: {
        id_gira: giraId,
        id_tipo_evento: tipo || TIPO_EVENTO_CHECKOUT,
        fecha: addOffsetToDate(fechaHasta, fila.checkout_dia_offset),
        hora_inicio:
          normalizeHoraForDb(fila.checkout_hora) ||
          (late ? "18:00:00" : "08:00:00"),
        descripcion: stayEventLabel(fila, "checkout", late),
        visible_agenda: true,
      },
    });
  }

  return { rule, events };
}

/**
 * Aplica pack(s) a la gira.
 * `includedFilaIds` (opcional): Set/array de ids de fila a incluir;
 * si se omite, aplica todas las filas de cada modelo.
 */
export async function applyModelosToGira(supabase, {
  giraId,
  fechaDesde,
  fechaHasta,
  modelos,
  includedFilaIds = null,
}) {
  if (!supabase || !giraId || !fechaDesde || !fechaHasta || !modelos?.length) {
    throw new Error("Faltan datos para aplicar modelos (desde / hasta)");
  }

  const includeSet =
    includedFilaIds == null
      ? null
      : new Set([...includedFilaIds].map((id) => String(id)));

  let inserted = 0;
  for (const modelo of modelos) {
    const filas = (modelo.filas || []).filter((f) => {
      if (!includeSet) return true;
      const key = f.id != null ? String(f.id) : null;
      return key && includeSet.has(key);
    });
    for (const fila of filas) {
      const { rule, events } = buildRuleFromModeloFila(fila, giraId, {
        fechaDesde,
        fechaHasta,
      });
      const stayPatch = {};
      for (const ev of events) {
        const { data: created, error: evErr } = await supabase
          .from("eventos")
          .insert([ev.payload])
          .select("id")
          .single();
        if (evErr) throw evErr;
        Object.assign(stayPatch, stayFkPatch(ev.side, ev.extra, created.id));
      }
      const { error: ruleErr } = await supabase
        .from("giras_logistica_reglas")
        .insert([{ ...rule, ...stayPatch }]);
      if (ruleErr) throw ruleErr;
      inserted += 1;
    }
  }

  return { inserted };
}

export function emptyModeloPack(zona = "Atlántica", hora = "noche") {
  return {
    id: null,
    nombre: `${zona} — ${hora === "mediodia" ? "mediodía" : "noche"}`,
    zona,
    hora_ultimo_concierto: hora,
    orden: 100,
    filas: [],
  };
}

export function emptyModeloFila(idModelo = null) {
  return {
    id: null,
    id_modelo: idModelo,
    nombre: "",
    target_categories: [],
    target_localities: [],
    target_ensambles: [],
    target_regions: [],
    checkin_dia_offset: null,
    checkin_early: false,
    checkin_hora: null,
    checkout_dia_offset: null,
    checkout_late: false,
    checkout_hora: null,
    comida_inicio_servicio: "Almuerzo",
    comida_inicio_dia_offset: 0,
    comida_fin_servicio: "Cena",
    comida_fin_dia_offset: 0,
    orden: 100,
  };
}

export function serializeModeloPackForSave(row) {
  const zona = MODELO_ZONA_OPTIONS.includes(row.zona) ? row.zona : "Atlántica";
  return {
    nombre: String(row.nombre || "").trim() || `${zona} — modelo`,
    zona,
    hora_ultimo_concierto:
      row.hora_ultimo_concierto === "mediodia" ? "mediodia" : "noche",
    orden: Number.isFinite(Number(row.orden)) ? Number(row.orden) : 0,
    updated_at: new Date().toISOString(),
  };
}

export function serializeModeloFilaForSave(row) {
  const toIntOrNull = (v) => {
    if (v === "" || v == null) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const toIdArray = (arr) =>
    (arr || [])
      .map((id) => Number(id))
      .filter((n) => Number.isFinite(n));
  const derivedName =
    String(row.nombre || "").trim() ||
    filaChipLabel(row) ||
    "Fila";
  return {
    id_modelo: Number(row.id_modelo),
    nombre: derivedName,
    target_categories: [...(row.target_categories || [])],
    target_localities: toIdArray(row.target_localities),
    target_ensambles: toIdArray(row.target_ensambles),
    target_regions: toIdArray(row.target_regions),
    checkin_dia_offset: toIntOrNull(row.checkin_dia_offset),
    checkin_early: Boolean(row.checkin_early),
    checkin_hora: normalizeHoraForDb(row.checkin_hora),
    checkout_dia_offset: toIntOrNull(row.checkout_dia_offset),
    checkout_late: Boolean(row.checkout_late),
    checkout_hora: normalizeHoraForDb(row.checkout_hora),
    comida_inicio_servicio: row.comida_inicio_servicio || null,
    comida_inicio_dia_offset: toIntOrNull(row.comida_inicio_dia_offset),
    comida_fin_servicio: row.comida_fin_servicio || null,
    comida_fin_dia_offset: toIntOrNull(row.comida_fin_dia_offset),
    orden: Number.isFinite(Number(row.orden)) ? Number(row.orden) : 0,
    updated_at: new Date().toISOString(),
  };
}
