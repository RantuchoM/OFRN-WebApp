// Revisa el enlace de partitura de la inscripción a Concerto.
// Drive: la cuenta OAuth del Archivo (ofrn.archivo) tiene que poder abrirlo.
// IMSLP: lee la ficha y devuelve las versiones de score y de partes.

import { google } from "npm:googleapis@126.0.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ARCHIVO_EMAIL = Deno.env.get("G_DRIVE_ACCOUNT_EMAIL") || "ofrn.archivo@gmail.com";
const SIN_ACCESO =
  `Archivo no puede abrir este enlace. Compartilo con ${ARCHIVO_EMAIL} como lector, o hacé que cualquier persona con el enlace pueda verlo.`;
const UA = "OFRN-WebApp/1.0 (concerto-inscripcion)";
const MAX_VERSIONES = 40;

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
    const url = String(body?.url || "").trim();
    if (!url) return json({ ok: false, error: "Falta el enlace." });
    if (action === "verificar_drive") return json(await verificarDrive(url));
    if (action === "imslp_ficha") return json(await fichaImslp(url));
    return json({ ok: false, error: "Acción desconocida." });
  } catch (error) {
    return json({ ok: false, error: error instanceof Error ? error.message : "No se pudo revisar el enlace." });
  }
});
