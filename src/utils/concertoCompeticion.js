/** Concerto Competition: escala, electorado, horarios de Argentina y llamadas al cliente. */

import { toast } from "sonner";
import { fetchRosterForGira } from "../hooks/useGiraRoster";
import {
  legalApellidoNombre,
  seatingApellido,
  seatingApellidoNombre,
  seatingNombre,
} from "./integranteDisplayName";

export const AR_TZ = "America/Argentina/Buenos_Aires";

/** Bloque de `programas_repertorios` que esta pantalla reconcilia en la gira. */
export const CONCERTO_BLOCK_NAME = "Concerto Competition";

/** Columnas de catálogo que pinta la competencia: compositor, título, Drive y orgánico. */
export const OBRA_CONCERTO_SELECT =
  "id, titulo, instrumentacion, link_drive, obras_compositores(rol, compositores(apellido, nombre)), obras_particellas(nombre_archivo, nota_organico, instrumentos(instrumento, abreviatura))";

const REPERTOIRE_ROW_SELECT = `id, id_obra, orden, id_repertorio, obras(${OBRA_CONCERTO_SELECT})`;

export function plainWorkTitle(value) {
  return String(value || "")
    .replace(/<[^>]*>?/gm, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Título completo en una línea, sin HTML ni entidades. */
export function tituloPlanoObra(value) {
  const raw = String(value || "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(?:p|div)>/gi, " ");
  return plainWorkTitle(decodeTitleEntities(raw));
}

function decodeTitleEntities(value) {
  return String(value || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&(?:quot|ldquo|rdquo|lsquo|rsquo|laquo|raquo);/gi, " ")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16)));
}

/**
 * Primera línea visible del título, en texto plano.
 * Corta por bloque (`p`, `div`, `br` o salto de línea) y se queda con el primer
 * tramo que tiene texto. No usa recorte visual.
 */
export function tituloCortoObra(value) {
  const raw = String(value || "");
  if (!raw.trim()) return "";
  const parts = raw.split(/<(?:p|div|br)\b[^>]*>|<\/(?:p|div)>|\n/i);
  for (const part of parts) {
    const line = plainWorkTitle(decodeTitleEntities(part)).replace(/\s+/g, " ").trim();
    if (line) return line;
  }
  return "";
}

/** «Apellido, Nombre», varios unidos con « / ». Vacío si la obra no tiene compositor. */
export function formatObraCompositores(obra) {
  const rels = (obra?.obras_compositores || []).filter(
    (oc) => oc?.compositores && (!oc.rol || oc.rol === "compositor"),
  );
  const names = rels
    .map((oc) => [oc.compositores.apellido, oc.compositores.nombre].filter(Boolean).join(", "))
    .filter(Boolean);
  if (names.length) return names.join(" / ");
  const raw = obra?.compositores;
  const composer = Array.isArray(raw) ? raw[0] : raw;
  if (!composer) return "";
  return [composer.apellido, composer.nombre].filter(Boolean).join(", ");
}

export const SCORE_SCALE = [
  { value: 10, label: "10", descripcion: "Interpretación excepcional." },
  {
    value: 9.5,
    label: "9,5",
    descripcion: "Sobresaliente, con detalles menores por ajustar.",
  },
  {
    value: 9,
    label: "9",
    descripcion: "Muy sólida y musicalmente convincente.",
  },
  {
    value: 8.5,
    label: "8,5",
    descripcion: "Muy buena, con algunos aspectos mejorables.",
  },
  {
    value: 8,
    label: "8",
    descripcion: "Buena, con fortalezas claras y aspectos a trabajar.",
  },
  {
    value: 7.5,
    label: "7,5",
    descripcion: "Correcta, aunque con varios aspectos por desarrollar.",
  },
  {
    value: 7,
    label: "7",
    descripcion: "Aceptable, con aspectos importantes por mejorar.",
  },
];

export const SCALE_INTRO = [
  "La votación valora la interpretación de cada participante. No es un orden de mérito ni una clasificación.",
  "Cada músico asigna de 7 a 10, considerando musicalidad y expresividad, solidez técnica, interpretación y estilo, presencia solista.",
];

export const SCALE_FOOT =
  "La puntuación se refiere solo a la interpretación escuchada en esta instancia.";

export const WINDOW_COPY = {
  pending: "La votación todavía no abre.",
  closed: "La votación está cerrada.",
  undefined: "Falta que definan la ventana de votación.",
};

export function systemRolesOf(person) {
  const raw = person?.rol_sistema;
  if (raw == null) return [];
  const list = Array.isArray(raw) ? raw : [raw];
  return list.map((role) => String(role).toLowerCase().trim()).filter(Boolean);
}

export function isConcertoStaff(roles) {
  return (
    Array.isArray(roles) &&
    (roles.includes("admin") || roles.includes("editor"))
  );
}

export function isEstableReal(integrante) {
  if (!integrante) return false;
  if (integrante.es_simulacion === true) return false;
  const condicion = String(integrante.condicion || "").trim().toLowerCase();
  return condicion === "estable";
}

/** Invitado a votar una fase: persona real que no es músico estable. */
export function esCandidatoVotanteExtra(integrante) {
  if (!integrante || integrante.es_simulacion === true) return false;
  return !isEstableReal(integrante);
}

export function estadoCuentaComoElector(estado) {
  return String(estado || "").trim().toLowerCase() !== "ausente";
}

export function formatPersona(persona) {
  const nombre = seatingNombre(persona);
  const apellido = seatingApellido(persona);
  return [nombre, apellido].filter(Boolean).join(" ");
}

export function formatPersonaLista(persona) {
  return seatingApellidoNombre(persona) || `Integrante ${persona?.id ?? ""}`;
}

export function formatParticipanteNombres(integrantes) {
  const names = (integrantes || []).map(formatPersona).filter(Boolean);
  if (names.length === 0) return "";
  if (names.length === 1) return names[0];
  return `${names[0]} y ${names[1]}`;
}

/** Instrumento de `integrantes.id_instr`. Dúo con instrumentos distintos: los dos. */
export function formatParticipanteInstrumentos(integrantes) {
  const labels = [];
  const seen = new Set();
  for (const persona of integrantes || []) {
    const raw = persona?.instrumentos;
    const instrumento = Array.isArray(raw) ? raw[0] : raw;
    const name = String(instrumento?.instrumento || "").trim();
    if (!name || seen.has(name)) continue;
    seen.add(name);
    labels.push(name);
  }
  return labels.join(" · ");
}

export function textoFragmento(value) {
  return String(value ?? "").trim();
}

export function formatPuntaje(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "";
  return n.toLocaleString("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function formatCantidadBoletas(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "";
  return n === 1 ? "1 voto" : `${n} votos`;
}

export function formatGiraLabel(gira) {
  if (!gira) return "Sin gira";
  const name = String(gira.nombre_gira || "").trim() || `Programa ${gira.id}`;
  const nom = String(gira.nomenclador || "").trim();
  return nom ? `${nom}. ${name}` : name;
}

function formatDiaMes(value) {
  if (!value) return "";
  const raw = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [, month, day] = raw.split("-");
    return `${day}/${month}`;
  }
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: AR_TZ,
    day: "2-digit",
    month: "2-digit",
  }).format(date);
}

/** Rango corto de la gira (`programas.fecha_desde` / `fecha_hasta`). Vacío si no hay gira. */
export function formatGiraRango(gira) {
  if (!gira) return "";
  const desde = formatDiaMes(gira.fecha_desde);
  const hasta = formatDiaMes(gira.fecha_hasta);
  if (desde && hasta) return `${desde} - ${hasta}`;
  return desde || hasta || "";
}

