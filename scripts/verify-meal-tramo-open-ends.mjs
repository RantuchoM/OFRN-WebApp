/**
 * Pestañas de tramo de la Matriz de Comidas: primer inicio y último fin abiertos.
 * Espejo de `mealBelongsToSegment` / `formatMealTramoTitle` en src/utils/giraTramos.js.
 *
 * Run: node scripts/verify-meal-tramo-open-ends.mjs
 */

function assert(cond, msg) {
  if (!cond) {
    console.error("FAIL:", msg);
    process.exitCode = 1;
  } else {
    console.log("ok:", msg);
  }
}

function sliceTime(value) {
  if (value == null || value === "") return null;
  const s = String(value);
  return s.length >= 5 ? s.slice(0, 5) : s;
}

function formatIsoDateDDMM(isoDate) {
  if (!isoDate) return "";
  const s = String(isoDate).slice(0, 10);
  const parts = s.split("-");
  if (parts.length !== 3) return s;
  const [, month, day] = parts;
  return `${day}/${month}`;
}

function formatTramoLabel(idx) {
  return `Tramo ${Number(idx) + 1}`;
}

function formatMealTramoTitle(idx, fechaDesde, fechaHasta, segmentCount) {
  const i = Number(idx) || 0;
  const count = Number(segmentCount) || 0;
  const isFirst = i === 0;
  const isLast = count > 0 && i === count - 1;
  const desdeLabel = isFirst ? "…" : formatIsoDateDDMM(fechaDesde);
  const hastaLabel = isLast ? "…" : formatIsoDateDDMM(fechaHasta);
  const prefix = formatTramoLabel(i);
  if (desdeLabel && hastaLabel) {
    return `${prefix} (${desdeLabel} – ${hastaLabel})`;
  }
  return prefix;
}

function toInstantKey(fecha, hora, { endOfDay = false } = {}) {
  if (!fecha) return null;
  const day = String(fecha).slice(0, 10);
  const t = sliceTime(hora) || (endOfDay ? "23:59" : "00:00");
  return `${day}T${t}`;
}

function compareInstantKeys(a, b) {
  if (a == null || b == null) return 0;
  return a.localeCompare(b);
}

const MEAL_SERVICE_ORDER = {
  Desayuno: 0,
  Almuerzo: 1,
  Merienda: 2,
  Cena: 3,
};

function mealSlotToInstant(fecha, servicio) {
  const order = MEAL_SERVICE_ORDER[servicio] ?? 1;
  const horaBySlot = ["08:00", "13:00", "17:00", "21:00"];
  return { fecha: String(fecha).slice(0, 10), hora: horaBySlot[order] ?? "12:00" };
}

function mealBelongsToSegment(meal, segment, tramoIndice, segments = []) {
  if (!segment || !meal?.fecha) return true;

  const horaRaw = meal.hora_inicio ?? meal.hora;
  const { fecha: day, hora: slotHora } = horaRaw
    ? { fecha: String(meal.fecha).slice(0, 10), hora: sliceTime(horaRaw) }
    : mealSlotToInstant(meal.fecha, meal.servicio);

  const instant = toInstantKey(day, slotHora);
  if (!instant) return false;

  const idx =
    tramoIndice != null && !Number.isNaN(Number(tramoIndice))
      ? Number(tramoIndice)
      : Number(segment.indice ?? 0);
  const segmentCount = segments?.length || 1;
  const isFirst = idx === 0;
  const isLast = idx === segmentCount - 1;

  const start = segment.instant_desde;
  const end = segment.instant_hasta;
  if (!start || !end) {
    const desde = segment.fecha_desde
      ? String(segment.fecha_desde).slice(0, 10)
      : null;
    const hasta = segment.fecha_hasta
      ? String(segment.fecha_hasta).slice(0, 10)
      : null;
    if (desde && hasta) {
      const afterStart = isFirst || day >= desde;
      const beforeEnd = isLast || day <= hasta;
      return afterStart && beforeEnd;
    }
    return true;
  }

  const afterStart = isFirst || compareInstantKeys(instant, start) >= 0;
  const beforeEnd = isLast || compareInstantKeys(instant, end) < 0;
  return afterStart && beforeEnd;
}

