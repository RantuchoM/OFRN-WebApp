import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { fetchRosterForGira } from "../hooks/useGiraRoster";
import { calculateLogisticsSummary } from "../hooks/useLogistics";
import { fetchGiraSegmentosBundle } from "../services/giraSegmentosService";
import {
  enrichRosterWithGrupoIds,
  fetchGiraGrupos,
} from "../services/giraGruposService";
import {
  resolveLocalidadEfectivaViaticos,
  resolveLocalidadResidencia,
} from "./integranteDomicilioViaticos";
import {
  formatTramoTitle,
  isLocalForTramoIndex,
  resolvePersonIsLocal,
  resolveTramoLocalidadLabels,
} from "./giraTramos";
import { buildInitialOrderPassengerDetailSections } from "./roomingInitialOrder";
import { formatHotelNights } from "./hotelStayEvents";
import { pdfStamp, deliverPdf } from "./serviciosPdf";
import { isCondicionEstable } from "./vacantesLogistics";
import {
  appendGiraTablesKeepingTogether,
  concertDateLabel,
  concertLocalityLabel,
  concertVenueLabel,
  dateCell,
  pdfPageNumber,
  pdfText,
  programConcerts,
  rangeLabel,
  rowFill,
  sourceLabels,
  tipoCell,
  titleCell,
  zonaCell,
} from "./girasListPdf";

const PAGE_MARGIN_X = 10;
const HEAD_FILL = [241, 245, 249];
const HEAD_TEXT = [71, 85, 105];
const BODY_TEXT = [30, 41, 59];
const MUTED_TEXT = [100, 116, 139];
const CONCERT_FILL = [248, 250, 252];
const LOGISTICS_FILL = [241, 245, 249];
const WARN_TEXT = [146, 64, 14];
const ROSTER_CONCURRENCY = 3;

function isPresente(person) {
  const estado = String(person?.estado_gira || person?.estado || "")
    .trim()
    .toLowerCase();
  return estado !== "ausente" && estado !== "baja";
}

function personRole(person) {
  return String(person?.rol_gira || person?.rol || "")
    .trim()
    .toLowerCase();
}

function staffPeopleFromGira(gira) {
  return (gira?.giras_integrantes || []).map((row) => ({
    ...(row.integrantes || {}),
    ...row,
    rol_gira: row.rol_gira || row.rol,
    estado_gira: row.estado_gira || row.estado,
    condicion: row.condicion || row.integrantes?.condicion,
    nacionalidad: row.nacionalidad || row.integrantes?.nacionalidad,
  }));
}

function instrumentLabel(person) {
  const rel = person?.instrumentos;
  const fromJoin = Array.isArray(rel) ? rel[0]?.instrumento : rel?.instrumento;
  return String(fromJoin || person?.instrumento || "")
    .trim()
    .toLowerCase();
}

function ageAtDate(fechaNac, refDate) {
  const birth = String(fechaNac || "").slice(0, 10);
  const ref = String(refDate || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birth) || !/^\d{4}-\d{2}-\d{2}$/.test(ref)) {
    return null;
  }
  const [by, bm, bd] = birth.split("-").map(Number);
  const [ry, rm, rd] = ref.split("-").map(Number);
  let age = ry - by;
  if (rm < bm || (rm === bm && rd < bd)) age -= 1;
  return age;
}

function isLogisticsMenor(person, refDate) {
  const instr = instrumentLabel(person);
  if (instr === "menor" || instr === "acompañante menor") return true;
  const age = ageAtDate(
    person?.fecha_nac || person?.integrantes?.fecha_nac,
    refDate,
  );
  return age != null && age < 18;
}

function logisticsRoleCounts(people = [], refDate = "") {
  const present = (people || []).filter(
    (person) =>
      isPresente(person) &&
      person?.es_simulacion !== true &&
      person?.integrantes?.es_simulacion !== true,
  );
  let directors = 0;
  let soloists = 0;
  let musicians = 0;
  let companions = 0;
  let minors = 0;
  let production = 0;
  for (const person of present) {
    if (isLogisticsMenor(person, refDate)) {
      minors += 1;
      continue;
    }
    const rol = personRole(person);
    if (rol === "director") {
      directors += 1;
      continue;
    }
    if (rol === "solista") {
      if (isCondicionEstable(person)) musicians += 1;
      else soloists += 1;
      continue;
    }
    if (rol === "acompañante" || rol === "acompanante") {
      companions += 1;
      continue;
    }
    if (rol === "musico") {
      musicians += 1;
      continue;
    }
    production += 1;
  }
  return {
    directors,
    soloists,
    musicians,
    production,
    companions,
    minors,
    total: present.length,
  };
}

