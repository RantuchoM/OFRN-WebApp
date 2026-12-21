/** Estimativo de ruta y combustible. No replica el motor de Ruta0. */

export const ROAD_FACTOR = 1.35;
export const FALLBACK_KMH = 75;
export const MIN_MUESTRAS_PROVINCIA = 5;

export const FUELS = [
  { key: "super", label: "Nafta súper (Nafta SUPER)", unidad: "L" },
  { key: "premium", label: "Nafta premium (INFINIA)", unidad: "L" },
  { key: "gasoil2", label: "Gasoil grado 2 (Diesel 500)", unidad: "L" },
  { key: "gasoil3", label: "Gasoil grado 3 (INFINIA Diesel)", unidad: "L" },
  { key: "gnc", label: "GNC (GNC)", unidad: "m³" },
];

/** Consumo de referencia, editable en la pantalla. km por litro o por m³. */
export const VEHICULOS = [
  {
    id: "auto_super",
    vehiculo: "Auto naftero",
    fuelKey: "super",
    kmPorUnidad: 10,
  },
  {
    id: "auto_premium",
    vehiculo: "Auto naftero",
    fuelKey: "premium",
    kmPorUnidad: 10,
  },
  {
    id: "auto_diesel",
    vehiculo: "Auto diesel",
    fuelKey: "gasoil2",
    kmPorUnidad: 14,
  },
  {
    id: "auto_diesel_p",
    vehiculo: "Auto diesel",
    fuelKey: "gasoil3",
    kmPorUnidad: 14,
  },
  {
    id: "combi",
    vehiculo: "Combi",
    fuelKey: "gasoil2",
    kmPorUnidad: 8,
  },
  {
    id: "micro",
    vehiculo: "Micro / bus",
    fuelKey: "gasoil2",
    kmPorUnidad: 3.2,
  },
  {
    id: "micro_p",
    vehiculo: "Micro / bus",
    fuelKey: "gasoil3",
    kmPorUnidad: 3.2,
  },
  {
    id: "gnc",
    vehiculo: "Auto GNC",
    fuelKey: "gnc",
    kmPorUnidad: 12,
  },
];

/**
 * Respaldo si `combustible_precios` no tiene fila. Promedios recortados del
 * archivo vigente al 16/12/2026, solo precios diurnos con vigencia desde el
 * 01/09/2026. La pantalla usa primero la fila compartida.
 */
export const PRECIOS_REFERENCIA = {
  origen: "referencia",
  actualizado: "2026-12-16",
  corte: "2026-09-01",
  fuente:
    "Secretaría de Energía, precios en surtidor (Res. 314/2016). Promedio recortado, horario diurno.",
  nacional: {
    super: { precio: 2231.6, n: 781 },
    premium: { precio: 2498.4, n: 754 },
    gasoil2: { precio: 2457.1, n: 770 },
    gasoil3: { precio: 2714, n: 771 },
    gnc: { precio: 866.8, n: 310 },
  },
  provincias: {
    "rio negro": {
      super: { precio: 1921.9, n: 8 },
      premium: { precio: 2237.1, n: 8 },
      gasoil2: { precio: 2427, n: 7 },
      gasoil3: { precio: 2778.6, n: 8 },
      gnc: { precio: 1283.3, n: 3 },
    },
    neuquen: {
      super: { precio: 1932.7, n: 3 },
      premium: { precio: 2255, n: 3 },
      gasoil2: { precio: 2479.3, n: 3 },
      gasoil3: { precio: 2877.7, n: 3 },
    },
  },
  ciudades: {
    "rio negro|viedma": {
      super: 1984.5,
      premium: 2330.5,
      gasoil2: 2441,
      gasoil3: 2807,
      gnc: 1070,
    },
    "rio negro|san carlos de bariloche": {
      super: 1959,
      premium: 2319,
      gasoil2: 2499,
      gasoil3: 2859,
    },
    "neuquen|neuquen": {
      super: 1949,
      premium: 2299,
      gasoil3: 2939,
    },
  },
};