export function lineaPrincipalParticipante(participante) {
  const nombre = formatParticipanteNombres(participante?.integrantes) || "Sin nombre";
  const titulo = plainWorkTitle(participante?.repertorio_obra?.obras?.titulo);
  return titulo ? `${nombre} - ${titulo}` : nombre;
}

export function isAllowedScore(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return false;
  return SCORE_SCALE.some((item) => Math.abs(item.value - n) < 0.001);
}

export function participanteIncluye(participante, userId) {
  if (userId == null) return false;
  return (participante?.integrantes || []).some(
    (persona) => String(persona.id) === String(userId),
  );
}

export function boletaCompleta(participantes, scores) {
  if (!participantes?.length) return false;
  return participantes.every((participante) =>
    isAllowedScore(scores?.[String(participante.id)]),
  );
}

export function editionVisibleNow(edicion, now = new Date()) {
  if (!edicion?.visible_desde || !edicion?.visible_hasta) return false;
  const from = new Date(edicion.visible_desde).getTime();
  const to = new Date(edicion.visible_hasta).getTime();
  const t = now.getTime();
  if (!Number.isFinite(from) || !Number.isFinite(to)) return false;
  return t >= from && t <= to;
}

export function pickDefaultEdition(ediciones, now = new Date()) {
  if (!ediciones?.length) return null;
  const visible = ediciones.filter((edicion) => editionVisibleNow(edicion, now));
  const pool = visible.length ? visible : ediciones;
  return [...pool].sort((a, b) => {
    const ta = new Date(a.visible_hasta || 0).getTime();
    const tb = new Date(b.visible_hasta || 0).getTime();
    if (tb !== ta) return tb - ta;
    return Number(b.id) - Number(a.id);
  })[0];
}

export function windowState(instancia, now = new Date()) {
  if (!instancia?.abre_en || !instancia?.cierra_en) return "undefined";
  const abre = new Date(instancia.abre_en).getTime();
  const cierra = new Date(instancia.cierra_en).getTime();
  if (!Number.isFinite(abre) || !Number.isFinite(cierra)) return "undefined";
  const t = now.getTime();
  if (t < abre) return "pending";
  if (t > cierra) return "closed";
  return "open";
}

/**
 * Si hay una instancia abierta, esa queda arriba y el resto abajo.
 * Dentro de cada grupo se mantiene el orden de la edición.
 * Sin ninguna abierta, el orden no cambia.
 */
export function ordenarInstanciasParaVotante(instancias, now = new Date()) {
  const list = instancias || [];
  const abiertas = [];
  const resto = [];
  for (const instancia of list) {
    if (windowState(instancia, now) === "open") abiertas.push(instancia);
    else resto.push(instancia);
  }
  if (!abiertas.length) return list;
  return [...abiertas, ...resto];
}

export function toDatetimeLocalAR(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: AR_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value || "";
  const hour = get("hour") === "24" ? "00" : get("hour");
  return `${get("year")}-${get("month")}-${get("day")}T${hour}:${get("minute")}`;
}

/** Interpreta el valor de datetime-local como hora de Argentina y devuelve timestamptz con offset -03. */
export function fromDatetimeLocalAR(value) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  const withSeconds = raw.length === 16 ? `${raw}:00` : raw;
  const iso = `${withSeconds}-03:00`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return iso;
}

