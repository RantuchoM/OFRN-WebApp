/**
 * Enlace de partitura de la inscripción: Google Drive (acceso del Archivo) o ficha IMSLP.
 */

import { stripFimbaRiderPlainText } from "./fimbaRider";

export const ARCHIVO_DRIVE_EMAIL = "ofrn.archivo@gmail.com";
export const IMSLP_MARCA = "Selección IMSLP";

export function clasificarEnlacePartitura(value) {
  const text = String(value || "").trim();
  if (!text) return { tipo: null };
  let parsed;
  try {
    parsed = new URL(text);
  } catch {
    return { error: "El enlace de partitura tiene que ser de Google Drive o de IMSLP." };
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { error: "El enlace de partitura tiene que ser de Google Drive o de IMSLP." };
  }
  const host = parsed.hostname.toLowerCase();
  if (host === "drive.google.com" || host === "docs.google.com") return { tipo: "drive", url: text };
  if (host === "imslp.org" || host === "www.imslp.org") return { tipo: "imslp", url: text };
  return { error: "El enlace de partitura tiene que ser de Google Drive o de IMSLP." };
}

async function invocar(supabase, body) {
  const { data, error } = await supabase.functions.invoke("concerto-partitura", { body });
  if (error) return { ok: false, error: error.message || "No se pudo revisar el enlace." };
  const payload = typeof data === "string" ? JSON.parse(data) : data;
  return payload || { ok: false, error: "No se pudo revisar el enlace." };
}

export function verificarDrivePartitura(supabase, url) {
  return invocar(supabase, { action: "verificar_drive", url });
}

export function fetchFichaImslp(supabase, url) {
  return invocar(supabase, { action: "imslp_ficha", url });
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function versionPorId(lista, id) {
  return (lista || []).find((item) => item.id === id) || null;
}

export function seleccionImslpCompleta(ficha, seleccion) {
  if (!ficha?.ok) return false;
  if ((ficha.scores || []).length && !versionPorId(ficha.scores, seleccion?.scoreId)) return false;
  for (const grupo of ficha.gruposPartes || []) {
    if (!versionPorId(grupo.versiones, seleccion?.partes?.[grupo.id])) return false;
  }
  return true;
}

function lineaVersion(prefijo, version) {
  const archivos = version.archivos || [];
  const primero = archivos.find((archivo) => archivo.url)?.url;
  const extra = archivos.length > 1 ? ` (${archivos.length} archivos)` : "";
  const link = primero ? ` — ${primero}` : "";
  return `${prefijo}: ${version.label}${extra}${link}`;
}

export function bloqueSeleccionImslp(ficha, seleccion) {
  const lineas = [IMSLP_MARCA, `Ficha: ${ficha.url || ""}`];
  const score = versionPorId(ficha.scores, seleccion?.scoreId);
  if (score) lineas.push(lineaVersion("Score", score));
  for (const grupo of ficha.gruposPartes || []) {
    const version = versionPorId(grupo.versiones, seleccion?.partes?.[grupo.id]);
    if (version) lineas.push(lineaVersion(`Partes · ${grupo.label}`, version));
  }
  return lineas;
}

export function quitarSeleccionImslp(html) {
  const source = String(html || "");
  if (!source.includes(IMSLP_MARCA)) return source;
  return source
    .replace(new RegExp(`<p[^>]*>\\s*(?:<[^>]+>\\s*)*${IMSLP_MARCA}[\\s\\S]*$`, "i"), "")
    .trim();
}

export function aplicarSeleccionImslp(html, ficha, seleccion) {
  const base = quitarSeleccionImslp(html);
  const lineas = bloqueSeleccionImslp(ficha, seleccion);
  const bloque = lineas.map((linea) => `<p>${escapeHtml(linea)}</p>`).join("");
  return `${base}${bloque}`;
}

export function leerSeleccionGuardada(html) {
  const plain = stripFimbaRiderPlainText(html || "");
  const start = plain.indexOf(IMSLP_MARCA);
  if (start < 0) return null;
  const bloque = plain.slice(start);
  const score = bloque.match(/Score:\s*(.+?)(?:\s+—| Partes ·|$)/);
  const partes = [...bloque.matchAll(/Partes · ([^:]+):\s*(.+?)(?:\s+—| Partes ·|$)/g)].map((match) => ({
    grupo: match[1].trim(),
    label: match[2].replace(/\s+\(\d+ archivos\)$/, "").trim(),
  }));
  return {
    scoreLabel: score ? score[1].replace(/\s+\(\d+ archivos\)$/, "").trim() : "",
    partes,
  };
}

export function restaurarSeleccion(ficha, guardada) {
  if (!ficha?.ok || !guardada) return { scoreId: "", partes: {} };
  const score = (ficha.scores || []).find((item) => item.label === guardada.scoreLabel);
  const partes = {};
  for (const grupo of ficha.gruposPartes || []) {
    const previa = guardada.partes.find((item) => item.grupo === grupo.label);
    const version = previa
      ? grupo.versiones.find((item) => item.label === previa.label)
      : null;
    if (version) partes[grupo.id] = version.id;
  }
  return { scoreId: score?.id || "", partes };
}
