/** Filtro de barra: "" = todos; "devolucion" / "reintegro" = solo filas con valor > 0. */
export const DEV_REINT_KIND_FILTER_OPTIONS = [
  { value: "", label: "Todos" },
  { value: "devolucion", label: "Solo devoluciones" },
  { value: "reintegro", label: "Solo reintegros" },
];

export function matchesDevReintKindFilter(row, kind) {
  if (!kind) return true;
  if (kind === "devolucion") return (Number(row?.devolucion) || 0) > 0;
  if (kind === "reintegro") return (Number(row?.reintegro) || 0) > 0;
  return true;
}

/** Parsea bound de rango (acepta coma decimal). Vacío → null. */
export function parseMoneyRangeBound(raw) {
  if (raw === "" || raw == null) return null;
  const n = Number(String(raw).trim().replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

export function isMoneyRangeFilterActive(range) {
  return (
    parseMoneyRangeBound(range?.min) != null ||
    parseMoneyRangeBound(range?.max) != null
  );
}

/**
 * Filtra por monto: solo min = ≥; solo max = ≤; ambos = rango inclusivo.
 * Si el rango está activo y el valor no es numérico, no coincide.
 */
export function matchesMoneyRangeFilter(value, range) {
  const min = parseMoneyRangeBound(range?.min);
  const max = parseMoneyRangeBound(range?.max);
  if (min == null && max == null) return true;
  const n = Number(value);
  if (!Number.isFinite(n)) return false;
  if (min != null && n < min) return false;
  if (max != null && n > max) return false;
  return true;
}

/** Monto mostrado en Dev/Reint (reintegro tiene prioridad si ambos > 0). */
export function getDevReintAmount(row) {
  const reint = Number(row?.reintegro) || 0;
  if (reint > 0) return reint;
  const dev = Number(row?.devolucion) || 0;
  if (dev > 0) return dev;
  return null;
}