export function formatDateTimeAR(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: AR_TZ,
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

export function nextOrden(rows) {
  const max = (rows || []).reduce(
    (current, row) => Math.max(current, Number(row?.orden) || 0),
    0,
  );
  return max + 1;
}

function unwrapRpcJson(data) {
  if (typeof data === "string") {
    try {
      return JSON.parse(data);
    } catch {
      return data;
    }
  }
  return data;
}

export function rowsFromRpc(data) {
  const value = unwrapRpcJson(data);
  if (Array.isArray(value)) return value;
  return [];
}

export function rpcFailure(data, error) {
  if (error) return error.message || "No se pudo completar la operación.";
  const value = unwrapRpcJson(data);
  if (
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    value.ok === false
  ) {
    return value.error || "La operación no se pudo completar.";
  }
  return "";
}

export function friendlySchemaError(error) {
  const msg = error?.message || "No se pudo cargar Concerto.";
  if (
    /concerto_/i.test(msg) &&
    /schema cache|does not exist|Could not find|relation/i.test(msg)
  ) {
    return "Concerto todavía no está disponible en la base. Cuando la migración esté aplicada, recargá esta pantalla.";
  }
  return msg;
}

function sortByOrden(rows) {
  return [...(rows || [])].sort((a, b) => {
    const oa = Number(a.orden) || 0;
    const ob = Number(b.orden) || 0;
    if (oa !== ob) return oa - ob;
    return Number(a.id) - Number(b.id);
  });
}

async function selectIn(supabase, table, columns, column, ids, orderColumn) {
  if (!ids?.length) return { data: [], error: null };
  let query = supabase.from(table).select(columns).in(column, ids);
  if (orderColumn) query = query.order(orderColumn, { ascending: true });
  return query;
}

/**
 * Participantes asignados a esas instancias. Un inscripto sin `id_instancia` no entra
 * en boleta, promedios, ranking, tabla de la instancia, orden ni bloque de gira.
 */
async function selectParticipantesAsignados(supabase, columns, instanciaIds, orderColumn) {
  if (!instanciaIds?.length) return { data: [], error: null };
  let query = supabase
    .from("concerto_participantes")
    .select(columns)
    .not("id_instancia", "is", null)
    .in("id_instancia", instanciaIds);
  if (orderColumn) query = query.order(orderColumn, { ascending: true });
  return query;
}

/** Hasta dos integrantes por participante, en el mismo orden que la tabla (id de integrante). */
async function integrantesPorParticipante(supabase, participanteIds) {
  const { data: links, error: linkError } = await selectIn(
    supabase,
    "concerto_participante_integrantes",
    "id_participante, id_integrante",
    "id_participante",
    participanteIds,
    "id_integrante",
  );
  if (linkError) return { map: new Map(), error: linkError };

  const integranteIds = [
    ...new Set((links || []).map((link) => link.id_integrante).filter((id) => id != null)),
  ];
  const { data: personas, error: personasError } = await selectIn(
    supabase,
    "integrantes",
    "id, nombre, apellido, nombre_preferencia, apellido_preferencia, instrumentos(instrumento)",
    "id",
    integranteIds,
  );
  if (personasError) return { map: new Map(), error: personasError };

  const personasById = new Map((personas || []).map((persona) => [String(persona.id), persona]));
  const map = new Map();
  for (const link of links || []) {
    const key = String(link.id_participante);
    if (!map.has(key)) map.set(key, []);
    const list = map.get(key);
    if (list.length >= 2) continue;
    const persona = personasById.get(String(link.id_integrante));
    list.push(
      persona || {
        id: link.id_integrante,
        nombre: "",
        apellido: "",
      },
    );
  }
  return { map, error: null };
}

/** Instancias en las que esta persona fue agregada a mano como votante. */
export async function instanciasDeVotanteExtra(supabase, userId, instanciaIds) {
  const id = Number(userId);
  const ids = [
    ...new Set(
      (instanciaIds || [])
        .filter((item) => item != null)
        .map((item) => Number(item))
        .filter((item) => Number.isFinite(item)),
    ),
  ];
  if (!Number.isFinite(id) || !ids.length) return { ids: new Set(), error: null };
  const { data, error } = await supabase
    .from("concerto_instancia_votantes")
    .select("id_instancia")
    .eq("id_integrante", id)
    .in("id_instancia", ids);
  if (error) return { ids: new Set(), error };
  return {
    ids: new Set((data || []).map((row) => String(row.id_instancia))),
    error: null,
  };
}

async function votantesExtraPorInstancia(supabase, instanciaIds) {
  const { data: links, error } = await selectIn(
    supabase,
    "concerto_instancia_votantes",
    "id_instancia, id_integrante",
    "id_instancia",
    instanciaIds,
  );
  if (error) return { map: new Map(), error };
  const integranteIds = [
    ...new Set((links || []).map((link) => link.id_integrante).filter((item) => item != null)),
  ];
  const { data: personas, error: personasError } = await selectIn(
    supabase,
    "integrantes",
    "id, nombre, apellido, nombre_preferencia, apellido_preferencia",
    "id",
    integranteIds,
  );
  if (personasError) return { map: new Map(), error: personasError };
  const personasById = new Map((personas || []).map((persona) => [String(persona.id), persona]));
  const map = new Map();
  for (const link of links || []) {
    const key = String(link.id_instancia);
    if (!map.has(key)) map.set(key, []);
    const persona = personasById.get(String(link.id_integrante));
    map.get(key).push(
      persona || {
        id: link.id_integrante,
        nombre: "",
        apellido: "",
      },
    );
  }
  for (const list of map.values()) {
    list.sort((a, b) => formatPersonaLista(a).localeCompare(formatPersonaLista(b), "es"));
  }
  return { map, error: null };
}

/**
 * Girás en las que esta persona está convocada según fetchRosterForGira
 * y no figura ausente. No recalcula ensambles ni exclusiones.
 */
export async function girasElectorado(supabase, userId, giraIds) {
  const ids = [
    ...new Set(
      (giraIds || [])
        .filter((id) => id != null)
        .map((id) => Number(id))
        .filter((id) => Number.isFinite(id)),
    ),
  ];
  if (!ids.length || !Number.isFinite(Number(userId))) {
    return { giras: new Set(), error: null };
  }
  const { data: programas, error } = await supabase
    .from("programas")
    .select("id, fecha_desde, fecha_hasta")
    .in("id", ids);
  if (error) return { giras: new Set(), error };

  const giras = new Set();
  try {
    await Promise.all(
      (programas || []).map(async (gira) => {
        const { roster } = await fetchRosterForGira(supabase, gira, { lite: true });
        const row = (roster || []).find((person) => String(person.id) === String(userId));
        if (row && estadoCuentaComoElector(row.estado_gira)) giras.add(String(gira.id));
      }),
    );
  } catch (err) {
    return { giras: new Set(), error: err };
  }
  return { giras, error: null };
}

export async function musicianCanSeeConcerto(supabase, userId) {
  const id = Number(userId);
  if (!Number.isFinite(id)) return false;

  const inscripcion = await fetchInscripcionEdiciones(supabase, id);
  if (!inscripcion.error && inscripcion.ids.size > 0) return true;

  const { data: ediciones, error: edError } = await supabase
    .from("concerto_ediciones")
    .select("id, visible_desde, visible_hasta");
  if (edError || !ediciones?.length) return false;

  const visibleIds = ediciones
    .filter((edicion) => editionVisibleNow(edicion))
    .map((edicion) => edicion.id);
  if (!visibleIds.length) return false;

  const { data: instancias, error: instError } = await supabase
    .from("concerto_instancias")
    .select("id, id_edicion, id_gira")
    .in("id_edicion", visibleIds);
  if (instError || !instancias?.length) return false;

  const extra = await instanciasDeVotanteExtra(
    supabase,
    id,
    instancias.map((instancia) => instancia.id),
  );
  if (extra.error) return false;
  if (instancias.some((instancia) => extra.ids.has(String(instancia.id)))) return true;

  const { data: me, error: meError } = await supabase
    .from("integrantes")
    .select("id, condicion, es_simulacion")
    .eq("id", id)
    .maybeSingle();
  if (meError || !isEstableReal(me)) return false;

  const giraIds = [
    ...new Set(
      instancias.map((instancia) => instancia.id_gira).filter((giraId) => giraId != null),
    ),
  ];
  const { giras, error: rosterError } = await girasElectorado(supabase, id, giraIds);
  if (rosterError) return false;
  return instancias.some(
    (instancia) => instancia.id_gira != null && giras.has(String(instancia.id_gira)),
  );
}

export async function fetchEdiciones(supabase) {
  return supabase
    .from("concerto_ediciones")
    .select("id, nombre, visible_desde, visible_hasta, inscripcion_hasta")
    .order("id", { ascending: false });
}

/** El minuto de `inscripcion_hasta` cuenta completo, igual que en la base. */
export function inscripcionAbierta(edicion, now = new Date()) {
  if (!edicion?.inscripcion_hasta) return false;
  const hasta = new Date(edicion.inscripcion_hasta).getTime();
  if (!Number.isFinite(hasta)) return false;
  const limite = Math.floor(hasta / 60000) * 60000 + 60000;
  return now.getTime() < limite;
}

/**
 * Ediciones donde este integrante ve la pestaña Inscripción: abiertas, o con propuesta suya
 * mientras la edición es visible.
 */
export async function fetchInscripcionEdiciones(supabase, userId) {
  const id = Number(userId);
  if (!Number.isFinite(id)) return { ids: new Set(), error: null };
  const { data, error } = await supabase.rpc("concerto_inscripcion_ediciones", {
    p_id_integrante: id,
  });
  if (error) return { ids: new Set(), error };
  return {
    ids: new Set(rowsFromRpc(data).map((row) => String(row.id_edicion))),
    error: null,
  };
}

export async function fetchEditionChoices(supabase, userId, isStaff) {
  const { data, error } = await fetchEdiciones(supabase);
  if (error) return { ediciones: [], inscripcionIds: new Set(), error };
  const all = data || [];
  if (isStaff) return { ediciones: all, inscripcionIds: new Set(), error: null };

  const insc = await fetchInscripcionEdiciones(supabase, userId);
  if (insc.error) return { ediciones: [], inscripcionIds: new Set(), error: insc.error };
  const inscripcionIds = insc.ids;
  const conInscripcion = () => ({
    ediciones: all.filter((edicion) => inscripcionIds.has(String(edicion.id))),
    inscripcionIds,
    error: null,
  });

  const visible = all.filter((edicion) => editionVisibleNow(edicion));
  if (!visible.length) return conInscripcion();

  const { data: instancias, error: instError } = await supabase
    .from("concerto_instancias")
    .select("id, id_edicion, id_gira")
    .in(
      "id_edicion",
      visible.map((edicion) => edicion.id),
    );
  if (instError) return { ediciones: [], inscripcionIds, error: instError };
  if (!instancias?.length) return conInscripcion();

  const id = Number(userId);
  const extra = await instanciasDeVotanteExtra(
    supabase,
    id,
    instancias.map((instancia) => instancia.id),
  );
  if (extra.error) return { ediciones: [], inscripcionIds, error: extra.error };

  const allowed = new Set(
    instancias
      .filter((instancia) => extra.ids.has(String(instancia.id)))
      .map((instancia) => String(instancia.id_edicion)),
  );

  const { data: me, error: meError } = await supabase
    .from("integrantes")
    .select("id, condicion, es_simulacion")
    .eq("id", id)
    .maybeSingle();
  if (meError) return { ediciones: [], inscripcionIds, error: meError };

  if (isEstableReal(me)) {
    const giraIds = [
      ...new Set(
        instancias.map((instancia) => instancia.id_gira).filter((giraId) => giraId != null),
      ),
    ];
    const { giras: girasOk, error: rosterError } = await girasElectorado(supabase, id, giraIds);
    if (rosterError) return { ediciones: [], inscripcionIds, error: rosterError };
    for (const instancia of instancias) {
      if (instancia.id_gira != null && girasOk.has(String(instancia.id_gira))) {
        allowed.add(String(instancia.id_edicion));
      }
    }
  }

  return {
    ediciones: all.filter(
      (edicion) =>
        (editionVisibleNow(edicion) && allowed.has(String(edicion.id))) ||
        inscripcionIds.has(String(edicion.id)),
    ),
    inscripcionIds,
    error: null,
  };
}

export async function fetchEditionBundle(supabase, edicionId, userId) {
  const { data: instanciasRaw, error: instError } = await supabase
    .from("concerto_instancias")
    .select("id, id_edicion, id_gira, titulo, abre_en, cierra_en, orden")
    .eq("id_edicion", edicionId)
    .order("orden", { ascending: true });
  if (instError) return { instancias: [], error: instError };

  const instancias = sortByOrden(instanciasRaw || []);
  const instanciaIds = instancias.map((instancia) => instancia.id);
  const { data: participantesRaw, error: partError } = await selectParticipantesAsignados(
    supabase,
    "id, id_edicion, id_instancia, fragmento_solista, fragmento_orquesta, orden, id_repertorio_obra, id_obra",
    instanciaIds,
    "orden",
  );
  if (partError) return { instancias: [], error: partError };

  const participantes = sortByOrden(participantesRaw || []);
  const rowIds = participantes
    .map((participante) => participante.id_repertorio_obra)
    .filter((id) => id != null);
  const { data: repertoireRows, error: repertoireError } = await selectIn(
    supabase,
    "repertorio_obras",
    REPERTOIRE_ROW_SELECT,
    "id",
    rowIds,
  );
  if (repertoireError) return { instancias: [], error: repertoireError };
  const repertoireById = new Map(
    (repertoireRows || []).map((row) => [String(row.id), row]),
  );
  const participanteIds = participantes.map((participante) => participante.id);
  const { map: linksByParticipante, error: linkError } = await integrantesPorParticipante(
    supabase,
    participanteIds,
  );
  if (linkError) return { instancias: [], error: linkError };

  const giraIds = [
    ...new Set(instancias.map((instancia) => instancia.id_gira).filter((id) => id != null)),
  ];
  const { data: giras, error: girasError } = await selectIn(
    supabase,
    "programas",
    "id, nombre_gira, nomenclador, fecha_desde, fecha_hasta",
    "id",
    giraIds,
  );
  if (girasError) return { instancias: [], error: girasError };

  const id = Number(userId);
  let me = null;
  let girasOk = new Set();
  let extraIds = new Set();
  const extraLista = await votantesExtraPorInstancia(supabase, instanciaIds);
  if (extraLista.error) return { instancias: [], error: extraLista.error };
  if (Number.isFinite(id)) {
    const { data: meRow, error: meError } = await supabase
      .from("integrantes")
      .select("id, condicion, es_simulacion")
      .eq("id", id)
      .maybeSingle();
    if (meError) return { instancias: [], error: meError };
    me = meRow;
    extraIds = new Set(
      [...extraLista.map.entries()]
        .filter(([, list]) => list.some((persona) => String(persona.id) === String(id)))
        .map(([key]) => key),
    );
    if (isEstableReal(me) && giraIds.length) {
      const electorado = await girasElectorado(supabase, id, giraIds);
      if (electorado.error) return { instancias: [], error: electorado.error };
      girasOk = electorado.giras;
    }
  }
  const girasById = new Map((giras || []).map((gira) => [String(gira.id), gira]));
  const participantesByInstancia = new Map();
  for (const participante of participantes) {
    const key = String(participante.id_instancia);
    if (!participantesByInstancia.has(key)) participantesByInstancia.set(key, []);
    participantesByInstancia.get(key).push({
      ...participante,
      integrantes: linksByParticipante.get(String(participante.id)) || [],
      repertorio_obra:
        participante.id_repertorio_obra != null
          ? repertoireById.get(String(participante.id_repertorio_obra)) || null
          : null,
    });
  }

  return {
    instancias: instancias.map((instancia) => ({
      ...instancia,
      gira: instancia.id_gira != null ? girasById.get(String(instancia.id_gira)) || null : null,
      participantes: participantesByInstancia.get(String(instancia.id)) || [],
      votantesExtra: extraLista.map.get(String(instancia.id)) || [],
      esElectorado:
        extraIds.has(String(instancia.id)) ||
        (isEstableReal(me) &&
          instancia.id_gira != null &&
          girasOk.has(String(instancia.id_gira))),
    })),
    error: null,
  };
}

export async function fetchProgramasOptions(supabase) {
  const { data, error } = await supabase
    .from("programas")
    .select("id, nombre_gira, nomenclador, fecha_desde")
    .order("fecha_desde", { ascending: false })
    .limit(500);
  if (error) return { options: [], error };
  return {
    options: (data || []).map((gira) => ({
      id: gira.id,
      label: formatGiraLabel(gira),
      subLabel: gira.fecha_desde || "",
    })),
    error: null,
  };
}

export async function fetchVotantesExtraOptions(supabase) {
  const { data, error } = await supabase
    .from("integrantes")
    .select(
      "id, nombre, apellido, nombre_preferencia, apellido_preferencia, condicion, es_simulacion",
    )
    .or("es_simulacion.is.null,es_simulacion.eq.false");
  if (error) return { options: [], error };
  return {
    options: (data || [])
      .filter((persona) => esCandidatoVotanteExtra(persona))
      .map((persona) => {
        const label = formatPersonaLista(persona);
        const legal = legalApellidoNombre(persona);
        return {
          id: persona.id,
          label,
          ...(legal && legal !== label ? { subLabel: legal } : {}),
        };
      })
      .sort((a, b) => a.label.localeCompare(b.label, "es")),
    error: null,
  };
}

export async function addVotanteExtra(supabase, idInstancia, idIntegrante) {
  const id = Number(idIntegrante);
  if (!Number.isFinite(id)) return { error: { message: "Elegí un músico." } };
  const { error } = await supabase.from("concerto_instancia_votantes").insert({
    id_instancia: idInstancia,
    id_integrante: id,
  });
  if (error?.code === "23505") {
    return { error: { message: "Esa persona ya vota en esta instancia." } };
  }
  return { error };
}

export async function removeVotanteExtra(supabase, idInstancia, idIntegrante) {
  const { error } = await supabase
    .from("concerto_instancia_votantes")
    .delete()
    .eq("id_instancia", idInstancia)
    .eq("id_integrante", idIntegrante);
  return { error };
}

export async function fetchIntegrantesOptions(supabase) {
  const { data, error } = await supabase
    .from("integrantes")
    .select(
      "id, nombre, apellido, nombre_preferencia, apellido_preferencia, es_simulacion",
    )
    .or("es_simulacion.is.null,es_simulacion.eq.false");
  if (error) return { options: [], error };
  return {
    options: (data || [])
      .filter((persona) => persona.es_simulacion !== true)
      .map((persona) => {
        const label = formatPersonaLista(persona);
        const legal = legalApellidoNombre(persona);
        return {
          id: persona.id,
          label,
          ...(legal && legal !== label ? { subLabel: legal } : {}),
        };
      })
      .sort((a, b) => a.label.localeCompare(b.label, "es")),
    error: null,
  };
}

export async function fetchPromedios(supabase, viewerId, instanciaId) {
  const { data, error } = await supabase.rpc("concerto_promedios", {
    p_id_viewer: Number(viewerId),
    p_id_instancia: instanciaId,
  });
  const failure = rpcFailure(data, error);
  return { rows: failure ? [] : rowsFromRpc(data), error: failure || null };
}

export async function fetchBoleta(supabase, votanteId, instanciaId) {
  const { data, error } = await supabase.rpc("concerto_mi_boleta", {
    p_id_votante: Number(votanteId),
    p_id_instancia: instanciaId,
  });
  const failure = rpcFailure(data, error);
  const scores = {};
  if (!failure) {
    for (const row of rowsFromRpc(data)) {
      if (row?.id_participante == null || row.puntaje == null) continue;
      const puntaje = Number(row.puntaje);
      if (Number.isFinite(puntaje)) scores[String(row.id_participante)] = puntaje;
    }
  }
  return { scores, error: failure || null };
}

export async function guardarBoleta(supabase, votanteId, instanciaId, puntajes) {
  const { data, error } = await supabase.rpc("concerto_guardar_boleta", {
    p_id_votante: Number(votanteId),
    p_id_instancia: instanciaId,
    p_puntajes: puntajes.map((item) => ({
      id_participante: Number(item.id_participante),
      puntaje: Number(item.puntaje),
    })),
  });
  const failure = rpcFailure(data, error);
  return { error: failure || null };
}

export async function guardarPuntaje(supabase, votanteId, instanciaId, participanteId, puntaje) {
  return guardarBoleta(supabase, votanteId, instanciaId, [
    { id_participante: participanteId, puntaje },
  ]);
}

export async function borrarPuntaje(supabase, votanteId, instanciaId, participanteId) {
  const { data, error } = await supabase.rpc("concerto_borrar_puntaje", {
    p_id_votante: Number(votanteId),
    p_id_instancia: instanciaId,
    p_id_participante: Number(participanteId),
  });
  const failure = rpcFailure(data, error);
  return { error: failure || null };
}

export async function createEdicion(supabase, { nombre, visibleDesde, visibleHasta }) {
  const { data, error } = await supabase
    .from("concerto_ediciones")
    .insert({
      nombre,
      visible_desde: visibleDesde,
      visible_hasta: visibleHasta,
    })
    .select("id")
    .single();
  return { id: data?.id ?? null, error };
}

export async function updateEdicion(
  supabase,
  id,
  { nombre, visibleDesde, visibleHasta, inscripcionHasta },
) {
  const { error } = await supabase
    .from("concerto_ediciones")
    .update({
      nombre,
      visible_desde: visibleDesde,
      visible_hasta: visibleHasta,
      ...(inscripcionHasta !== undefined ? { inscripcion_hasta: inscripcionHasta } : {}),
    })
    .eq("id", id);
  return { error };
}

export async function createInstancia(supabase, { idEdicion, idGira, titulo, orden }) {
  const { data, error } = await supabase
    .from("concerto_instancias")
    .insert({
      id_edicion: idEdicion,
      id_gira: idGira,
      titulo,
      orden,
    })
    .select("id")
    .single();
  return { id: data?.id ?? null, error };
}

export async function updateInstancia(supabase, id, { titulo, abreEn, cierraEn }) {
  const { error } = await supabase
    .from("concerto_instancias")
    .update({
      titulo,
      abre_en: abreEn,
      cierra_en: cierraEn,
    })
    .eq("id", id);
  return { error };
}

export async function deleteInstancia(supabase, instancia) {
  for (const participante of instancia.participantes || []) {
    if (!participante.id_repertorio_obra) continue;
    const { error } = await unlinkParticipanteObra(supabase, {
      participante,
      idGira: instancia.id_gira,
    });
    if (error) return { error };
  }
  const ids = (instancia.participantes || []).map((participante) => participante.id);
  if (ids.length) {
    const { error: linkError } = await supabase
      .from("concerto_participante_integrantes")
      .delete()
      .in("id_participante", ids);
    if (linkError) return { error: linkError };
    const { error: partError } = await supabase
      .from("concerto_participantes")
      .delete()
      .eq("id_instancia", instancia.id);
    if (partError) return { error: partError };
  }
  const { error } = await supabase
    .from("concerto_instancias")
    .delete()
    .eq("id", instancia.id);
  if (error) return { error };
  if (instancia.id_gira == null) return { error: null };
  return reconcileConcertoBlock(supabase, instancia.id_gira);
}

function camposFragmento(fragmentoSolista, fragmentoOrquesta) {
  return {
    fragmento_solista: textoFragmento(fragmentoSolista) || null,
    fragmento_orquesta: textoFragmento(fragmentoOrquesta) || null,
  };
}

export async function saveParticipante(
  supabase,
  { id, idInstancia, fragmentoSolista, fragmentoOrquesta, orden, integranteIds },
) {
  let participanteId = id;
  let created = false;
  const campos = camposFragmento(fragmentoSolista, fragmentoOrquesta);
  if (!participanteId) {
    const { data, error } = await supabase
      .from("concerto_participantes")
      .insert({
        id_instancia: idInstancia,
        orden,
        ...campos,
      })
      .select("id")
      .single();
    if (error) return { error };
    participanteId = data.id;
    created = true;
  } else {
    const { error } = await supabase
      .from("concerto_participantes")
      .update(campos)
      .eq("id", participanteId);
    if (error) return { error };
    const { error: deleteError } = await supabase
      .from("concerto_participante_integrantes")
      .delete()
      .eq("id_participante", participanteId);
    if (deleteError) return { error: deleteError };
  }

  if (integranteIds.length) {
    const { error } = await supabase.from("concerto_participante_integrantes").insert(
      integranteIds.map((idIntegrante) => ({
        id_participante: participanteId,
        id_integrante: Number(idIntegrante),
      })),
    );
    if (error) {
      if (created) {
        await supabase.from("concerto_participantes").delete().eq("id", participanteId);
      }
      return { error };
    }
  }
  return { error: null, id: participanteId };
}

export async function deleteParticipante(supabase, participante, idGira, { reportDrive = false } = {}) {
  const rowId = resolveRowId(participante);
  if (rowId) {
    const { error } = await unlinkParticipanteObra(supabase, {
      participante: { ...participante, id_repertorio_obra: rowId },
      idGira,
      reportDrive,
    });
    if (error) return { error };
  }
  const participanteId = participante?.id ?? participante;
  const { error: linkError } = await supabase
    .from("concerto_participante_integrantes")
    .delete()
    .eq("id_participante", participanteId);
  if (linkError) return { error: linkError };
  const { error } = await supabase
    .from("concerto_participantes")
    .delete()
    .eq("id", participanteId);
  return { error };
}

export async function saveFragmentos(supabase, participanteId, fragmentoSolista, fragmentoOrquesta) {
  const { error } = await supabase
    .from("concerto_participantes")
    .update(camposFragmento(fragmentoSolista, fragmentoOrquesta))
    .eq("id", participanteId);
  return { error };
}

/** Participantes de la gira vinculados a una fila de repertorio, para el bloque de solo lectura. */
export async function fetchConcertoPorRepertorio(supabase, programId) {
  if (programId == null) return { byRowId: {}, error: null };
  const { data: instancias, error: instError } = await supabase
    .from("concerto_instancias")
    .select("id")
    .eq("id_gira", programId);
  if (instError) return { byRowId: {}, error: instError };
  const instanciaIds = (instancias || []).map((row) => row.id);
  if (!instanciaIds.length) return { byRowId: {}, error: null };
  const { data: participantes, error: partError } = await selectParticipantesAsignados(
    supabase,
    "id, fragmento_solista, fragmento_orquesta, id_repertorio_obra",
    instanciaIds,
  );
  if (partError) return { byRowId: {}, error: partError };
  const linked = (participantes || []).filter((row) => row.id_repertorio_obra != null);
  if (!linked.length) return { byRowId: {}, error: null };
  const { map, error: namesError } = await integrantesPorParticipante(
    supabase,
    linked.map((row) => row.id),
  );
  if (namesError) return { byRowId: {}, error: namesError };
  const byRowId = {};
  for (const row of linked) {
    byRowId[String(row.id_repertorio_obra)] = {
      nombre: formatParticipanteNombres(map.get(String(row.id)) || []) || "Sin nombre",
      solista: textoFragmento(row.fragmento_solista),
      orquesta: textoFragmento(row.fragmento_orquesta),
    };
  }
  return { byRowId, error: null };
}

const rowIdByParticipante = new Map();

function resolveRowId(participante) {
  const key = String(participante?.id ?? "");
  if (rowIdByParticipante.has(key)) return rowIdByParticipante.get(key);
  return participante?.id_repertorio_obra ?? null;
}

function rememberRow(participanteId, rowId) {
  const key = String(participanteId ?? "");
  if (!key) return;
  if (rowId == null) rowIdByParticipante.delete(key);
  else rowIdByParticipante.set(key, rowId);
}

/** Al sacar un participante de su instancia, la fila del bloque deja de ser suya. */
export function forgetParticipanteRow(participanteId) {
  rememberRow(participanteId, null);
}

export async function linkParticipanteObra(
  supabase,
  { participante, idGira, idObra, reportDrive = false },
) {
  if (idGira == null) {
    return {
      error: {
        message: "Esta instancia no tiene gira. Asigná una gira para vincular la obra.",
      },
    };
  }
  const block = await ensureConcertoBlock(supabase, idGira);
  if (block.error || !block.id) {
    return { error: block.error || { message: "No se pudo preparar el bloque de repertorio." } };
  }

  const previousObraId = participante?.repertorio_obra?.id_obra ?? null;
  let rowId = resolveRowId(participante);
  if (rowId && previousObraId && String(previousObraId) !== String(idObra)) {
    const drive = await invokeDrive(supabase, {
      action: "delete_work_shortcuts",
      programId: idGira,
      obraId: previousObraId,
    });
    if (reportDrive && drive.error) return { error: drive.error };
  }

  if (rowId) {
    const { error } = await supabase
      .from("repertorio_obras")
      .update({ id_repertorio: block.id, id_obra: idObra })
      .eq("id", rowId);
    if (error) return { error };
  } else {
    const { data, error } = await supabase
      .from("repertorio_obras")
      .insert({
        id_repertorio: block.id,
        id_obra: idObra,
        orden: Number(participante?.orden) || 0,
      })
      .select("id")
      .single();
    if (error) return { error };
    rowId = data.id;
    const { error: fkError } = await supabase
      .from("concerto_participantes")
      .update({ id_repertorio_obra: rowId })
      .eq("id", participante.id);
    if (fkError) {
      await supabase.from("repertorio_obras").delete().eq("id", rowId);
      return { error: fkError };
    }
  }

  rememberRow(participante.id, rowId);
  return { error: null, rowId };
}

export async function unlinkParticipanteObra(
  supabase,
  { participante, idGira, reportDrive = false },
) {
  const rowId = resolveRowId(participante);
  if (!rowId) return { error: null };
  const { data: row, error: readError } = await supabase
    .from("repertorio_obras")
    .select("id, id_obra")
    .eq("id", rowId)
    .maybeSingle();
  if (readError) return { error: readError };
  if (row) {
    const { error } = await deleteRepertoireRows(supabase, idGira, [row], { reportDrive });
    if (error) return { error };
  }
  rememberRow(participante.id, null);
  return { error: null };
}

export async function moveParticipante(
  supabase,
  { participante, origenGiraId, destino, orden, reportDrive = false },
) {
  const idObra = participante?.repertorio_obra?.id_obra ?? null;
  const rowId = participante?.id_repertorio_obra ?? null;
  const destinoGiraId = destino?.id_gira ?? null;

  if (rowId && idObra && destinoGiraId != null) {
    const block = await ensureConcertoBlock(supabase, destinoGiraId);
    if (block.error || !block.id) {
      return { error: block.error || { message: "No se pudo preparar el bloque de destino." } };
    }
    if (origenGiraId != null && String(origenGiraId) !== String(destinoGiraId)) {
      const drive = await invokeDrive(supabase, {
        action: "delete_work_shortcuts",
        programId: origenGiraId,
        obraId: idObra,
      });
      if (reportDrive && drive.error) return { error: drive.error };
    }
    const { error } = await supabase
      .from("repertorio_obras")
      .update({ id_repertorio: block.id, orden })
      .eq("id", rowId);
    if (error) return { error };
  } else if (rowId) {
    const { error } = await deleteRepertoireRows(
      supabase,
      origenGiraId,
      [{ id: rowId, id_obra: idObra }],
      { reportDrive },
    );
    if (error) return { error };
  }

  const { error } = await supabase
    .from("concerto_participantes")
    .update({
      id_instancia: destino.id,
      orden,
      id_repertorio_obra: rowId && idObra && destinoGiraId != null ? rowId : null,
    })
    .eq("id", participante.id);
  if (error) return { error };

  const keptRow = rowId && idObra && destinoGiraId != null ? rowId : null;
  rememberRow(participante.id, keptRow);
  return { error: null };
}

export function moverEnLista(participantes, participanteId, direction) {
  const list = sortByOrden(participantes);
  const index = list.findIndex((item) => String(item.id) === String(participanteId));
  const target = index + direction;
  if (index < 0 || target < 0 || target >= list.length) return null;
  const next = [...list];
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item);
  return next.map((participante, i) => ({ ...participante, orden: i + 1 }));
}

