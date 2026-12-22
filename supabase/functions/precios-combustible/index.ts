import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-region",
};

const JSON_HEADERS = {
  ...corsHeaders,
  "Content-Type": "application/json",
};

const PACKAGE_URL =
  "https://datos.energia.gob.ar/api/3/action/package_show?id=precios-en-surtidor";
const FALLBACK_CSV =
  "https://datos.energia.gob.ar/dataset/ae44cdea-0226-4a9d-8821-b32e719de6af/resource/3805dd67-4b26-456f-8d9f-261ccd37bb4a/download/precios_en_surtidor_resolucion_3142016_237.csv";

const VIGENCIA_DIAS = 120;
const BUDGET_MS = 18000;
const HEAD_MS = 7000;
const MAX_CSV_BYTES = 30_000_000;
const UA = { "User-Agent": "OFRN-WebApp/1.0 (precios-combustible)" };
const SIGUEN = "Siguen los precios anteriores.";

const FUENTE =
  "Secretaría de Energía, precios en surtidor (Res. 314/2016). Promedio recortado, horario diurno, vigencia reciente.";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function norm(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function fuelKey(producto: string) {
  const p = norm(producto);
  if (p.includes("gnc")) return "gnc";
  if (p.includes("grado 3")) return "gasoil3";
  if (p.includes("grado 2")) return "gasoil2";
  if (p.includes("premium")) return "premium";
  if (p.includes("super") || p.includes("nafta")) return "super";
  return null;
}

function trimmedMean(values: number[]) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const cut = Math.floor(sorted.length * 0.1);
  const mid = sorted.slice(cut, sorted.length - cut || undefined);
  const use = mid.length ? mid : sorted;
  const avg = use.reduce((sum, n) => sum + n, 0) / use.length;
  return Math.round(avg * 10) / 10;
}

function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let i = 0;
  const n = text.length;

  const pushField = (value: string) => {
    row.push(value);
  };

  while (i < n) {
    if (text[i] === '"') {
      i++;
      let value = "";
      while (i < n) {
        const q = text.indexOf('"', i);
        if (q < 0) {
          value += text.slice(i);
          i = n;
          break;
        }
        value += text.slice(i, q);
        if (text[q + 1] === '"') {
          value += '"';
          i = q + 2;
          continue;
        }
        i = q + 1;
        break;
      }
      pushField(value);
    } else {
      let end = i;
      while (end < n && text[end] !== "," && text[end] !== "\n" && text[end] !== "\r") end++;
      pushField(text.slice(i, end));
      i = end;
    }

    if (text[i] === ",") {
      i++;
      continue;
    }
    if (text[i] === "\r") i++;
    if (text[i] === "\n" || i >= n) {
      if (text[i] === "\n") i++;
      if (row.length > 1 || row[0]) rows.push(row);
      row = [];
    }
  }
  if (row.length) rows.push(row);
  return rows;
}

function shiftDays(isoDate: string, days: number) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

type Sample = {
  key: string;
  precio: number;
  prov: string;
  loc: string;
  fecha: string;
};

