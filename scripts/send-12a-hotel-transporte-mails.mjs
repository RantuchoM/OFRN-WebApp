/**
 * Envía mails individuales de alojamiento + transporte (12a / gira 17)
 * solo a rol efectivo musico (sin fila o rol vacío → musico; excluye prod/staff/etc.).
 *
 * Uso:
 *   node scripts/send-12a-hotel-transporte-mails.mjs --dry-run
 *   node scripts/send-12a-hotel-transporte-mails.mjs
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DRY = process.argv.includes("--dry-run");
const PROJECT_REF = "muxrbuivopnawnxlcjxq";
const FN_URL = `https://${PROJECT_REF}.supabase.co/functions/v1/mails_produccion`;
const GIRA = "Del Silencio al Horizonte";
const ASUNTO = "Tu alojamiento y transporte | Del Silencio al Horizonte (12a)";

const LD_PATENTE = {
  100: "LKG824",
  101: "Charter 1",
  264: "AB808YX",
  265: "KQ0628",
  277: "PFU469",
  281: "Medios propios",
  282: "PIG508",
};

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

const LKG_HOTELS = new Set([50, 48, 46, 52, 44]);
const ARAUCANOS = 45;
const YAPEYU = 44;
const AUTOSTOP = 8;
const ORIGENES = 53;
const SIN_INTERNO = "No lleva";

function normalizePlate(v) {
  return String(v || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "")
    .toUpperCase();
}

function internoCharter(row) {
  const hid = Number(row.id_hotel);
  if (hid === AUTOSTOP || hid === ORIGENES) return SIN_INTERNO;
  if (hid === ARAUCANOS) return "KQ0628";
  if (hid === YAPEYU && Number(row.id_localidad) === 57) return "KQ0628";
  if (hid === YAPEYU) return "LKG824";
  if (LKG_HOTELS.has(hid)) return "LKG824";
  return SIN_INTERNO;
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

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function firstName(nombre) {
  const t = String(nombre || "").trim();
  if (!t) return "";
  return t.split(/\s+/)[0];
}

function buildTransportHtml(interno, ld) {
  if (interno === SIN_INTERNO) {
    return `
      <div class="row"><span class="k">Interno (entre hoteles)</span>No lleva</div>
      <div class="row"><span class="k">Larga distancia</span><span class="plate">${esc(ld)}</span></div>
    `;
  }
  const same = normalizePlate(interno) === normalizePlate(ld);
  if (same) {
    return `
      <div class="row">
        <span class="k">Larga distancia e interno</span>
        <span class="same">Mismo vehículo · ${esc(interno)}</span>
      </div>
    `;
  }
  return `
    <div class="row"><span class="k">Larga distancia</span><span class="plate">${esc(ld)}</span></div>
    <div class="row"><span class="k">Interno (entre hoteles)</span><span class="plate">${esc(interno)}</span></div>
    <div class="note">Son vehículos distintos: usá cada patente según el tramo.</div>
  `;
}

function buildHtml(row, interno, ld) {
  const saludo = firstName(row.nombre) || row.nombre || "";
  const dir = [row.direccion, "Villa Regina"].filter(Boolean).join(", ");
  const mapRow = row.link_mapa
    ? `<div class="row"><span class="k">Mapa</span><a href="${esc(row.link_mapa)}" target="_blank" rel="noopener">Abrir ubicación</a></div>`
    : "";
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <style>
    body { margin:0; font-family: Georgia, "Times New Roman", serif; font-size:16px; line-height:1.55; color:#1f2937; }
    p { margin:0 0 14px; }
    .card { border:1px solid #dbe3f0; border-radius:10px; overflow:hidden; margin:18px 0 20px; }
    .card h3 { margin:0; padding:10px 14px; font-family:"Segoe UI",system-ui,sans-serif; font-size:12px; letter-spacing:.04em; text-transform:uppercase; background:#eef2ff; color:#312e81; }
    .row { padding:10px 14px; border-top:1px solid #eef2f7; font-family:"Segoe UI",system-ui,sans-serif; font-size:14.5px; }
    .k { color:#64748b; font-size:12px; display:block; margin-bottom:2px; }
    .same { background:#ecfdf5; color:#166534; font-weight:700; font-family:"Segoe UI",system-ui,sans-serif; display:inline-block; padding:4px 10px; border-radius:999px; font-size:13px; }
    .plate { font-family:"Segoe UI",system-ui,sans-serif; font-weight:700; letter-spacing:.04em; }
    .note { padding:8px 14px 12px; font-family:"Segoe UI",system-ui,sans-serif; font-size:13px; color:#64748b; border-top:1px dashed #e2e8f0; }
    a { color:#3730a3; }
    .sign { margin-top:22px; font-family:"Segoe UI",system-ui,sans-serif; font-size:14px; color:#334155; }
  </style>
</head>
<body>
  <p>Hola ${esc(saludo)},</p>
  <p>
    Te escribo para confirmar tu alojamiento y transporte en la gira
    <strong>${esc(GIRA)}</strong> (Sinf 15/26 · 12a),
    del <strong>jueves 3 al sábado 5 de diciembre</strong> en Villa Regina.
  </p>
  <div class="card">
    <h3>Alojamiento</h3>
    <div class="row"><span class="k">Hotel / departamento</span>${esc(row.hotel)}</div>
    <div class="row"><span class="k">Dirección</span>${esc(dir)}</div>
    ${mapRow}
  </div>
  <div class="card">
    <h3>Transporte</h3>
    ${buildTransportHtml(interno, ld)}
  </div>
  <p>¡Buen viaje!</p>
  <div class="sign">Filarmónica SCRN<br />Producción · Giras</div>
</body>
</html>`;
}

function getServiceKey() {
  const keysOut = spawnSync(
    "npx",
    ["supabase", "projects", "api-keys", "--project-ref", PROJECT_REF],
    { encoding: "utf8", shell: true },
  );
  const serviceMatch = keysOut.stdout.match(
    /service_role\s*\|\s*(eyJ[A-Za-z0-9._-]+)/,
  );
  if (!serviceMatch) {
    throw new Error("No service_role key found");
  }
  return serviceMatch[1];
}

async function fetchRecipients() {
  const sql = `WITH rooming AS (
  SELECT DISTINCT ON (u.id)
    u.id AS id_integrante,
    ph.id_hotel,
    h.nombre AS hotel,
    COALESCE(NULLIF(trim(h.direccion),''), '') AS direccion,
    h.link_mapa
  FROM programas_hospedajes ph
  JOIN hoteles h ON h.id = ph.id_hotel
  JOIN hospedaje_habitaciones hh ON hh.id_hospedaje = ph.id
  CROSS JOIN LATERAL unnest(COALESCE(hh.id_integrantes_asignados, ARRAY[]::bigint[])) AS u(id)
  WHERE ph.id_programa = 17
  ORDER BY u.id, ph.id_hotel
)
SELECT
  i.id,
  i.apellido,
  i.nombre,
  i.id_localidad,
  loc.localidad AS residencia,
  COALESCE(NULLIF(trim(i.mail),''), NULLIF(trim(i.email_google),'')) AS mail,
  COALESCE(NULLIF(lower(trim(gi.rol)), ''), 'musico') AS rol_efectivo,
  r.id_hotel,
  r.hotel,
  r.direccion,
  r.link_mapa
FROM rooming r
JOIN integrantes i ON i.id = r.id_integrante
LEFT JOIN localidades loc ON loc.id = i.id_localidad
LEFT JOIN giras_integrantes gi ON gi.id_gira = 17 AND gi.id_integrante = i.id
WHERE COALESCE(i.es_simulacion, false) = false
  AND COALESCE(gi.estado, 'confirmado') NOT IN ('ausente','baja')
  AND COALESCE(NULLIF(lower(trim(gi.rol)), ''), 'musico') IN ('musico','músico')
  AND COALESCE(NULLIF(trim(i.mail),''), NULLIF(trim(i.email_google),'')) IS NOT NULL
ORDER BY i.apellido, i.nombre;
`;
  const tmpSql = path.resolve(__dirname, "../.tmp_12a_mail_recipients.sql");
  fs.writeFileSync(tmpSql, sql, "utf8");
  try {
    const q = spawnSync(
      "npx",
      ["supabase", "db", "query", "--linked", "-o", "json", "-f", tmpSql],
      { encoding: "utf8", shell: true, maxBuffer: 20 * 1024 * 1024 },
    );
    if (q.status !== 0) {
      throw new Error(`db query failed: ${q.stderr || q.stdout}`);
    }
    const text = String(q.stdout || "").trim();
    const start = text.indexOf("[");
    const end = text.lastIndexOf("]");
    if (start < 0 || end < start) {
      throw new Error(`Unexpected db query output: ${text.slice(0, 400)}`);
    }
    return JSON.parse(text.slice(start, end + 1));
  } finally {
    try {
      fs.unlinkSync(tmpSql);
    } catch {
      /* ignore */
    }
  }
}

