/**
 * Enlace de partitura de la inscripción: Google Drive (acceso del Archivo) o ficha IMSLP.
 */

export const ARCHIVO_DRIVE_EMAIL = "ofrn.archivo@gmail.com";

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

/** Con `participanteId`, la función guarda el resultado si el enlace es el guardado en la inscripción. */
export function verificarDrivePartitura(supabase, url, participanteId = null) {
  return invocar(supabase, { action: "verificar_drive", url, participanteId });
}

export function fetchFichaImslp(supabase, url, participanteId = null) {
  return invocar(supabase, { action: "imslp_ficha", url, participanteId });
}

/** Mail desde la cuenta del Archivo al integrante que cargó el enlace (solo editor o admin). */
export function solicitarAccesoPartitura(supabase, viewerId, participanteId) {
  return invocar(supabase, {
    action: "solicitar_acceso",
    viewerId: Number(viewerId),
    participanteId: Number(participanteId),
  });
}

export const ESPERA_SOLICITUD_ACCESO_MS = 10 * 60 * 1000;

/**
 * Estado de la verificación guardada para el enlace actual de la inscripción.
 * `sin_verificar` si nunca se revisó o si el enlace cambió desde la última revisión.
 */
export function estadoVerificacionGuardada(participante) {
  const enlace = String(participante?.propuesta_enlace_partitura || "").trim();
  if (!enlace) return { estado: "vacio" };
  if (
    !participante?.partitura_verificada_en ||
    String(participante.partitura_verificada_url || "").trim() !== enlace
  ) {
    return { estado: "sin_verificar" };
  }
  return participante.partitura_verificacion_ok
    ? { estado: "ok", verificadaEn: participante.partitura_verificada_en }
    : {
        estado: "error",
        verificadaEn: participante.partitura_verificada_en,
        error: participante.partitura_verificacion_error || "Archivo no puede abrir este enlace.",
      };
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

/** Página de la ficha («Symphony_No.9,_Op.125_(Beethoven,_Ludwig_van)») para comparar enlaces. */
export function paginaImslp(url) {
  try {
    const parsed = new URL(String(url || "").trim());
    const host = parsed.hostname.toLowerCase();
    if (host !== "imslp.org" && host !== "www.imslp.org") return "";
    const titulo = parsed.searchParams.get("title") || parsed.pathname.replace(/^\/wiki\//, "");
    return decodeURIComponent(titulo).replace(/ /g, "_").replace(/\/+$/, "").toLowerCase();
  } catch {
    return "";
  }
}

export function mismaFichaImslp(a, b) {
  const pa = paginaImslp(a);
  return !!pa && pa === paginaImslp(b);
}

function versionGuardada(version, extra = {}) {
  const [editor] = String(version.label || "").split(" · ");
  return {
    ...extra,
    id: version.id,
    label: version.label,
    editor: version.editor || editor || null,
    anio: version.anio || null,
    archivos: (version.archivos || []).map((archivo) => ({ nombre: archivo.nombre || null, url: archivo.url || null })),
  };
}

/** Lo que se guarda en `partitura_imslp`: la ficha y la versión de score y de cada grupo de partes. */
export function partituraImslpDesdeSeleccion(ficha, seleccion) {
  if (!ficha?.ok) return null;
  const score = versionPorId(ficha.scores, seleccion?.scoreId);
  const partes = [];
  for (const grupo of ficha.gruposPartes || []) {
    const version = versionPorId(grupo.versiones, seleccion?.partes?.[grupo.id]);
    if (version) partes.push(versionGuardada(version, { grupo_id: grupo.id, grupo: grupo.label }));
  }
  if (!score && !partes.length) return null;
  return {
    ficha_url: ficha.url || null,
    titulo: ficha.titulo || null,
    completa: seleccionImslpCompleta(ficha, seleccion),
    score: score ? versionGuardada(score) : null,
    partes,
  };
}

function buscarVersion(versiones, guardada) {
  if (!guardada) return null;
  return (
    (versiones || []).find((item) => guardada.id && item.id === guardada.id && item.label === guardada.label) ||
    (versiones || []).find((item) => item.label === guardada.label) ||
    null
  );
}

/** Marca en la ficha recién leída la edición guardada (por id y label; si la ficha cambió, por label). */
export function seleccionDesdePartituraImslp(ficha, guardada) {
  if (!ficha?.ok || !guardada) return { scoreId: "", partes: {} };
  const score = buscarVersion(ficha.scores, guardada.score);
  const partes = {};
  for (const grupo of ficha.gruposPartes || []) {
    const previa =
      (guardada.partes || []).find((item) => item.grupo_id === grupo.id && item.grupo === grupo.label) ||
      (guardada.partes || []).find((item) => item.grupo === grupo.label);
    const version = buscarVersion(grupo.versiones, previa);
    if (version) partes[grupo.id] = version.id;
  }
  return { scoreId: score?.id || "", partes };
}

export function partituraImslpIgual(a, b) {
  const clave = (value) =>
    value
      ? JSON.stringify([
          paginaImslp(value.ficha_url),
          value.score?.label || "",
          (value.partes || []).map((parte) => [parte.grupo, parte.label]),
        ])
      : "";
  return clave(a) === clave(b);
}

function versionCorta(version) {
  if (!version) return "";
  return [version.editor || version.label, version.anio].filter(Boolean).join(", ");
}

/** «Score: Breitkopf, 1864 · Partes (Piano): Kalmus» para el detalle y el listado. */
export function resumenPartituraImslp(value) {
  if (!value) return "";
  const lineas = [];
  if (value.score) lineas.push(`Score: ${versionCorta(value.score)}`);
  for (const parte of value.partes || []) {
    lineas.push(`Partes${parte.grupo && parte.grupo !== "Partes" ? ` (${parte.grupo})` : ""}: ${versionCorta(parte)}`);
  }
  return lineas.join(" · ");
}
