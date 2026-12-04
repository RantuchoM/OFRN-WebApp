/**
 * Informe 12a: hotel + transporte interno (charters WhatsApp) + larga distancia (admisión).
 * Genera 2 PDF: por apellido y por localidad de residencia.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, "../exports");

/** Direcciones legibles. */
const HOTEL_DIR = {
  8: "Av. Rivadavia y ruta 22",
  44: "Yapeyú Sur 780",
  45: "Araucanos 1121",
  46: "Maipú 970",
  48: "Paso de los patos 502",
  50: "Guaraní 896",
  52: "Alem 603",
  53: "Remedios de Escalada 20",
};

/**
 * Rooming programa 17 (snapshot DB 2026-12-02 ~10:30).
 * Cambios vs informe anterior: sale Depto Civora; entra Apart Orígenes;
 * Bruni/Pike/Rodríguez Nahuel → Solar Yapeyú; Calvo/Fernández → Orígenes.
 */
const ROWS_RAW = [
  { id_hotel: 45, hotel: "Complejo Solar Apart 2", id: 6412767, apellido: "Aburto Uribe", nombre: "Nelson", residencia: "Plottier", id_localidad: 48 },
  { id_hotel: 8, hotel: "Hotel Autostop", id: 1767967586978, apellido: "Alarcón", nombre: "Rubén", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 52, hotel: "Depto Marina Alem", id: 7668232, apellido: "Álvarez", nombre: "Violeta", residencia: "General Roca", id_localidad: 30 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 8675952, apellido: "Basegio", nombre: "Gastón", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 50, hotel: "Airbnb", id: 7472626, apellido: "Basto", nombre: "Cecilia", residencia: "San Carlos de Bariloche", id_localidad: 5 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 6166632, apellido: "Beltran", nombre: "Mauricio", residencia: "General Fernández Oro", id_localidad: 29 },
  { id_hotel: 48, hotel: "Dptos 365", id: 4514610, apellido: "Bendersky", nombre: "Camila", residencia: "San Carlos de Bariloche", id_localidad: 5 },
  { id_hotel: 48, hotel: "Dptos 365", id: 8428057, apellido: "Bolonci", nombre: "María Julia", residencia: "San Carlos de Bariloche", id_localidad: 5 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 2461289, apellido: "Bruni", nombre: "Pablo", residencia: "El Bolsón", id_localidad: 23 },
  { id_hotel: 52, hotel: "Depto Marina Alem", id: 8203025, apellido: "Bugallo", nombre: "Josefina", residencia: "El Bolsón", id_localidad: 23 },
  { id_hotel: 53, hotel: "Apart Orígenes", id: 1767967586946, apellido: "Calvo", nombre: "Alexis Lucia", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 5581418, apellido: "Cardenas", nombre: "Agustin", residencia: "Neuquén", id_localidad: 45 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 9152437, apellido: "Carranza", nombre: "Victoria", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 45, hotel: "Complejo Solar Apart 2", id: 7802765, apellido: "Carrasco Correa", nombre: "Jonathan", residencia: "San Carlos de Bariloche", id_localidad: 5 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 2313644, apellido: "Casalini", nombre: "Bruno", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 1651382, apellido: "Cippitelli Solari", nombre: "Emilio", residencia: "Neuquén", id_localidad: 45 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 5358716, apellido: "Corro", nombre: "Oswaldo", residencia: "General Roca", id_localidad: 30 },
  { id_hotel: 48, hotel: "Dptos 365", id: 1767967586834, apellido: "Cortés Araya", nombre: "Tamara Belén", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 1767967586873, apellido: "D'amico", nombre: "Nicolás Angel", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 52, hotel: "Depto Marina Alem", id: 4159880, apellido: "Delloro Chaina", nombre: "Maria", residencia: "Neuquén", id_localidad: 45 },
  { id_hotel: 8, hotel: "Hotel Autostop", id: 1767967586944, apellido: "Demichelis", nombre: "Agustín", residencia: "San Carlos de Bariloche", id_localidad: 5 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 1767967586862, apellido: "Dominguez", nombre: "Marcos Gabriel", residencia: "San Carlos de Bariloche", id_localidad: 5 },
  { id_hotel: 53, hotel: "Apart Orígenes", id: 8525695, apellido: "Fernández", nombre: "Carla", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 8, hotel: "Hotel Autostop", id: 48028288, apellido: "Fisher", nombre: "Rodolfo", residencia: null, id_localidad: null },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 1767967586855, apellido: "Godoy", nombre: "Javier Nahuel Catriel", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 7718690, apellido: "Guloyan", nombre: "Artashes", residencia: "Neuquén", id_localidad: 45 },
  { id_hotel: 52, hotel: "Depto Marina Alem", id: 8603763, apellido: "Hernandez", nombre: "Luciana", residencia: "Neuquén", id_localidad: 45 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 1767967586852, apellido: "Ibañez", nombre: "Arturo", residencia: "General Roca", id_localidad: 30 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 3305423, apellido: "Iglesias", nombre: "Gabriela", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 46, hotel: "Dpto Marina 8 nov", id: 6438674, apellido: "Jensen", nombre: "Carla", residencia: "General Roca", id_localidad: 30 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 1767967586833, apellido: "Katz", nombre: "Martin", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 46, hotel: "Dpto Marina 8 nov", id: 9681690, apellido: "Lardani", nombre: "Antonella", residencia: "Neuquén", id_localidad: 45 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 1767967586842, apellido: "Maldonado", nombre: "Enzo Fabrizio", residencia: "General Roca", id_localidad: 30 },
  { id_hotel: 45, hotel: "Complejo Solar Apart 2", id: 5080218, apellido: "Mansilla", nombre: "Rafael", residencia: "San Carlos de Bariloche", id_localidad: 5 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 7161559, apellido: "Marcano Laverde", nombre: "Heliezer", residencia: "Neuquén", id_localidad: 45 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 1020544, apellido: "Medina", nombre: "Maximiliano", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 4310905, apellido: "Montani", nombre: "Edelvais", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 1767967586835, apellido: "Montoya Vasquez", nombre: "Jorge Fidel", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 1386645, apellido: "Mora", nombre: "Marcos", residencia: "Neuquén", id_localidad: 45 },
  { id_hotel: 50, hotel: "Airbnb", id: 1767967586965, apellido: "Niño", nombre: "Cecilia Basto", residencia: null, id_localidad: null },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 1620788, apellido: "Oliveros", nombre: "Isabel", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 6196234, apellido: "Oyarzo", nombre: "Benjamín", residencia: "San Carlos de Bariloche", id_localidad: 5 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 9111559, apellido: "Pike", nombre: "Martin", residencia: "El Bolsón", id_localidad: 23 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 2325804, apellido: "Rodriguez", nombre: "Jair", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 5990946, apellido: "Rodriguez", nombre: "Nahuel", residencia: "El Bolsón", id_localidad: 23 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 1724192, apellido: "Rubiolo", nombre: "Axel", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 8456903, apellido: "Rutinelli", nombre: "Natacha", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 52, hotel: "Depto Marina Alem", id: 3525581, apellido: "Sabaz", nombre: "Marlene", residencia: "El Bolsón", id_localidad: 23 },
  { id_hotel: 48, hotel: "Dptos 365", id: 6009877, apellido: "Sacks", nombre: "Jessica", residencia: "General Roca", id_localidad: 30 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 48028211, apellido: "Saez", nombre: "Imanol", residencia: "Neuquén", id_localidad: 45 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 1767967586854, apellido: "Saltrón García", nombre: "Joel Alejandro", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 45, hotel: "Complejo Solar Apart 2", id: 3511823, apellido: "Salva", nombre: "Luis", residencia: "San Carlos de Bariloche", id_localidad: 5 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 1722676, apellido: "Sosa", nombre: "Pablo", residencia: "Plottier", id_localidad: 48 },
  { id_hotel: 8, hotel: "Hotel Autostop", id: 1458710, apellido: "Spelzini", nombre: "Leonardo", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 48, hotel: "Dptos 365", id: 1978532, apellido: "Storti Mancini", nombre: "Alexa", residencia: "San Carlos de Bariloche", id_localidad: 5 },
  { id_hotel: 46, hotel: "Dpto Marina 8 nov", id: 48028225, apellido: "Strina", nombre: "Lara Valentina", residencia: "General Roca", id_localidad: 30 },
  { id_hotel: 44, hotel: "Complejo Solar Apart", id: 8848762, apellido: "Uriarte", nombre: "Alejandro", residencia: "Viedma", id_localidad: 57 },
  { id_hotel: 48, hotel: "Dptos 365", id: 7517784, apellido: "Vera Silva", nombre: "Marisel", residencia: "San Carlos de Bariloche", id_localidad: 5 },
  { id_hotel: 45, hotel: "Complejo Solar Apart 2", id: 9430619, apellido: "Videla", nombre: "Mariano", residencia: "San Carlos de Bariloche", id_localidad: 5 },
  { id_hotel: 8, hotel: "Hotel Autostop", id: 8240935, apellido: "Vidondo", nombre: "Martín", residencia: "San Antonio Oeste", id_localidad: 51 },
  { id_hotel: 50, hotel: "Airbnb", id: 48028277, apellido: "Zapata", nombre: "Santiago", residencia: "San Carlos de Bariloche", id_localidad: 5 },
];

