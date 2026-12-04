/**
 * Backfill link_mapa (y latitud cuando hay coords) en hoteles + locaciones.
 * Hoteles: update en hoteles → trigger espejo a locaciones.
 * Locaciones no-hotel: update directo.
 */
import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadEnv() {
  for (const name of [".env.local", ".env"]) {
    const p = path.resolve(__dirname, "..", name);
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (!m || process.env[m[1]]) continue;
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
}
loadEnv();

const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const key =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error("Faltan credenciales Supabase en .env");
  process.exit(1);
}
const sb = createClient(url, key);

const mapsQ = (q) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const mapsCoord = (lat, lng) =>
  `https://www.google.com/maps?q=${lat},${lng}`;

/** Hoteles: id → { link, lat?, lng?, direccion? } */
const HOTELES = {
  // Villa Regina
  8: { link: mapsCoord(-39.091865, -67.087679), lat: -39.091865, lng: -67.087679 }, // Autostop
  45: { link: mapsQ("Araucanos 1121, Villa Regina, Río Negro, Argentina") }, // Solar Apart 2
  46: { link: mapsQ("Maipú 970, Villa Regina, Río Negro, Argentina"), direccion: "Maipú 970" }, // Marina 8 nov
  48: { link: mapsQ("Paso de los patos 502, Villa Regina, Río Negro, Argentina") }, // Dptos 365
  50: { link: mapsQ("Guaraní 896, Villa Regina, Río Negro, Argentina") }, // Airbnb
  51: { link: mapsQ("Alem 603, Villa Regina, Río Negro, Argentina"), direccion: "Alem 603" },
  52: { link: mapsQ("Alem 603, Villa Regina, Río Negro, Argentina"), direccion: "Alem 603" },
  // Cipolletti
  16: { link: mapsCoord(-38.93944, -67.99631), lat: -38.93944, lng: -67.99631 }, // Ludman
  22: { link: mapsQ("Hotel ACA Cipolletti, Luis Toschi 690, Cipolletti") },
  26: { link: mapsQ("Hotel Polans, Av. Mengelle 242, Cipolletti, Río Negro"), direccion: "Av. Mengelle 242" },
  41: { link: mapsQ("Hotel Polans, Av. Mengelle 242, Cipolletti, Río Negro"), direccion: "Av. Mengelle 242" },
  42: { link: mapsQ("Hotel Polans, Av. Mengelle 242, Cipolletti, Río Negro"), direccion: "Av. Mengelle 242" },
  // General Roca
  9: { link: mapsCoord(-39.034422, -67.577344), lat: -39.034422, lng: -67.577344 }, // Barda Sur
  // Neuquén
  7: { link: mapsCoord(-38.953779, -68.05198), lat: -38.953779, lng: -68.05198 }, // Amucan
  // Viedma
  6: { link: mapsCoord(-40.809901, -62.990219), lat: -40.809901, lng: -62.990219 }, // Peumayén
  25: { link: mapsCoord(-40.809901, -62.990219), lat: -40.809901, lng: -62.990219 }, // Peumayen
  27: { link: mapsCoord(-40.812463, -62.990575), lat: -40.812463, lng: -62.990575 }, // Nijar
  // Bariloche
  14: { link: mapsCoord(-41.133432, -71.309035), lat: -41.133432, lng: -71.309035 }, // Flamingo
  17: { link: mapsQ("Hotel Monte Cervino, Mitre 1097, San Carlos de Bariloche") },
  18: { link: mapsQ("Hotel Mountain, Libertad 157, San Carlos de Bariloche") },
  20: { link: mapsQ("Hotel Monte Claro, Francisco Pascasio Moreno 365, Bariloche") },
  29: { link: mapsQ("Hotel Bariloche Ski, San Martín 352, San Carlos de Bariloche") },
  37: { link: mapsQ("Hotel Internacional, Mitre 171, San Carlos de Bariloche") },
  39: { link: mapsQ("Hotel Cristal, Av. Francisco Leloir 1882, San Carlos de Bariloche") },
  15: { link: mapsQ("Huinid Bustillo, Avenida Bustillo, San Carlos de Bariloche") },
  19: { link: mapsQ("Hotel Plaza, San Carlos de Bariloche, Río Negro") },
  11: { link: mapsQ("Ruca Cheli Village Ski Hotel, San Carlos de Bariloche") },
  33: { link: mapsQ("Ruca Cheli Village Ski Hotel, San Carlos de Bariloche") },
  34: { link: mapsQ("Ruca Cheli Village Ski Hotel, San Carlos de Bariloche") },
  23: { link: mapsQ("Huinid Pioneros, San Carlos de Bariloche") },
  24: { link: mapsQ("Huinid Pioneros, San Carlos de Bariloche") },
  28: { link: mapsQ("Hotel Valle del Sol, San Carlos de Bariloche") },
  35: { link: mapsQ("Hotel M383, San Carlos de Bariloche") },
  38: { link: mapsQ("Hotel M383, San Carlos de Bariloche") },
  36: { link: mapsQ("Hotel M382, San Carlos de Bariloche") },
  40: { link: mapsQ("Hotel Tierra Gaucha, San Carlos de Bariloche") },
  21: { link: mapsQ("Hotel General Acha, General Acha, La Pampa, Argentina") },
};