async function saveParticipanteOrden(supabase, participantes) {
  for (let i = 0; i < participantes.length; i += 1) {
    const orden = i + 1;
    const { error } = await supabase
      .from("concerto_participantes")
      .update({ orden })
      .eq("id", participantes[i].id);
    if (error) return { error };
  }
  return { error: null };
}

const ordenJobs = new Map();

function giraKey(idGira) {
  return idGira == null ? "sin-gira" : String(idGira);
}

function ensureOrdenJob(key, supabase, idGira) {
  let job = ordenJobs.get(key);
  if (!job) {
    job = {
      running: false,
      ordenByInstancia: new Map(),
      writes: [],
      dirty: false,
      supabase,
      idGira,
    };
    ordenJobs.set(key, job);
  }
  if (supabase) job.supabase = supabase;
  if (idGira !== undefined) job.idGira = idGira;
  return job;
}

function jobPending(job) {
  return job.ordenByInstancia.size > 0 || job.writes.length > 0 || job.dirty;
}

/**
 * Una cola por gira. Varios clics dejan el orden y las escrituras pendientes;
 * al vaciarse se reconcilia el bloque y las carpetas una sola vez.
 */
export function queueParticipanteReorder(supabase, idGira, participantes, instanciaId) {
  const key = giraKey(idGira);
  const job = ensureOrdenJob(key, supabase, idGira ?? null);
  const listKey = String(instanciaId ?? participantes?.[0]?.id_instancia ?? "lista");
  job.ordenByInstancia.set(listKey, participantes);
  if (!job.running) drainOrdenJob(key);
}

