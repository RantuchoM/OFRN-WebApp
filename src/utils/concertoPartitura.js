/**
 * Enlace de partitura de la inscripción: Google Drive (acceso del Archivo) o ficha IMSLP.
 */

export {
  fetchFichaImslp,
  mismaFichaImslp,
  paginaImslp,
  partituraImslpDesdeSeleccion,
  partituraImslpIgual,
  resumenPartituraImslp,
  seleccionDesdePartituraImslp,
  seleccionImslpCompleta,
} from "./imslpFicha";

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