/**
 * Patentes LD (catálogo + charters del operativo WhatsApp).
 * Charter Viedma → KQ0628 · Charter Bariloche → LKG824.
 */
const LD_PATENTE = {
  100: "LKG824", // Charter 2 Bariloche
  101: "Charter 1", // El Bolsón — sin patente cargada
  264: "AB808YX", // Camioneta TOYOTA
  265: "KQ0628", // Charter 4 Viedma
  277: "PFU469", // Camión Cipolletti
  281: "Medios propios",
  282: "PIG508", // Camioneta Ford Ranger
};

/**
 * Reglas de admisión LD (giras_logistica_admision, gira 17).
 * prioridad: 5 Persona, 3 Localidad específica, 1 catch-all.
 */
const LD_RULES = [
  { tid: 100, prioridad: 5, ids: [48028288, 1767967586944, 6166632, 1767967586965, 48028277, 5732441, 48028211, 48028225] },
  { tid: 264, prioridad: 5, ids: [1458710, 8525695, 1767967586872, 8240935, 76378126, 9833680] },
  { tid: 277, prioridad: 5, ids: [1767967586978] },
  { tid: 281, prioridad: 5, ids: [76378126, 1767967586946] },
  { tid: 282, prioridad: 5, ids: [1767967587018] },
  { tid: 100, prioridad: 3, locs: [23, 5, 30, 16, 29] },
  { tid: 265, prioridad: 3, locs: [57] },
  { tid: 100, prioridad: 1, locs: [45, 48] },
  { tid: 101, prioridad: 1, locs: [23] },
];