export function queueConcertoMutation(supabase, giraIds, write) {
  const unique = [];
  for (const idGira of giraIds || []) {
    const key = giraKey(idGira);
    if (unique.some((item) => item.key === key)) continue;
    unique.push({ key, idGira: idGira ?? null });
  }
  unique.sort((a, b) => Number(a.idGira == null) - Number(b.idGira == null));
  if (!unique.length) unique.push({ key: "sin-gira", idGira: null });
  const primary = unique[0];
  const job = ensureOrdenJob(primary.key, supabase, primary.idGira);
  job.writes.push(async () => {
    const result = await write();
    if (result?.error) return result;
    for (const extra of unique.slice(1)) {
      const other = ensureOrdenJob(extra.key, supabase, extra.idGira);
      other.dirty = true;
      if (!other.running) drainOrdenJob(extra.key);
    }
    return { error: null };
  });
  if (!job.running) drainOrdenJob(primary.key);
}

async function drainOrdenJob(key) {
  const job = ordenJobs.get(key);
  if (!job || job.running) return;
  job.running = true;
  const toastId = `concerto-orden-${key}`;
  try {
    while (jobPending(job)) {
      const structural = job.writes.length > 0;
      const ordering = job.ordenByInstancia.size > 0;
      if (structural || ordering) {
        toast.loading(structural ? "Sincronizando…" : "Sincronizando el orden…", { id: toastId });
      }
      const batch = job.writes.splice(0, job.writes.length);
      for (const fn of batch) {
        const result = await fn();
        if (result?.error) throw result.error;
      }
      if (job.writes.length) continue;
      if (job.ordenByInstancia.size) {
        const lists = [...job.ordenByInstancia.values()];
        job.ordenByInstancia.clear();
        for (const list of lists) {
          const saved = await saveParticipanteOrden(job.supabase, list);
          if (saved.error) throw saved.error;
        }
      }
      if (job.writes.length || job.ordenByInstancia.size) continue;
      if (job.idGira == null) {
        job.dirty = false;
        break;
      }
      job.dirty = false;
      toast.loading("Actualizando carpetas y bloque…", { id: toastId });
      const synced = await reconcileConcertoBlock(job.supabase, job.idGira, {
        reportDrive: true,
      });
      if (synced.error) throw synced.error;
    }
    toast.success(
      job.idGira == null ? "Cambios guardados" : "Carpetas y bloque actualizados",
      { id: toastId },
    );
  } catch (error) {
    toast.error(error?.message || "No se pudo sincronizar.", { id: toastId });
  } finally {
    job.running = false;
    if (jobPending(job)) drainOrdenJob(key);
  }
}

