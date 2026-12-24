/**
 * Ficha IMSLP: leer versiones de score y de partes, y armar la selección guardada.
 * La lectura la hace la edge function `concerto-partitura` (`imslp_ficha`).
 */

async function invocarFicha(supabase, body) {
  const { data, error } = await supabase.functions.invoke("concerto-partitura", { body });
  if (error) return { ok: false, error: error.message || "No se pudo leer la ficha de IMSLP." };
  const payload = typeof data === "string" ? JSON.parse(data) : data;
  return payload || { ok: false, error: "No se pudo leer la ficha de IMSLP." };
}

export function fetchFichaImslp(supabase, url, participanteId = null) {
  return invocarFicha(supabase, { action: "imslp_ficha", url, participanteId });
}

const PAGINAS_IMSLP_NO_FICHA = /^(special|file|category|image|template|help|user|talk|imslp|mediawiki):/;

export function esFichaImslp(url) {
  const pagina = paginaImslp(url);
  return !!pagina && !PAGINAS_IMSLP_NO_FICHA.test(pagina);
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
  const [fallback] = String(version.label || "").split(" · ");
  return {
    ...extra,
    id: version.id,
    label: version.label,
    descripcion: version.descripcion || null,
    editor: version.editor || null,
    editorial: version.editorial || fallback || null,
    anio: version.anio || null,
    copyright: version.copyright || null,
    notas: version.notas || null,
    reprint: version.reprint || null,
    tipo: version.tipo || null,
    grabador: version.grabador || null,
    arreglista: version.arreglista || null,
    escaner: version.escaner || null,
    uploader: version.uploader || null,
    fecha: version.fecha || null,
    imslp_id: version.imslp_id || null,
    paginas: version.paginas || null,
    tamano: version.tamano || null,
    descargas: version.descargas ?? null,
    region: version.region || null,
    miniatura: version.miniatura || version.archivos?.[0]?.miniatura || null,
    archivos: (version.archivos || []).map((archivo) => ({
      nombre: archivo.nombre || null,
      url: archivo.url || null,
      miniatura: archivo.miniatura || null,
      tamano: archivo.tamano ?? null,
      imslp_id: archivo.imslp_id || null,
      paginas: archivo.paginas || null,
      descargas: archivo.descargas ?? null,
      region: archivo.region || null,
    })),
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

function nombresArchivo(version) {
  return (version?.archivos || []).map((archivo) => archivo.nombre).filter(Boolean);
}

function buscarVersion(versiones, guardada) {
  if (!guardada) return null;
  const nombres = nombresArchivo(guardada);
  return (
    (versiones || []).find((item) => guardada.id && item.id === guardada.id && item.label === guardada.label) ||
    (versiones || []).find((item) => item.label === guardada.label) ||
    (versiones || []).find((item) => nombres.length && nombresArchivo(item).some((nombre) => nombres.includes(nombre))) ||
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

/** Si hay una sola versión de score o de un grupo de partes, queda marcada. */
export function completarSeleccionUnica(ficha, seleccion) {
  const next = {
    scoreId: seleccion?.scoreId || "",
    partes: { ...(seleccion?.partes || {}) },
  };
  if (!next.scoreId && ficha?.scores?.length === 1) next.scoreId = ficha.scores[0].id;
  for (const grupo of ficha?.gruposPartes || []) {
    if (!next.partes[grupo.id] && grupo.versiones?.length === 1) {
      next.partes[grupo.id] = grupo.versiones[0].id;
    }
  }
  return next;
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
  const descargas =
    typeof version.descargas === "number" ? `${version.descargas.toLocaleString("es-AR")} descargas` : null;
  return [version.editor, version.editorial || version.label, version.anio, descargas].filter(Boolean).join(", ");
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
