import {
  haversineKm,
  ROAD_FACTOR,
  FALLBACK_KMH,
  FUELS,
  PRECIOS_REFERENCIA,
  aplicarAjustesManuales,
  ciudadKey,
  precioSugerido,
} from "../utils/combustibleRuta";
import { supabase } from "./supabase";

export const PRECIOS_SELECT =
  "actualizado, corte, fuente, nacional, provincias, ciudades, ajustes_manuales";
export const PRECIOS_OVERRIDES_KEY = "ofrn-combustible-overrides";

const COORDS_CACHE_KEY = "ofrn-combustible-coords";
const NOMINATIM_GAP_MS = 1100;

const coordsMem = new Map();
let lastNominatimAt = 0;

function readJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* cuota llena: el cálculo sigue en memoria */
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readCoordsCache() {
  const stored = readJson(COORDS_CACHE_KEY);
  if (stored && typeof stored === "object") {
    for (const [id, coords] of Object.entries(stored)) {
      if (!coordsMem.has(id)) coordsMem.set(id, coords);
    }
  }
}

function writeCoordsCache() {
  writeJson(COORDS_CACHE_KEY, Object.fromEntries(coordsMem));
}

async function geocodeStop(stop) {
  const id = String(stop.id);
  if (coordsMem.has(id)) return coordsMem.get(id);

  const wait = NOMINATIM_GAP_MS - (Date.now() - lastNominatimAt);
  if (wait > 0) await sleep(wait);
  lastNominatimAt = Date.now();

  const q = [stop.localidad, stop.provincia, "Argentina"].filter(Boolean).join(", ");
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ar&q=${encodeURIComponent(q)}`;
  let res;
  try {
    res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12000),
    });
  } catch (error) {
    if (error?.name === "TimeoutError" || error?.name === "AbortError") {
      throw new Error(`No se pudo ubicar ${stop.localidad} a tiempo`);
    }
    throw error;
  }
  if (res.status === 429) {
    throw new Error("El buscador de coordenadas está ocupado. Reintentá en un minuto.");
  }
  if (!res.ok) {
    throw new Error(`No se pudo ubicar ${stop.localidad}`);
  }
  const rows = await res.json();
  const hit = Array.isArray(rows) ? rows[0] : null;
  const lat = Number(hit?.lat);
  const lng = Number(hit?.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new Error(`No hay coordenadas para ${stop.localidad}`);
  }
  const coords = { lat, lng };
  coordsMem.set(id, coords);
  writeCoordsCache();
  return coords;
}

function fallbackLegs(points) {
  const legs = [];
  let distanceM = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const km = haversineKm(points[i], points[i + 1]) * ROAD_FACTOR;
    const meters = km * 1000;
    distanceM += meters;
    legs.push({
      distance: meters,
      duration: (km / FALLBACK_KMH) * 3600,
    });
  }
  return {
    distanciaMetros: distanceM,
    duracionSeg: legs.reduce((sum, leg) => sum + leg.duration, 0),
    legs,
    fuente: "linea-recta",
  };
}

function secuenciaDe(stops) {
  const ids = [];
  for (const stop of stops || []) {
    const id = Number(stop?.id);
    if (!Number.isInteger(id)) continue;
    if (ids[ids.length - 1] === id) continue;
    ids.push(id);
  }
  return ids;
}

function filaDesdeCache(row) {
  const km = Number(row?.km);
  const segundos = Number(row?.segundos);
  if (!(km > 0) || !Number.isFinite(segundos) || segundos < 0) return null;
  const tramos = Array.isArray(row.tramos) ? row.tramos : [];
  return {
    distanciaMetros: km * 1000,
    duracionSeg: segundos,
    legs: tramos.map((leg) => ({
      distance: Number(leg?.distance) || 0,
      duration: Number(leg?.duration) || 0,
    })),
    fuente: row.fuente === "linea-recta" || row.fuente === "manual" ? row.fuente : "osrm",
    desdeCache: true,
  };
}

async function leerCache(clave) {
  try {
    const { data, error } = await supabase
      .from("rutas_distancia")
      .select("km, segundos, fuente, tramos")
      .eq("clave", clave)
      .maybeSingle();
    if (error || !data) return null;
    return filaDesdeCache(data);
  } catch {
    return null;
  }
}

async function guardarCache(ids, result) {
  const km = Math.round((Number(result.distanciaMetros) / 1000) * 10) / 10;
  const segundos = Math.round(Number(result.duracionSeg));
  const fuente =
    result.fuente === "linea-recta" || result.fuente === "manual" ? result.fuente : "osrm";
  if (!(km > 0) || !Number.isFinite(segundos) || segundos < 0) return false;
  try {
    const { data: previa } = await supabase
      .from("rutas_distancia")
      .select("fuente")
      .eq("clave", ids.join(","))
      .maybeSingle();
    if (previa?.fuente === "manual") return true;
    const { error } = await supabase.from("rutas_distancia").upsert(
      {
        clave: ids.join(","),
        secuencia: ids,
        km,
        segundos,
        fuente,
        tramos: (result.legs || []).map((leg) => ({
          distance: Math.round(Number(leg.distance) || 0),
          duration: Math.round(Number(leg.duration) || 0),
        })),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "clave" },
    );
    return !error;
  } catch {
    return false;
  }
}

export async function estimarRuta(stops) {
  const compact = [];
  for (const stop of stops || []) {
    const id = Number(stop?.id);
    if (!Number.isInteger(id)) continue;
    if (compact.length && Number(compact[compact.length - 1].id) === id) continue;
    compact.push(stop);
  }
  const ids = secuenciaDe(compact);
  if (ids.length >= 2) {
    const cached = await leerCache(ids.join(","));
    if (cached) return cached;
  }

  readCoordsCache();
  const points = [];
  for (const stop of compact) {
    points.push(await geocodeStop(stop));
  }

  let result = null;
  const path = points.map((p) => `${p.lng},${p.lat}`).join(";");
  try {
    const res = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${path}?overview=false`,
      { signal: AbortSignal.timeout(15000) },
    );
    if (res.ok) {
      const data = await res.json();
      const route = data?.code === "Ok" ? data.routes?.[0] : null;
      if (route && Number(route.distance) > 0) {
        result = {
          distanciaMetros: route.distance,
          duracionSeg: route.duration,
          legs: Array.isArray(route.legs) ? route.legs : [],
          fuente: "osrm",
        };
      }
    }
  } catch {
    /* sigue el estimativo en línea recta */
  }

  if (!result) result = fallbackLegs(points);
  result.desdeCache = false;
  if (ids.length >= 2) {
    result.guardado = await guardarCache(ids, result);
  }
  return result;
}