async function invokeDrive(supabase, body) {
  try {
    const { error } = await supabase.functions.invoke("manage-drive", { body });
    if (error) {
      console.error("manage-drive", error);
      return { error };
    }
    return { error: null };
  } catch (err) {
    console.error("manage-drive", err);
    return { error: err };
  }
}

async function deleteRepertoireRows(supabase, idGira, rows, { reportDrive = false } = {}) {
  const pending = (rows || []).filter((row) => row?.id != null);
  for (const row of pending) {
    if (idGira == null || row.id_obra == null) continue;
    const drive = await invokeDrive(supabase, {
      action: "delete_work_shortcuts",
      programId: idGira,
      obraId: row.id_obra,
    });
    if (reportDrive && drive.error) return { error: drive.error };
  }
  const ids = pending.map((row) => row.id);
  if (!ids.length) return { error: null };
  const { error } = await supabase.from("repertorio_obras").delete().in("id", ids);
  return { error };
}

async function ensureConcertoBlock(supabase, idGira) {
  const { data, error } = await supabase
    .from("programas_repertorios")
    .select("id")
    .eq("id_programa", idGira)
    .eq("nombre", CONCERTO_BLOCK_NAME)
    .order("id", { ascending: true })
    .limit(1);
  if (error) return { id: null, error };
  if (data?.[0]?.id) return { id: data[0].id, error: null };

  const { data: existing, error: listError } = await supabase
    .from("programas_repertorios")
    .select("orden")
    .eq("id_programa", idGira);
  if (listError) return { id: null, error: listError };
  const orden =
    (existing || []).reduce((max, row) => Math.max(max, Number(row.orden) || 0), 0) + 1;
  const { data: created, error: insertError } = await supabase
    .from("programas_repertorios")
    .insert({ id_programa: idGira, nombre: CONCERTO_BLOCK_NAME, orden })
    .select("id")
    .single();
  return { id: created?.id ?? null, error: insertError };
}