function aggregate(rows: string[][]) {
  const header = rows[0] || [];
  const iProd = header.indexOf("producto");
  const iHor = header.indexOf("tipohorario");
  const iPrecio = header.indexOf("precio");
  const iProv = header.indexOf("provincia");
  const iLoc = header.indexOf("localidad");
  const iFecha = header.indexOf("fecha_vigencia");
  if (iProd < 0 || iPrecio < 0) return null;

  const samples: Sample[] = [];
  let maxFecha = "";
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (iHor >= 0 && r[iHor] !== "Diurno") continue;
    const key = fuelKey(r[iProd] || "");
    if (!key) continue;
    const precio = Number(r[iPrecio]);
    if (!Number.isFinite(precio) || precio <= 0) continue;
    const fecha = (r[iFecha] || "").slice(0, 10);
    if (fecha > maxFecha) maxFecha = fecha;
    samples.push({
      key,
      precio,
      prov: norm(r[iProv] || ""),
      loc: norm(r[iLoc] || ""),
      fecha,
    });
  }

  const corte = maxFecha ? shiftDays(maxFecha, -VIGENCIA_DIAS) : "";
  const recientes = corte ? samples.filter((s) => s.fecha >= corte) : samples;

  const nacional: Record<string, number[]> = {};
  const provincias: Record<string, Record<string, number[]>> = {};
  const ciudades: Record<string, Record<string, number[]>> = {};

  for (const sample of recientes) {
    (nacional[sample.key] ||= []).push(sample.precio);
    if (sample.prov) {
      (provincias[sample.prov] ||= {});
      (provincias[sample.prov][sample.key] ||= []).push(sample.precio);
    }
    if (sample.prov && sample.loc) {
      const ck = `${sample.prov}|${sample.loc}`;
      (ciudades[ck] ||= {});
      (ciudades[ck][sample.key] ||= []).push(sample.precio);
    }
  }

  const packBag = (bag: Record<string, number[]>) => {
    const out: Record<string, { precio: number; n: number }> = {};
    for (const [key, values] of Object.entries(bag)) {
      const precio = trimmedMean(values);
      if (precio == null) continue;
      out[key] = { precio, n: values.length };
    }
    return out;
  };

  const ciudadesOut: Record<string, Record<string, number>> = {};
  for (const [ck, bag] of Object.entries(ciudades)) {
    const packed = packBag(bag);
    const flat: Record<string, number> = {};
    for (const [key, row] of Object.entries(packed)) flat[key] = row.precio;
    if (Object.keys(flat).length) ciudadesOut[ck] = flat;
  }

  const provinciasOut: Record<string, Record<string, { precio: number; n: number }>> = {};
  for (const [prov, bag] of Object.entries(provincias)) {
    provinciasOut[prov] = packBag(bag);
  }

  return {
    corte: corte || null,
    maxFecha: maxFecha || null,
    nacional: packBag(nacional),
    provincias: provinciasOut,
    ciudades: ciudadesOut,
  };
}

function isTimeout(error: unknown) {
  return error instanceof Error &&
    (error.name === "TimeoutError" || error.name === "AbortError");
}

