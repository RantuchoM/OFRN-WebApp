/**
 * Smoke: genera PDF de auditoría con datos ficticios (sin UI / sin doc.save).
 * Uso: node scripts/smoke-instrumentation-audit-pdf.mjs
 */
import { writeFileSync } from "node:fs";
import jsPDFModule from "jspdf";
import autoTableModule from "jspdf-autotable";

const jsPDF = jsPDFModule.default || jsPDFModule;
const autoTable = autoTableModule.default || autoTableModule;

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

function getPerc(map, col) {
  if (col === "Perc") return (map.Tim || 0) + (map.Perc || 0);
  return map[col] || 0;
}

const required = {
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
};
const convoked = {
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
};

const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
doc.setFont("helvetica", "bold");
doc.setFontSize(13);
doc.text("Auditoría de Instrumentación — smoke", 10, 12);

autoTable(doc, {
  startY: 18,
  head: [["Programa", "Inst", "Req", "Conv", "Falta", "Exceso"]],
  body: [
    ["Smoke Gira", "Fl", 2, 1, 1, ""],
    ["Smoke Gira", "Cl", 2, 3, "", 1],
    ["Smoke Gira", "Perc", 2, 1, 1, ""],
  ],
  theme: "grid",
  styles: { fontSize: 7, cellPadding: 1.2 },
  headStyles: { fillColor: [249, 115, 22], textColor: 255 },
  margin: { left: 10, right: 10 },
});

const y = (doc.lastAutoTable?.finalY || 30) + 6;
autoTable(doc, {
  startY: y,
  head: [["", ...SUMMARY_COLUMNS]],
  body: [
    ["Conv", ...SUMMARY_COLUMNS.map((c) => (c === "Str" ? "·" : getPerc(convoked, c)))],
    ["Req Max", ...SUMMARY_COLUMNS.map((c) => (c === "Str" ? "·" : getPerc(required, c)))],
  ],
  theme: "grid",
  styles: { fontSize: 6.5, cellPadding: 0.9, halign: "center" },
  headStyles: { fillColor: [71, 85, 105], textColor: 255 },
  margin: { left: 10, right: 10 },
});

const out = "/opt/cursor/artifacts/instrumentacion-smoke.pdf";
const buf = Buffer.from(doc.output("arraybuffer"));
writeFileSync(out, buf);

const ok = buf.length > 800 && doc.getNumberOfPages() >= 1;
console.log(
  JSON.stringify(
    {
      ok,
      bytes: buf.length,
      pages: doc.getNumberOfPages(),
      out,
      flReq: getPerc(required, "Fl"),
      flConv: getPerc(convoked, "Fl"),
    },
    null,
    2,
  ),
);
if (!ok) process.exit(1);
