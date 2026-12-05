import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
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

const MATRIX_COLUMNS = SUMMARY_COLUMNS.filter((c) => c !== "Str");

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

function buildExportBasename(meta = {}) {
  const tipoSafe = String(meta.tipo || "instrumentacion")
    .replace(/[^a-z0-9_\-]/gi, "_")
    .slice(0, 40);
  const stamp = new Date().toISOString().slice(0, 10);
  return `Instrumentacion_${tipoSafe}_${stamp}`;
}

function collectBrechas(programs = []) {
  const rows = [];
  (programs || []).forEach((p) => {
    const required = p.instrumentationRequired || {};
    const convoked = p.instrumentationConvoked || {};
    MATRIX_COLUMNS.forEach((col) => {
      const req = cellForMetric(required, col);
      const conv = cellForMetric(convoked, col);
      if (req === conv) return;
      rows.push({
        programa: programLabel(p),
        tipo: p.tipo || "",
        desde: p.fecha_desde || "",
        hasta: p.fecha_hasta || "",
        instrumento: col,
        req,
        conv,
        falta: Math.max(0, req - conv),
        exceso: Math.max(0, conv - req),
      });
    });
  });
  return rows;
}

function matrixRowValues(label, required, convoked, vacants, kind) {
  return [
    label,
    ...SUMMARY_COLUMNS.map((col) => {
      if (kind === "conv") return col === "Str" ? "·" : cellForMetric(convoked, col);
      if (kind === "req") return col === "Str" ? "·" : cellForMetric(required, col);
      if (kind === "sug") {
        if (col === "Str") return "·";
        const delta = suggestedDelta(required, convoked, col);
        return delta === 0 ? "·" : delta;
      }
      const vac = cellForMetric(vacants, col);
      return vac || "·";
    }),
  ];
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

  collectBrechas(programs).forEach((b) => {
    brechas.addRow([
      b.programa,
      b.tipo,
      b.desde,
      b.hasta,
      b.instrumento,
      b.req,
      b.conv,
      b.falta,
      b.exceso,
    ]);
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
    ...MATRIX_COLUMNS,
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
      MATRIX_COLUMNS.forEach((col) => {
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
  saveAs(
    new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
    `${buildExportBasename(meta)}.xlsx`,
  );
}

/**
 * Exporta la auditoría filtrada a PDF apaisado (brechas + matriz por programa + obras).
 * @param {Array<object>} programs
 * @param {{ tipo?: string, dateFrom?: string, dateTo?: string }} meta
 * @returns {Promise<jsPDF>}
 */
export async function exportInstrumentationAuditPdf(programs = [], meta = {}) {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const marginX = 10;
  let y = 12;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Auditoría de Instrumentación", marginX, y);
  y += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  const filterLine = [
    meta.tipo ? `Tipo: ${meta.tipo}` : null,
    meta.dateFrom ? `Desde: ${meta.dateFrom}` : null,
    meta.dateTo ? `Hasta: ${meta.dateTo}` : null,
    `Programas: ${(programs || []).length}`,
    `Generado: ${new Date().toLocaleString("es-AR")}`,
  ]
    .filter(Boolean)
    .join("  ·  ");
  doc.text(filterLine, marginX, y);
  y += 3;
  doc.setDrawColor(203, 213, 225);
  doc.line(marginX, y, pageW - marginX, y);
  y += 5;

  const brechas = collectBrechas(programs);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Brechas Req / Conv", marginX, y);
  y += 2;

  if (brechas.length === 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text("Sin diferencias entre requerido y convocado en el filtro actual.", marginX, y + 4);
    doc.setTextColor(0);
    y += 10;
  } else {
    autoTable(doc, {
      startY: y,
      head: [["Programa", "Inst", "Req", "Conv", "Falta", "Exceso"]],
      body: brechas.map((b) => [
        b.programa,
        b.instrumento,
        b.req,
        b.conv,
        b.falta || "",
        b.exceso || "",
      ]),
      theme: "grid",
      styles: { fontSize: 7, cellPadding: 1.2, valign: "middle" },
      headStyles: {
        fillColor: [249, 115, 22],
        textColor: 255,
        fontStyle: "bold",
        fontSize: 7,
      },
      columnStyles: {
        0: { cellWidth: 90 },
        1: { cellWidth: 14, halign: "center" },
        2: { cellWidth: 14, halign: "center" },
        3: { cellWidth: 14, halign: "center" },
        4: { cellWidth: 14, halign: "center" },
        5: { cellWidth: 16, halign: "center" },
      },
      margin: { left: marginX, right: marginX },
      didParseCell: (data) => {
        if (data.section !== "body") return;
        if (data.column.index === 4 && Number(data.cell.raw) > 0) {
          data.cell.styles.fillColor = [254, 215, 170];
          data.cell.styles.fontStyle = "bold";
        }
        if (data.column.index === 5 && Number(data.cell.raw) > 0) {
          data.cell.styles.fillColor = [191, 219, 254];
          data.cell.styles.fontStyle = "bold";
        }
      },
    });
    y = (doc.lastAutoTable?.finalY || y) + 8;
  }

  (programs || []).forEach((p, idx) => {
    const required = p.instrumentationRequired || {};
    const convoked = p.instrumentationConvoked || {};
    const vacants = p.instrumentationVacants || {};
    const need = 28;
    if (y + need > doc.internal.pageSize.getHeight() - 12) {
      doc.addPage();
      y = 12;
    } else if (idx > 0 || brechas.length > 0) {
      y += 2;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(programLabel(p), marginX, y);
    y += 4;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    const metaBits = [
      p.fecha_desde || "s/d",
      p.fecha_hasta && p.fecha_hasta !== p.fecha_desde
        ? `→ ${p.fecha_hasta}`
        : null,
      p.zona || null,
      p.organico_convocado || null,
      p.organico_revisado ? "Orgánico revisado" : null,
    ]
      .filter(Boolean)
      .join("  ·  ");
    const metaLines = doc.splitTextToSize(metaBits, pageW - marginX * 2);
    doc.text(metaLines, marginX, y);
    y += metaLines.length * 3.2 + 1;

    autoTable(doc, {
      startY: y,
      head: [["", ...SUMMARY_COLUMNS]],
      body: [
        matrixRowValues("Conv", required, convoked, vacants, "conv"),
        matrixRowValues("Req Max", required, convoked, vacants, "req"),
        matrixRowValues("Sug.", required, convoked, vacants, "sug"),
        matrixRowValues("Vacantes", required, convoked, vacants, "vac"),
      ],
      theme: "grid",
      styles: {
        fontSize: 6.5,
        cellPadding: 0.9,
        halign: "center",
        valign: "middle",
      },
      headStyles: {
        fillColor: [71, 85, 105],
        textColor: 255,
        fontStyle: "bold",
        fontSize: 6.5,
      },
      columnStyles: {
        0: { cellWidth: 18, halign: "left", fontStyle: "bold" },
      },
      margin: { left: marginX, right: marginX },
      didParseCell: (data) => {
        if (data.section !== "body" || data.column.index === 0) return;
        const colId = SUMMARY_COLUMNS[data.column.index - 1];
        if (!colId || colId === "Str") return;
        const req = cellForMetric(required, colId);
        const conv = cellForMetric(convoked, colId);
        const rowKind = data.row.index;
        if (rowKind === 1 && req > conv) {
          data.cell.styles.fillColor = [249, 115, 22];
          data.cell.styles.textColor = 255;
          data.cell.styles.fontStyle = "bold";
        }
        if (rowKind === 0 && conv > req) {
          data.cell.styles.fillColor = [191, 219, 254];
          data.cell.styles.textColor = [30, 64, 175];
          data.cell.styles.fontStyle = "bold";
        }
        if (rowKind === 2 && Number(data.cell.raw) > 0) {
          data.cell.styles.textColor = [194, 65, 12];
          data.cell.styles.fontStyle = "bold";
        }
        if (rowKind === 3 && data.cell.raw !== "·" && Number(data.cell.raw) > 0) {
          data.cell.styles.fillColor = [253, 230, 138];
          data.cell.styles.fontStyle = "bold";
        }
      },
    });
    y = (doc.lastAutoTable?.finalY || y) + 6;

    const works = p._worksAudit || [];
    if (works.length > 0) {
      if (y + 20 > doc.internal.pageSize.getHeight() - 12) {
        doc.addPage();
        y = 12;
      }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.text("Obras", marginX, y);
      y += 1;
      autoTable(doc, {
        startY: y,
        head: [["Obra", "Compositor", ...MATRIX_COLUMNS]],
        body: works.map((w) => {
          const map = w.instrumentation_effective_column_map || {};
          return [
            stripHtml(w.title) || w.titulo_placeholder || "Reserva",
            w.composerLabel || "",
            ...MATRIX_COLUMNS.map((col) => cellForMetric(map, col) || ""),
          ];
        }),
        theme: "grid",
        styles: { fontSize: 6, cellPadding: 0.8, valign: "middle" },
        headStyles: {
          fillColor: [100, 116, 139],
          textColor: 255,
          fontStyle: "bold",
          fontSize: 6,
        },
        columnStyles: {
          0: { cellWidth: 55, halign: "left" },
          1: { cellWidth: 32, halign: "left" },
        },
        margin: { left: marginX, right: marginX },
      });
      y = (doc.lastAutoTable?.finalY || y) + 8;
    }
  });

  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(120);
    doc.text(
      `Página ${i} / ${pageCount}`,
      pageW - marginX,
      doc.internal.pageSize.getHeight() - 5,
      { align: "right" },
    );
    doc.setTextColor(0);
  }

  doc.save(`${buildExportBasename(meta)}.pdf`);
  return doc;
}