/** Locaciones no cubiertas solo por hotel (venues / terminales / etc.) */
const LOCACIONES = {
  249: { link: mapsQ("Hotel y Casino del Río, Av. Francisco de Viedma 1451, Viedma") }, // reemplaza travel link
  227: { link: mapsQ("Teatro Municipal Allen, Eva Perón 198, Allen, Río Negro") },
  208: { link: mapsQ("Aeropuerto Bahía Blanca Comandante Espora") },
  282: { link: mapsQ("Biblioteca Rivadavia, Avenida Colón 31, Bahía Blanca") },
  213: { link: mapsQ("Terminal de Ómnibus Bahía Blanca, Luis María Drago 1900") },
  209: { link: mapsQ("Aeroparque Jorge Newbery, Buenos Aires") },
  177: { link: mapsQ("YPF ACA Choele Choel, Ruta 22 y 250") },
  205: { link: mapsQ("Polideportivo Municipal N°1, Dean Funes 150, Cinco Saltos") },
  162: { link: mapsQ("Centro Cultural Cipolletti, Gral Fernández Oro 57, Cipolletti") },
  14: { link: mapsQ("Complejo Cultural Cipolletti, Gral. Fernández Oro 57, Cipolletti") },
  199: { link: mapsQ("Centro de Exposiciones Roberto Abel, Av. Toschi y Tres Arroyos, Cipolletti") },
  194: { link: mapsQ("Delegación Cultura Río Negro, Roca 814, Cipolletti") },
  197: { link: mapsQ("Hotel y Resto ACA, Luis Toschi 690, Cipolletti") },
  70: { link: mapsQ("Terminal de Ómnibus Cipolletti, Río Negro") },
  215: { link: mapsQ("Supermercado Todo, Ruta 40, Dina Huapi") },
  161: { link: mapsQ("Polideportivo, Jamaica 245, Dina Huapi") },
  237: { link: mapsQ("Terminal de Ómnibus El Bolsón, Río Negro") },
  190: { link: mapsQ("Biblioteca Popular Lucía Epullán, Alem 2311, General Roca") },
  270: { link: mapsQ("Catedral Nuestra Señora del Carmen, General Roca, Río Negro") },
  244: { link: mapsQ("Decibelza, Mitre 343, General Roca") },
  228: { link: mapsQ("Espacio Inca, Uruguay 650, General Roca") },
  34: { link: mapsQ("Fundación Cultural Patagonia, Rivadavia 2263, General Roca") },
  289: { link: mapsQ("IUPA, Rivadavia 2263, General Roca") },
  81: { link: mapsQ("YPF Av. Gral Roca y Ruta 22, General Roca") },
  76: { link: mapsQ("Terminal de Ómnibus General Roca, Río Negro") },
  152: { link: mapsQ("Bodega Videla Dorna, Isla La Esmeralda, Luis Beltrán, Río Negro") },
  3: { link: mapsQ("Aeropuerto Internacional Presidente Perón, Neuquén") },
  24: { link: mapsQ("Cine Teatro Español, Avenida Argentina 235, Neuquén") },
  155: { link: mapsQ("Carrefour Neuquén, Colectora Ruta 22 y Olascoaga") },
  27: { link: mapsQ("Carrefour Neuquén, Colectora Ruta 22 y Olascoaga") },
  72: { link: mapsQ("Terminal de Ómnibus Neuquén") },
  74: { link: mapsQ("Terminal de Ómnibus Plottier, Río Negro") },
  153: { link: mapsQ("Bodega Trina, Arturo Benini 1471, Colonia Reig, Río Colorado") },
  195: { link: mapsQ("Centro Cultural San Antonio Oeste, Victoria 287") },
  77: { link: mapsQ("Terminal de Ómnibus San Antonio Oeste") },
  5: { link: mapsQ("Asociación Empresaria Hotelera Gastronómica, 20 de febrero 526, Bariloche") },
  222: { link: mapsQ("Biblioteca ESRN, Albarracín 242, San Carlos de Bariloche") },
  284: { link: mapsQ("Biblioteca Popular Néstor Kirchner, Eluney 4076, Bariloche") },
  82: { link: mapsQ("Breogan, San Martín 405, San Carlos de Bariloche") },
  250: { link: mapsQ("Campus INVAP, Av. Cmte. Luis Piedrabuena 4950, Bariloche") },
  242: { link: mapsQ("Crearte, Quaglia 540, San Carlos de Bariloche") },
  287: { link: mapsQ("Escuela primaria n16, Elflein y Palacios, Bariloche") },
  59: { link: mapsQ("Puerto San Carlos, Juan Manuel de Rosas 71, Bariloche") },
  252: { link: mapsQ("Teatro La Baita, Moreno 30, San Carlos de Bariloche") },
  71: { link: mapsQ("Terminal de Ómnibus San Carlos de Bariloche") },
  1: { link: mapsQ("Achavil, Avenida Villarino 207, Viedma") },
  4: { link: mapsQ("Aeropuerto Gobernador Castello, Viedma") },
  159: { link: mapsQ("Asociación Española, Gallardo 68, Viedma") },
  160: { link: mapsQ("Asociación Española, Gallardo 68, Viedma") },
  156: { link: mapsQ("Biblioteca Mitre, Colón 498, Viedma") },
  297: { link: mapsQ("Casa de Gobierno, Laprida 212, Viedma") },
  296: { link: mapsQ("Hogar de ancianos, Laprida 51, Viedma") },
  294: { link: mapsQ("Hospital Artémides Zatti, Rivadavia 391, Viedma") },
  288: { link: mapsQ("Roma Imperio Cervecero, Av. Villarino 36, Viedma") },
  255: { link: mapsQ("Salón Cultural Víctor Hugo Muñoz UPCN, Alem 240, Viedma") },
  78: { link: mapsQ("Terminal de Ómnibus Viedma, Guido 1660") },
  23: { link: mapsQ("Cine Teatro Círculo Italiano, Av. Rivadavia 117, Villa Regina") },
  84: { link: mapsQ("Círculo Italiano, Rivadavia 117, Villa Regina") },
  158: { link: mapsQ("Galpón de las artes, Av. 9 de Julio 87, Villa Regina") },
  200: { link: mapsQ("Hirestobar, 9 de Julio 139, Villa Regina") },
  151: { link: mapsQ("Museo de la Sidra y el Vino, Los Nogales 200, Villa Regina") },
  75: { link: mapsQ("Terminal de Ómnibus Villa Regina, Río Negro") },
  247: { link: mapsQ("UNRN Villa Regina, 9 de julio y Gral Paz") },
  191: { link: mapsQ("Terminal de Ómnibus Córdoba, Argentina") },
  192: { link: mapsQ("Terminal de Ómnibus Rosario, Santa Fe, Argentina") },
  17: { link: mapsQ("Centro Cívico San Carlos de Bariloche") },
  276: { link: mapsQ("Catedral Nuestra Señora del Nahuel Huapi, Bariloche") },
  275: { link: mapsQ("Catedral Nuestra Señora del Nahuel Huapi, Bariloche") },
  261: { link: mapsQ("Catedral Nuestra Señora del Nahuel Huapi, Bariloche") },
  278: { link: mapsQ("Hospital Zonal Ramón Carrillo, San Carlos de Bariloche") },
  210: { link: mapsQ("Centro cultural Sánchez Carrillo, Catriel, Río Negro") },
  67: { link: mapsQ("SUM Roberto Navarro, Dina Huapi, Río Negro") },
};

