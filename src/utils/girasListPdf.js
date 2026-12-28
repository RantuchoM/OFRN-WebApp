import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { getProgramStyle } from "./giraUtils";
import {
  seatingApellidoNombre,
  withGiraGuestNationality,
} from "./integranteDisplayName";
import { formatDdMmYyyy, formatDdMmYyyyWeekday } from "./dates";
import { pdfStamp, deliverPdf } from "./serviciosPdf";

const PAGE_MARGIN_X = 10;
const HEAD_FILL = [241, 245, 249];
const HEAD_TEXT = [71, 85, 105];
const BODY_TEXT = [30, 41, 59];
const MUTED_TEXT = [100, 116, 139];
const CONCERT_FILL = [248, 250, 252];
const WARN_TEXT = [146, 64, 14];

const TIPO_FILL = {
  Sinfónico: [238, 242, 255],
  "Camerata Filarmónica": [253, 244, 255],
  Ensamble: [236, 253, 245],
  "Jazz Band": [255, 251, 235],
  Comisión: [240, 249, 255],
  default: [255, 255, 255],
};

const ESTADO_FILL = {
  Borrador: [248, 250, 252],
  Pausada: [255, 251, 235],
  Cancelada: [255, 241, 242],
};

function pdfText(value) {
  return String(value ?? "")
    .replace(/[–—]/g, "-")
    .replace(/\u00b7/g, " | ")
    .replace(/…/g, "...")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function sliceTime(value) {
  if (value == null || value === "") return "";
  const s = String(value);
  return s.length >= 5 ? s.slice(0, 5) : s;
}

function normalizeFamily(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function programConcerts(gira) {
  return (gira.eventos || [])
    .filter(
      (e) =>
        !e.is_deleted &&
        (e.tipos_evento?.nombre?.toLowerCase().includes("concierto") ||
          e.tipos_evento?.nombre?.toLowerCase().includes("función")),
    )
    .sort((a, b) =>
      `${a.fecha || ""}${a.hora_inicio || ""}`.localeCompare(
        `${b.fecha || ""}${b.hora_inicio || ""}`,
      ),
    );
}

function personLabel(row) {
  const label = seatingApellidoNombre(row.integrantes || row);
  return withGiraGuestNationality(label, row);
}

function confirmedArtists(gira, rol) {
  return (gira.giras_integrantes || [])
    .filter((r) => r.rol === rol && r.estado === "confirmado")
    .map((row) => personLabel(row))
    .filter(Boolean);
}

function sourceLabels(gira, ensemblesList) {
  const ensembleMap = new Map(
    (Array.isArray(ensemblesList) ? ensemblesList : []).map((e) => [
      String(e.value),
      e.label,
    ]),
  );
  const entries = [];
  for (const source of gira.giras_fuentes || []) {
    if (
      source.tipo === "FAMILIA" &&
      normalizeFamily(source.valor_texto) === "produccion"
    ) {
      continue;
    }
    const isEnsemble =
      source.tipo === "ENSAMBLE" || source.tipo === "EXCL_ENSAMBLE";
    const label = isEnsemble
      ? ensembleMap.get(String(source.valor_id)) ||
        `Ensamble ${source.valor_id ?? ""}`
      : source.valor_texto;
    if (label == null || String(label).trim() === "") continue;
    const text = String(label).trim();
    entries.push({
      label: source.tipo === "EXCL_ENSAMBLE" ? `${text} (excl.)` : text,
      excluded: source.tipo === "EXCL_ENSAMBLE",
    });
  }
  entries.sort((a, b) => Number(a.excluded) - Number(b.excluded));
  return entries.map((e) => e.label).join(" | ");
}

function localitiesLabel(gira) {
  return (gira.giras_localidades || [])
    .map((row) => row.localidades?.localidad)
    .filter(Boolean)
    .join(", ");
}

function dateCell(gira) {
  const desde = formatDdMmYyyy(gira.fecha_desde);
  const hasta = formatDdMmYyyy(gira.fecha_hasta);
  if (!desde) return "-";
  if (hasta && hasta !== desde) return `${desde}\n${hasta}`;
  return desde;
}

function tipoCell(gira) {
  const style = getProgramStyle(gira.tipo);
  const tipo = style.label || gira.tipo || "-";
  const estado =
    gira.estado && gira.estado !== "Vigente" ? gira.estado : "";
  const nomen = [gira.mes_letra, gira.nomenclador].filter(Boolean).join(" ");
  return [tipo, estado, nomen].filter(Boolean).join("\n");
}

function zonaCell(gira) {
  const zona = String(gira.zona || "").trim();
  const locs = localitiesLabel(gira);
  return [zona || "-", locs || "Sin localía"].join("\n");
}

function titleCell(gira) {
  const title = String(gira.nombre_gira || "").trim() || "-";
  const sub = String(gira.subtitulo || "").trim();
  return sub ? `${title}\n${sub}` : title;
}

function artistsCell(gira) {
  const directors = confirmedArtists(gira, "director");
  const soloists = confirmedArtists(gira, "solista");
  const dir = directors.length ? directors.join(" | ") : "-";
  const sol = soloists.length ? soloists.join(" | ") : "";
  return sol ? `${dir}\n${sol}` : dir;
}

function organicoCell(gira) {
  const text = String(gira.organico_convocado || "").trim();
  return text || "-";
}

function concertDateLabel(concert) {
  const fecha =
    formatDdMmYyyyWeekday(concert.fecha) ||
    formatDdMmYyyy(concert.fecha) ||
    concert.fecha ||
    "-";
  const time = sliceTime(concert.hora_inicio);
  return time ? `${fecha}  ${time}` : fecha;
}

function concertVenueLabel(concert) {
  return String(concert.locaciones?.nombre || "").trim() || "Sin locación";
}

function concertLocalityLabel(concert) {
  return String(concert.locaciones?.localidades?.localidad || "").trim() || "-";
}

function rowFill(gira) {
  if (gira.estado && ESTADO_FILL[gira.estado]) return ESTADO_FILL[gira.estado];
  return TIPO_FILL[gira.tipo] || TIPO_FILL.default;
}

function rangeLabel(dateStart, dateEnd) {
  const a = formatDdMmYyyy(dateStart);
  const b = formatDdMmYyyy(dateEnd);
  if (a && b) return `${a} - ${b}`;
  return a || b || "sin rango";
}

function buildBody(giras, ensemblesList, includeConcerts) {
  const body = [];
  for (const gira of giras) {
    const fill = rowFill(gira);
    body.push([
      { content: pdfText(dateCell(gira)), styles: { fillColor: fill } },
      { content: pdfText(tipoCell(gira)), styles: { fillColor: fill } },
      { content: pdfText(zonaCell(gira)), styles: { fillColor: fill } },
      {
        content: pdfText(sourceLabels(gira, ensemblesList) || "-"),
        styles: { fillColor: fill },
      },
      {
        content: pdfText(titleCell(gira)),
        styles: { fillColor: fill, fontStyle: "bold" },
      },
      { content: pdfText(artistsCell(gira)), styles: { fillColor: fill } },
      { content: pdfText(organicoCell(gira)), styles: { fillColor: fill } },
    ]);

    if (!includeConcerts) continue;

    const concerts = programConcerts(gira);
    if (concerts.length === 0) {
      body.push([
        {
          content: pdfText("Sin conciertos"),
          colSpan: 7,
          styles: {
            fillColor: CONCERT_FILL,
            textColor: gira.tipo === "Comisión" ? MUTED_TEXT : WARN_TEXT,
            fontStyle: "italic",
            fontSize: 7,
          },
        },
      ]);
      continue;
    }

    const concertStyles = {
      fillColor: CONCERT_FILL,
      textColor: MUTED_TEXT,
      fontSize: 7.5,
    };
    for (const concert of concerts) {
      body.push([
        {
          content: pdfText(concertDateLabel(concert)),
          colSpan: 2,
          styles: concertStyles,
        },
        {
          content: pdfText(concertVenueLabel(concert)),
          colSpan: 2,
          styles: concertStyles,
        },
        {
          content: pdfText(concertLocalityLabel(concert)),
          colSpan: 3,
          styles: concertStyles,
        },
      ]);
    }
  }
  return body;
}

const TYPE_PDF_LABEL = {
  Sinfónico: "Sinfónico",
  "Camerata Filarmónica": "Camerata",
  Ensamble: "Cámara",
  "Jazz Band": "Jazz",
  Comisión: "Comisión",
};

function optionLabel(options, value) {
  const found = (options || []).find(
    (opt) => String(opt.value) === String(value),
  );
  return found?.label || String(value);
}

/** Texto de los filtros activos del listado, para el encabezado del PDF. */
export function buildGirasListPdfFilterSummary({
  filterType,
  filterStatus,
  selectedFilterEnsamble = null,
  filterZonas = [],
  zonaFilterOptions = [],
  filterLocalidades = [],
  localidadFilterOptions = [],
} = {}) {
  const bits = [];
  const types = [...(filterType || [])]
    .map((tipo) => TYPE_PDF_LABEL[tipo] || tipo)
    .filter(Boolean);
  if (types.length) bits.push(types.join(", "));
  const statuses = [...(filterStatus || [])].filter(Boolean);
  if (statuses.length) bits.push(statuses.join(", "));
  if (selectedFilterEnsamble?.ensamble) {
    bits.push(`Ensamble ${selectedFilterEnsamble.ensamble}`);
  }
  if (filterZonas.length) {
    bits.push(
      `Zona ${filterZonas.map((z) => optionLabel(zonaFilterOptions, z)).join(", ")}`,
    );
  }
  if (filterLocalidades.length) {
    bits.push(
      `Localidad ${filterLocalidades
        .map((id) => optionLabel(localidadFilterOptions, id))
        .join(", ")}`,
    );
  }
  return bits.join(" · ");
}

/**
 * PDF del listado de programas (misma información que la tabla).
 * `giras` debe ser el listado ya filtrado de GirasView.
 * `includeConcerts` default true: debajo de cada programa van sus conciertos.
 */
export function downloadGirasListPdf({
  giras = [],
  ensemblesList = [],
  includeConcerts = true,
  dateStart = "",
  dateEnd = "",
  filterSummary = "",
} = {}) {
  const list = Array.isArray(giras) ? giras : [];
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const concertsLabel = includeConcerts ? "con conciertos" : "sin conciertos";

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(...BODY_TEXT);
  doc.text("Programas", PAGE_MARGIN_X, 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED_TEXT);
  doc.text(
    pdfText(
      `OFRN  |  ${rangeLabel(dateStart, dateEnd)}  |  ${list.length} programa${
        list.length === 1 ? "" : "s"
      }  |  ${concertsLabel}`,
    ),
    PAGE_MARGIN_X,
    17.5,
  );

  let headerBottom = 20;
  const filtersText = pdfText(filterSummary);
  if (filtersText) {
    const filterLines = doc.splitTextToSize(
      `Filtros: ${filtersText}`,
      pageW - PAGE_MARGIN_X * 2,
    );
    doc.text(filterLines, PAGE_MARGIN_X, 22);
    headerBottom = 22 + filterLines.length * 4;
  }
  doc.setDrawColor(203, 213, 225);
  doc.line(PAGE_MARGIN_X, headerBottom, pageW - PAGE_MARGIN_X, headerBottom);

  autoTable(doc, {
    startY: headerBottom + 3,
    head: [
      [
        "Fecha",
        "Tipo / Nomenclador",
        "Zona / Localía",
        "Ensambles / Familia",
        "Título",
        "Directores / Solistas",
        "Orgánico",
      ],
    ],
    body: buildBody(list, ensemblesList, includeConcerts),
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 7.5,
      cellPadding: 1.5,
      valign: "top",
      textColor: BODY_TEXT,
      lineColor: [226, 232, 240],
      lineWidth: 0.15,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: HEAD_FILL,
      textColor: HEAD_TEXT,
      fontStyle: "bold",
      fontSize: 7,
      valign: "middle",
    },
    columnStyles: {
      0: { cellWidth: 24 },
      1: { cellWidth: 32 },
      2: { cellWidth: 36 },
      3: { cellWidth: 38 },
      4: { cellWidth: 62 },
      5: { cellWidth: 52 },
      6: { cellWidth: 33 },
    },
    margin: { left: PAGE_MARGIN_X, right: PAGE_MARGIN_X, top: 12, bottom: 12 },
    didDrawPage: (data) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(...MUTED_TEXT);
      const page = data.pageNumber;
      doc.text(
        `OFRN  |  Programas  |  ${concertsLabel}`,
        PAGE_MARGIN_X,
        pageH - 6,
      );
      doc.text(String(page), pageW - PAGE_MARGIN_X, pageH - 6, {
        align: "right",
      });
    },
  });

  const suffix = includeConcerts ? "con-conciertos" : "sin-conciertos";
  return deliverPdf(doc, `programas_${suffix}_${pdfStamp()}.pdf`);
}
