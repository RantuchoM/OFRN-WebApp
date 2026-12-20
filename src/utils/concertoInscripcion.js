/**
 * Inscripción a Concerto Competition. Cada propuesta es una fila de `concerto_participantes`
 * de la edición, sin `id_instancia` hasta que un editor la asigna. Todo por RPC.
 */

import {
  isFimbaRiderEmpty,
  normalizeFimbaRiderHtml,
  sanitizeFimbaRiderHtml,
  stripFimbaRiderPlainText,
} from "./fimbaRider";
import { formatSecondsToTime, inputToSeconds } from "./time";
import {
  clasificarEnlacePartitura,
  partituraImslpIgual,
  resumenPartituraImslp,
} from "./concertoPartitura";
import {
  AR_TZ,
  OBRA_CONCERTO_SELECT,
  formatDateTimeAR,
  formatParticipanteInstrumentos,
  formatParticipanteNombres,
  rpcFailure,
  rowsFromRpc,
} from "./concertoCompeticion";

export const CONCERTO_INSCRIPCION_MAILS = [
  "filarmonica.scrn+concerto@gmail.com",
  "ofrn.archivo+concerto@gmail.com",
];

const URL_RE = /^https?:\/\/[^\s/$.?#][^\s]*$/i;

export const PROPUESTA_VACIA = {
  compositor: "",
  obra: "",
  duracion: "",
  enlaceAudio: "",
  enlacePartitura: "",
  fragmentoOrquesta: "",
  fragmentoSolista: "",
  observaciones: "",
  partituraImslp: null,
};

/** «29/03/2027 a las 23:59», hora Argentina. */
export function fechaCierreTexto(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("es-AR", {
    timeZone: AR_TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value || "";
  return `${get("day")}/${get("month")}/${get("year")} a las ${get("hour")}:${get("minute")}`;
}

export function duracionTexto(segundos) {
  return segundos != null ? formatSecondsToTime(Number(segundos)) : "—";
}

export function propuestaDesdeParticipante(participante) {
  if (!participante) return { ...PROPUESTA_VACIA };
  return {
    compositor: participante.propuesta_compositor || "",
    obra: participante.propuesta_obra || "",
    duracion:
      participante.propuesta_duracion != null
        ? formatSecondsToTime(Number(participante.propuesta_duracion))
        : "",
    enlaceAudio: participante.propuesta_enlace_audio || "",
    enlacePartitura: participante.propuesta_enlace_partitura || "",
    fragmentoOrquesta: participante.fragmento_orquesta || "",
    fragmentoSolista: participante.fragmento_solista || "",
    observaciones: participante.propuesta_observaciones || "",
    partituraImslp: participante.partitura_imslp || null,
  };
}

export function observacionesHtml(value) {
  const html = normalizeFimbaRiderHtml(value);
  return html ? sanitizeFimbaRiderHtml(html) : "";
}

export function propuestaIgual(a, b) {
  return Object.keys(PROPUESTA_VACIA).every((key) => {
    if (key === "observaciones") {
      return stripFimbaRiderPlainText(a?.observaciones) === stripFimbaRiderPlainText(b?.observaciones);
    }
    if (key === "partituraImslp") return partituraImslpIgual(a?.partituraImslp, b?.partituraImslp);
    return String(a?.[key] ?? "").trim() === String(b?.[key] ?? "").trim();
  });
}

function textoOpcional(value, max, largo) {
  const text = String(value || "").trim();
  if (text.length > max) return { error: largo };
  return { text: text || null };
}

function duracionOpcional(value) {
  const raw = String(value || "").trim();
  if (!raw) return { duracion: null };
  const duracion = inputToSeconds(raw);
  if (!Number.isFinite(duracion) || duracion < 1 || duracion > 14400) {
    return { error: "Indicá la duración en minutos (25) o en minutos y segundos (25:30)." };
  }
  return { duracion };
}

function enlaceOpcional(value, vacio) {
  const text = String(value || "").trim();
  if (!text) return { text: null };
  if (!URL_RE.test(text)) return { error: vacio };
  return { text };
}

function valoresPropuesta(propuesta) {
  const compositor = textoOpcional(propuesta.compositor, 200, "El compositor es demasiado largo.");
  if (compositor.error) return compositor;
  const obra = textoOpcional(propuesta.obra, 500, "La obra es demasiado larga.");
  if (obra.error) return obra;
  const fragmentoOrquesta = textoOpcional(
    propuesta.fragmentoOrquesta,
    2000,
    "La audición con orquesta es demasiado larga.",
  );
  if (fragmentoOrquesta.error) return fragmentoOrquesta;
  const fragmentoSolista = textoOpcional(
    propuesta.fragmentoSolista,
    2000,
    "La audición sin orquesta es demasiado larga.",
  );
  if (fragmentoSolista.error) return fragmentoSolista;
  const observacionesHtmlValue = observacionesHtml(propuesta.observaciones);
  if (observacionesHtmlValue.length > 8000 || stripFimbaRiderPlainText(observacionesHtmlValue).length > 2000) {
    return { error: "Las observaciones son demasiado largas." };
  }
  const observaciones = { text: observacionesHtmlValue || null };
  const duracion = duracionOpcional(propuesta.duracion);
  if (duracion.error) return duracion;
  const enlaceAudio = enlaceOpcional(
    propuesta.enlaceAudio,
    "El enlace de audio tiene que empezar con http:// o https://.",
  );
  if (enlaceAudio.error) return enlaceAudio;
  const enlacePartitura = enlaceOpcional(
    propuesta.enlacePartitura,
    "El enlace de partitura tiene que ser de Google Drive o de IMSLP.",
  );
  if (enlacePartitura.error) return enlacePartitura;
  let partituraImslp = null;
  if (enlacePartitura.text) {
    const clase = clasificarEnlacePartitura(enlacePartitura.text);
    if (clase.error) return { error: clase.error };
    if (clase.tipo === "imslp") partituraImslp = propuesta.partituraImslp || null;
  }
  return {
    valores: {
      compositor: compositor.text,
      obra: obra.text,
      duracion: duracion.duracion,
      enlaceAudio: enlaceAudio.text,
      enlacePartitura: enlacePartitura.text,
      fragmentoOrquesta: fragmentoOrquesta.text,
      fragmentoSolista: fragmentoSolista.text,
      observaciones: observaciones.text,
      partituraImslp,
    },
  };
}

function propuestaTieneAlgo(valores) {
  return Object.entries(valores).some(([key, value]) => {
    if (key === "observaciones") return !isFimbaRiderEmpty(value);
    return value != null && value !== "";
  });
}

/** `{ error }` o `{ valores }` listos para la RPC. Un entero solo en duración son minutos. */
export function validarPropuesta(propuesta) {
  const parsed = valoresPropuesta(propuesta);
  if (parsed.error) return parsed;
  const { valores } = parsed;
  if (!valores.compositor) return { error: "Indicá el compositor." };
  if (!valores.obra) return { error: "Indicá la obra." };
  if (valores.duracion == null) {
    return { error: "Indicá la duración en minutos (25) o en minutos y segundos (25:30)." };
  }
  if (!valores.enlaceAudio) {
    return { error: "El enlace de audio tiene que empezar con http:// o https://." };
  }
  if (!valores.enlacePartitura) {
    return { error: "Indicá el enlace de Google Drive o la ficha de IMSLP." };
  }
  return { valores };
}

/** Borrador: acepta campos obligatorios vacíos; si hay dato, valida formato. */
export function validarBorrador(propuesta) {
  const parsed = valoresPropuesta(propuesta);
  if (parsed.error) return parsed;
  if (!propuestaTieneAlgo(parsed.valores)) {
    return { error: "Cargá al menos un dato para guardar el borrador." };
  }
  return parsed;
}

function parseJson(value) {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function resultado(data, error) {
  const failure = rpcFailure(data, error);
  if (failure) return { participante: null, data: null, error: failure };
  const value = parseJson(data);
  return { participante: value?.participante || null, data: value, error: null };
}

function argsPropuesta(valores, borrador) {
  return {
    p_compositor: valores.compositor,
    p_obra: valores.obra,
    p_duracion: valores.duracion,
    p_enlace_audio: valores.enlaceAudio,
    p_enlace_partitura: valores.enlacePartitura,
    p_fragmento_orquesta: valores.fragmentoOrquesta,
    p_fragmento_solista: valores.fragmentoSolista,
    p_observaciones: valores.observaciones,
    p_borrador: !!borrador,
    p_partitura_imslp: valores.partituraImslp || null,
  };
}

export async function fetchMiInscripcion(supabase, userId, edicionId) {
  const { data, error } = await supabase.rpc("concerto_mi_inscripcion", {
    p_id_integrante: Number(userId),
    p_id_edicion: Number(edicionId),
  });
  if (error) return { participante: null, error: error.message };
  return { participante: parseJson(data) || null, error: null };
}

export async function altaInscripcion(supabase, userId, edicionId, valores, borrador = false) {
  const { data, error } = await supabase.rpc("concerto_inscripcion_alta", {
    p_id_integrante: Number(userId),
    p_id_edicion: Number(edicionId),
    ...argsPropuesta(valores, borrador),
  });
  return resultado(data, error);
}

export async function editarInscripcion(supabase, userId, participanteId, valores, borrador = false) {
  const { data, error } = await supabase.rpc("concerto_inscripcion_editar", {
    p_id_integrante: Number(userId),
    p_id_participante: Number(participanteId),
    ...argsPropuesta(valores, borrador),
  });
  return resultado(data, error);
}

export async function eliminarInscripcion(supabase, userId, participanteId) {
  const { data, error } = await supabase.rpc("concerto_inscripcion_eliminar", {
    p_id_integrante: Number(userId),
    p_id_participante: Number(participanteId),
  });
  return resultado(data, error);
}

export async function vincularObraParticipante(supabase, viewerId, participanteId, obraId) {
  const { data, error } = await supabase.rpc("concerto_participante_vincular_obra", {
    p_id_viewer: Number(viewerId),
    p_id_participante: Number(participanteId),
    p_id_obra: obraId == null ? null : Number(obraId),
  });
  return resultado(data, error);
}

/** Editor o admin: cambia la edición IMSLP elegida (sin plazo). */
export async function cambiarPartituraImslpParticipante(supabase, viewerId, participanteId, partituraImslp) {
  const { data, error } = await supabase.rpc("concerto_participante_partitura_imslp", {
    p_id_viewer: Number(viewerId),
    p_id_participante: Number(participanteId),
    p_partitura_imslp: partituraImslp || null,
  });
  return resultado(data, error);
}

/** Asigna (o quita, con null) la instancia. Al quitar devuelve `id_gira_anterior` para reconciliar el bloque. */
export async function asignarInstanciaParticipante(supabase, viewerId, participanteId, instanciaId) {
  const { data, error } = await supabase.rpc("concerto_participante_asignar_instancia", {
    p_id_viewer: Number(viewerId),
    p_id_participante: Number(participanteId),
    p_id_instancia: instanciaId == null ? null : Number(instanciaId),
  });
  return resultado(data, error);
}

async function obrasPorId(supabase, ids) {
  const unique = [...new Set((ids || []).filter((id) => id != null).map(String))];
  if (!unique.length) return { map: new Map(), error: null };
  const { data, error } = await supabase.from("obras").select(OBRA_CONCERTO_SELECT).in("id", unique);
  if (error) return { map: new Map(), error: error.message };
  return { map: new Map((data || []).map((obra) => [String(obra.id), obra])), error: null };
}

/** Inscriptos de la edición (editor o admin), con la obra efectiva en `obra_catalogo`. */
export async function fetchInscripcionesListado(supabase, viewerId, edicionId) {
  const { data, error } = await supabase.rpc("concerto_inscripciones_listado", {
    p_id_viewer: Number(viewerId),
    p_id_edicion: Number(edicionId),
  });
  if (error) return { rows: [], error: error.message };
  const rows = rowsFromRpc(data).map(parseJson);
  const obras = await obrasPorId(
    supabase,
    rows.map((row) => row.id_obra_efectiva),
  );
  if (obras.error) return { rows: [], error: obras.error };
  return {
    rows: rows.map((row) => ({
      ...row,
      obra_catalogo:
        row.id_obra_efectiva != null ? obras.map.get(String(row.id_obra_efectiva)) || null : null,
    })),
    error: null,
  };
}

export async function fetchObraCatalogo(supabase, obraId) {
  const { map } = await obrasPorId(supabase, [obraId]);
  return obraId == null ? null : map.get(String(obraId)) || null;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function filaMail(label, value, href) {
  const content = href
    ? `<a href="${escapeHtml(href)}">${escapeHtml(value)}</a>`
    : escapeHtml(value || "—");
  return `<tr><td style="padding:4px 12px 4px 0;color:#64748b;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:4px 0;color:#0f172a;">${content}</td></tr>`;
}

/**
 * Mail de alta o baja a la producción de Concerto, por `mails_produccion` (plantilla `html_libre`).
 * No lanza: devuelve `{ error }` para que la propuesta quede guardada igual.
 */
export async function enviarMailInscripcion(supabase, tipo, participante) {
  try {
    const nombre = formatParticipanteNombres(participante?.integrantes) || "Integrante";
    const edicion = participante?.edicion_nombre || "Concerto Competition";
    const esAlta = tipo === "alta";
    const asunto = `${edicion} — ${esAlta ? "Nueva inscripción" : "Baja de inscripción"}: ${nombre}`;
    const filas = [
      filaMail("Nombre", nombre),
      filaMail("Instrumento", formatParticipanteInstrumentos(participante?.integrantes) || "—"),
      filaMail("Compositor", participante?.propuesta_compositor),
      filaMail("Obra", participante?.propuesta_obra),
      filaMail("Duración", duracionTexto(participante?.propuesta_duracion)),
      filaMail("Audio", participante?.propuesta_enlace_audio, participante?.propuesta_enlace_audio),
      filaMail(
        "Drive / IMSLP",
        participante?.propuesta_enlace_partitura,
        participante?.propuesta_enlace_partitura,
      ),
      participante?.partitura_imslp
        ? filaMail("Edición IMSLP", resumenPartituraImslp(participante.partitura_imslp))
        : "",
      filaMail("Audición con orquesta", participante?.fragmento_orquesta),
      filaMail("Audición sin orquesta", participante?.fragmento_solista),
      filaMail(
        "Otras observaciones",
        stripFimbaRiderPlainText(participante?.propuesta_observaciones) || "—",
      ),
      filaMail("Fecha de inscripción", formatDateTimeAR(participante?.inscripto_en)),
      esAlta ? "" : filaMail("Fecha de baja", formatDateTimeAR(new Date().toISOString())),
    ].join("");
    const html = `<div style="font-family:Arial,sans-serif;font-size:14px;">
<h2 style="font-size:16px;margin:0 0 12px 0;">${escapeHtml(asunto)}</h2>
<p style="margin:0 0 12px 0;">${esAlta ? "Se registró una nueva propuesta." : "Se eliminó esta propuesta."}</p>
<table style="border-collapse:collapse;">${filas}</table>
</div>`;
    const { error } = await supabase.functions.invoke("mails_produccion", {
      body: {
        action: "enviar_mail",
        templateId: "html_libre",
        email: CONCERTO_INSCRIPCION_MAILS.join(", "),
        nombre: "",
        gira: "",
        detalle: { asunto, html },
      },
    });
    if (error) {
      let message = error.message || "No se pudo enviar el mail.";
      try {
        const body = await error.context?.json?.();
        if (body?.error) message = body.error;
      } catch {
        /* sin cuerpo */
      }
      return { error: message };
    }
    return { error: null };
  } catch (err) {
    return { error: err?.message || "No se pudo enviar el mail." };
  }
}
