import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { getPercComparableTotal } from "./instrumentation";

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

const stripHtml = (html) =>
  String(html || "")
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();

function programLabel(p) {
  if (p.mes_letra) {
    return `${p.mes_letra} | ${p.nomenclador || ""}. ${p.nombre_gira || ""}`.trim();
  }
  return `${p.nomenclador || ""}. ${p.nombre_gira || ""}`.trim();
}

function cellForMetric(map, colId) {
  if (colId === "Perc") return getPercComparableTotal(map || {});
  return (map && map[colId]) || 0;
}

function suggestedDelta(required, convoked, colId) {
  if (colId === "Str") return null;
  return cellForMetric(required, colId) - cellForMetric(convoked, colId);
}

/**
 * Exporta la auditoría de instrumentación filtrada a Excel (Resumen + Brechas + Obras).
 * @param {Array<object>} programs programas ya enriquecidos (filteredPrograms)
 * @param {{ tipo?: string, dateFrom?: string, dateTo?: string }} meta
 */
export async function exportInstrumentationAuditExcel(
  programs = [],
  meta = {},
) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "OFRN WebApp";
  workbook.created = new Date();

  const resumen = workbook.addWorksheet("Resumen", {
    views: [{ state: "frozen", ySplit: 1, xSplit: 1 }],
  });
  const resumenHeaders = [
    "Programa",
    "Tipo",
    "Desde",
    "Hasta",
    "Zona",
    "Orgánico convocado",
    "Orgánico revisado",
  ];
  SUMMARY_COLUMNS.forEach((col) => {
    resumenHeaders.push(`${col} Conv`, `${col} Req`, `${col} Sug`, `${col} Vac`);
  });
  resumen.addRow(resumenHeaders);
  resumen.getRow(1).font = { bold: true };
  resumen.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFE2E8F0" },
  };

  (programs || []).forEach((p) => {
    const required = p.instrumentationRequired || {};
    const convoked = p.instrumentationConvoked || {};
    const vacants = p.instrumentationVacants || {};
    const row = [
      programLabel(p),
      p.tipo || "",
      p.fecha_desde || "",
      p.fecha_hasta || "",
      p.zona || "",
      p.organico_convocado || "",
      p.organico_revisado ? "Sí" : "No",
    ];
    SUMMARY_COLUMNS.forEach((col) => {
      const conv =
        col === "Str" ? "·" : cellForMetric(convoked, col);
      const req = col === "Str" ? "·" : cellForMetric(required, col);
      const sug =
        col === "Str" ? "·" : suggestedDelta(required, convoked, col);
      const vac = cellForMetric(vacants, col);
      row.push(conv, req, sug === 0 ? "·" : sug, vac || "·");
    });
    resumen.addRow(row);
  });

  resumen.columns.forEach((col, idx) => {
    col.width = idx === 0 ? 36 : idx < 7 ? 14 : 9;
  });

  const brechas = workbook.addWorksheet("Brechas", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  brechas.addRow([
    "Programa",
    "Tipo",
    "Desde",
    "Hasta",
    "Instrumento",
    "Req",
    "Conv",
    "Falta",
    "Exceso",
  ]);
  brechas.getRow(1).font = { bold: true };
  brechas.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFFED7AA" },
  };

  (programs || []).forEach((p) => {
    const required = p.instrumentationRequired || {};
    const convoked = p.instrumentationConvoked || {};
    SUMMARY_COLUMNS.filter((c) => c !== "Str").forEach((col) => {
      const req = cellForMetric(required, col);
      const conv = cellForMetric(convoked, col);
      if (req === conv) return;
      brechas.addRow([
        programLabel(p),
        p.tipo || "",
        p.fecha_desde || "",
        p.fecha_hasta || "",
        col,
        req,
        conv,
        Math.max(0, req - conv),
        Math.max(0, conv - req),
      ]);
    });
  });
  brechas.columns.forEach((col, idx) => {
    col.width = idx === 0 ? 36 : 12;
  });

  const obras = workbook.addWorksheet("Obras", {
    views: [{ state: "frozen", ySplit: 1, xSplit: 2 }],
  });
  const obrasHeaders = [
    "Programa",
    "Obra",
    "Compositor",
    "Estado",
    ...SUMMARY_COLUMNS.filter((c) => c !== "Str"),
  ];
  obras.addRow(obrasHeaders);
  obras.getRow(1).font = { bold: true };
  obras.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFE2E8F0" },
  };

  (programs || []).forEach((p) => {
    (p._worksAudit || []).forEach((w) => {
      const map = w.instrumentation_effective_column_map || {};
      const row = [
        programLabel(p),
        stripHtml(w.title) || w.titulo_placeholder || "Reserva",
        w.composerLabel || "",
        w.estado || "",
      ];
      SUMMARY_COLUMNS.filter((c) => c !== "Str").forEach((col) => {
        row.push(cellForMetric(map, col) || "");
      });
      obras.addRow(row);
    });
  });
  obras.columns.forEach((col, idx) => {
    col.width = idx === 0 || idx === 1 ? 32 : idx < 4 ? 16 : 8;
  });

  const metaSheet = workbook.addWorksheet("Filtros");
  metaSheet.addRow(["Campo", "Valor"]);
  metaSheet.getRow(1).font = { bold: true };
  metaSheet.addRow(["Tipo", meta.tipo || ""]);
  metaSheet.addRow(["Desde", meta.dateFrom || ""]);
  metaSheet.addRow(["Hasta", meta.dateTo || ""]);
  metaSheet.addRow(["Programas", (programs || []).length]);
  metaSheet.addRow(["Generado", new Date().toISOString()]);
  metaSheet.columns = [{ width: 16 }, { width: 28 }];

  const buffer = await workbook.xlsx.writeBuffer();
  const tipoSafe = String(meta.tipo || "instrumentacion")
    .replace(/[^a-z0-9_\-]/gi, "_")
    .slice(0, 40);
  const stamp = new Date().toISOString().slice(0, 10);
  saveAs(
    new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
    `Instrumentacion_${tipoSafe}_${stamp}.xlsx`,
  );
}
