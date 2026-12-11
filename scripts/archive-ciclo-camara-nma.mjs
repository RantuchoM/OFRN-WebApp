/**
 * Archiva (MUEVE) las carpetas de «Para acomodar» del Ciclo de Cámara NMA ya cargadas en la BD,
 * según `obras.instrumentacion` (skill para-acomodar-particellas, «Archivar según orgánico»).
 *
 *   node scripts/archive-ciclo-camara-nma.mjs --organico cuarteto_cuerdas --dry-run
 *   node scripts/archive-ciclo-camara-nma.mjs --organico quinteto_cuerdas
 *
 * Reglas implementadas (solo las que involucran cuerdas; el resto se informa como «sin regla» y no se mueve):
 *   - Solo `Str` (puede sumar Key, voz o bandoneón; sin vientos ni percusión) → CUERDAS
 *   - `Str` + cualquier viento (o Perc)                                         → ORQUESTA
 * No mueve si: la obra no está en la BD / no tiene fila en ciclo_camara_nma_obras, la obra fue reutilizada
 * (no se copió carpeta), falta la carpeta local, o en el destino ya existe una carpeta con el mismo nombre.
 * Mover = renombrar la carpeta dentro de la misma unidad (Drive para escritorio): el id de Drive y `link_drive` se conservan.
 * Después de mover verifica que la carpeta (por id de `link_drive`) sigue listable en Drive.
 */
import { existsSync, renameSync } from "fs";
import { dirname, join } from "path";
import { PARA_ACOMODAR_ROOT, folderNameFor, getOverride, loadCatalog, selectRows } from "./lib/cicloCamaraNmaProcess.mjs";
import { listFolderTop } from "./lib/cicloCamaraNmaDrive.mjs";
import { markerFor } from "./lib/cicloCamaraNmaSeed.mjs";
import { SB_URL, SB_KEY } from "./lib/repertoireSeedUtils.mjs";

const argv = process.argv.slice(2);
const opt = (k, d = null) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : d);
const dryRun = argv.includes("--dry-run");
const organico = opt("--organico");
if (!organico) {
  console.error("Falta --organico");
  process.exit(2);
}
const ARCHIVO_ROOT = process.env.ARCHIVO_ROOT || dirname(PARA_ACOMODAR_ROOT);
const H = { Authorization: `Bearer ${SB_KEY}`, apikey: SB_KEY };

async function rest(path) {
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, { headers: H });
  const t = await r.text();
  try {
    return JSON.parse(t);
  } catch {
    return t;
  }
}

/**
 * Maderas y a lo sumo 1 corno, sin cuerdas, bronces, percusión ni teclado → VIENTOS\MADERAS.
 * Formato `fl.ob.cl.fg - cor.tpt.tbn.tba` (+ extras: solo se admite Saxofón como madera).
 */
function destinoMaderas(toks) {
  const m = String(toks[0] || "").match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)\s*-\s*(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (!m) return null;
  const [, , , , , cor, tpt, tbn, tba] = m.map(Number);
  if (cor > 1 || tpt || tbn || tba) return null;
  if (!toks.slice(1).every((t) => /^Sax/i.test(t))) return null;
  return "VIENTOS\\MADERAS";
}

/**
 * Solo bronces (sin maderas ni cuerdas) → VIENTOS\BRONCES; con sax o teclado → BIG BAND.
 * Formato `0.0.0.0 - cor.tpt.tbn.tba` (con notas entre paréntesis) seguido de extras ` - Perc(...)` (percusión optativa se ignora).
 */
function destinoBronces(inst) {
  const [head, tail, ...extras] = String(inst || "").split(/\s+-\s+/).map((s) => s.trim());
  if (!head || !tail || !/^\d+(?:\([^)]*\))?(?:\.\d+(?:\([^)]*\))?){3}$/.test(head) || !/^\d+(?:\([^)]*\))?(?:\.\d+(?:\([^)]*\))?){3}$/.test(tail)) return null;
  const nums = (s) => s.split(".").map((x) => parseInt(x, 10));
  if (nums(head).some((n) => n > 0)) return null;
  if (!nums(tail).some((n) => n > 0)) return null;
  const rest = extras.filter((t) => !/^Perc/i.test(t));
  if (!rest.length) return "VIENTOS\\BRONCES";
  return rest.every((t) => /^(Sax|Key|Pno|Piano)/i.test(t)) ? "BIG BAND" : null;
}