const RUTA0_SLUG = {
  "san carlos de bariloche": "bariloche",
  "ciudad autonoma de buenos aires": "buenos-aires",
  "ciudad de buenos aires": "buenos-aires",
  caba: "buenos-aires",
  "ciudad de cordoba": "cordoba",
  "ciudad de mendoza": "mendoza",
};

export function normLugar(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function ciudadKey(provincia, localidad) {
  return `${normLugar(provincia)}|${normLugar(localidad)}`;
}

export function slugRuta0(nombre) {
  const norm = normLugar(nombre);
  if (RUTA0_SLUG[norm]) return RUTA0_SLUG[norm];
  return norm
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function ruta0Url(nombres) {
  const parts = (nombres || []).map(slugRuta0).filter(Boolean);
  if (parts.length < 2) return null;
  return `https://www.ruta0.com/ruta/argentina/${parts.join("-a-")}/`;
}

export function haversineKm(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function formatKm(km) {
  if (!Number.isFinite(km)) return "—";
  return `${Math.round(km).toLocaleString("es-AR")} km`;
}

export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "—";
  const totalMin = Math.round(seconds / 60);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h}:${String(m).padStart(2, "0")} h`;
}

export function formatArs(value, digits = 0) {
  if (!Number.isFinite(value)) return "—";
  return value.toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function formatCantidad(value, unidad) {
  if (!Number.isFinite(value)) return "—";
  const digits = value >= 100 ? 0 : 1;
  return `${value.toLocaleString("es-AR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })} ${unidad}`;
}

function promedio(values) {
  if (!values.length) return null;
  return values.reduce((sum, n) => sum + n, 0) / values.length;
}

/**
 * Precio sugerido para un combustible según las paradas.
 * Prioriza el promedio de las ciudades con dato reciente, después la
 * provincia si todas las paradas coinciden y hay muestras, después el país.
 */
export function precioSugerido(fuelKey, stops, catalog) {
  const data = catalog || PRECIOS_REFERENCIA;
  const lugares = (stops || []).filter((s) => s?.localidad);
  const deCiudades = [];
  for (const stop of lugares) {
    const key = ciudadKey(stop.provincia, stop.localidad);
    const precio = Number(data.ciudades?.[key]?.[fuelKey]);
    if (precio > 0) deCiudades.push(precio);
  }
  if (deCiudades.length) {
    return {
      precio: promedio(deCiudades),
      origen: "ciudades",
    };
  }

  const provincias = [
    ...new Set(lugares.map((s) => normLugar(s.provincia)).filter(Boolean)),
  ];
  if (provincias.length === 1) {
    const row = data.provincias?.[provincias[0]]?.[fuelKey];
    if (row && Number(row.n) >= MIN_MUESTRAS_PROVINCIA && Number(row.precio) > 0) {
      return { precio: Number(row.precio), origen: "provincia" };
    }
  }

  const nacional = data.nacional?.[fuelKey];
  if (nacional && Number(nacional.precio) > 0) {
    return { precio: Number(nacional.precio), origen: "nacional" };
  }
  return null;
}

export function costoViaje(km, kmPorUnidad, precioPorUnidad) {
  if (!Number.isFinite(km) || km <= 0) return null;
  if (!Number.isFinite(kmPorUnidad) || kmPorUnidad <= 0) return null;
  const cantidad = km / kmPorUnidad;
  const total =
    Number.isFinite(precioPorUnidad) && precioPorUnidad > 0
      ? cantidad * precioPorUnidad
      : null;
  return { cantidad, total };
}

/**
 * El catálogo oficial vive en `combustible_precios`. Los números que Gestión
 * corrigió quedan en `ajustes_manuales`: `nacional` pisa el promedio del país
 * y `ciudades` pisa el precio de esa ciudad. La cascada no cambia.
 */
export function aplicarAjustesManuales(row) {
  if (!row || typeof row !== "object" || !row.nacional) return null;
  const ajustes =
    row.ajustes_manuales && typeof row.ajustes_manuales === "object"
      ? row.ajustes_manuales
      : {};
  const nacional = { ...row.nacional };
  for (const [key, raw] of Object.entries(ajustes.nacional || {})) {
    const precio = Number(raw);
    if (!(precio > 0)) continue;
    const prev = nacional[key] && typeof nacional[key] === "object" ? nacional[key] : {};
    nacional[key] = { ...prev, precio };
  }
  const ciudades = { ...(row.ciudades && typeof row.ciudades === "object" ? row.ciudades : {}) };
  for (const [ciudad, fuels] of Object.entries(ajustes.ciudades || {})) {
    if (!fuels || typeof fuels !== "object") continue;
    const prev =
      ciudades[ciudad] && typeof ciudades[ciudad] === "object" ? { ...ciudades[ciudad] } : {};
    for (const [fuelKey, raw] of Object.entries(fuels)) {
      const precio = Number(raw);
      if (precio > 0) prev[fuelKey] = precio;
    }
    ciudades[ciudad] = prev;
  }
  return { ...row, nacional, ciudades };
}

/** Precio de un combustible: el override de esta sesión gana; si no, la cascada. */
export function precioConOverride(fuelKey, stops, catalogo, overrides) {
  const manual = Number(overrides?.[fuelKey]);
  if (manual > 0) return { precio: manual, manual: true, origen: null };
  const sugerido = precioSugerido(fuelKey, stops, catalogo || PRECIOS_REFERENCIA);
  return sugerido
    ? {
        precio: Math.round(sugerido.precio * 10) / 10,
        manual: false,
        origen: sugerido.origen,
      }
    : { precio: null, manual: false, origen: null };
}

/** Tipo de combustible del catálogo, o null si no está cargado o no es una clave conocida. */
export function tipoCombustibleValido(value) {
  const key = String(value || "").trim();
  return FUELS.some((item) => item.key === key) ? key : null;
}

/** Consumo positivo (km por litro o por m³). Null si está vacío o no sirve. */
export function consumoPositivo(value) {
  const n = Number(String(value ?? "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Vista interna: km por litro o por m³. Es lo que se guarda. */
export const CONSUMO_VISTA_KM = "km";
/** Vista de edición: litros o m³ cada 100 km. Solo cambia cómo se ve y se edita. */
export const CONSUMO_VISTA_100 = "por100";
export const CONSUMO_UNIDAD_STORAGE_KEY = "ofrn-consumo-unidad-vista";
const CONSUMO_UNIDAD_EVENT = "ofrn-consumo-unidad";

export function unidadCombustibleDeTipo(tipo) {
  return String(tipo || "").trim() === "gnc" ? "m³" : "L";
}

export function etiquetaConsumoVista(vista, unidadCombustible = "L") {
  const u = unidadCombustible || "L";
  if (vista === CONSUMO_VISTA_100) return `${u}/100 km`;
  return `km/${u}`;
}

export function leerConsumoUnidadVista() {
  try {
    const raw = localStorage.getItem(CONSUMO_UNIDAD_STORAGE_KEY);
    return raw === CONSUMO_VISTA_100 ? CONSUMO_VISTA_100 : CONSUMO_VISTA_KM;
  } catch {
    return CONSUMO_VISTA_KM;
  }
}

export function guardarConsumoUnidadVista(vista) {
  const next = vista === CONSUMO_VISTA_100 ? CONSUMO_VISTA_100 : CONSUMO_VISTA_KM;
  try {
    localStorage.setItem(CONSUMO_UNIDAD_STORAGE_KEY, next);
  } catch {
    /* ignore quota */
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CONSUMO_UNIDAD_EVENT, { detail: next }));
  }
  return next;
}

export function escucharConsumoUnidadVista(onChange) {
  if (typeof window === "undefined") return () => {};
  const sync = (event) => {
    if (event?.type === "storage" && event.key && event.key !== CONSUMO_UNIDAD_STORAGE_KEY) {
      return;
    }
    onChange(leerConsumoUnidadVista());
  };
  window.addEventListener("storage", sync);
  window.addEventListener(CONSUMO_UNIDAD_EVENT, sync);
  return () => {
    window.removeEventListener("storage", sync);
    window.removeEventListener(CONSUMO_UNIDAD_EVENT, sync);
  };
}

function parseNumeroConsumo(value) {
  if (value == null || String(value).trim() === "") return null;
  const n = Number(String(value).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function mismoNumeroConsumo(a, b) {
  const na = parseNumeroConsumo(a);
  const nb = parseNumeroConsumo(b);
  if (na == null || nb == null) return false;
  return Math.abs(na - nb) < 1e-9;
}

/** Redondeo de vista: hasta 2 decimales. No se usa para persistir. */
export function redondearConsumoVista(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.round(n * 100) / 100;
}

/**
 * L/100 km = 100 / (km/L). Null si el valor está vacío.
 * Si es 0, no divide y devuelve 0.
 */
export function kmPorUnidadAConsumo100(kmPorUnidad) {
  if (kmPorUnidad == null || String(kmPorUnidad).trim() === "") return null;
  const n = parseNumeroConsumo(kmPorUnidad);
  if (n == null) return null;
  if (n === 0) return 0;
  return 100 / n;
}

/**
 * km/L = 100 / (L/100 km). Null si el valor está vacío.
 * Si es 0, no divide y devuelve 0.
 */
export function consumo100AKmPorUnidad(por100) {
  if (por100 == null || String(por100).trim() === "") return null;
  const n = parseNumeroConsumo(por100);
  if (n == null) return null;
  if (n === 0) return 0;
  return 100 / n;
}

/** Texto del input: km/L tal cual, o L/100 km redondeado a 2 decimales. */
export function textoConsumoVista(kmPorUnidad, vista) {
  if (kmPorUnidad == null || String(kmPorUnidad).trim() === "") return "";
  if (vista !== CONSUMO_VISTA_100) return String(kmPorUnidad);
  const convertido = kmPorUnidadAConsumo100(kmPorUnidad);
  if (convertido == null) return "";
  const redondeado = redondearConsumoVista(convertido);
  return redondeado == null ? "" : String(redondeado);
}

/**
 * Pasa lo tipeado en la vista actual a km por unidad.
 * Si el texto coincide con la vista redondeada del km guardado, devuelve ese km
 * para no perder precisión al ir y volver (8 ↔ 12,5).
 */
export function kmPorUnidadDesdeVista(valorVista, vista, kmGuardado) {
  if (valorVista == null || String(valorVista).trim() === "") return null;
  if (vista !== CONSUMO_VISTA_100) return parseNumeroConsumo(valorVista);
  const mostrado = textoConsumoVista(kmGuardado, vista);
  if (mostrado !== "" && mismoNumeroConsumo(valorVista, mostrado)) {
    return parseNumeroConsumo(kmGuardado);
  }
  return consumo100AKmPorUnidad(valorVista);
}

/**
 * Consumo propio de un transporte de gira: el override de la gira gana;
 * si está vacío, el del vehículo de catálogo. Null = caer al perfil compartido.
 */
export function consumoPropioTransporte(kmGira, kmCatalogo) {
  return consumoPositivo(kmGira) ?? consumoPositivo(kmCatalogo);
}

/** Perfil de consumo del catálogo de vehículos. Null = no se estima por ruta (avión). */
export function perfilCombustibleDeVehiculo(nombre, icon) {
  const blob = normLugar(nombre);
  const ic = String(icon || "");
  if (ic === "IconPlane" || /\bavion\b|\baereo\b/.test(blob)) return null;
  if (blob.includes("gnc")) return VEHICULOS.find((v) => v.id === "gnc") || null;
  if (
    /(combi|traffic|sprinter|van|master|camioneta|pickup)/.test(blob) ||
    ic === "IconVan"
  ) {
    return VEHICULOS.find((v) => v.id === "combi") || null;
  }
  if (/(diesel)/.test(blob) && !/(micro|bus|omnibus)/.test(blob)) {
    return VEHICULOS.find((v) => v.id === "auto_diesel") || null;
  }
  if (blob.includes("premium") && !/(micro|bus)/.test(blob)) {
    return VEHICULOS.find((v) => v.id === "auto_premium") || null;
  }
  if (/(auto|particular|remis|taxi)/.test(blob) || ic === "IconCar") {
    return VEHICULOS.find((v) => v.id === "auto_super") || null;
  }
  return VEHICULOS.find((v) => v.id === "micro") || null;
}

/**
 * Perfil de un vehículo de catálogo. Si `tipoCatalogo` está cargado, ese tipo
 * es el combustible de arranque; el consumo de respaldo sigue siendo el del
 * perfil compartido cuando el catálogo no tiene km_por_unidad.
 */
export function perfilCombustibleDeCatalogo(nombre, icon, tipoCatalogo) {
  const inferido = perfilCombustibleDeVehiculo(nombre, icon);
  if (!inferido) return null;
  const tipo = tipoCombustibleValido(tipoCatalogo);
  if (!tipo || tipo === inferido.fuelKey) return inferido;
  return (
    VEHICULOS.find((item) => item.vehiculo === inferido.vehiculo && item.fuelKey === tipo) ||
    VEHICULOS.find((item) => item.fuelKey === tipo) || { ...inferido, fuelKey: tipo }
  );
}

/** Paradas del vehículo en orden de viaje, sin repetir la misma localidad seguida. */
export function paradasCombustibleDeEventos(eventos, porId) {
  const sorted = [...(eventos || [])].filter((evt) => evt && evt.is_deleted !== true);
  sorted.sort((a, b) =>
    `${a.fecha || ""}${a.hora_inicio || a.hora || ""}`.localeCompare(
      `${b.fecha || ""}${b.hora_inicio || b.hora || ""}`,
    ),
  );
  const stops = [];
  for (const evt of sorted) {
    const id = Number(evt.locaciones?.id_localidad ?? evt.locaciones?.localidades?.id);
    if (!Number.isInteger(id)) continue;
    if (stops.length && Number(stops[stops.length - 1].id) === id) continue;
    const extra = porId?.get(id) || porId?.get(String(id));
    const loc = evt.locaciones?.localidades;
    stops.push({
      id,
      localidad: loc?.localidad || extra?.localidad || "",
      provincia: loc?.provincias?.nombre || extra?.provincia || "",
    });
  }
  return stops;
}

/**
 * Km que entra a `costoViaje`: el de la ruta ya redondeado, más los internos.
 * Un solo monto: el del recorrido cargado. Si ya vuelve al origen, ese km
 * es el circuito. Si no, es el de las paradas. No se multiplica por 2.
 */
export function armarCostoCombustible({ kmRuta, kmInternos, kmPorUnidad, precio }) {
  const base = Math.round(Number(kmRuta));
  if (!Number.isFinite(base) || base < 0) return null;
  const extraRaw = Number(kmInternos);
  const extra = Number.isFinite(extraRaw) && extraRaw > 0 ? extraRaw : 0;
  const km = base + extra;
  if (!(km > 0)) return null;
  const costo = costoViaje(km, Number(kmPorUnidad), Number(precio));
  const total = costo?.total != null ? Math.round(costo.total) : null;
  return { kmRuta: base, kmInternos: extra, km, costo, total };
}

/** La primera y la última parada son la misma localidad: el km guardado ya es el circuito. */
export function recorridoEsCircuito(stops) {
  if (!stops || stops.length < 3) return false;
  const idA = Number(stops[0]?.id);
  const idB = Number(stops[stops.length - 1]?.id);
  if (Number.isInteger(idA) && idA === idB) return true;
  const nombre = (stop) => String(stop?.localidad || "").trim().toLowerCase();
  const a = nombre(stops[0]);
  const b = nombre(stops[stops.length - 1]);
  return a.length > 0 && a === b;
}
