/**
 * Tercera pasada sobre remaining de _tag_review_pass.json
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

const { remaining } = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/_tag_review_pass.json"), "utf8"));
const rules = [];

for (const o of remaining) {
  const titulo = o.titulo || o.t || "";
  const compositores = o.compositores || o.c || "";
  const hay = `${strip(titulo)} ${strip(compositores)}`;
  let tags = null;

  if (/zitarrosa|alfredianas/.test(hay)) tags = ["Folclore", "Popular"];
  else if (/frevo|sex boom|i feel good|calero|pandemia en buenos aires|de aqui a la veleta/.test(hay)) tags = ["Popular"];
  else if (/tonada|chinampa|trajinera/.test(hay)) tags = ["Folclore", "Académico"];
  else if (
    /britten|beach|chausson|zalcman|bruno-videla|chapela|chavez chavez|busujima|cuacci|carballo|fantasia|fanfarria|tema y variaciones|poeme|preludio|russian funeral|rainforest|treasures of stone|nocturno|variaciones|passacaglia|toccata|fuga\b|sonata|cuarteto|quinteto|scherzo|rapsodia|rhapsod|intermezzo|elegy|elegia|adagio|andante|allegro|concerto|concierto|sinfon|overture|obertura|serenade|serenata|requiem|cantata|motet|coral\b|marzo del 2005|alvarez|montero|lockhart|ibanez|ibar|webern|schonberg|schoenberg|ligeti|penderecki|takemitsu|guastavino|franzetti|golijov|kagel|castro, juan|castro, jose/.test(
      hay,
    )
  ) {
    tags = ["Académico"];
  }

  if (tags) rules.push({ id: o.id, titulo, compositores, tags });
}

const left = remaining.filter((o) => !rules.some((r) => r.id === o.id));

const lines = ["-- Review pass 2 palabras clave", "BEGIN;", ""];
for (const r of rules) {
  for (const tag of r.tags) {
    lines.push(`INSERT INTO obras_palabras_clave (id_obra, id_palabra_clave)`);
    lines.push(`SELECT ${r.id}, pc.id FROM palabras_clave pc`);
    lines.push(`WHERE pc.tag = ${sqlStr(tag)}`);
    lines.push(`  AND NOT EXISTS (`);
    lines.push(`    SELECT 1 FROM obras_palabras_clave opc`);
    lines.push(`    WHERE opc.id_obra = ${r.id} AND opc.id_palabra_clave = pc.id`);
    lines.push(`  );`);
  }
}
lines.push("", "COMMIT;");

fs.writeFileSync(path.join(ROOT, "scripts/_tag_review_pass2.json"), JSON.stringify({ rules, left }, null, 2));
fs.writeFileSync(path.join(ROOT, "supabase/seed_obras_tags_review_pass2_sync.sql"), lines.join("\n"));

console.log(JSON.stringify({ applied: rules.length, left: left.length, sampleLeft: left.slice(0, 20).map((o) => ({ id: o.id, t: o.titulo || o.t, c: o.compositores || o.c })) }, null, 2));