function formatRolesLine(people = [], refDate = "") {
  const counts = logisticsRoleCounts(people, refDate);
  return `Directores: ${counts.directors} | Solistas: ${counts.soloists} | Músicos: ${counts.musicians} | Producción: ${counts.production} | Acompañantes: ${counts.companions} | Menores: ${counts.minors} | Total: ${counts.total}`;
}

function regionNameForPerson(person, regionsById, localitiesById) {
  const loc = resolveLocalidadEfectivaViaticos(person);
  const fromObj =
    loc.objeto?.regiones?.region ||
    person?.viaticos?.regiones?.region ||
    person?.residencia?.regiones?.region ||
    "";
  if (fromObj) return String(fromObj).trim();
  const regionId =
    loc.regionId ??
    localitiesById.get(Number(loc.id))?.id_region ??
    null;
  if (regionId != null && regionsById.has(Number(regionId))) {
    return regionsById.get(Number(regionId));
  }
  return "Sin zona";
}

function countLocalesPorZona(
  roster,
  regionsById,
  localitiesById,
  isLocalFn,
) {
  let locales = 0;
  let noLocales = 0;
  const byZona = new Map();
  for (const person of roster || []) {
    if (!isPresente(person)) continue;
    if (isLocalFn(person)) {
      locales += 1;
      continue;
    }
    noLocales += 1;
    const zona = regionNameForPerson(person, regionsById, localitiesById);
    byZona.set(zona, (byZona.get(zona) || 0) + 1);
  }
  const zonas = [...byZona.entries()].sort((a, b) =>
    a[0].localeCompare(b[0], "es"),
  );
  return { locales, noLocales, zonas };
}

function formatLocalesLine({ locales, noLocales, zonas }) {
  const zonaBits = zonas.map(([zona, count]) => `${zona} ${count}`);
  const noLoc =
    noLocales > 0 && zonaBits.length
      ? `No locales: ${noLocales} (${zonaBits.join(", ")})`
      : `No locales: ${noLocales}`;
  return `Locales: ${locales}  |  ${noLoc}`;
}

function hotelTotalsFromPassengers(passengers = []) {
  const alojados = new Set();
  let camas = 0;
  for (const passenger of passengers) {
    if (passenger.en_cuna) continue;
    alojados.add(Number(passenger.id));
    camas += Number(passenger.nights) || 0;
  }
  return { alojados: alojados.size, camas, alojadoIds: [...alojados] };
}

function formatHotelLine({ alojados, camas }) {
  return `Alojados: ${alojados} - Camas: ${formatHotelNights(camas)}`;
}

function formatHotelTotalsLine({ alojados, camas }) {
  return `Totales de hotelería: Alojados: ${alojados} - Camas: ${formatHotelNights(camas)}`;
}

function giraHotelTotals(blocks = []) {
  const ids = new Set();
  let camas = 0;
  for (const block of blocks) {
    camas += Number(block.camas) || 0;
    for (const id of block.alojadoIds || []) {
      const nid = Number(id);
      if (Number.isFinite(nid)) ids.add(nid);
    }
  }
  return { alojados: ids.size, camas };
}

function tramoTitle(segRow, idx, segments, segmentRows, localities, sedeIds) {
  const spec =
    (segments || []).find(
      (s) => Number(s.indice) === Number(segRow?.indice ?? idx),
    ) || null;
  const title = formatTramoTitle(
    segRow?.indice ?? idx,
    segRow?.fecha_desde || spec?.fecha_desde,
    segRow?.fecha_hasta || spec?.fecha_hasta,
  );
  const locs = resolveTramoLocalidadLabels({
    segmentRow: segRow,
    segmentSpec: spec,
    segmentRows,
    tramoIndice: segRow?.indice ?? idx,
    locationsList: localities,
    giraLocalidadIds: sedeIds,
  });
  return locs.length ? `${title} · ${locs.join(", ")}` : title;
}

