/** Zona superior de la celda: insertar encima del ocupante (el resto es intercambio). */
export const CUERDAS_INSERT_ZONE_RATIO = 0.35;

/**
 * Decide qué hace un drop sobre una celda de disposición de cuerdas.
 * - `noop`: soltar sobre la misma persona
 * - `place`: celda vacía
 * - `insert`: quedar arriba del ocupante (corre la línea)
 * - `swap`: intercambiar asientos (solo si se arrastra a alguien ya sentado)
 */
export function resolveCuerdasDropIntent({
  occupied = false,
  isSelf = false,
  canSwap = false,
  offsetY = 0,
  height = 0,
} = {}) {
  if (isSelf) return "noop";
  if (!occupied) return "place";
  if (!canSwap) return "insert";
  const ratio = height > 0 ? Number(offsetY) / Number(height) : 1;
  return ratio < CUERDAS_INSERT_ZONE_RATIO ? "insert" : "swap";
}
