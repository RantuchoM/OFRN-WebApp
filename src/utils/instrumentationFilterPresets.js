const makeRule = (instrument, operator, value) => ({
  instrument,
  operator,
  value,
});

export const INSTRUMENTATION_FILTER_PRESETS = [
  {
    id: "solo_cuerdas",
    label: "Solo cuerdas",
    stringsFilter: "with",
    percussionFilter: "all",
    strictMode: true,
    rules: [],
  },
  {
    id: "quinteto_maderas",
    label: "Quinteto de maderas",
    stringsFilter: "without",
    percussionFilter: "all",
    strictMode: true,
    rules: [
      makeRule("fl", "eq", 1),
      makeRule("ob", "eq", 1),
      makeRule("cl", "eq", 1),
      makeRule("bn", "eq", 1),
      makeRule("hn", "eq", 1),
    ],
  },
  {
    id: "quinteto_metales",
    label: "Quinteto de metales",
    stringsFilter: "without",
    percussionFilter: "all",
    strictMode: true,
    rules: [
      makeRule("hn", "eq", 1),
      makeRule("tpt", "eq", 2),
      makeRule("tbn", "eq", 1),
      makeRule("tba", "eq", 1),
    ],
  },
  {
    id: "vientos_sin_cuerdas",
    label: "Vientos (sin cuerdas)",
    stringsFilter: "without",
    percussionFilter: "all",
    strictMode: false,
    rules: [],
  },
  {
    id: "solo_percusion",
    label: "Solo percusión",
    stringsFilter: "without",
    percussionFilter: "with",
    strictMode: true,
    rules: [],
  },
];

/** Percusión/Timbal no entran como reglas numéricas (solo toggle Lleva/No lleva/Indif.). */
export const stripPercussionNumericRules = (rules = []) =>
  rules.filter((r) => r.instrument !== "perc" && r.instrument !== "timp");

const normalizeRules = (rules = []) =>
  stripPercussionNumericRules(rules)
    .map((r) => ({
      instrument: r.instrument,
      operator: r.operator,
      value: Number(r.value),
    }))
    .sort((a, b) =>
      `${a.instrument}:${a.operator}:${a.value}`.localeCompare(
        `${b.instrument}:${b.operator}:${b.value}`,
      ),
    );

export const findMatchingInstrumentationPreset = (
  rules = [],
  stringsFilter = "all",
  strictMode = false,
  percussionFilter = "all",
) =>
  INSTRUMENTATION_FILTER_PRESETS.find((preset) => {
    if (preset.stringsFilter !== stringsFilter) return false;
    if ((preset.percussionFilter || "all") !== percussionFilter) return false;
    if (preset.strictMode !== strictMode) return false;
    const a = JSON.stringify(normalizeRules(preset.rules));
    const b = JSON.stringify(normalizeRules(rules));
    return a === b;
  }) || null;

export const getInstrumentationFilterLabel = (
  rules = [],
  stringsFilter = "all",
  strictMode = false,
  percussionFilter = "all",
) => {
  const preset = findMatchingInstrumentationPreset(
    rules,
    stringsFilter,
    strictMode,
    percussionFilter,
  );
  if (preset) return preset.label;
  const numericRules = stripPercussionNumericRules(rules);
  if (numericRules.length > 0) return `${numericRules.length} reglas`;

  const parts = [];
  if (stringsFilter === "with") parts.push("Con Cuerdas");
  if (stringsFilter === "without") parts.push("Sin Cuerdas");
  if (percussionFilter === "with") parts.push("Lleva Percusión");
  if (percussionFilter === "without") parts.push("No lleva Percusión");
  if (parts.length > 0) return parts.join(" · ");
  if (strictMode) return "Modo estricto";
  return "Filtrar";
};

export const isInstrumentationFilterActive = (
  rules = [],
  stringsFilter = "all",
  strictMode = false,
  percussionFilter = "all",
) =>
  stripPercussionNumericRules(rules).length > 0 ||
  stringsFilter !== "all" ||
  strictMode ||
  percussionFilter !== "all";

const COLUMN_TO_FILTER_INSTR = {
  Fl: "fl",
  Ob: "ob",
  Cl: "cl",
  Fg: "bn",
  Cr: "hn",
  Tp: "tpt",
  Tb: "tbn",
  Tba: "tba",
  Har: "harp",
  Pno: "key",
};

/**
 * Filtros por defecto para buscar obras que no superen el orgánico convocado en la gira.
 * Usa operador `lte` por familia; cuerdas: "with" si hay arcos convocados, "without" si no.
 * Percusión: solo binaria (Lleva / No lleva / Indif.); Timbal cuenta como percusión.
 * Sin Tim+Perc convocados → "No lleva"; si hay → Indif. (no hay tope numérico).
 */
export function buildMaxInstrumentationFilterDefaults(convokedMap = {}) {
  const rules = [];

  Object.entries(COLUMN_TO_FILTER_INSTR).forEach(([colKey, filterKey]) => {
    const count = Number(convokedMap[colKey]) || 0;
    rules.push(makeRule(filterKey, "lte", count));
  });

  const timCount = Number(convokedMap.Tim) || 0;
  const percCount = Number(convokedMap.Perc) || 0;
  const stringsFilter = (Number(convokedMap.Str) || 0) > 0 ? "with" : "without";
  const percussionFilter = timCount + percCount > 0 ? "all" : "without";

  return {
    rules,
    stringsFilter,
    percussionFilter,
    strictMode: false,
  };
}
