/**
 * Ciclo de Cámara II — Nueva Música Argentina (NMA).
 * Constantes y helpers compartidos. Spec: docs/specs/ciclo-camara-nueva-musica-argentina.md
 */

export const CICLO_NMA_ANIO = 2027;
export const CICLO_NMA_MIN_MINUTOS = 40;
export const CICLO_NMA_MAX_MINUTOS = 60;
export const CICLO_NMA_MAX_ENSAMBLES = 2;

/** Prefijo de `programas.nombre_gira` del ciclo NMA (RPCs/UI). */
export const CICLO_CAMARA_II_NOMBRE_PREFIX = "Ciclo de Cámara II";

/** True si el nombre de gira/programa es del Ciclo de Cámara II (NMA). */
export function isCicloCamaraIiProgramNombre(nombre) {
  const n = String(nombre || "").trim();
  return (
    n.startsWith(CICLO_CAMARA_II_NOMBRE_PREFIX) ||
    n.startsWith("Ciclo de Camara II")
  );
}

/** Texto de fuente: constante única (cambiar acá si cambia la redacción). */
export const CICLO_NMA_FUENTE_PREFIJO =
  "Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente:";

/** Códigos guardados en `ciclo_camara_nma_obras.instituciones`. */
export const CICLO_NMA_INSTITUCIONES = {
  AAC: "Asociación Argentina de Compositores (AAC)",
  FAC: "Foro Argentino de Compositoras (FAC)",
  UNTREF: "Universidad Nacional de Tres de Febrero (UNTREF)",
};

export const CICLO_NMA_ORGANICOS = [
  { id: "cuarteto_cuerdas", label: "Cuarteto de cuerdas" },
  { id: "quinteto_cuerdas", label: "Quinteto de cuerdas" },
  { id: "metales", label: "Metales" },
  { id: "vientos", label: "Quinteto de vientos" },
  { id: "percusion", label: "Percusión" },
];

/** `ensambles.id_familia` → orgánicos que se muestran por defecto. */
export const CICLO_NMA_ORGANICOS_POR_FAMILIA = {
  Cuerdas: ["cuarteto_cuerdas", "quinteto_cuerdas"],
  Bronces: ["metales"],
  Maderas: ["vientos"],
  Percusión: ["percusion"],
};

export const CICLO_NMA_MATERIAL_ESTADOS = {
  completo: { label: "Material completo", short: "Completo" },
  sin_material: { label: "Sin material", short: "Sin material" },
  duracion_pendiente: { label: "Duración pendiente", short: "Dur. pendiente" },
};

/** Códigos internos que pueden aparecer en `notas` (separadas por « · ») → texto humano. `null` = ocultar. */
const CICLO_NMA_NOTA_TOKENS = {
  duracion_aproximada: "Duración aproximada",
  duracion_pendiente: "Duración a confirmar",
  sin_material: "Sin material",
  material_parcial: "Material parcial",
  completo: null,
};

/** Prefijo explícito con el que los agentes de carga marcan un segmento como interno. */
export const CICLO_NMA_NOTA_PREFIJO_INTERNO = "[interno]";

/**
 * Segmentos que son tecnicismos del pipeline de carga (ante la duda, internos).
 * Se evalúan sobre cada segmento de `notas` (separados por « · »).
 */
