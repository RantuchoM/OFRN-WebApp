/**
 * Aserciones del filtro Dev/Reint (tipo) y rangos numéricos de Seguimiento viáticos.
 */
import {
  getDevReintAmount,
  isMoneyRangeFilterActive,
  matchesDevReintKindFilter,
  matchesMoneyRangeFilter,
  parseMoneyRangeBound,
} from "../src/utils/viaticosSeguimientoFilters.js";

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

const withDev = { devolucion: 1200, reintegro: 0 };
const withReint = { devolucion: 0, reintegro: 450.5 };
const balanced = { devolucion: 0, reintegro: 0 };

assert(matchesDevReintKindFilter(withDev, "") === true, "todos incluye dev");
assert(matchesDevReintKindFilter(withDev, "devolucion") === true, "solo dev");
assert(matchesDevReintKindFilter(withDev, "reintegro") === false, "dev no es reint");
assert(matchesDevReintKindFilter(withReint, "reintegro") === true, "solo reint");
assert(matchesDevReintKindFilter(balanced, "devolucion") === false, "cero no es dev");

assert(getDevReintAmount(withDev) === 1200, "monto dev");
assert(getDevReintAmount(withReint) === 450.5, "monto reint");
assert(getDevReintAmount(balanced) === null, "sin monto");

assert(parseMoneyRangeBound("") === null, "vacío");
assert(parseMoneyRangeBound("1234,5") === 1234.5, "coma decimal");
assert(isMoneyRangeFilterActive({ min: "", max: "" }) === false, "rango inactivo");
assert(isMoneyRangeFilterActive({ min: "10", max: "" }) === true, "rango activo min");

assert(matchesMoneyRangeFilter(100, { min: "", max: "" }) === true, "sin rango");
assert(matchesMoneyRangeFilter(100, { min: "100", max: "" }) === true, "≥ inclusivo");
assert(matchesMoneyRangeFilter(99, { min: "100", max: "" }) === false, "≥ excluye menor");
assert(matchesMoneyRangeFilter(50, { min: "", max: "50" }) === true, "≤ inclusivo");
assert(matchesMoneyRangeFilter(51, { min: "", max: "50" }) === false, "≤ excluye mayor");
assert(matchesMoneyRangeFilter(75, { min: "50", max: "100" }) === true, "rango ok");
assert(matchesMoneyRangeFilter(null, { min: "1", max: "" }) === false, "null con rango");

console.log("ok: verify-viaticos-seguimiento-filters");
