/**
 * Smoke: resolveImslpObraId (misma lógica que ImslpCatalogView).
 * node scripts/smoke-imslp-picker-resolve.mjs
 */
function resolveImslpObraId(row) {
  const ofrn = Number(row?.id_obra_ofrn);
  if (Number.isFinite(ofrn) && ofrn > 0) return ofrn;
  const sol = Number(row?.id_obra_solicitada);
  if (Number.isFinite(sol) && sol > 0) return sol;
  return null;
}

const cases = [
  [{ id_obra_ofrn: 12, id_obra_solicitada: 99 }, 12],
  [{ id_obra_solicitada: 44 }, 44],
  [{}, null],
  [{ id_obra_ofrn: "0" }, null],
  [{ id_obra_ofrn: "81" }, 81],
];

for (const [row, expected] of cases) {
  const got = resolveImslpObraId(row);
  if (got !== expected) {
    console.error("FAIL", { row, got, expected });
    process.exit(1);
  }
}

console.log(`ok resolveImslpObraId (${cases.length} cases)`);