const CICLO_NMA_NOTA_INTERNA_RE = [
  /\bobras?\.id\b/i,
  /\bobra\s+#?\d{3,}/i,
  /\breutiliz/i,
  /\bpreexistent/i,
  /\bduda\b/i,
  /\bseed\b/i,
  /\bscripts?\b/i,
  /\bffprobe\b/i,
  /\bscore\s+[uú]nico\b/i,
  /\bqueda\s+como\s+score\b/i,
  /\bun\s+solo\s+pdf\b/i,
  /\bdivid/i,
  /\bdivisi[oó]n\b/i,
  /\bcombinad/i,
  /\bocr\b/i,
  /\bmanifiest/i,
  /\bpendiente\s+de\s+revisi/i,
  /\brevisar\b/i,
  /\bno\s+se\s+(copi|import|carg|reutiliz|reutilic)/i,
  /\basumid/i,
  /\bevidencia\b/i,
  /\bmp4\b/i,
  /\.txt\b/i,
  /\bnombre\s+del\s+archivo\b/i,
  /\bobra\s+nueva\b/i,
  /\bestaba\s+guardada\b/i,
  /\bla\s+bd\b|\bde\s+la\s+bd\b|\ben\s+la\s+bd\b/i,
  /\bsupabase\b/i,
  /\bdrive\b/i,
  /\bimslp\b/i,
];
/** «carpeta» es interno salvo que el segmento describa qué material hay («la carpeta solo trae…»). */
const CICLO_NMA_NOTA_CARPETA_RE = /\bcarpeta\b/i;
const CICLO_NMA_NOTA_CARPETA_PUBLICA_RE = /\bsolo\s+(hay|trae|tiene|incluye)\b/i;

function cicloNmaNotaEsInterna(segmento) {
  if (CICLO_NMA_NOTA_INTERNA_RE.some((re) => re.test(segmento))) return true;
  if (CICLO_NMA_NOTA_CARPETA_RE.test(segmento) && !CICLO_NMA_NOTA_CARPETA_PUBLICA_RE.test(segmento)) {
    return true;
  }
  return false;
}

/**
 * Traduce `notas` del catálogo y separa lo público de lo interno.
 *
 * Convención (ver spec): primero el texto público y después los segmentos internos, todos separados por « · »;
 * un segmento con prefijo `[interno] ` es siempre interno.
 * - Códigos conocidos (`duracion_aproximada`, `sin_material`, …) → español (públicos).
 * - Códigos técnicos desconocidos (snake_case) y marcas `Ciclo Cámara NMA [...]` / `[...]` → se descartan.
 * - Segmentos con tecnicismos del pipeline (obras.id, reutiliz…, duda, seed, script, ffprobe, SCORE único,
 *   dividir/combinado, OCR, manifiesto, pendiente de revisión…) → internos. Ante la duda, interno.
 *
 * Ejemplos (verificados en `cicloCamaraNma.notas.check.mjs`):
 * - «Trío: trompeta, corno y tuba · duracion_aproximada»
 *     → públicas: ["Trío: trompeta, corno y tuba", "Duración aproximada"], aproximada = true
 * - «Material parcial: la carpeta solo trae la parte de flauta y el audio»  → pública
 * - «Obra preexistente reutilizada (obras.id 3330); no se copió la carpeta del PDF» → interna
 * - «Duda con obras.id 3329 …» / «Un solo PDF (…): queda como SCORE» → internas
 * - «[interno] cualquier cosa» → interna (sin el prefijo)
 *
 * @returns {{
 *   publicas: string[], internas: string[],
 *   texto: string, textoInterno: string, aproximada: boolean,
 * }} `texto`/`textoInterno` = segmentos unidos con « · »; `aproximada` = la duración es aproximada.
 */