// Gira mié 2026-04-15 → dom 2026-04-19; corte vie 2026-04-17 14:00
const segments = [
  {
    indice: 0,
    fecha_desde: "2026-04-15",
    fecha_hasta: "2026-04-17",
    instant_desde: toInstantKey("2026-04-15", "00:00"),
    instant_hasta: toInstantKey("2026-04-17", "14:00"),
  },
  {
    indice: 1,
    fecha_desde: "2026-04-17",
    fecha_hasta: "2026-04-19",
    instant_desde: toInstantKey("2026-04-17", "14:00"),
    instant_hasta: toInstantKey("2026-04-19", "23:59", { endOfDay: true }),
  },
];

const tuesdayDinner = { fecha: "2026-04-14", servicio: "Cena" };
const wednesdayBreakfast = { fecha: "2026-04-15", servicio: "Desayuno" };
const fridayLunch = { fecha: "2026-04-17", servicio: "Almuerzo", hora_inicio: "13:00" };
const fridayDinner = { fecha: "2026-04-17", servicio: "Cena", hora_inicio: "21:00" };
const sundayDinner = { fecha: "2026-04-19", servicio: "Cena" };
const mondayBreakfast = { fecha: "2026-04-20", servicio: "Desayuno" };

assert(
  mealBelongsToSegment(tuesdayDinner, segments[0], 0, segments),
  "comida del martes (antes de fecha_desde) pertenece al primer tramo",
);
assert(
  !mealBelongsToSegment(tuesdayDinner, segments[1], 1, segments),
  "comida del martes no cae en el último tramo",
);
assert(
  mealBelongsToSegment(wednesdayBreakfast, segments[0], 0, segments),
  "desayuno del miércoles (inicio de gira) sigue en el primer tramo",
);
assert(
  mealBelongsToSegment(fridayLunch, segments[0], 0, segments),
  "almuerzo del viernes antes del corte queda en tramo 1",
);
assert(
  !mealBelongsToSegment(fridayLunch, segments[1], 1, segments),
  "almuerzo del viernes antes del corte no entra al tramo 2",
);
assert(
  mealBelongsToSegment(fridayDinner, segments[1], 1, segments),
  "cena del viernes después del corte queda en tramo 2",
);
assert(
  !mealBelongsToSegment(fridayDinner, segments[0], 0, segments),
  "cena del viernes después del corte no queda en tramo 1",
);
assert(
  mealBelongsToSegment(sundayDinner, segments[1], 1, segments),
  "cena del domingo (fecha_hasta) sigue en el último tramo",
);
assert(
  mealBelongsToSegment(mondayBreakfast, segments[1], 1, segments),
  "desayuno del lunes (después de fecha_hasta) pertenece al último tramo",
);
assert(
  !mealBelongsToSegment(mondayBreakfast, segments[0], 0, segments),
  "desayuno del lunes no cae en el primer tramo",
);

const dateOnlyFirst = {
  indice: 0,
  fecha_desde: "2026-04-15",
  fecha_hasta: "2026-04-17",
};
const dateOnlyLast = {
  indice: 1,
  fecha_desde: "2026-04-17",
  fecha_hasta: "2026-04-19",
};
const dateOnlySegs = [dateOnlyFirst, dateOnlyLast];
assert(
  mealBelongsToSegment(
    { fecha: "2026-04-14", servicio: "Almuerzo" },
    dateOnlyFirst,
    0,
    dateOnlySegs,
  ),
  "fallback por fecha: martes entra al primer tramo",
);
assert(
  mealBelongsToSegment(
    { fecha: "2026-04-20", servicio: "Almuerzo" },
    dateOnlyLast,
    1,
    dateOnlySegs,
  ),
  "fallback por fecha: lunes entra al último tramo",
);
assert(
  !mealBelongsToSegment(
    { fecha: "2026-04-18", servicio: "Almuerzo" },
    dateOnlyFirst,
    0,
    dateOnlySegs,
  ),
  "fallback por fecha: sábado no entra al primer tramo (corte cerrado)",
);

assert(
  formatMealTramoTitle(0, "2026-04-15", "2026-04-17", 2) ===
    "Tramo 1 (… – 17/04)",
  "etiqueta del primer tramo deja el inicio abierto",
);
assert(
  formatMealTramoTitle(1, "2026-04-17", "2026-04-19", 2) ===
    "Tramo 2 (17/04 – …)",
  "etiqueta del último tramo deja el fin abierto",
);

if (process.exitCode) {
  console.error("verify-meal-tramo-open-ends: FAILED");
} else {
  console.log("verify-meal-tramo-open-ends: OK");
}