function enrichRosterForLogistics(
  roster,
  { localities, sedeIds, segments, cortesCount, grupos },
) {
  const localitiesById = new Map(
    (localities || []).map((loc) => [String(loc.id), loc]),
  );
  const tourLocSet = new Set((sedeIds || []).map(String));
  const enriched = (roster || []).map((person) => {
    const locViaticos = resolveLocalidadEfectivaViaticos(person);
    const locResidencia = resolveLocalidadResidencia(person);
    const locId =
      locViaticos.id != null && locViaticos.id !== ""
        ? String(locViaticos.id)
        : "";
    const locObj = localitiesById.get(locId) || locViaticos.objeto;
    const isLocal = resolvePersonIsLocal(person, {
      segments,
      tourLocSet,
      cortesCount,
    });
    return {
      ...person,
      id_localidad: locId,
      localidades: locObj || person.localidades || null,
      id_localidad_residencia:
        locResidencia.id != null && locResidencia.id !== ""
          ? String(locResidencia.id)
          : "",
      localidades_residencia: locResidencia.objeto || null,
      id_region_residencia: locResidencia.regionId,
      is_local: isLocal,
    };
  });
  return enrichRosterWithGrupoIds(enriched, grupos);
}

async function mapPool(items, limit, mapper) {
  const list = Array.isArray(items) ? items : [];
  const out = new Array(list.length);
  let next = 0;
  const workers = Array.from(
    { length: Math.min(limit, list.length) || 0 },
    async () => {
      while (next < list.length) {
        const index = next;
        next += 1;
        out[index] = await mapper(list[index], index);
      }
    },
  );
  await Promise.all(workers);
  return out;
}

/**
 * Carga roster, locales/zonas y camas/noches de hotelería para las giras filtradas.
 */