/**
 * Km del par A→B. Lee `rutas_distancia`; si no está, `estimarRuta` lo calcula
 * y lo cachea. Null si el par no se puede medir. No parte el total del recorrido.
 */
export async function kmParDeLocalidades(stopA, stopB) {
  const idA = Number(stopA?.id);
  const idB = Number(stopB?.id);
  if (!Number.isInteger(idA) || !Number.isInteger(idB) || idA === idB) return null;
  try {
    const ruta = await estimarRuta([stopA, stopB]);
    const km = Number(ruta?.distanciaMetros) / 1000;
    return km > 0 ? km : null;
  } catch {
    return null;
  }
}

/**
 * Km de cada tramo consecutivo. Primero los `tramos` de la secuencia completa,
 * después la clave del par de ids, después la diferencia de prefijos.
 * Si falta un tramo, `estimarRuta` lo calcula y lo deja en `rutas_distancia`.
 */
export async function kmTramosDeRecorrido(stops) {
  const compact = [];
  for (const stop of stops || []) {
    const id = Number(stop?.id);
    if (!Number.isInteger(id)) continue;
    if (compact.length && Number(compact[compact.length - 1].id) === id) continue;
    compact.push({ ...stop, id });
  }
  const ids = compact.map((stop) => stop.id);
  const n = ids.length - 1;
  if (n < 1) return null;
  const legs = new Array(n).fill(null);
  const fullKey = ids.join(",");
  const pairKeys = ids.slice(0, -1).map((id, i) => `${id},${ids[i + 1]}`);
  const prefixKeys = ids.slice(1).map((_, i) => ids.slice(0, i + 2).join(","));
  let porClave = new Map();
  try {
    const { data, error } = await supabase
      .from("rutas_distancia")
      .select("clave, km, tramos")
      .in("clave", [...new Set([fullKey, ...pairKeys, ...prefixKeys])]);
    if (!error) porClave = new Map((data || []).map((row) => [row.clave, row]));
  } catch {
    porClave = new Map();
  }

  const tramos = Array.isArray(porClave.get(fullKey)?.tramos) ? porClave.get(fullKey).tramos : [];
  if (tramos.length === n) {
    for (let i = 0; i < n; i += 1) {
      const meters = Number(tramos[i]?.distance);
      if (meters > 0) legs[i] = meters / 1000;
    }
  }
  for (let i = 0; i < n; i += 1) {
    if (legs[i] != null) continue;
    const km = Number(porClave.get(pairKeys[i])?.km);
    if (km > 0) legs[i] = km;
  }
  for (let i = 0; i < n; i += 1) {
    if (legs[i] != null) continue;
    const hasta = Number(porClave.get(prefixKeys[i])?.km);
    if (!(hasta > 0)) continue;
    if (i === 0) {
      legs[i] = hasta;
      continue;
    }
    const previo = Number(porClave.get(prefixKeys[i - 1])?.km);
    if (previo > 0 && hasta > previo) legs[i] = hasta - previo;
  }
  for (let i = 0; i < n; i += 1) {
    if (legs[i] != null) continue;
    try {
      const ruta = await estimarRuta([compact[i], compact[i + 1]]);
      const km = Number(ruta?.distanciaMetros) / 1000;
      if (km > 0) legs[i] = km;
    } catch {
      return null;
    }
  }
  if (legs.some((km) => !(Number(km) > 0))) return null;
  return legs;
}

