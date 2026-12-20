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

function stripWiki(value: string) {
  return String(value || "")
    .replace(/\{\{P\|([^}|]+)(?:\|([^}|]+))?[^}]*\}\}/gi, (_m, a, b) => b || a)
    .replace(/\{\{[^}]+\}\}/g, " ")
    .replace(/\[\[(?:[^|\]]+\|)?([^\]]+)\]\]/g, "$1")
    .replace(/'{2,}/g, "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

type ArchivoImslp = { nombre: string; url: string | null };
type VersionImslp = { id: string; label: string; archivos: ArchivoImslp[] };
type GrupoPartes = { id: string; label: string; versiones: VersionImslp[] };

function parseBloque(block: string, index: number, prefijo: string): VersionImslp | null {
  const fields: Record<string, string> = {};
  for (const match of block.matchAll(/\|([^=|\n]+)=([^\n]*)/g)) {
    fields[match[1].trim()] = match[2].trim();
  }
  const nombres: string[] = [];
  for (let i = 1; i <= 40; i++) {
    const nombre = fields[`File Name ${i}`];
    if (nombre) nombres.push(nombre);
  }
  if (!nombres.length) return null;
  const editor = stripWiki(fields.Editor || "");
  const publisher = stripWiki(fields["Publisher Information"] || "");
  const copyright = stripWiki(fields.Copyright || "");
  const descripcion = stripWiki(fields["File Description 1"] || "");
  const base = editor || publisher.split(",")[0] || descripcion || nombres[0];
  const corto = nombres[0].replace(/^PMLP0*/i, "").replace(/\.pdf$/i, "").replace(/_/g, " ").slice(0, 90);
  const extra = [copyright, nombres.length > 1 ? `${nombres.length} archivos` : null, corto].filter(Boolean);
  return {
    id: `${prefijo}-${index}`,
    label: `${base}${extra.length ? ` · ${extra.join(" · ")}` : ""}`.slice(0, 260),
    archivos: nombres.map((nombre) => ({ nombre, url: null })),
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

async function resolverUrls(versiones: VersionImslp[]) {
  const nombres = [...new Set(versiones.flatMap((version) => version.archivos.map((archivo) => archivo.nombre)))];
  const urls = new Map<string, string>();
  for (let i = 0; i < nombres.length; i += 20) {
    const lote = nombres.slice(i, i + 20);
    const data = await imslpJson({
      action: "query",
      titles: lote.map((nombre) => `File:${nombre}`).join("|"),
      prop: "imageinfo",
      iiprop: "url",
    });
    const pages = data?.query?.pages || {};
    for (const page of Object.values(pages) as Array<{ title?: string; imageinfo?: Array<{ url?: string }> }>) {
      const title = String(page.title || "").replace(/^File:/i, "");
      const raw = page.imageinfo?.[0]?.url;
      if (!raw) continue;
      const href = raw.startsWith("//") ? `https:${raw}` : raw;
      urls.set(title, href);
      urls.set(title.replace(/ /g, "_"), href);
    }
  }
  for (const version of versiones) {
    for (const archivo of version.archivos) {
      archivo.url = urls.get(archivo.nombre) || urls.get(archivo.nombre.replace(/_/g, " ")) || null;
    }
  }
}

async function fichaImslp(url: string) {
  if (!esImslp(url)) {
    return { ok: false, error: "El enlace de IMSLP no es válido." };
  }
  let pagina = paginaDesdeUrl(url);
  if (!pagina) return { ok: false, error: "Pegá la ficha de la obra en IMSLP (imslp.org/wiki/…)." };
  if (/^File:/i.test(pagina) || /\/images\//i.test(url)) {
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

  const scores = [
    ...versionesDe(seccion(wikitext, "Full Scores"), "score"),
    ...versionesDe(seccion(wikitext, "Scores and Parts"), "score-partes"),
  ].slice(0, MAX_VERSIONES);
  const grupos = gruposDePartes(seccion(wikitext, "Parts"));
  const empaquetadas = versionesDe(seccion(wikitext, "Scores and Parts"), "partes-juntas");
  if (empaquetadas.length && !grupos.length) {
    grupos.push({ id: "grupo-juntas", label: "Score y partes", versiones: empaquetadas });
  }
  if (!scores.length && !grupos.length) {
    return { ok: false, error: "Esa ficha de IMSLP no tiene score ni partes para elegir." };
  }

  await resolverUrls([...scores, ...grupos.flatMap((grupo) => grupo.versiones)]);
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
