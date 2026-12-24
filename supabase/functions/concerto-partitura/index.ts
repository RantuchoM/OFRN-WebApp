// Revisa el enlace de partitura de la inscripción a Concerto.
// Drive: la cuenta OAuth del Archivo (ofrn.archivo) tiene que poder abrirlo.
// IMSLP: lee la ficha y devuelve las versiones de score y de partes.
// solicitar_acceso: la Drive API no crea access proposals, así que el pedido es un mail
// desde la cuenta del Archivo (Gmail API, mismo OAuth) al integrante que cargó el enlace.

import { google } from "npm:googleapis@126.0.1";
import { createClient } from "jsr:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6.9.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ARCHIVO_EMAIL = Deno.env.get("G_DRIVE_ACCOUNT_EMAIL") || "ofrn.archivo@gmail.com";
const SIN_ACCESO =
  `Archivo no puede abrir este enlace. Compartilo con ${ARCHIVO_EMAIL} como lector, o hacé que cualquier persona con el enlace pueda verlo.`;
const UA = "OFRN-WebApp/1.0 (concerto-inscripcion)";
const MAX_VERSIONES = 40;
const ESPERA_SOLICITUD_MIN = 10;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function getAuthClient() {
  const clientId = Deno.env.get("G_CLIENT_ID");
  const clientSecret = Deno.env.get("G_CLIENT_SECRET");
  const refreshToken = Deno.env.get("G_REFRESH_TOKEN");
  if (!clientId || !clientSecret || !refreshToken) throw new Error("Credenciales de Drive faltantes");
  const oauth2Client = new google.auth.OAuth2(clientId, clientSecret);
  oauth2Client.setCredentials({ refresh_token: refreshToken });
  return oauth2Client;
}

function driveFileId(url: string): string | null {
  const patterns = [
    /\/file\/d\/([-\w]{10,})/,
    /\/folders\/([-\w]{10,})/,
    /\/document\/d\/([-\w]{10,})/,
    /[?&]id=([-\w]{10,})/,
  ];
  for (const re of patterns) {
    const match = url.match(re);
    if (match) return match[1];
  }
  return null;
}

function esDrive(url: string) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === "drive.google.com" || host === "docs.google.com";
  } catch {
    return false;
  }
}

function esImslp(url: string) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === "imslp.org" || host === "www.imslp.org";
  } catch {
    return false;
  }
}

async function verificarDrive(url: string) {
  if (!esDrive(url)) {
    return { ok: false, acceso: false, error: "El enlace de partitura tiene que ser de Google Drive o de IMSLP." };
  }
  const fileId = driveFileId(url);
  if (!fileId) {
    return { ok: false, acceso: false, error: "No se pudo leer el enlace de Google Drive." };
  }
  const drive = google.drive({ version: "v3", auth: getAuthClient() });
  try {
    const meta = await drive.files.get({
      fileId,
      fields: "id,name,mimeType,webViewLink",
      supportsAllDrives: true,
    });
    let publico = false;
    try {
      const permisos = await drive.permissions.list({
        fileId,
        fields: "permissions(type,role)",
        supportsAllDrives: true,
      });
      publico = (permisos.data.permissions || []).some((permiso) => permiso.type === "anyone");
    } catch {
      publico = false;
    }
    return {
      ok: true,
      acceso: true,
      publico,
      nombre: meta.data.name || null,
      tipo: meta.data.mimeType === "application/vnd.google-apps.folder" ? "carpeta" : "archivo",
    };
  } catch {
    return { ok: false, acceso: false, error: SIN_ACCESO };
  }
}

function base64Utf8(text: string) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