async function updateHotel(id, data) {
  const patch = { link_mapa: data.link };
  if (data.direccion) patch.direccion = data.direccion;
  const { error } = await sb.from("hoteles").update(patch).eq("id", id);
  if (error) throw new Error(`hotel ${id}: ${error.message}`);
  if (data.lat != null) {
    const { data: h } = await sb.from("hoteles").select("id_locacion").eq("id", id).single();
    if (h?.id_locacion) {
      const { error: e2 } = await sb
        .from("locaciones")
        .update({ latitud: data.lat, link_mapa: data.link })
        .eq("id", h.id_locacion);
      if (e2) throw new Error(`loc lat hotel ${id}: ${e2.message}`);
    }
  }
}

async function updateLoc(id, data) {
  const patch = { link_mapa: data.link };
  if (data.lat != null) patch.latitud = data.lat;
  const { error } = await sb.from("locaciones").update(patch).eq("id", id);
  if (error) throw new Error(`loc ${id}: ${error.message}`);
}

const hotelIds = Object.keys(HOTELES).map(Number);
const locIds = Object.keys(LOCACIONES).map(Number);
let okH = 0;
let okL = 0;
const errors = [];

for (const id of hotelIds) {
  try {
    await updateHotel(id, HOTELES[id]);
    okH++;
  } catch (e) {
    errors.push(String(e.message || e));
  }
}
for (const id of locIds) {
  try {
    await updateLoc(id, LOCACIONES[id]);
    okL++;
  } catch (e) {
    errors.push(String(e.message || e));
  }
}

console.log(JSON.stringify({ okH, okL, errors }, null, 2));
