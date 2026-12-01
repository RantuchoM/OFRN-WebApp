/** Copia de src/utils/instrumentation.js (calculateInstrumentation) para scripts Node. Mantener en sync. */

function isTimpaniLabel(name = "", baseName = "", abreviaturaFromDb = null) {
  const abr = String(abreviaturaFromDb || "")
    .toLowerCase()
    .trim();
  if (
    abr === "timp" ||
    abr === "timb" ||
    abr.includes("timbal") ||
    abr.includes("timpani")
  ) {
    return true;
  }

  const n = String(name || "").toLowerCase();
  const b = String(baseName || "").toLowerCase();
  if (
    b.includes("timbal") ||
    b.includes("timpani") ||
    b === "timp" ||
    b === "timb"
  ) {
    return true;
  }
  if (
    n.includes("timbal") ||
    n.includes("timpani") ||
    n.includes("perc timp") ||
    n.includes("perc timb") ||
    n.includes("perc. timp") ||
    n.includes("perc. timb") ||
    n.includes("perc.timp") ||
    n.includes("perc.timb") ||
    /(^|[^a-z])timp([^a-z]|$)/.test(n) ||
    /(^|[^a-z])timb([^a-z]|$)/.test(n)
  ) {
    return true;
  }
  return false;
}

function formatPercussionLabel(total) {
  if (!total || total <= 0) return "";
  if (total === 1) return "Perc";
  return `Perc.x${total}`;
}

function formatTimpPercLabel(hasTimp, percCount = 0) {
  if (hasTimp) {
    return percCount > 0 ? `Timp.+${percCount}` : "Timp";
  }
  return formatPercussionLabel(percCount);
}

function getSolistaLabel(baseName, rawBaseName, abreviaturaFromDb) {
  if (abreviaturaFromDb && typeof abreviaturaFromDb === "string") {
    return abreviaturaFromDb.trim();
  }

  if (baseName.includes("flaut") || baseName.includes("picc")) return "Fl";
  if (baseName.includes("oboe") || baseName.includes("corno ing")) return "Ob";
  if (baseName.includes("clarin") || baseName.includes("requinto") || baseName.includes("basset")) return "Cl";
  if (baseName.includes("fagot") || baseName.includes("contraf")) return "Fg";
  if (baseName.includes("corno") || baseName.includes("trompa")) return "Cor";
  if (baseName.includes("trompet") || baseName.includes("fliscorno")) return "Tpt";
  if (baseName.includes("trombon") || baseName.includes("trombón")) return "Tbn";
  if (baseName.includes("tuba") || baseName.includes("bombard")) return "Tba";
  if (isTimpaniLabel(baseName, baseName, abreviaturaFromDb)) return "Timp";
  if (baseName.includes("perc") || baseName.includes("bombo") || baseName.includes("platillo") || baseName.includes("caja")) return "Perc";
  if (baseName.includes("arpa")) return "Hp";
  if (baseName.includes("piano") || baseName.includes("celesta") || baseName.includes("clavec") || baseName.includes("órgano")) return "Key";
  if (baseName.includes("violonc") || baseName.includes("vc")) return "Vc";
  if (baseName.includes("viol") || baseName.includes("contrab")) return "Vn";
  return rawBaseName.charAt(0).toUpperCase() + rawBaseName.slice(1);
}