async function sendOne(serviceKey, row) {
  const interno = internoCharter(row);
  const ld = largaDistancia(row);
  const html = buildHtml(row, interno, ld);
  const body = {
    action: "enviar_mail",
    templateId: "html_libre",
    email: row.mail,
    nombre: firstName(row.nombre) || row.nombre,
    gira: GIRA,
    detalle: {
      asunto: ASUNTO,
      html,
    },
  };
  const res = await fetch(FN_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  if (!res.ok || json?.success !== true) {
    throw new Error(`HTTP ${res.status} ${JSON.stringify(json)}`);
  }
  return { ...json, interno, ld };
}

const serviceKey = getServiceKey();
const recipients = await fetchRecipients();
console.log(`Destinatarios músico: ${recipients.length}${DRY ? " (dry-run)" : ""}`);

const logPath = path.resolve(__dirname, "../exports/12a-mail-send-log.jsonl");
fs.writeFileSync(logPath, "", "utf8");

let ok = 0;
let fail = 0;
for (const row of recipients) {
  const interno = internoCharter(row);
  const ld = largaDistancia(row);
  const label = `${row.apellido}, ${row.nombre} <${row.mail}> · ${interno}/${ld}`;
  if (DRY) {
    console.log(`DRY  ${label}`);
    fs.appendFileSync(
      logPath,
      JSON.stringify({ dry: true, id: row.id, mail: row.mail, interno, ld }) + "\n",
    );
    ok += 1;
    continue;
  }
  try {
    const out = await sendOne(serviceKey, row);
    console.log(`OK   ${label} · ${out.id || ""}`);
    fs.appendFileSync(
      logPath,
      JSON.stringify({
        ok: true,
        id: row.id,
        mail: row.mail,
        interno,
        ld,
        messageId: out.id,
      }) + "\n",
    );
    ok += 1;
    // small pacing to avoid Gmail throttle
    await new Promise((r) => setTimeout(r, 400));
  } catch (e) {
    fail += 1;
    console.error(`FAIL ${label} · ${e.message}`);
    fs.appendFileSync(
      logPath,
      JSON.stringify({
        ok: false,
        id: row.id,
        mail: row.mail,
        error: String(e.message || e),
      }) + "\n",
    );
  }
}

console.log(`Listo: ok=${ok} fail=${fail} log=${logPath}`);
if (fail > 0) process.exit(1);