function escapeHtml(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Envía por la API de Gmail con la cuenta OAuth del Archivo: el remitente es esa cuenta. */
async function enviarGmailArchivo(to: string, subject: string, html: string) {
  const auth = getAuthClient();
  const { token } = await auth.getAccessToken();
  if (!token) throw new Error("No se pudo autenticar la cuenta del Archivo.");
  const mime = [
    `From: "Archivo OFRN" <${ARCHIVO_EMAIL}>`,
    `To: ${to}`,
    `Subject: =?UTF-8?B?${base64Utf8(subject)}?=`,
    "MIME-Version: 1.0",
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    base64Utf8(html),
  ].join("\r\n");
  const raw = base64Utf8(mime).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ raw }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    const error = new Error(`Gmail rechazó el envío (${response.status}).`) as Error & { sinScope?: boolean };
    error.sinScope = response.status === 403 && /scope/i.test(detail);
    throw error;
  }
}

async function enviarSmtp(user: string, pass: string, to: string, subject: string, html: string) {
  const transporter = nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
  await transporter.sendMail({
    from: `"Archivo OFRN" <${user}>`,
    replyTo: ARCHIVO_EMAIL,
    to,
    subject,
    html,
    textEncoding: "base64",
  });
}

/**
 * Orden: Gmail API con el OAuth del Archivo (remitente ofrn.archivo); si ese token no tiene
 * `gmail.send`, SMTP del Archivo con `ARCHIVO_GMAIL_PASS`; si tampoco, la cuenta de
 * `mails_produccion` (`GMAIL_USER`) con Reply-To al Archivo. Devuelve la cuenta que envió.
 */
async function enviarMailSolicitud(to: string, subject: string, html: string) {
  try {
    await enviarGmailArchivo(to, subject, html);
    return ARCHIVO_EMAIL;
  } catch (error) {
    if (!(error as { sinScope?: boolean })?.sinScope) throw error;
  }
  const archivoPass = Deno.env.get("ARCHIVO_GMAIL_PASS");
  if (archivoPass) {
    await enviarSmtp(ARCHIVO_EMAIL, archivoPass, to, subject, html);
    return ARCHIVO_EMAIL;
  }
  const user = Deno.env.get("GMAIL_USER");
  const pass = Deno.env.get("GMAIL_PASS");
  if (!user || !pass) throw new Error("No hay una cuenta configurada para enviar el mail.");
  await enviarSmtp(user, pass, to, subject, html);
  return user;
}

function mailSolicitud(nombre: string, edicion: string, enlace: string) {
  const link = escapeHtml(enlace);
  return `<div style="font-family:Arial,sans-serif;font-size:14px;color:#0f172a;">
<p>Hola${nombre ? ` ${escapeHtml(nombre)}` : ""}:</p>
<p>El Archivo de la Orquesta Filarmónica de Río Negro necesita abrir la partitura que cargaste en tu inscripción a ${escapeHtml(edicion)}, y hoy no tiene acceso a este enlace:</p>
<p><a href="${link}">${link}</a></p>
<p>Podés resolverlo de una de estas dos formas:</p>
<ol>
<li>En Drive, abrí el archivo o la carpeta, tocá <b>Compartir</b>, agregá <b>${escapeHtml(ARCHIVO_EMAIL)}</b> como <b>Lector</b> y enviá.</li>
<li>O en <b>Compartir</b> → <b>Acceso general</b>, elegí <b>Cualquier persona con el enlace</b> (Lector).</li>
</ol>
<p>Si es una carpeta, compartí la carpeta completa. No hace falta que vuelvas a cargar el enlace en la inscripción.</p>
<p>¡Gracias!<br>Archivo OFRN</p>
</div>`;
}

function nombrePreferido(row: Record<string, unknown> | null) {
  if (!row) return "";
  return String(row.nombre_preferencia || row.nombre || "").trim();
}

function adminClient() {
  return createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
}

/**
 * Guarda el resultado solo si el enlace revisado es el que tiene la inscripción:
 * así nadie puede dejar un «verificado» sobre un enlace distinto.
 */