const LKG_HOTELS = new Set([50, 48, 46, 52, 44]); // Airbnb, 365, Marina×2, Yapeyú (no Viedma)
const ARAUCANOS = 45;
const YAPEYU = 44;
const AUTOSTOP = 8;
const ORIGENES = 53; // sin charter interno
const SIN_INTERNO = "No lleva";

function isViedma(row) {
  return Number(row.id_localidad) === 57;
}

/** Interno según WhatsApp: KQ0628 / LKG824. Autostop y Orígenes sin interno. */
function internoCharter(row) {
  const hid = Number(row.id_hotel);
  if (hid === AUTOSTOP || hid === ORIGENES) return SIN_INTERNO;
  if (hid === ARAUCANOS) return "KQ0628";
  if (hid === YAPEYU && isViedma(row)) return "KQ0628";
  if (hid === YAPEYU) return "LKG824";
  if (LKG_HOTELS.has(hid)) return "LKG824";
  return SIN_INTERNO;
}

function hotelLabel(row) {
  const dir = HOTEL_DIR[row.id_hotel] || "";
  return dir ? `${row.hotel} · ${dir}` : row.hotel;
}

function normalizePlate(v) {
  return String(v || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "")
    .toUpperCase();
}

function largaDistancia(row) {
  const id = Number(row.id);
  const locId = row.id_localidad != null ? Number(row.id_localidad) : null;
  let best = null;
  for (const rule of LD_RULES) {
    let match = false;
    if (rule.ids?.includes(id)) match = true;
    else if (locId != null && rule.locs?.includes(locId)) match = true;
    if (!match) continue;
    if (
      !best ||
      rule.prioridad > best.prioridad ||
      (rule.prioridad === best.prioridad && rule.ids && !best.ids)
    ) {
      best = rule;
    }
  }
  if (!best) return "Sin asignación LD";
  return LD_PATENTE[best.tid] || `TID ${best.tid}`;
}