export async function loadGirasLogisticsPdfRows(supabase, giras = []) {
  const list = Array.isArray(giras) ? giras.filter((g) => g?.id != null) : [];
  if (!supabase || list.length === 0) return [];

  const [localitiesRes, regionsRes] = await Promise.all([
    supabase.from("localidades").select("id, localidad, id_region"),
    supabase.from("regiones").select("id, region"),
  ]);

  if (localitiesRes.error) throw localitiesRes.error;
  if (regionsRes.error) throw regionsRes.error;

  const localities = localitiesRes.data || [];
  const regions = regionsRes.data || [];
  const regionsById = new Map(
    regions.map((row) => [Number(row.id), String(row.region || "").trim()]),
  );
  const localitiesById = new Map(
    localities.map((row) => [Number(row.id), row]),
  );

  return mapPool(list, ROSTER_CONCURRENCY, async (gira) => {
    const giraId = Number(gira.id);
    const [
      { roster },
      gruposPack,
      segmentBundle,
      rulesRes,
      eventsRes,
      sedesRes,
      bookingsRes,
      exclusionsRes,
    ] = await Promise.all([
      fetchRosterForGira(supabase, gira),
      fetchGiraGrupos(supabase, gira.id),
      fetchGiraSegmentosBundle(supabase, gira.id, gira),
      supabase.from("giras_logistica_reglas").select("*").eq("id_gira", giraId),
      supabase
        .from("eventos")
        .select(
          "*, locaciones(*, localidades(*)), tipos_evento(id, nombre, color, id_categoria)",
        )
        .eq("id_gira", giraId)
        .eq("is_deleted", false),
      supabase
        .from("giras_localidades")
        .select("id_localidad")
        .eq("id_gira", giraId),
      supabase
        .from("programas_hospedajes")
        .select("*, hoteles(nombre, localidades(localidad))")
        .eq("id_programa", giraId),
      supabase
        .from("giras_hospedajes_excluidos")
        .select("id_integrante")
        .eq("id_programa", giraId),
    ]);

    if (rulesRes.error) throw rulesRes.error;
    if (eventsRes.error) throw eventsRes.error;
    if (sedesRes.error) throw sedesRes.error;
    if (bookingsRes.error) throw bookingsRes.error;

    const giraBookings = bookingsRes.data || [];
    const bookingIds = giraBookings.map((b) => b.id).filter((id) => id != null);
    let giraRooms = [];
    if (bookingIds.length) {
      const roomsRes = await supabase
        .from("hospedaje_habitaciones")
        .select("*")
        .in("id_hospedaje", bookingIds);
      if (roomsRes.error) throw roomsRes.error;
      giraRooms = roomsRes.data || [];
    }
    const sedeIds = (sedesRes.data || [])
      .map((row) => Number(row.id_localidad))
      .filter((id) => Number.isFinite(id));
    const segments = segmentBundle?.segments || [];
    const cortesCount = segmentBundle?.cortesCount || 0;
    const enriched = enrichRosterForLogistics(roster, {
      localities,
      sedeIds,
      segments,
      cortesCount,
      grupos: gruposPack?.grupos || [],
    });
    const summary = calculateLogisticsSummary(
      enriched,
      rulesRes.data || [],
      [],
      [],
      [],
      giraRooms,
      localities,
      eventsRes.data || [],
      segments,
    );
    const logisticsMap = {};
    for (const person of summary || []) {
      const nid = Number(person.id);
      if (!Number.isFinite(nid)) continue;
      logisticsMap[nid] = person.logistics || person;
    }
    const excludedPersonIds = new Set(
      (exclusionsRes.error ? [] : exclusionsRes.data || [])
        .map((row) => Number(row.id_integrante))
        .filter((id) => Number.isFinite(id)),
    );
    const segmentRows = segmentBundle?.segmentRows || [];
    const passengerSections = buildInitialOrderPassengerDetailSections({
      roster: enriched,
      logisticsMap,
      rooms: giraRooms,
      bookings: giraBookings,
      segmentRows,
      segments,
      cortesCount,
      excludedPersonIds,
    });
    const splitTramos = segmentRows.length > 1 || segments.length > 1;
    const blocks = [];
    if (splitTramos) {
      const rowsForTramos = segmentRows.length ? segmentRows : segments;
      rowsForTramos.forEach((segRow, idx) => {
        const tramoIndice = Number(
          segRow?.indice != null && !Number.isNaN(Number(segRow.indice))
            ? segRow.indice
            : idx,
        );
        const counts = countLocalesPorZona(
          enriched,
          regionsById,
          localitiesById,
          (person) =>
            isLocalForTramoIndex(person, segments, tramoIndice, segmentRows),
        );
        const hotel = hotelTotalsFromPassengers(
          passengerSections[idx]?.passengers || [],
        );
        blocks.push({
          title: tramoTitle(
            segRow,
            idx,
            segments,
            segmentRows,
            localities,
            sedeIds,
          ),
          localesLine: formatLocalesLine(counts),
          hotelLine: formatHotelLine(hotel),
          camas: hotel.camas,
          alojadoIds: hotel.alojadoIds,
        });
      });
    } else {
      const counts = countLocalesPorZona(
        enriched,
        regionsById,
        localitiesById,
        (person) => Boolean(person.is_local),
      );
      const hotel = hotelTotalsFromPassengers(
        passengerSections.flatMap((section) => section.passengers || []),
      );
      blocks.push({
        title: null,
        localesLine: formatLocalesLine(counts),
        hotelLine: formatHotelLine(hotel),
        camas: hotel.camas,
        alojadoIds: hotel.alojadoIds,
      });
    }

    return { gira, blocks, people: enriched };
  });
}

function logisticsCell(text, extra = {}) {
  return {
    content: pdfText(text),
    styles: {
      fillColor: LOGISTICS_FILL,
      textColor: BODY_TEXT,
      fontSize: 7.5,
      ...extra,
    },
  };
}

function pushFullLine(body, text, extraStyles = {}) {
  body.push([
    {
      ...logisticsCell(text, extraStyles),
      colSpan: 5,
    },
  ]);
}

function pushIndentedLine(body, text, extraStyles = {}) {
  body.push([
    logisticsCell(""),
    {
      ...logisticsCell(text, extraStyles),
      colSpan: 4,
    },
  ]);
}

function pushLabeledLine(body, label, text) {
  body.push([
    logisticsCell(""),
    logisticsCell(label, { fontStyle: "bold" }),
    {
      ...logisticsCell(text),
      colSpan: 3,
    },
  ]);
}