async function guardarVerificacion(
  participanteId: unknown,
  url: string,
  resultado: { ok?: boolean; acceso?: boolean; error?: string },
) {
  const id = Number(participanteId);
  if (!Number.isFinite(id) || id <= 0) return null;
  const verificadaEn = new Date().toISOString();
  const ok = resultado.acceso === undefined ? !!resultado.ok : !!(resultado.ok && resultado.acceso);
  const { data } = await adminClient()
    .from("concerto_participantes")
    .update({
      partitura_verificada_url: url,
      partitura_verificada_en: verificadaEn,
      partitura_verificacion_ok: ok,
      partitura_verificacion_error: ok ? null : String(resultado.error || "").slice(0, 500) || null,
    })
    .eq("id", id)
    .eq("propuesta_enlace_partitura", url)
    .select("id");
  return data?.length ? verificadaEn : null;
}

async function solicitarAcceso(body: Record<string, unknown>) {
  const viewerId = Number(body?.viewerId);
  const participanteId = Number(body?.participanteId);
  if (!Number.isFinite(viewerId) || !Number.isFinite(participanteId)) {
    return { ok: false, error: "Faltan datos para pedir el acceso." };
  }
  const supabase = adminClient();
  const { data: viewer } = await supabase
    .from("integrantes")
    .select("id, rol_sistema")
    .eq("id", viewerId)
    .maybeSingle();
  const roles = (Array.isArray(viewer?.rol_sistema) ? viewer.rol_sistema : []).map((rol: string) =>
    String(rol).toLowerCase()
  );
  if (!roles.includes("admin") && !roles.includes("editor")) {
    return { ok: false, error: "Solo un editor o admin puede pedir el acceso." };
  }

  const { data: participante, error } = await supabase
    .from("concerto_participantes")
    .select("id, id_inscriptor, propuesta_enlace_partitura, propuesta_acceso_solicitado_en, concerto_ediciones(nombre)")
    .eq("id", participanteId)
    .maybeSingle();
  if (error || !participante) return { ok: false, error: "No se encontró la inscripción." };
  const enlace = String(participante.propuesta_enlace_partitura || "").trim();
  if (!enlace || !esDrive(enlace)) return { ok: false, error: "La partitura no es un enlace de Google Drive." };

  const previo = participante.propuesta_acceso_solicitado_en
    ? new Date(participante.propuesta_acceso_solicitado_en).getTime()
    : 0;
  if (previo && Date.now() - previo < ESPERA_SOLICITUD_MIN * 60_000) {
    return {
      ok: false,
      error: `Ya se pidió el acceso hace menos de ${ESPERA_SOLICITUD_MIN} minutos.`,
      solicitado_en: participante.propuesta_acceso_solicitado_en,
    };
  }

  const revision = await verificarDrive(enlace);
  const verificadaEn = await guardarVerificacion(participanteId, enlace, revision);
  if (revision.ok && revision.acceso) {
    return {
      ok: true,
      enviado: false,
      acceso: true,
      publico: revision.publico,
      nombre: revision.nombre,
      verificada_en: verificadaEn,
    };
  }

  if (participante.id_inscriptor == null) return { ok: false, error: "La inscripción no tiene integrante." };
  const { data: inscriptor } = await supabase
    .from("integrantes")
    .select("id, nombre, nombre_preferencia, mail")
    .eq("id", participante.id_inscriptor)
    .maybeSingle();
  const mail = String(inscriptor?.mail || "").trim();
  if (!mail) return { ok: false, error: "El integrante no tiene mail cargado." };

  const edicion = String(
    (participante.concerto_ediciones as { nombre?: string } | null)?.nombre || "Concerto Competition",
  );
  const remitente = await enviarMailSolicitud(
    mail,
    "Concerto Competition — Solicitud de acceso a tu enlace de Drive",
    mailSolicitud(nombrePreferido(inscriptor), edicion, enlace),
  );
  const solicitadoEn = new Date().toISOString();
  await supabase
    .from("concerto_participantes")
    .update({ propuesta_acceso_solicitado_en: solicitadoEn })
    .eq("id", participanteId);
  return {
    ok: true,
    enviado: true,
    acceso: false,
    error: revision.error,
    destinatario: mail,
    remitente,
    solicitado_en: solicitadoEn,
    verificada_en: verificadaEn,
  };
}

