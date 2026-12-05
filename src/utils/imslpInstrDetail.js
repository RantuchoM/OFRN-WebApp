/**
 * Convierte InstrDetail / shorthand IMSLP a string de orgánico OFRN.
 * Ej.: "2+1, 2, 2, 4 - 4, 2+2, 3, 1, tmp, 4prc, 2hp, strs"
 *   → "3(Picc).2.2.4 - 4.4.3.1 - Timp.+4 - 2Hp - Str"
 */

function unwrapPlainTemplate(raw) {
  const s = String(raw || "").trim();
  const m = s.match(/\{\{\s*Plain\s*\|[^|]*\|([^}]+)\}\}/i);
  if (m) return m[1].trim();
  return s.replace(/\{\{[^}]+\}\}/g, " ").trim();
}

function parseChairToken(token) {
  const t = String(token || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");
  if (!t) return { count: 0, plus: 0 };
  const m = t.match(/^(\d+)(?:\+(\d+))?$/);
  if (!m) return { count: 0, plus: 0 };
  return {
    count: parseInt(m[1], 10) || 0,
    plus: parseInt(m[2] || "0", 10) || 0,
  };
}

function formatWoodBrassSeat(base, plus, piccLabel = "Picc") {
  if (base <= 0 && plus <= 0) return "0";
  if (plus > 0) {
    const total = base + plus;
    // Convierte 2+1 (fl+picc) → 3(Picc); 2+2 (tp+crt) → 4
    if (piccLabel && plus === 1 && base >= 1) {
      return `${total}(${piccLabel})`;
    }
    return String(total);
  }
  return String(base);
}

/**
 * @param {string} raw
 * @returns {string} instrumentacion OFRN o "" si no se pudo parsear
 */
export function imslpInstrDetailToOfrn(raw) {
  const detail = unwrapPlainTemplate(raw);
  if (!detail) return "";

  const lower = detail.toLowerCase();
  // No usar /str/: matchea "orchestra" → falso Str en bandas.
  if (!/\d/.test(detail)) {
    if (/\bstrs?\b|\bstrings?\b|\bcuerdas\b/.test(lower)) return "Str";
    return "";
  }

  const hasTimp = /\btmp\b|\btimp\b|\btimpani\b/.test(lower);
  let percExtra = 0;
  const prc = lower.match(/(\d+)\s*prc\b/) || lower.match(/(\d+)\s*perc\b/);
  if (prc) percExtra = parseInt(prc[1], 10) || 0;
  else if (/\bprc\b|\bperc\b/.test(lower) && !hasTimp) percExtra = 1;

  let hp = 0;
  const hpMatch = lower.match(/(\d+)\s*hp\b/) || lower.match(/(\d+)\s*harp/);
  if (hpMatch) hp = parseInt(hpMatch[1], 10) || 0;
  else if (/\bhp\b|\bharp/.test(lower)) hp = 1;

  const hasKey = /\bkey\b|\bpno\b|\bpf\b|\bcel/.test(lower);
  // Cello/double bass solos (banda) no equivalen a sección de cuerdas OFRN.
  const hasStr =
    /\bstrs?\b|\bstrings?\b|\bcuerdas\b|\bviolins?\b|\bviolas?\b/.test(lower);

  // Quitar tokens de cola para aislar madera/metal
  const core = detail
    .replace(/\{\{[^}]+\}\}/g, " ")
    .replace(/\b\d*\s*prc\b/gi, " ")
    .replace(/\b\d*\s*perc\b/gi, " ")
    .replace(/\btmp\b|\btimp\b|\btimpani\b/gi, " ")
    .replace(/\b\d*\s*hp\b|\bharp[s]?\b/gi, " ")
    .replace(/\bstrs?\b|\bstrings?\b/gi, " ")
    .replace(/\bkey\b|\bpno\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  const dashParts = core.split(/\s*-\s*/).map((p) => p.trim()).filter(Boolean);
  if (dashParts.length === 0) {
    const tail = [];
    if (hasTimp) tail.push(percExtra > 0 ? `Timp.+${percExtra}` : "Timp");
    else if (percExtra > 0) tail.push(percExtra === 1 ? "Perc" : `Perc.x${percExtra}`);
    if (hp === 1) tail.push("Hp");
    else if (hp > 1) tail.push(`${hp}Hp`);
    if (hasKey) tail.push("Key");
    if (hasStr) tail.push("Str");
    return tail.join(" - ");
  }

  const wwTokens = dashParts[0].split(/[,;]/).map((t) => t.trim()).filter(Boolean);
  const brTokens =
    dashParts.length > 1
      ? dashParts[1].split(/[,;]/).map((t) => t.trim()).filter(Boolean)
      : [];

  // Maderas: Fl Ob Cl Fg (con +1 en fl → Picc)
  const fl = parseChairToken(wwTokens[0]);
  const ob = parseChairToken(wwTokens[1]);
  const cl = parseChairToken(wwTokens[2]);
  const fg = parseChairToken(wwTokens[3]);

  const ww = [
    formatWoodBrassSeat(fl.count, fl.plus, "Picc"),
    formatWoodBrassSeat(ob.count, ob.plus, "EH"),
    formatWoodBrassSeat(cl.count, cl.plus, null),
    formatWoodBrassSeat(fg.count, fg.plus, "CFg"),
  ].join(".");

  // Metales: Hn Tp Tb Tba — 2+2 trompetas/cornetas → 4
  const hn = parseChairToken(brTokens[0]);
  const tp = parseChairToken(brTokens[1]);
  const tb = parseChairToken(brTokens[2]);
  const tba = parseChairToken(brTokens[3]);

  const br = [
    formatWoodBrassSeat(hn.count, hn.plus, null),
    formatWoodBrassSeat(tp.count, tp.plus, null),
    formatWoodBrassSeat(tb.count, tb.plus, null),
    formatWoodBrassSeat(tba.count, tba.plus, null),
  ].join(".");

  const parts = [ww, br];
  if (hasTimp) parts.push(percExtra > 0 ? `Timp.+${percExtra}` : "Timp");
  else if (percExtra > 0) parts.push(percExtra === 1 ? "Perc" : `Perc.x${percExtra}`);
  if (hp === 1) parts.push("Hp");
  else if (hp > 1) parts.push(`${hp}Hp`);
  if (hasKey) parts.push("Key");
  if (hasStr) parts.push("Str");

  return parts.join(" - ");
}

export function parseImslpPageTitle(pageTitle) {
  const t = String(pageTitle || "").trim();
  const m = t.match(/^(.*)\s+\(([^)]+)\)\s*$/);
  if (!m) {
    return {
      workTitle: t,
      composerLabel: "",
      composerApellido: "",
      composerNombre: "",
    };
  }
  const workTitle = m[1].trim();
  const composerLabel = m[2].trim();
  const parts = composerLabel.split(",").map((p) => p.trim());
  return {
    workTitle,
    composerLabel,
    composerApellido: parts[0] || "",
    composerNombre: parts.slice(1).join(", ") || "",
  };
}

export function buildImslpWorkUrl(pageTitle) {
  const enc = encodeURIComponent(String(pageTitle || "").replace(/ /g, "_"));
  return `https://imslp.org/wiki/${enc}`;
}

/** Minutos IMSLP ("6-7 minutes") → segundos (promedio del rango). */
export function parseImslpDurationToSeconds(raw) {
  const s = String(raw || "").toLowerCase();
  const range = s.match(/(\d+(?:\.\d+)?)\s*[-–—]\s*(\d+(?:\.\d+)?)\s*min/);
  if (range) {
    const a = parseFloat(range[1]);
    const b = parseFloat(range[2]);
    return Math.round(((a + b) / 2) * 60);
  }
  const one = s.match(/(\d+(?:\.\d+)?)\s*min/);
  if (one) return Math.round(parseFloat(one[1]) * 60);
  return null;
}