export function calculateInstrumentation(parts) {
  if (!parts || parts.length === 0) return "";

  const families = {
    fl: { count: 0, notes: [] },
    ob: { count: 0, notes: [] },
    cl: { count: 0, notes: [] },
    bn: { count: 0, notes: [] },
    hn: { count: 0, notes: [] },
    tpt: { count: 0, notes: [] },
    tbn: { count: 0, notes: [] },
    tba: { count: 0, notes: [] },
    timp: false,
    perc: { count: 0, notes: [] },
    str: false,
    key: { count: 0, notes: [] },
    harp: { count: 0, notes: [] },
  };

  const others = {};
  const solistas = [];

  parts.forEach((p) => {
    const name = (p.nombre_archivo || "").toLowerCase();
    const rawBaseName =
      p.instrumento_nombre || p.instrumentos?.instrumento || "Desconocido";
    const baseName = rawBaseName.toLowerCase();
    const abreviaturaFromDb =
      p.instrumentos?.abreviatura || p.instrumento_abreviatura || null;
    const note = p.nota_organico ? p.nota_organico.trim() : null;

    if (
      baseName.includes("director") ||
      baseName.includes("conductor") ||
      baseName.includes("score") ||
      baseName.includes("partitura")
    ) {
      return;
    }

    if (p.es_solista) {
      solistas.push(getSolistaLabel(baseName, rawBaseName, abreviaturaFromDb));
      return;
    }

    const add = (famKey) => {
      families[famKey].count++;
      if (note) families[famKey].notes.push(note);
    };

    if (isTimpaniLabel(name, baseName, abreviaturaFromDb)) {
      families.timp = true;
    } else if (
      name.startsWith("perc") ||
      baseName.includes("perc") ||
      baseName.includes("bombo") ||
      baseName.includes("platillo") ||
      baseName.includes("caja")
    ) {
      add("perc");
    } else if (baseName.includes("flaut") || baseName.includes("picc"))
      add("fl");
    else if (baseName.includes("oboe") || baseName.includes("corno ing"))
      add("ob");
    else if (
      baseName.includes("clarin") ||
      baseName.includes("requinto") ||
      baseName.includes("basset")
    )
      add("cl");
    else if (baseName.includes("fagot") || baseName.includes("contraf"))
      add("bn");
    else if (baseName.includes("corno") || baseName.includes("trompa"))
      add("hn");
    else if (baseName.includes("trompet") || baseName.includes("fliscorno"))
      add("tpt");
    else if (baseName.includes("trombon") || baseName.includes("trombón"))
      add("tbn");
    else if (baseName.includes("tuba") || baseName.includes("bombard"))
      add("tba");
    else if (baseName.includes("arpa")) add("harp");
    else if (
      baseName.includes("piano") ||
      baseName.includes("celesta") ||
      baseName.includes("clavec") ||
      baseName.includes("órgano")
    )
      add("key");
    else if (baseName.includes("viol") || baseName.includes("contrab"))
      families.str = true;
    else {
      const cleanName =
        rawBaseName.charAt(0).toUpperCase() + rawBaseName.slice(1);
      if (!others[cleanName]) others[cleanName] = 0;
      others[cleanName]++;
    }
  });

  const fmt = (fam) => {
    if (fam.count === 0) return "0";
    let s = `${fam.count}`;
    if (fam.notes.length > 0) s += `(${fam.notes.join(", ")})`;
    return s;
  };

  let standardStr = `${fmt(families.fl)}.${fmt(families.ob)}.${fmt(families.cl)}.${fmt(families.bn)} - ${fmt(families.hn)}.${fmt(families.tpt)}.${fmt(families.tbn)}.${fmt(families.tba)}`;

  let percStr = formatTimpPercLabel(families.timp, families.perc.count);
  if (families.perc.notes.length > 0 && percStr !== "") {
    percStr += `(${families.perc.notes.join(", ")})`;
  }
  if (percStr) standardStr += ` - ${percStr}`;

  if (families.harp.count > 0)
    standardStr += ` - ${families.harp.count > 1 ? families.harp.count : ""}Hp`;
  if (families.key.count > 0) standardStr += ` - Key`;
  if (families.str) standardStr += " - Str";

  const isStandardEmpty =
    standardStr.startsWith("0.0.0.0 - 0.0.0.0") &&
    !families.timp &&
    families.perc.count === 0 &&
    !families.str &&
    families.harp.count === 0 &&
    families.key.count === 0;

  const otherKeys = Object.keys(others);
  let othersStr = "";
  if (otherKeys.length > 0) {
    othersStr = otherKeys
      .map((k) => (others[k] > 1 ? `${k} x${others[k]}` : k))
      .join(", ");
  }

  let finalStr = "";
  if (isStandardEmpty) {
    finalStr = othersStr;
  } else {
    finalStr = standardStr
      .replace("0.0.0.0 - 0.0.0.0 - ", "")
      .replace("0.0.0.0 - 0.0.0.0", "");
    if (othersStr) finalStr += ` + ${othersStr}`;
  }

  const solistaCounts = {};
  solistas.forEach((label) => {
    solistaCounts[label] = (solistaCounts[label] || 0) + 1;
  });
  const solistasStr =
    Object.keys(solistaCounts).length > 0
      ? Object.entries(solistaCounts)
          .map(([label, n]) => (n > 1 ? `${n}x${label}` : label))
          .join(", ")
      : "";
  if (solistasStr) {
    const rest = (finalStr || "").trim().replace(/^\s*-\s*|\s*-\s*$/g, "").trim();
    return rest ? `${solistasStr} - ${rest}` : solistasStr;
  }
  return finalStr || "";
}