export async function listarRecorridos() {
  const { data, error } = await supabase
    .from("rutas_distancia")
    .select("clave, secuencia, km, segundos, fuente, updated_at")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function guardarKmManual(clave, km) {
  const valor = Math.round(Number(String(km).replace(",", ".")) * 10) / 10;
  if (!(valor > 0)) throw new Error("El kilómetro tiene que ser mayor a cero");
  const { error } = await supabase
    .from("rutas_distancia")
    .update({
      km: valor,
      fuente: "manual",
      updated_at: new Date().toISOString(),
    })
    .eq("clave", clave);
  if (error) throw error;
  return valor;
}

export async function borrarRecorrido(clave) {
  const { error } = await supabase.from("rutas_distancia").delete().eq("clave", clave);
  if (error) throw error;
}

export async function leerConsumosCompartidos() {
  const { data, error } = await supabase
    .from("combustible_consumos")
    .select("id, km_por_unidad");
  if (error) throw error;
  const map = {};
  for (const row of data || []) {
    const n = Number(row.km_por_unidad);
    if (n > 0) map[row.id] = n;
  }
  return map;
}

export async function guardarConsumoCompartido(id, kmPorUnidad) {
  const valor = Math.round(Number(String(kmPorUnidad).replace(",", ".")) * 100) / 100;
  if (!(valor > 0)) throw new Error("El consumo tiene que ser mayor a cero");
  const { error } = await supabase.from("combustible_consumos").upsert(
    {
      id,
      km_por_unidad: valor,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );
  if (error) throw error;
}

/** Null borra el consumo propio y vuelve al compartido del perfil. */
export async function guardarConsumoTransporte(id, kmPorUnidad) {
  const idNum = Number(id);
  if (!Number.isInteger(idNum)) throw new Error("Transporte inválido");
  let valor = null;
  if (kmPorUnidad != null && String(kmPorUnidad).trim() !== "") {
    valor = Math.round(Number(String(kmPorUnidad).replace(",", ".")) * 100) / 100;
    if (!(valor > 0)) throw new Error("El consumo tiene que ser mayor a cero");
  }
  const { error } = await supabase
    .from("giras_transportes")
    .update({ km_por_unidad: valor })
    .eq("id", idNum);
  if (error) throw error;
  return valor;
}

function conTope(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const error = new Error("timeout");
      error.name = "AbortError";
      reject(error);
    }, ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

export function mensajeActualizacionPrecios(data, error) {
  if (data?.error) return String(data.error).slice(0, 180);
  const name = error?.name || "";
  const message = error?.message || "";
  const status = Number(error?.context?.status || error?.status);
  if (status === 404) {
    return "La función de precios no está disponible (404). Siguen los precios anteriores.";
  }
  if (name === "AbortError" || /abort|timed out|timeout/i.test(message)) {
    return "La actualización cortó por tiempo de espera. Siguen los precios anteriores.";
  }
  if (/cors|failed to fetch|networkerror|load failed/i.test(message)) {
    return "No se pudo contactar el servicio de precios (red o CORS). Siguen los precios anteriores.";
  }
  if (message) return `${String(message).slice(0, 140)} Siguen los precios anteriores.`;
  return "No se pudo actualizar. Siguen los precios anteriores.";
}

export function leerOverridesPrecios() {
  try {
    const raw = localStorage.getItem(PRECIOS_OVERRIDES_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function guardarOverridesPrecios(overrides) {
  try {
    localStorage.setItem(PRECIOS_OVERRIDES_KEY, JSON.stringify(overrides || {}));
  } catch {
    /* sigue en memoria */
  }
}

export async function leerFilaPrecios() {
  const { data, error } = await supabase
    .from("combustible_precios")
    .select(PRECIOS_SELECT)
    .eq("id", 1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function guardarAjustesManuales(ajustes) {
  const payload = ajustes && typeof ajustes === "object" ? ajustes : {};
  const { error } = await supabase
    .from("combustible_precios")
    .update({ ajustes_manuales: payload })
    .eq("id", 1);
  if (error) throw error;
  return payload;
}

function ajustesDeFila(fila) {
  return fila?.ajustes_manuales && typeof fila.ajustes_manuales === "object"
    ? { ...fila.ajustes_manuales }
    : {};
}

function precioAjuste(raw) {
  if (raw == null || String(raw).trim() === "") return null;
  const n = Number(String(raw).replace(",", "."));
  if (!Number.isFinite(n) || n <= 0) {
    throw new Error("El precio tiene que ser mayor a cero");
  }
  return Math.round(n * 10) / 10;
}

/** Guarda el catálogo nacional en ajustes_manuales.nacional. Null saca ese ajuste. */
export async function guardarPrecioNacional(fila, fuelKey, raw) {
  const value = precioAjuste(raw);
  const ajustes = ajustesDeFila(fila);
  const nacional = { ...(ajustes.nacional || {}) };
  if (value == null) delete nacional[fuelKey];
  else nacional[fuelKey] = value;
  ajustes.nacional = nacional;
  await guardarAjustesManuales(ajustes);
  return ajustes;
}

/**
 * Persiste los precios «en la ruta» de esta sesión.
 * Si el sugerido sale de ciudades que ya están en el jsonb, pisa esas ciudades.
 * Si no, pisa el catálogo nacional. Todo queda en ajustes_manuales.
 */
export async function guardarPreciosRuta(fila, stops, overrides) {
  const catalogo = aplicarAjustesManuales(fila) || PRECIOS_REFERENCIA;
  const ajustes = ajustesDeFila(fila);
  const nacional = { ...(ajustes.nacional || {}) };
  const ciudades = { ...(ajustes.ciudades || {}) };
  const oficiales = fila?.ciudades && typeof fila.ciudades === "object" ? fila.ciudades : {};

  for (const fuel of FUELS) {
    const raw = overrides?.[fuel.key];
    if (raw == null || raw === "") continue;
    const value = precioAjuste(raw);
    if (value == null) continue;
    const sugerido = precioSugerido(fuel.key, stops, catalogo);
    const claves = [];
    if (sugerido?.origen === "ciudades") {
      for (const stop of stops || []) {
        const key = ciudadKey(stop?.provincia, stop?.localidad);
        if (!key || key === "|") continue;
        if (oficiales[key] || ciudades[key] || catalogo.ciudades?.[key]) {
          if (!claves.includes(key)) claves.push(key);
        }
      }
    }
    if (claves.length) {
      for (const key of claves) {
        ciudades[key] = { ...(ciudades[key] || {}), [fuel.key]: value };
      }
    } else {
      nacional[fuel.key] = value;
    }
  }

  ajustes.nacional = nacional;
  if (Object.keys(ciudades).length) ajustes.ciudades = ciudades;
  await guardarAjustesManuales(ajustes);
  return ajustes;
}

export async function actualizarPreciosEnergia() {
  const { data, error } = await conTope(
    supabase.functions.invoke("precios-combustible", {
      body: {},
      region: "sa-east-1",
      timeout: 20000,
    }),
    22000,
  );
  if (error || !data?.ok) {
    let payload = data;
    if (!payload?.error && error?.context && typeof error.context.json === "function") {
      try {
        payload = await error.context.json();
      } catch {
        payload = data;
      }
    }
    const fail = new Error(mensajeActualizacionPrecios(payload, error));
    fail.cause = error;
    throw fail;
  }
  const row = await leerFilaPrecios();
  if (!row?.nacional) {
    throw new Error("No se pudo leer el resultado. Siguen los precios anteriores.");
  }
  return row;
}

export async function leerLocalidadesCombustible() {
  const { data, error } = await supabase
    .from("localidades")
    .select("id, localidad, provincias(nombre)");
  if (error) throw error;
  const porId = new Map();
  for (const row of data || []) {
    porId.set(Number(row.id), {
      localidad: row.localidad || "",
      provincia: row.provincias?.nombre || "",
    });
  }
  return porId;
}
