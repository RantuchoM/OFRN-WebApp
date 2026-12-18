import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { toast } from "sonner";
import {
  AR_TZ,
  formatCantidadBoletas,
  formatObraCompositores,
  formatParticipanteInstrumentos,
  formatPersona,
  formatPuntaje,
  tituloPlanoObra,
} from "./concertoCompeticion";

function nombreFila(participante) {
  const integrantes = participante?.integrantes || [];
  if (!integrantes.length) return "Sin nombre";
  return integrantes.map((persona) => formatPersona(persona) || "Sin nombre").join("\n");
}

function obraFila(participante) {
  const obra = participante?.repertorio_obra?.obras || null;
  const compositor = formatObraCompositores(obra);
  const titulo = tituloPlanoObra(obra?.titulo);
  if (!compositor && !titulo) return "—";
  return [compositor, titulo].filter(Boolean).join("\n");
}

function puntajeFila(promedio, cantidad) {
  const score = promedio == null ? "—" : formatPuntaje(promedio);
  if (!(Number(cantidad) > 0)) return score;
  return `${score}\n${formatCantidadBoletas(cantidad)}`;
}

function fileSlug(value) {
  const raw = String(value || "Concerto Competition")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return raw || "Concerto_Competition";
}

function generadoEn() {
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: AR_TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}

/**
 * PDF del ranking de una edición: mismas columnas que la pestaña Resultados.
 * No incluye votos individuales.
 */
export function downloadConcertoResultadosPdf({ edicionNombre, rows }) {
  try {
    const tituloEdicion = String(edicionNombre || "").trim() || "Concerto Competition";
    const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
    const generado = generadoEn();

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(30, 41, 59);
    doc.text("Concerto Competition", 14, 16);
    doc.setFontSize(11);
    doc.text(tituloEdicion, 14, 22);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text("Resultados · promedio de mayor a menor", 14, 28);
    doc.text(`Generado: ${generado}`, 14, 33);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(14, 36, 196, 36);

    const body = (rows || []).map(({ participante, promedio, cantidad }) => [
      nombreFila(participante),
      formatParticipanteInstrumentos(participante?.integrantes) || "—",
      obraFila(participante),
      puntajeFila(promedio, cantidad),
    ]);

    autoTable(doc, {
      startY: 40,
      head: [["Nombre", "Instrumento", "Obra", "Puntaje"]],
      body,
      theme: "plain",
      margin: { left: 14, right: 14, bottom: 16 },
      styles: {
        font: "helvetica",
        fontSize: 9,
        cellPadding: { top: 2.2, right: 2, bottom: 2.2, left: 2 },
        valign: "top",
        textColor: [30, 41, 59],
        overflow: "linebreak",
        lineColor: [226, 232, 240],
        lineWidth: 0.1,
      },
      headStyles: {
        fillColor: [67, 56, 202],
        textColor: 255,
        fontStyle: "bold",
        fontSize: 8,
        valign: "middle",
      },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: {
        0: { cellWidth: 48 },
        1: { cellWidth: 36 },
        2: { cellWidth: 78 },
        3: { cellWidth: 22, halign: "right" },
      },
    });

    const pages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pages; i += 1) {
      doc.setPage(i);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text("Promedios. No incluye votos individuales.", 14, 290);
      doc.text(`Página ${i} de ${pages}`, 196, 290, { align: "right" });
    }

    doc.save(`${fileSlug(tituloEdicion)}_Resultados.pdf`);
  } catch (error) {
    console.error(error);
    toast.error("No se pudo generar el PDF de resultados.");
  }
}