const STR_EXTRAS_OK = new Set(["Key", "Voz", "Ch", "Bandoneón", "Bandoneon"]);
/** @returns {string|null} subcarpeta de destino o null si no hay regla */
export function destinoPorInstrumentacion(inst) {
  if (!inst) return null;
  const toks = String(inst)
    .split("+")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!toks.some((t) => /^Str\b/.test(t))) return destinoMaderas(toks) || destinoBronces(inst);
  const extras = toks.filter((t) => !/^Str\b/.test(t));
  return extras.every((t) => STR_EXTRAS_OK.has(t)) ? "CUERDAS" : "ORQUESTA";
}

const rows = selectRows(loadCatalog(), { organico, obra: opt("--obra") });
const done = [];
const skipped = [];
for (const row of rows) {
  const tag = row.id;
  const ov = getOverride(row);
  if (row.mismaObraQue) {
    skipped.push([tag, `alias de ${row.mismaObraQue} (la carpeta se archiva con la obra canónica)`]);
    continue;
  }
  if (ov.reutilizarObra) {
    skipped.push([tag, `obra reutilizada (${ov.reutilizarObra}): no se copió carpeta`]);
    continue;
  }
  if (ov.noArchivar) {
    skipped.push([tag, `no se mueve: ${ov.noArchivar}`]);
    continue;
  }
  const obras = await rest(`obras?select=id,instrumentacion,link_drive&comentarios=like.${encodeURIComponent(markerFor(row.id) + "%")}&limit=1`);
  const obra = Array.isArray(obras) ? obras[0] : null;
  if (!obra) {
    skipped.push([tag, "la obra no está en la BD"]);
    continue;
  }
  const cat = await rest(`ciclo_camara_nma_obras?select=id&id_obra=eq.${obra.id}&organico=eq.${row.organico}&limit=1`);
  if (!Array.isArray(cat) || !cat.length) {
    skipped.push([tag, `la obra ${obra.id} no tiene fila en ciclo_camara_nma_obras`]);
    continue;
  }
  // `archivoDestino` (override): obras sin instrumentación calculable (solo SCORE) cuyo orgánico consta en el PDF
  const dest = destinoPorInstrumentacion(obra.instrumentacion) || ov.archivoDestino || null;
  if (!dest) {
    skipped.push([tag, `sin regla de archivado para instrumentación «${obra.instrumentacion}»`]);
    continue;
  }
  const name = folderNameFor(row);
  const src = join(PARA_ACOMODAR_ROOT, name);
  const dst = join(ARCHIVO_ROOT, dest, name);
  if (!existsSync(src)) {
    skipped.push([tag, existsSync(dst) ? `ya archivada en ${dest}` : `no existe la carpeta local «${name}»`]);
    continue;
  }
  if (existsSync(dst)) {
    skipped.push([tag, `en ${dest} ya existe una carpeta «${name}»: no se mueve`]);
    continue;
  }
  const folderId = String(obra.link_drive || "").match(/(?:folders\/|[?&]id=)([A-Za-z0-9_-]+)/)?.[1];
  if (dryRun) {
    done.push([tag, `[dry-run] ${name} → ${dest}`]);
    continue;
  }
  renameSync(src, dst);
  let verif = "sin verificar (link_drive sin id)";
  if (folderId) {
    const l = await listFolderTop(folderId);
    verif = l.ok ? `Drive OK (${l.files.length} archivos listables con el mismo id)` : "⚠ Drive no lista la carpeta aún (esperar sync)";
  }
  done.push([tag, `${name} → ${dest} · obra ${obra.id} · ${verif}`]);
}

console.log(`\nArchivadas${dryRun ? " (dry-run)" : ""}: ${done.length}`);
for (const [t, m] of done) console.log(`  ✔ ${t}: ${m}`);
console.log(`No movidas: ${skipped.length}`);
for (const [t, m] of skipped) console.log(`  · ${t}: ${m}`);
