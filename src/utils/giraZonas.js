/**
 * Zonas base (semilla de la tabla `zonas`). El catálogo real vive en la base y
 * se administra con el «+» de `ZonaSelect`. Esta lista solo se usa donde la
 * lógica depende de las tres zonas históricas (modelos de logística, respaldo
 * mientras carga el catálogo).
 */
export const ZONA_PRESETS = ["Atlántica", "Andina", "Valle"];

export function normalizeZonaKey(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function zonasMatch(a, b) {
  const ka = normalizeZonaKey(a);
  const kb = normalizeZonaKey(b);
  return ka !== "" && ka === kb;
}

/** Preset canónico, o la grafía ya usada en `knownZonas`, o el texto recortado. */
export function canonicalZona(value, knownZonas = []) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const key = normalizeZonaKey(raw);
  const preset = ZONA_PRESETS.find((z) => normalizeZonaKey(z) === key);
  if (preset) return preset;
  const known = (knownZonas || []).find((z) => normalizeZonaKey(z) === key);
  return known || raw;
}