function transporteCell(interno, ld) {
  if (interno === SIN_INTERNO) {
    return `Interno: no lleva\nLarga dist.: ${ld}`;
  }
  const same = normalizePlate(interno) === normalizePlate(ld);
  if (same) {
    return `Mismo vehículo\n${interno}`;
  }
  return `Interno: ${interno}\nLarga dist.: ${ld}`;
}

function buildRows() {
  return ROWS_RAW.map((r) => {
    const interno = internoCharter(r);
    const ld = largaDistancia(r);
    const same =
      interno !== SIN_INTERNO && normalizePlate(interno) === normalizePlate(ld);
    return {
      ...r,
      integrante: `${String(r.apellido).trim()}, ${String(r.nombre).trim()}`,
      hotelTxt: hotelLabel(r),
      residenciaTxt: r.residencia || "Sin localidad",
      interno,
      ld,
      same,
      transporteTxt: transporteCell(interno, ld),
    };
  });
}

function cmpApellido(a, b) {
  return a.integrante.localeCompare(b.integrante, "es", { sensitivity: "base" });
}

function writePdf(rows, { fileName, title, mode }) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const marginX = 12;
  let y = 14;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(30, 41, 59);
  doc.text(title, marginX, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(
    "Del Silencio al Horizonte · Sinf 15/26 · 12a · Villa Regina · 3–5 dic 2026",
    marginX,
    y,
  );
  y += 4;
  doc.text(
    "Interno: KQ0628 (Viedma/Araucanos) · LKG824 (resto). Autostop y Orígenes: sin interno. LD = patente de admisión. Si coinciden → «Mismo vehículo».",
    marginX,
    y,
  );
  y += 3;
  doc.setFontSize(7);
  doc.text(
    `Generado ${new Date().toLocaleString("es-AR")} · ${rows.length} personas con hotel`,
    marginX,
    y,
  );
  y += 4;

  const tableOpts = {
    head: [["Integrante", "Hotel", "Transporte"]],
    styles: {
      fontSize: 7.5,
      cellPadding: 1.5,
      valign: "top",
      overflow: "linebreak",
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
    },
    headStyles: {
      fillColor: [67, 56, 202],
      textColor: 255,
      fontStyle: "bold",
      fontSize: 8,
    },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { cellWidth: 50 },
      1: { cellWidth: 66 },
      2: { cellWidth: 56 },
    },
    margin: { left: marginX, right: marginX },
    tableWidth: 172,
    didParseCell(data) {
      if (data.section !== "body" || data.column.index !== 2) return;
      const txt = String(data.cell.raw || "");
      if (txt.includes("Interno: no lleva")) {
        data.cell.styles.textColor = [100, 116, 139];
      } else if (txt.startsWith("Mismo vehículo")) {
        data.cell.styles.textColor = [21, 128, 61];
        data.cell.styles.fontStyle = "bold";
      }
    },
  };

  if (mode === "apellido") {
    autoTable(doc, {
      ...tableOpts,
      startY: y,
      body: rows.map((r) => [r.integrante, r.hotelTxt, r.transporteTxt]),
    });
  } else {
    const groups = new Map();
    for (const r of rows) {
      const key = r.residenciaTxt;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(r);
    }
    const localities = [...groups.keys()].sort((a, b) =>
      a.localeCompare(b, "es", { sensitivity: "base" }),
    );

    let startY = y;
    for (const loc of localities) {
      const people = groups.get(loc).sort(cmpApellido);
      if (startY > 265) {
        doc.addPage();
        startY = 14;
      }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(67, 56, 202);
      doc.text(`${loc} (${people.length})`, marginX, startY);
      startY += 2;

      autoTable(doc, {
        ...tableOpts,
        startY,
        headStyles: {
          ...tableOpts.headStyles,
          fillColor: [79, 70, 229],
          fontSize: 7.5,
        },
        body: people.map((r) => [r.integrante, r.hotelTxt, r.transporteTxt]),
      });
      startY = (doc.lastAutoTable?.finalY || startY) + 6;
    }
  }

  const pageCount = doc.getNumberOfPages();
  doc.setPage(pageCount);
  const pageH = doc.internal.pageSize.getHeight();
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    "Autostop y Apart Orígenes: sin transporte interno. Depto Civora ya no forma parte del rooming.",
    marginX,
    pageH - 8,
  );

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const outPath = path.join(OUT_DIR, fileName);
  fs.writeFileSync(outPath, Buffer.from(doc.output("arraybuffer")));
  return outPath;
}

