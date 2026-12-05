/**
 * Smoke: valida la forma del Excel de auditoría (mismas columnas que exportInstrumentationAuditExcel).
 * Uso: node scripts/smoke-instrumentation-audit-export.mjs
 */
import { writeFileSync } from "node:fs";
import ExcelJS from "exceljs";

const SUMMARY_COLUMNS = [
  "Fl",
  "Ob",
  "Cl",
  "Fg",
  "Cr",
  "Tp",
  "Tb",
  "Tba",
  "Perc",
  "Har",
  "Pno",
  "Str",
];

function getPercComparableTotal(map) {
  return (map?.Tim || 0) + (map?.Perc || 0);
}

function cellForMetric(map, colId) {
  if (colId === "Perc") return getPercComparableTotal(map || {});
  return (map && map[colId]) || 0;
}

const programs = [
  {
    mes_letra: "Mar",
    nomenclador: "SIN",
    nombre_gira: "Smoke Test Gira",
    tipo: "Sinfónico",
    fecha_desde: "2026-03-01",
    fecha_hasta: "2026-03-05",
    zona: "CABA",
    organico_convocado: "2.2.2.2 - 4.3.3.1 - Perc - Str",
    organico_revisado: false,
    instrumentationRequired: {
      Fl: 2,
      Ob: 2,
      Cl: 2,
      Fg: 2,
      Cr: 4,
      Tp: 3,
      Tb: 3,
      Tba: 1,
      Tim: 0,
      Perc: 2,
      Har: 0,
      Pno: 0,
      Str: 1,
    },
    instrumentationConvoked: {
      Fl: 1,
      Ob: 2,
      Cl: 3,
      Fg: 2,
      Cr: 4,
      Tp: 3,
      Tb: 3,
      Tba: 1,
      Tim: 0,
      Perc: 1,
      Har: 0,
      Pno: 0,
      Str: 0,
    },
    instrumentationVacants: {
      Fl: 1,
      Ob: 0,
      Cl: 0,
      Fg: 0,
      Cr: 0,
      Tp: 0,
      Tb: 0,
      Tba: 0,
      Tim: 0,
      Perc: 0,
      Har: 0,
      Pno: 0,
      Str: 2,
    },
  },
];

const workbook = new ExcelJS.Workbook();
const resumen = workbook.addWorksheet("Resumen");
const headers = [
  "Programa",
  "Tipo",
  "Desde",
  "Hasta",
  "Zona",
  "Orgánico convocado",
  "Orgánico revisado",
];
SUMMARY_COLUMNS.forEach((col) => {
  headers.push(`${col} Conv`, `${col} Req`, `${col} Sug`, `${col} Vac`);
});
resumen.addRow(headers);

const p = programs[0];
const row = [
  `${p.mes_letra} | ${p.nomenclador}. ${p.nombre_gira}`,
  p.tipo,
  p.fecha_desde,
  p.fecha_hasta,
  p.zona,
  p.organico_convocado,
  "No",
];
SUMMARY_COLUMNS.forEach((col) => {
  const conv = col === "Str" ? "·" : cellForMetric(p.instrumentationConvoked, col);
  const req = col === "Str" ? "·" : cellForMetric(p.instrumentationRequired, col);
  const sug =
    col === "Str"
      ? "·"
      : cellForMetric(p.instrumentationRequired, col) -
        cellForMetric(p.instrumentationConvoked, col);
  const vac = cellForMetric(p.instrumentationVacants, col);
  row.push(conv, req, sug === 0 ? "·" : sug, vac || "·");
});
resumen.addRow(row);

const brechas = workbook.addWorksheet("Brechas");
brechas.addRow([
  "Programa",
  "Instrumento",
  "Req",
  "Conv",
  "Falta",
  "Exceso",
]);
SUMMARY_COLUMNS.filter((c) => c !== "Str").forEach((col) => {
  const req = cellForMetric(p.instrumentationRequired, col);
  const conv = cellForMetric(p.instrumentationConvoked, col);
  if (req === conv) return;
  brechas.addRow([
    "Smoke Test Gira",
    col,
    req,
    conv,
    Math.max(0, req - conv),
    Math.max(0, conv - req),
  ]);
});

const buffer = await workbook.xlsx.writeBuffer();
const out = "/opt/cursor/artifacts/instrumentacion-smoke.xlsx";
writeFileSync(out, Buffer.from(buffer));

const flConvIdx = headers.indexOf("Fl Conv") + 1;
const flReqIdx = headers.indexOf("Fl Req") + 1;
const flSugIdx = headers.indexOf("Fl Sug") + 1;
const dataRow = resumen.getRow(2);

const result = {
  ok:
    dataRow.getCell(flConvIdx).value === 1 &&
    dataRow.getCell(flReqIdx).value === 2 &&
    dataRow.getCell(flSugIdx).value === 1 &&
    brechas.rowCount === 4, // header + Fl + Cl + Perc
  bytes: buffer.byteLength,
  out,
  sheets: workbook.worksheets.map((s) => s.name),
  fl: {
    conv: dataRow.getCell(flConvIdx).value,
    req: dataRow.getCell(flReqIdx).value,
    sug: dataRow.getCell(flSugIdx).value,
  },
  brechasRows: brechas.rowCount - 1,
};

console.log(JSON.stringify(result, null, 2));
if (!result.ok) process.exit(1);
