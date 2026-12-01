/**
 * Cuarta pasada: remaining de pass2
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function strip(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase();
}
function sqlStr(s) {
  return `'${String(s).replace(/'/g, "''")}'`;
}

const { left: remaining } = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/_tag_review_pass2.json"), "utf8"));
const rules = [];

for (const o of remaining) {
  const titulo = o.titulo || o.t || "";
  const compositores = o.compositores || o.c || "";
  const hay = `${strip(titulo)} ${strip(compositores)}`;
  let tags = null;

  if (/take five|desmond|honegger|ives\b|gjeilo|ewazen|drangosch|di pietro|florit|fraile|giguere|horst|pastorale|ballade|interludio|iridiscencias|sueños de un baile|suenos de un baile|variations on|polaris|final moments|the ground|tormenta de verano|breves sombras|entongue|hablame de dios|trompeterias|gris y verde|sonidos de leyenda/.test(hay)) {
    tags = ["Académico"];
  }
  if (/take five|desmond/.test(hay)) tags = ["Jazz", "Popular"];
  if (/carnival of venice|howarth/.test(hay)) tags = ["Popular"];
  if (/aires de buenos aires|kunik/.test(hay)) tags = ["Tango", "Popular"];
  if (/perla del valle|lagos/.test(hay)) tags = ["Folclore", "Popular"];
  if (/lerman|lopszyc|maestre|lara, ana|herrerias|herrerías/.test(hay) && !tags) tags = ["Académico"];

  // Broad academic catch for remaining concert titles
  if (
    !tags &&
    /\bop\.?\s*\d|para orquesta|para cuerdas|para marimba|para violin|para tromb[oó]n|para coro|concert|fantasia|fantas[ií]a|prelude|prelude|rhapsod|suite|symphon|sinfon|overture|obertura|serenade|nocturne|nocturno|quartet|quintet|sonata|variations|variaciones/.test(
      hay,
    )
  ) {
    tags = ["Académico"];
  }

  if (tags) rules.push({ id: o.id, titulo, compositores, tags });
}

const left = remaining.filter((o) => !rules.some((r) => r.id === o.id));
const lines = ["-- Review pass 3", "BEGIN;", ""];
for (const r of rules) {
  for (const tag of r.tags) {
    lines.push("INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)");
    lines.push(`SELECT ${r.id}, pc.id FROM palabras_clave pc`);
    lines.push(`WHERE pc.tag = ${sqlStr(tag)}`);
    lines.push("  AND NOT EXISTS (");
    lines.push("    SELECT 1 FROM obras_palabras_clave opc");
    lines.push(`    WHERE opc.id_obra = ${r.id} AND opc.id_palabra_clave = pc.id`);
    lines.push("  );");
  }
}
lines.push("", "COMMIT;");

fs.writeFileSync(path.join(ROOT, "scripts/_tag_review_pass3.json"), JSON.stringify({ rules, left }, null, 2));
fs.writeFileSync(path.join(ROOT, "supabase/seed_obras_tags_review_pass3_sync.sql"), lines.join("\n"));
console.log(JSON.stringify({ applied: rules.length, left: left.length }, null, 2));