function buildGiraBody(row, ensemblesList, includeConcerts) {
  const body = [];
  const gira = row.gira;
  const fill = rowFill(gira);
  const people = row.people || staffPeopleFromGira(gira);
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
  ]);
  pushLabeledLine(
    body,
    "Roles:",
    formatRolesLine(people, gira.fecha_desde),
  );
  for (const block of row.blocks || []) {
    if (block.title) {
      pushFullLine(body, block.title, { fontStyle: "bold" });
    }
    pushLabeledLine(body, "Transporte:", block.localesLine);
    pushLabeledLine(body, "Hotelería:", block.hotelLine);
  }

  const hasTramos = (row.blocks || []).some((block) => Boolean(block.title));
  if (hasTramos) {
    pushFullLine(body, formatHotelTotalsLine(giraHotelTotals(row.blocks)), {
      fontStyle: "bold",
    });
  }

  if (!includeConcerts) return body;

  pushIndentedLine(body, "Conciertos", { fontStyle: "bold" });

  const concerts = programConcerts(gira);
  const concertStyles = {
    fillColor: CONCERT_FILL,
    textColor: MUTED_TEXT,
    fontSize: 7.5,
  };
  if (concerts.length === 0) {
    body.push([
      { content: "", styles: concertStyles },
      {
        content: pdfText("Sin conciertos"),
        colSpan: 4,
        styles: {
          ...concertStyles,
          textColor: gira.tipo === "Comisión" ? MUTED_TEXT : WARN_TEXT,
          fontStyle: "italic",
          fontSize: 7,
        },
      },
    ]);
    return body;
  }

  for (const concert of concerts) {
    body.push([
      { content: "", styles: concertStyles },
      {
        content: pdfText(concertDateLabel(concert)),
        styles: concertStyles,
      },
      {
        content: pdfText(concertVenueLabel(concert)),
        colSpan: 2,
        styles: concertStyles,
      },
      {
        content: pdfText(concertLocalityLabel(concert)),
        styles: concertStyles,
      },
    ]);
  }
  return body;
}

function totalCamasLine(rows) {
  const hasTramos = rows.some((row) =>
    (row.blocks || []).some((block) => Boolean(block.title)),
  );
  if (!hasTramos) return null;
  const totalCamas = rows.reduce(
    (sum, row) =>
      sum +
      (row.blocks || []).reduce(
        (blockSum, block) => blockSum + (Number(block.camas) || 0),
        0,
      ),
    0,
  );
  const body = [];
  pushFullLine(
    body,
    `Hotelería total: Camas: ${formatHotelNights(totalCamas)}`,
    { fontStyle: "bold" },
  );
  return body;
}

/**
 * PDF logístico del listado: tarjeta sin orgánico, locales/zonas y camas/noches.
 * `includeConcerts` default false.
 */
export function downloadGirasLogisticsPdf({
  rows = [],
  ensemblesList = [],
  includeConcerts = false,
  dateStart = "",
  dateEnd = "",
  filterSummary = "",
} = {}) {
  const list = Array.isArray(rows) ? rows : [];
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const concertsLabel = includeConcerts ? "con conciertos" : "sin conciertos";

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(...BODY_TEXT);
  doc.text("Programas - logística", PAGE_MARGIN_X, 12);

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

  const tableHead = [
    [
      "Fecha",
      "Tipo / Nomenclador",
      "Zona / Localía",
      "Ensambles / Familia",
      "Título",
    ],
  ];
  const tableBase = {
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
      0: { cellWidth: 20 },
      1: { cellWidth: 40 },
      2: { cellWidth: 40 },
      3: { cellWidth: 42 },
      4: { cellWidth: 135 },
    },
    margin: { left: PAGE_MARGIN_X, right: PAGE_MARGIN_X, top: 12, bottom: 12 },
    didDrawPage: () => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(...MUTED_TEXT);
      doc.text(
        `OFRN  |  Programas logística  |  ${concertsLabel}`,
        PAGE_MARGIN_X,
        pageH - 6,
      );
      doc.text(String(pdfPageNumber(doc)), pageW - PAGE_MARGIN_X, pageH - 6, {
        align: "right",
      });
    },
  };

  let startY = appendGiraTablesKeepingTogether({
    doc,
    bodies: list.map((row) => buildGiraBody(row, ensemblesList, includeConcerts)),
    tableHead,
    tableBase,
    startY: headerBottom + 3,
    pageH,
  });

  const totalBody = totalCamasLine(list);
  if (totalBody) {
    autoTable(doc, {
      ...tableBase,
      startY,
      showHead: "never",
      body: totalBody,
      pageBreak: "avoid",
      rowPageBreak: "avoid",
    });
  }

  const suffix = includeConcerts ? "con-conciertos" : "sin-conciertos";
  return deliverPdf(doc, `programas_logistica_${suffix}_${pdfStamp()}.pdf`);
}