export function cicloNmaNotasLegibles(notas) {
  const partes = String(notas || "")
    .split("·")
    .map((p) => p.trim())
    .filter(Boolean);
  let aproximada = false;
  const publicas = [];
  const internas = [];
  const push = (lista, texto) => {
    if (texto && !lista.includes(texto)) lista.push(texto);
  };
  for (const parte of partes) {
    const key = parte.toLowerCase();
    if (key === "duracion_aproximada") aproximada = true;

    if (key.startsWith(CICLO_NMA_NOTA_PREFIJO_INTERNO)) {
      push(internas, parte.slice(CICLO_NMA_NOTA_PREFIJO_INTERNO.length).trim());
    } else if (Object.prototype.hasOwnProperty.call(CICLO_NMA_NOTA_TOKENS, key)) {
      push(publicas, CICLO_NMA_NOTA_TOKENS[key]);
    } else if (/^[a-z0-9]+(_[a-z0-9]+)+$/.test(key)) {
      // código interno sin traducción: se descarta
    } else if (/^ciclo c[aá]mara\b.*\[.*\]\s*$/i.test(parte) || /^\[[^\]]*\]$/.test(parte)) {
      // marca técnica de carga: se descarta
    } else if (cicloNmaNotaEsInterna(parte)) {
      push(internas, parte);
    } else {
      push(publicas, parte);
    }
  }
  const texto = publicas.join(" · ");
  if (!aproximada && /\baproximad[ao]s?\b/i.test(texto)) aproximada = true;
  return { publicas, internas, texto, textoInterno: internas.join(" · "), aproximada };
}

export function cicloNmaOrganicoLabel(id) {
  return CICLO_NMA_ORGANICOS.find((o) => o.id === id)?.label || id || "";
}

export function cicloNmaOrganicosDeFamilia(idFamilia) {
  return CICLO_NMA_ORGANICOS_POR_FAMILIA[idFamilia] || [];
}

const stripAccents = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/** Normaliza un valor de `instituciones` a código AAC|FAC|UNTREF (o el texto original). */
export function normalizeCicloNmaInstitucion(raw) {
  const up = stripAccents(raw).toUpperCase().trim();
  if (!up) return "";
  if (up === "AAC" || up.includes("ASOCIACION ARGENTINA DE COMPOSITORES")) return "AAC";
  if (up === "FAC" || up.includes("FORO ARGENTINO DE COMPOSITORAS")) return "FAC";
  if (up.includes("UNTREF") || up.includes("TRES DE FEBRERO")) return "UNTREF";
  return String(raw).trim();
}

export function cicloNmaInstitucionLabel(code) {
  return CICLO_NMA_INSTITUCIONES[normalizeCicloNmaInstitucion(code)] || String(code || "");
}

/** "Proviene del Ciclo de Cámara Nueva Música Argentina. Fuente: A y B". */
export function cicloNmaFuenteTexto(instituciones) {
  const labels = [
    ...new Set(
      (Array.isArray(instituciones) ? instituciones : [])
        .map((i) => cicloNmaInstitucionLabel(i))
        .filter(Boolean),
    ),
  ];
  if (labels.length === 0) return CICLO_NMA_FUENTE_PREFIJO.replace(/:$/, ".");
  return `${CICLO_NMA_FUENTE_PREFIJO} ${labels.join(" y ")}`;
}

/**
 * Texto plano de un título HTML (sin etiquetas, con saltos colapsados a un espacio).
 * Usar para tooltips, aria-labels, toasts, búsqueda y orden. Para MOSTRAR el título en pantalla usar
 * `RichTextPreview` (mismo renderer que `RepertoireManager`), que respeta HTML y saltos de línea.
 */
export function cicloNmaPlainTitle(value) {
  return String(value || "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>?/gm, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

/** "Apellido, N." para el compositor principal de una obra embebida. */
export function cicloNmaComposerLabel(obra) {
  const ocs = (obra?.obras_compositores || []).filter(
    (oc) => (oc.rol === "compositor" || !oc.rol) && oc.compositores,
  );
  const fmt = (c) =>
    [c.apellido, c.nombre].filter(Boolean).join(", ") || "";
  if (ocs.length) return ocs.map((oc) => fmt(oc.compositores)).filter(Boolean).join(" / ");
  const raw = obra?.compositores;
  const c = Array.isArray(raw) ? raw[0] : raw;
  return c ? fmt(c) : "";
}

/** Mensaje legible a partir de un error de Supabase/PostgREST. */
export function cicloNmaErrorMessage(error) {
  const msg = error?.message || error?.details || String(error || "");
  return msg || "No se pudo completar la operación.";
}