async function resolveCsvUrl(leftMs: number) {
  if (leftMs < 1500) return FALLBACK_CSV;
  try {
    const meta = await fetch(PACKAGE_URL, {
      headers: UA,
      signal: AbortSignal.timeout(Math.min(4000, leftMs)),
    });
    if (!meta.ok) return FALLBACK_CSV;
    const data = await meta.json();
    const resources = data?.result?.resources;
    if (!Array.isArray(resources)) return FALLBACK_CSV;
    const hit = resources.find((resource) => {
      const url = String(resource?.url || "");
      return /precios_en_surtidor/i.test(url) && !/historico/i.test(url);
    });
    return hit?.url ? String(hit.url) : FALLBACK_CSV;
  } catch {
    return FALLBACK_CSV;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const started = Date.now();
  const leftMs = () => BUDGET_MS - (Date.now() - started);
  const fail = (error: string, causa: string) => json({ ok: false, error, causa });

  try {
    let csvUrl = FALLBACK_CSV;
    let head: Response | null = null;
    try {
      head = await fetch(csvUrl, {
        method: "HEAD",
        headers: UA,
        signal: AbortSignal.timeout(Math.min(HEAD_MS, Math.max(1000, leftMs()))),
      });
    } catch (error) {
      if (isTimeout(error)) {
        console.error("precios-combustible head timeout", Date.now() - started);
        return fail(
          `Energía no completó la conexión a tiempo. ${SIGUEN}`,
          "timeout-conexion",
        );
      }
      console.error("precios-combustible head:", error);
      return fail(`No se pudo conectar con Energía. ${SIGUEN}`, "conexion");
    }

    if (head.status === 404) {
      csvUrl = await resolveCsvUrl(leftMs());
      if (csvUrl !== FALLBACK_CSV) {
        try {
          head = await fetch(csvUrl, {
            method: "HEAD",
            headers: UA,
            signal: AbortSignal.timeout(Math.min(HEAD_MS, Math.max(1000, leftMs()))),
          });
        } catch (error) {
          if (isTimeout(error)) {
            return fail(
              `Energía no completó la conexión a tiempo. ${SIGUEN}`,
              "timeout-conexion",
            );
          }
          return fail(`No se pudo conectar con Energía. ${SIGUEN}`, "conexion");
        }
      }
    }

    if (head.status === 404) {
      return fail(`El archivo de Energía respondió 404. ${SIGUEN}`, "http-404");
    }
    if (!head.ok && head.status !== 405 && head.status !== 501) {
      return fail(
        `El archivo de Energía respondió ${head.status}. ${SIGUEN}`,
        `http-${head.status}`,
      );
    }

    const bytesHead = Number(head.headers.get("content-length"));
    if (Number.isFinite(bytesHead) && bytesHead > MAX_CSV_BYTES) {
      return fail(`El archivo de Energía es demasiado grande. ${SIGUEN}`, "archivo-grande");
    }

    if (leftMs() < 1000) {
      return fail(`Energía no terminó de enviar el archivo a tiempo. ${SIGUEN}`, "timeout-descarga");
    }

    let res: Response;
    try {
      res = await fetch(csvUrl, {
        headers: UA,
        signal: AbortSignal.timeout(leftMs()),
      });
    } catch (error) {
      if (isTimeout(error)) {
        console.error("precios-combustible csv timeout", Date.now() - started);
        return fail(
          `Energía no terminó de enviar el archivo a tiempo. ${SIGUEN}`,
          "timeout-descarga",
        );
      }
      console.error("precios-combustible csv:", error);
      return fail(`No se pudo bajar el archivo de Energía. ${SIGUEN}`, "descarga");
    }

    if (!res.ok) {
      return fail(
        `El archivo de Energía respondió ${res.status}. ${SIGUEN}`,
        `http-${res.status}`,
      );
    }
    const bytes = Number(res.headers.get("content-length"));
    if (Number.isFinite(bytes) && bytes > MAX_CSV_BYTES) {
      return fail(`El archivo de Energía es demasiado grande. ${SIGUEN}`, "archivo-grande");
    }

    const actualizadoHeader = res.headers.get("last-modified") ||
      head.headers.get("last-modified");
    let text = "";
    try {
      text = await res.text();
    } catch (error) {
      if (isTimeout(error)) {
        return fail(
          `Energía no terminó de enviar el archivo a tiempo. ${SIGUEN}`,
          "timeout-descarga",
        );
      }
      return fail(`No se pudo leer el archivo de Energía. ${SIGUEN}`, "lectura");
    }

    let agregado;
    try {
      agregado = aggregate(parseCsv(text));
    } catch (error) {
      console.error("precios-combustible parse:", error);
      return fail(`No se pudo interpretar el CSV de Energía. ${SIGUEN}`, "parseo");
    }
    if (!agregado || !Object.keys(agregado.nacional).length || !agregado.corte) {
      return fail(`El archivo de Energía no traía precios diurnos. ${SIGUEN}`, "parseo");
    }

    let actualizado = agregado.maxFecha ? `${agregado.maxFecha}T00:00:00.000Z` : new Date().toISOString();
    if (actualizadoHeader) {
      const parsed = new Date(actualizadoHeader);
      if (!Number.isNaN(parsed.getTime())) actualizado = parsed.toISOString();
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) {
      return fail(`No se pudo guardar. ${SIGUEN}`, "guardar");
    }

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error } = await admin.from("combustible_precios").upsert(
      {
        id: 1,
        actualizado,
        corte: agregado.corte,
        fuente: FUENTE,
        nacional: agregado.nacional,
        provincias: agregado.provincias,
        ciudades: agregado.ciudades,
        updated_at: new Date().toISOString(),
        // ajustes_manuales queda afuera a propósito: Gestión lo corrige a mano
        // y este refresco no tiene que pisarlo.
      },
      { onConflict: "id" },
    );
    if (error) {
      console.error("precios-combustible upsert", error.message);
      return fail(`No se pudo guardar. ${SIGUEN}`, "guardar");
    }

    return json({
      ok: true,
      actualizado,
      corte: agregado.corte,
      nacional: agregado.nacional,
    });
  } catch (error) {
    if (isTimeout(error)) {
      return fail(`Energía no respondió a tiempo. ${SIGUEN}`, "timeout");
    }
    console.error("precios-combustible:", error);
    return fail(`No se pudo actualizar. ${SIGUEN}`, "error");
  }
});