/**
 * El bloque «Concerto Competition» de la gira queda igual a las obras vinculadas
 * de las instancias de esa gira. Si no queda ninguna, el bloque vacío se conserva:
 * el repertorio, al borrar la última obra, también deja el bloque.
 * No escribe `notas_especificas`: esa nota queda en el repertorio y se edita a mano.
 * No toca filas de otros bloques.
 */
export async function reconcileConcertoBlock(supabase, idGira, { reportDrive = false } = {}) {
  if (idGira == null) return { error: null };

  const { data: instancias, error: instError } = await supabase
    .from("concerto_instancias")
    .select("id, orden")
    .eq("id_gira", idGira);
  if (instError) return { error: instError };

  const instanciaIds = (instancias || []).map((instancia) => instancia.id);
  const { data: participantes, error: partError } = await selectParticipantesAsignados(
    supabase,
    "id, id_instancia, fragmento_solista, fragmento_orquesta, orden, id_repertorio_obra",
    instanciaIds,
  );
  if (partError) return { error: partError };

  const instOrden = new Map(
    (instancias || []).map((instancia) => [String(instancia.id), Number(instancia.orden) || 0]),
  );
  const linked = (participantes || [])
    .filter((participante) => participante.id_repertorio_obra != null)
    .sort((a, b) => {
      const ia = instOrden.get(String(a.id_instancia)) || 0;
      const ib = instOrden.get(String(b.id_instancia)) || 0;
      if (ia !== ib) return ia - ib;
      const oa = Number(a.orden) || 0;
      const ob = Number(b.orden) || 0;
      if (oa !== ob) return oa - ob;
      return Number(a.id) - Number(b.id);
    });

  const { data: blocks, error: blockError } = await supabase
    .from("programas_repertorios")
    .select("id")
    .eq("id_programa", idGira)
    .eq("nombre", CONCERTO_BLOCK_NAME)
    .order("id", { ascending: true })
    .limit(1);
  if (blockError) return { error: blockError };
  let blockId = blocks?.[0]?.id ?? null;

  if (!linked.length) {
    if (!blockId) return { error: null };
    const cleared = await deleteUnlinkedBlockRows(supabase, idGira, blockId, { reportDrive });
    if (cleared.error) return cleared;
    const drive = await invokeDrive(supabase, {
      action: "sync_repertoire_shortcuts",
      programId: idGira,
    });
    if (reportDrive && drive.error) return { error: drive.error };
    return { error: null };
  }

  if (!blockId) {
    const created = await ensureConcertoBlock(supabase, idGira);
    if (created.error || !created.id) return { error: created.error };
    blockId = created.id;
  }

  for (let i = 0; i < linked.length; i += 1) {
    const participante = linked[i];
    const { error } = await supabase
      .from("repertorio_obras")
      .update({
        id_repertorio: blockId,
        orden: i + 1,
      })
      .eq("id", participante.id_repertorio_obra);
    if (error) return { error };
  }

  const cleared = await deleteUnlinkedBlockRows(supabase, idGira, blockId, { reportDrive });
  if (cleared.error) return cleared;
  const drive = await invokeDrive(supabase, {
    action: "sync_repertoire_shortcuts",
    programId: idGira,
  });
  if (reportDrive && drive.error) return { error: drive.error };
  return { error: null };
}