async function imslpJson(params: Record<string, string>) {
  const url = new URL("https://imslp.org/api.php");
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  url.searchParams.set("format", "json");
  const response = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
  if (!response.ok) throw new Error("IMSLP no respondió.");
  return await response.json();
}

function paginaDesdeUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const wiki = parsed.pathname.match(/\/wiki\/([^?#]+)/);
    if (wiki) return decodeURIComponent(wiki[1]).replace(/_/g, " ");
    const title = parsed.searchParams.get("title");
    return title ? title.replace(/_/g, " ") : null;
  } catch {
    return null;
  }
}

function seguirRedirect(wikitext: string): string | null {
  const match = wikitext.match(/#(?:REDIRECT|redirect)\s*\[\[([^\]|#]+)/);
  return match ? match[1].trim() : null;
}

function expandirPlantilla(inner: string) {
  const parts = inner.split("|").map((part) => part.trim());
  const name = parts[0] || "";
  const args = parts.slice(1);
  if (/^(LinkEd|LinkArr|LinkCo|LinkTr)$/i.test(name)) {
    const nombre = args[1] && !/^\d/.test(args[1]) ? `${args[0]} ${args[1]}`.trim() : args[0] || "";
    const vida =
      args[2] && (/^\d{3,4}$/.test(args[2]) || /^\d{2}\?\?$/.test(args[2]))
        ? ` (${args[2]}${args[3] ? `–${args[3]}` : ""})`
        : "";
    return `${nombre}${vida}`.trim();
  }
  if (/^FE$/i.test(name)) return "First edition";
  if (/^P$/i.test(name)) {
    const editorial = args[1] || args[0] || "";
    const ciudad = args[2] || "";
    const anio = args[3] || "";
    const numero = args[5] || "";
    const plate = args[6] || "";
    const cabeza = ciudad && editorial ? `${ciudad}: ${editorial}` : editorial || ciudad;
    return [cabeza, numero ? `No. ${numero}` : "", anio, plate ? `Plate ${plate}` : ""]
      .filter(Boolean)
      .join(", ");
  }
  if (/^BeethovenHenle$/i.test(name)) {
    const year = args.find((arg) => /^(?:1[6-9]|20)\d{2}$/.test(arg)) || "";
    const plate = args.find((arg) => /^\d{3,5}$/.test(arg) && arg !== year) || "";
    const abteilung = args[0] || "";
    const band = args[1] || "";
    const paginas = args.find((arg) => /^\d+-\d+$/.test(arg)) || "";
    const serie = abteilung && band ? `Beethoven Werke, Abteilung ${abteilung}, Band ${band} [${abteilung}/${band}]` : "";
    return [
      serie,
      paginas ? `(pp.${paginas})` : "",
      "Munich: G. Henle Verlag",
      year,
      plate ? `Plate HN ${plate}` : "",
      "URTEXT EDITION",
    ]
      .filter(Boolean)
      .join(", ");
  }
  if (/^BeethovenComplete$/i.test(name)) {
    const serie = args[0] || "";
    const numero = args[1] || "";
    const year = args[2] || "";
    return [
      serie ? `Ludwig van Beethovens Werke, Serie ${serie}` : "",
      numero ? `No.${numero}` : "",
      "Leipzig: Breitkopf und Härtel",
      year ? `n.d.[${year}]` : "",
      numero ? `Plate B.${numero}` : "",
    ]
      .filter(Boolean)
      .join(", ");
  }
  if (/^MssAu$/i.test(name)) {
    const year = `${args[0] || ""}${args[1] || ""}`;
    return year ? `Holograph manuscript, ${year}` : "Holograph manuscript";
  }
  if (/^Gutenberg$/i.test(name)) return "Project Gutenberg";
  if (/^SibleyProject$/i.test(name)) return "Sibley Mirroring Project";
  if (/^SubmissionProject$/i.test(name)) return "Submission Project";
  if (/^Röder$|^Roder$/i.test(name)) return "Leipzig: C.G. Röder";
  if (/^Hathi$/i.test(name)) return "HathiTrust";
  if (/^SibleyScan$/i.test(name)) return "US-R";
  if (/^SBB$/i.test(name)) return "D-B";
  if (/^JagU$/i.test(name)) return "PL-Kj";
  if (/^ULmuslib$/i.test(name)) return "US-LOu";
  if (/^BeethBonn$/i.test(name)) return "D-BNba";
  if (/^IArchS$/i.test(name)) {
    const lib = [...args].reverse().find((arg) => /^[A-Z]{1,2}-[A-Za-z0-9]+$/.test(arg));
    return lib || "Internet Archive";
  }
  if (/^MiscLib$/i.test(name)) {
    const codigo = args[0] || "";
    const sigla = codigo.replace(/^([A-Z]{1,2})([A-Za-z].*)$/, "$1-$2");
    const shelf = args.filter(Boolean).slice(-1)[0] || "";
    return [sigla, shelf && shelf !== codigo ? shelf : ""].filter(Boolean).join(": ");
  }
  if (/^User:/i.test(name)) return args[0] || name.replace(/^User:/i, "");
  return args.filter(Boolean).slice(-1)[0] || args[0] || "";
}

function expandirPlantillas(value: string) {
  let texto = String(value || "");
  for (let i = 0; i < 8; i++) {
    const next = texto.replace(/\{\{([^{}]+)\}\}/g, (_m, inner) => expandirPlantilla(inner));
    if (next === texto) break;
    texto = next;
  }
  return texto;
}

function stripWiki(value: string) {
  return expandirPlantillas(value)
    .replace(/\[\[(?:[^|\]]+\|)?([^\]]+)\]\]/g, "$1")
    .replace(/'{2,}/g, "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function anioDe(texto: string) {
  const match = String(texto || "").match(/\b((?:1[6-9]|20)\d{2})\b/);
  return match ? Number(match[1]) : null;
}

function httpsUrl(raw: string | null | undefined) {
  if (!raw) return null;
  return raw.startsWith("//") ? `https:${raw}` : raw.replace(/^http:\/\//i, "https://");
}

type ArchivoImslp = {
  nombre: string;
  url: string | null;
  miniatura?: string | null;
  tamano?: number | null;
  imslp_id?: string | null;
  paginas?: number | null;
  descargas?: number | null;
  region?: string | null;
};
type VersionImslp = {
  id: string;
  label: string;
  descripcion: string | null;
  editor: string | null;
  editorial: string | null;
  anio: number | null;
  copyright: string | null;
  notas: string | null;
  reprint: string | null;
  tipo: string | null;
  grabador: string | null;
  arreglista: string | null;
  escaner: string | null;
  uploader: string | null;
  fecha: string | null;
  imslp_id: string | null;
  paginas: number | null;
  tamano: number | null;
  descargas: number | null;
  region: string | null;
  miniatura: string | null;
  thumb_filename: string | null;
  archivos: ArchivoImslp[];
};
type GrupoPartes = { id: string; label: string; versiones: VersionImslp[] };

function parseBloque(block: string, index: number, prefijo: string): VersionImslp | null {
  const fields: Record<string, string> = {};
  for (const match of block.matchAll(/\|([^=|\n]+)=([^\n]*)/g)) {
    fields[match[1].trim()] = match[2].trim();
  }
  const nombres: string[] = [];
  const descripciones: string[] = [];
  const escaneres: string[] = [];
  for (let i = 1; i <= 40; i++) {
    const nombre = fields[`File Name ${i}`];
    if (nombre) nombres.push(nombre);
    const desc = stripWiki(fields[`File Description ${i}`] || "");
    if (desc) descripciones.push(desc);
    const escaner = stripWiki(fields[`Scanner ${i}`] || fields.Scanner || "");
    if (nombre) escaneres.push(escaner);
  }
  if (!nombres.length) return null;
  const editor = stripWiki(fields.Editor || "") || null;
  const editorial = stripWiki(fields["Publisher Information"] || "") || null;
  const copyright = stripWiki(fields.Copyright || "") || null;
  const descripcion = descripciones[0] || stripWiki(fields["File Description 1"] || "") || null;
  const notas = stripWiki(fields["Misc. Notes"] || "").slice(0, 280) || null;
  const reprint = stripWiki(fields.Reprint || "") || null;
  const tipo = stripWiki(fields["Image Type"] || "") || null;
  const grabador = stripWiki(fields.Engraver || "") || null;
  const arreglista = stripWiki(fields.Arranger || fields.Transcriber || "") || null;
  const escaner = escaneres.find(Boolean) || stripWiki(fields.Scanner || "") || null;
  const uploader = stripWiki(fields["Uploader 1"] || fields.Uploader || "") || null;
  const fecha = stripWiki(fields["Date Submitted 1"] || fields["Date Submitted"] || "") || null;
  const anio = anioDe(editorial || "") || anioDe(reprint || "");
  const base = editor || editorial || descripcion || nombres[0];
  const extra = [copyright, nombres.length > 1 ? `${nombres.length} archivos` : null].filter(Boolean);
  return {
    id: `${prefijo}-${index}`,
    label: `${base}${extra.length ? ` · ${extra.join(" · ")}` : ""}`.slice(0, 260),
    descripcion,
    editor,
    editorial,
    anio,
    copyright,
    notas,
    reprint,
    tipo,
    grabador,
    arreglista,
    escaner,
    uploader,
    fecha,
    imslp_id: null,
    paginas: null,
    tamano: null,
    descargas: null,
    region: null,
    miniatura: null,
    thumb_filename: fields["Thumb Filename"] || null,
    archivos: nombres.map((nombre) => ({
      nombre,
      url: null,
      miniatura: null,
      tamano: null,
      imslp_id: null,
      paginas: null,
      descargas: null,
      region: null,
    })),
  };
}

function bloques(section: string) {
  return [...section.matchAll(/\{\{#fte:imslpfile([\s\S]*?)\n\}\}/g)].map((match) => match[1]);
}

function seccion(wikitext: string, titulo: string) {
  const start = wikitext.search(new RegExp(`^===\\s*${titulo}\\s*===\\s*$`, "m"));
  if (start < 0) return "";
  const rest = wikitext.slice(start);
  const next = rest.slice(1).search(/^===[^=]/m);
  return next < 0 ? rest : rest.slice(0, next + 1);
}

/** Corta la región en el primer encabezado de 3 `=` o marca que coincida. */
function cortarAntes(texto: string, patrones: RegExp[]) {
  let region = texto;
  for (const patron of patrones) {
    const i = region.search(patron);
    if (i >= 0) region = region.slice(0, i);
  }
  return region;
}

/**
 * Scores de la ficha: `===Full Scores===`, `===Scores===`, `===Scores and Parts===`
 * y también los Complete Score sueltos bajo FILES (cuartetos, sonatas) antes de Parts.
 */
function regionScores(wikitext: string) {
  const filesIdx = wikitext.search(/\|\s*\*{5}FILES\*{5}\s*=/i);
  const desdeFiles = filesIdx >= 0 ? wikitext.slice(filesIdx) : wikitext;
  return cortarAntes(desdeFiles, [
    /\n===+\s*Parts\s*===/i,
    /\n===+\s*Arrangements/i,
    /\n===+\s*Synthesized/i,
    /\n===+\s*Braille/i,
    /\n\|\s*\*{5}WORK INFO/i,
  ]);
}

function versionesDe(section: string, prefijo: string): VersionImslp[] {
  return bloques(section)
    .map((block, index) => parseBloque(block, index, prefijo))
    .filter((item): item is VersionImslp => Boolean(item))
    .slice(0, MAX_VERSIONES);
}

function gruposDePartes(partsSection: string): GrupoPartes[] {
  if (!partsSection.trim()) return [];
  const chunks = partsSection.split(/\n(?======[^=])/);
  const grupos: GrupoPartes[] = [];
  chunks.forEach((chunk, index) => {
    const heading = chunk.match(/^=====\s*([^=\n]+?)\s*=====/);
    const versiones = versionesDe(chunk, `partes-${index}`);
    if (!versiones.length) return;
    grupos.push({
      id: `grupo-${index}`,
      label: heading ? stripWiki(heading[1]) : "Partes",
      versiones,
    });
  });
  if (!grupos.length) {
    const versiones = versionesDe(partsSection, "partes");
    if (versiones.length) grupos.push({ id: "grupo-0", label: "Partes", versiones });
  }
  return grupos;
}

type InfoArchivo = { url: string | null; miniatura: string | null; tamano: number | null };

function claveArchivo(nombre: string) {
  return String(nombre || "").replace(/_/g, " ").toLowerCase();
}

async function resolverUrls(versiones: VersionImslp[]) {
  const nombres = [
    ...new Set(
      versiones.flatMap((version) => [
        ...version.archivos.map((archivo) => archivo.nombre),
        version.thumb_filename,
      ].filter(Boolean) as string[]),
    ),
  ];
  const infos = new Map<string, InfoArchivo>();
  for (let i = 0; i < nombres.length; i += 20) {
    const lote = nombres.slice(i, i + 20);
    const data = await imslpJson({
      action: "query",
      titles: lote.map((nombre) => `File:${nombre}`).join("|"),
      prop: "imageinfo",
      iiprop: "url|size",
      iiurlwidth: "160",
    });
    const pages = data?.query?.pages || {};
    for (const page of Object.values(pages) as Array<{
      title?: string;
      imageinfo?: Array<{ url?: string; thumburl?: string; size?: number }>;
    }>) {
      const info = page.imageinfo?.[0];
      if (!info) continue;
      const fila: InfoArchivo = {
        url: httpsUrl(info.url),
        miniatura: httpsUrl(info.thumburl),
        tamano: typeof info.size === "number" ? info.size : null,
      };
      const title = String(page.title || "").replace(/^File:/i, "");
      infos.set(claveArchivo(title), fila);
    }
  }
  const infoDe = (nombre: string | null) => (nombre ? infos.get(claveArchivo(nombre)) || null : null);
  for (const version of versiones) {
    for (const archivo of version.archivos) {
      const info = infoDe(archivo.nombre);
      archivo.url = info?.url || null;
      archivo.miniatura = info?.miniatura || null;
      archivo.tamano = info?.tamano ?? null;
    }
    const thumb = infoDe(version.thumb_filename);
    version.miniatura = thumb?.miniatura || version.archivos[0]?.miniatura || null;
    const tamanos = version.archivos.map((archivo) => archivo.tamano).filter((n): n is number => typeof n === "number");
    version.tamano = tamanos.length ? tamanos.reduce((suma, n) => suma + n, 0) : null;
  }
}

type InfoHtmlArchivo = {
  imslp_id: string;
  paginas: number | null;
  descargas: number | null;
  region: string | null;
};

function extraerArchivosHtml(html: string) {
  const infos = new Map<string, InfoHtmlArchivo>();
  const bloquesHtml = html.split(/<div id="IMSLP(\d+)"/);
  for (let i = 1; i < bloquesHtml.length; i += 2) {
    const imslpId = bloquesHtml[i];
    const chunk = bloquesHtml[i + 1] || "";
    const file = chunk.match(/title="File:([^"]+)"/);
    if (!file) continue;
    const paginas = chunk.match(/,\s*(\d+)\s*pp\./);
    const descargas = chunk.match(/Total number of downloads:\s*(\d+)/);
    const region = /\(EU\)/.test(chunk.slice(0, 500)) ? "EU" : null;
    infos.set(claveArchivo(file[1]), {
      imslp_id: imslpId,
      paginas: paginas ? Number(paginas[1]) : null,
      descargas: descargas ? Number(descargas[1]) : null,
      region,
    });
  }
  return infos;
}

async function completarDesdeHtml(titulo: string, versiones: VersionImslp[]) {
  const data = await imslpJson({ action: "parse", page: titulo, prop: "text" });
  const html = data?.parse?.text?.["*"] || (typeof data?.parse?.text === "string" ? data.parse.text : "");
  if (!html) return;
  const infos = extraerArchivosHtml(html);
  for (const version of versiones) {
    for (const archivo of version.archivos) {
      const info = infos.get(claveArchivo(archivo.nombre));
      if (!info) continue;
      archivo.imslp_id = info.imslp_id;
      archivo.paginas = info.paginas;
      archivo.descargas = info.descargas;
      archivo.region = info.region;
    }
    const primero = version.archivos[0];
    version.imslp_id = primero?.imslp_id || null;
    version.paginas = version.archivos.reduce((suma, archivo) => suma + (archivo.paginas || 0), 0) || primero?.paginas || null;
    version.region = version.archivos.find((archivo) => archivo.region)?.region || null;
    const descargas = version.archivos
      .map((archivo) => archivo.descargas)
      .filter((n): n is number => typeof n === "number");
    version.descargas = descargas.length ? descargas.reduce((suma, n) => suma + n, 0) : null;
  }
}

async function fichaImslp(url: string) {
  if (!esImslp(url)) {
    return { ok: false, error: "El enlace de IMSLP no es válido." };
  }
  let pagina = paginaDesdeUrl(url);
  if (!pagina) return { ok: false, error: "Pegá la ficha de la obra en IMSLP (imslp.org/wiki/…)." };
  if (/^(File|Special):/i.test(pagina) || /\/images\//i.test(url)) {
    return { ok: false, error: "Pegá la ficha de la obra en IMSLP, no un PDF suelto, para elegir score y partes." };
  }

  let wikitext = "";
  let titulo = pagina;
  for (let intento = 0; intento < 4; intento++) {
    const data = await imslpJson({ action: "parse", page: titulo, prop: "wikitext", redirects: "1" });
    if (data?.error) return { ok: false, error: "No se encontró esa ficha en IMSLP." };
    titulo = data?.parse?.title || titulo;
    wikitext = data?.parse?.wikitext?.["*"] || "";
    const redirect = seguirRedirect(wikitext);
    if (!redirect) break;
    titulo = redirect;
  }
  if (!wikitext || wikitext.length < 40) return { ok: false, error: "No se pudo leer la ficha de IMSLP." };

  const scores = versionesDe(regionScores(wikitext), "score").slice(0, MAX_VERSIONES);
  const grupos = gruposDePartes(seccion(wikitext, "Parts"));
  const empaquetadas = versionesDe(seccion(wikitext, "Scores and Parts"), "partes-juntas");
  if (empaquetadas.length && !grupos.length) {
    grupos.push({ id: "grupo-juntas", label: "Score y partes", versiones: empaquetadas });
  }
  if (!scores.length && !grupos.length) {
    return { ok: false, error: "Esa ficha de IMSLP no tiene score ni partes para elegir." };
  }

  const todas = [...scores, ...grupos.flatMap((grupo) => grupo.versiones)];
  await resolverUrls(todas);
  await completarDesdeHtml(titulo, todas);
  return {
    ok: true,
    titulo,
    url: `https://imslp.org/wiki/${encodeURI(titulo.replace(/ /g, "_"))}`,
    scores,
    gruposPartes: grupos,
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = await req.json();
    const action = String(body?.action || "");
    if (action === "solicitar_acceso") return json(await solicitarAcceso(body));
    const url = String(body?.url || "").trim();
    if (!url) return json({ ok: false, error: "Falta el enlace." });
    if (action === "verificar_drive" || action === "imslp_ficha") {
      const resultado = action === "verificar_drive" ? await verificarDrive(url) : await fichaImslp(url);
      const verificadaEn = await guardarVerificacion(body?.participanteId, url, resultado);
      return json({ ...resultado, verificada_en: verificadaEn || new Date().toISOString() });
    }
    return json({ ok: false, error: "Acción desconocida." });
  } catch (error) {
    return json({ ok: false, error: error instanceof Error ? error.message : "No se pudo revisar el enlace." });
  }
});