const rows = buildRows();
const byApellido = [...rows].sort(cmpApellido);

function safeWrite(rows, opts) {
  const base = opts.fileName.replace(/\.pdf$/i, "");
  const candidates = [
    opts.fileName,
    `${base}-v2.pdf`,
    `${base}-v3.pdf`,
    `${base}-${Date.now()}.pdf`,
  ];
  let lastErr;
  for (const fileName of candidates) {
    try {
      if (fileName !== opts.fileName) {
        console.warn(`Archivo bloqueado, escribiendo ${fileName}`);
      }
      return writePdf(rows, { ...opts, fileName });
    } catch (err) {
      lastErr = err;
      if (err?.code !== "EBUSY" && err?.code !== "EPERM") throw err;
    }
  }
  throw lastErr;
}

const onlyDiff = process.argv.includes("--solo-distintos");
// Trasbordo (interno ≠ LD) + hoteles sin interno (Autostop / Orígenes)
const distintos = byApellido.filter(
  (r) => r.interno === SIN_INTERNO || !r.same,
);

const summary = {
  total: byApellido.length,
  distintos: distintos.length,
  distintosLista: distintos.map((r) => ({
    integrante: r.integrante,
    hotel: r.hotelTxt,
    interno: r.interno,
    ld: r.ld,
  })),
};

if (onlyDiff) {
  summary.p = safeWrite(distintos, {
    fileName: "12a-hoteles-transporte-distintos.pdf",
    title: "12a · Hotel y transporte (solo trasbordo / distintos)",
    mode: "apellido",
  });
} else {
  summary.p1 = safeWrite(byApellido, {
    fileName: "12a-hoteles-transporte-por-apellido.pdf",
    title: "12a · Hotel y transporte (por apellido)",
    mode: "apellido",
  });
  summary.p2 = safeWrite(byApellido, {
    fileName: "12a-hoteles-transporte-por-localidad.pdf",
    title: "12a · Hotel y transporte (por localidad de residencia)",
    mode: "localidad",
  });
  summary.mismoVehiculo = byApellido.filter((r) => r.same).length;
  summary.interno = {
    KQ0628: byApellido.filter((r) => r.interno === "KQ0628").length,
    LKG824: byApellido.filter((r) => r.interno === "LKG824").length,
    sinInterno: byApellido.filter((r) => r.interno === SIN_INTERNO).length,
  };
}

console.log(JSON.stringify(summary, null, 2));