async function deleteUnlinkedBlockRows(supabase, idGira, blockId, { reportDrive = false } = {}) {
  const { data: rows, error } = await supabase
    .from("repertorio_obras")
    .select("id, id_obra")
    .eq("id_repertorio", blockId);
  if (error) return { error };
  if (!rows?.length) return { error: null };
  const { data: owners, error: ownerError } = await supabase
    .from("concerto_participantes")
    .select("id_repertorio_obra")
    .not("id_instancia", "is", null)
    .in(
      "id_repertorio_obra",
      rows.map((row) => row.id),
    );
  if (ownerError) return { error: ownerError };
  const owned = new Set((owners || []).map((row) => String(row.id_repertorio_obra)));
  const extras = rows.filter((row) => !owned.has(String(row.id)));
  return deleteRepertoireRows(supabase, idGira, extras, { reportDrive });
}

/** Año de la edición (nombre «… 2026» o visible_desde). */
export function concertoEditionYear(edicion) {
  const fromName = String(edicion?.nombre || "").match(/\b(20\d{2})\b/);
  if (fromName) return fromName[1];
  const raw = edicion?.visible_desde || edicion?.visible_hasta || "";
  const fromDate = String(raw).match(/\b(20\d{2})\b/);
  return fromDate ? fromDate[1] : "";
}

/** Texto del badge de prensa: «Ganador de Concerto Competition (2026)». */
export function formatConcertoWinnerBadge(edicion) {
  const year = concertoEditionYear(edicion);
  return year
    ? `Ganador de Concerto Competition (${year})`
    : "Ganador de Concerto Competition";
}

/**
 * Select anidado para leer el vínculo de ganador desde `repertorio_obras`.
 * Requiere FK `repertorio_obras.id_concerto_participante`.
 */
export const REPERTORIO_OBRA_CONCERTO_GANADOR_EMBED = `
  id_concerto_participante,
  concerto_participantes!repertorio_obras_id_concerto_participante_fkey (
    id,
    concerto_instancias (
      id,
      concerto_ediciones ( id, nombre, visible_desde )
    ),
    concerto_participante_integrantes (
      id_integrante,
      integrantes ( id, nombre, apellido, nombre_preferencia, apellido_preferencia )
    )
  )
`.replace(/\s+/g, " ").trim();

/**
 * Normaliza el embed de ganador en una fila de `repertorio_obras`.
 * @returns {{ badge: string, solistasLabel: string, integranteIds: number[] } | null}
 */
export function concertoWinnerFromRepertorioObra(obraItem) {
  const participante = obraItem?.concerto_participantes;
  if (!participante?.id && obraItem?.id_concerto_participante == null) {
    return null;
  }
  const instancia = Array.isArray(participante?.concerto_instancias)
    ? participante.concerto_instancias[0]
    : participante?.concerto_instancias;
  const edicion = Array.isArray(instancia?.concerto_ediciones)
    ? instancia.concerto_ediciones[0]
    : instancia?.concerto_ediciones;
  const links = Array.isArray(participante?.concerto_participante_integrantes)
    ? participante.concerto_participante_integrantes
    : [];
  const integrantes = links
    .map((link) => link?.integrantes)
    .filter(Boolean);
  const integranteIds = links
    .map((link) => Number(link?.id_integrante ?? link?.integrantes?.id))
    .filter(Number.isFinite);
  const solistasLabel =
    formatParticipanteNombres(integrantes) ||
    (integranteIds.length ? "Solista" : "");
  return {
    badge: formatConcertoWinnerBadge(edicion),
    solistasLabel,
    integranteIds,
    participanteId: participante?.id ?? obraItem?.id_concerto_participante,
    editionYear: concertoEditionYear(edicion),
  };
}

/**
 * Mapa `id_programa → Map(id_integrante → { badge, editionYear })`
 * para marcar ganadores en el listado de giras (pocas filas: solo ejecuciones vinculadas).
 */
export async function fetchConcertoWinnersByProgramaIds(supabase, programIds) {
  const wanted = new Set(
    (programIds || [])
      .map(Number)
      .filter(Number.isFinite)
      .map(String),
  );
  if (!wanted.size) return new Map();

  const { data, error } = await supabase
    .from("repertorio_obras")
    .select(
      `
      id,
      id_concerto_participante,
      programas_repertorios!inner ( id_programa ),
      ${REPERTORIO_OBRA_CONCERTO_GANADOR_EMBED}
    `,
    )
    .not("id_concerto_participante", "is", null);

  if (error) {
    console.warn("[concerto] winners by programa:", error.message || error);
    return new Map();
  }

  const byPrograma = new Map();
  for (const row of data || []) {
    const programaId = Number(row?.programas_repertorios?.id_programa);
    if (!Number.isFinite(programaId) || !wanted.has(String(programaId))) {
      continue;
    }
    const winner = concertoWinnerFromRepertorioObra(row);
    if (!winner?.integranteIds?.length) continue;
    if (!byPrograma.has(String(programaId))) {
      byPrograma.set(String(programaId), new Map());
    }
    const perIntegrante = byPrograma.get(String(programaId));
    for (const integranteId of winner.integranteIds) {
      perIntegrante.set(String(integranteId), {
        badge: winner.badge,
        editionYear: winner.editionYear,
      });
    }
  }
  return byPrograma;
}

/** Lookup rápido: info de ganador del integrante en esa gira, o null. */
export function concertoWinnerForIntegrante(gira, integranteId) {
  const map = gira?.concerto_ganadores;
  if (!map || integranteId == null) return null;
  if (map instanceof Map) return map.get(String(integranteId)) || null;
  return map[String(integranteId)] || null;
}

/** ¿La gira tiene al menos un ganador de Concerto Competition? */
export function giraHasConcertoWinner(gira) {
  const map = gira?.concerto_ganadores;
  if (!map) return false;
  if (map instanceof Map) return map.size > 0;
  return Object.keys(map).length > 0;
}

/** Primer badge de la gira (para chip compacto en móvil). */
export function firstConcertoWinnerBadge(gira) {
  const map = gira?.concerto_ganadores;
  if (!map) return "";
  if (map instanceof Map) {
    for (const info of map.values()) {
      if (info?.badge) return info.badge;
    }
    return "";
  }
  for (const info of Object.values(map)) {
    if (info?.badge) return info.badge;
  }
  return "";
}

/** Año del primer ganador de la gira (chip corto «Ganador 2026»). */
export function firstConcertoWinnerYear(gira) {
  const map = gira?.concerto_ganadores;
  if (!map) return "";
  const values = map instanceof Map ? map.values() : Object.values(map);
  for (const info of values) {
    if (info?.editionYear) return String(info.editionYear);
    const fromBadge = String(info?.badge || "").match(/\((\d{4})\)/);
    if (fromBadge) return fromBadge[1];
  }
  return "";
}
