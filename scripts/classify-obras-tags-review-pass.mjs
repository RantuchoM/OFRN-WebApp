/**
 * Segunda pasada: cola incierta de classify-obras-tags.mjs
 * Genera supabase/seed_obras_tags_review_pass_sync.sql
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

const unc = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/_tag_uncertain.json"), "utf8"));
const rules = [];

for (const o of unc) {
  const t = strip(o.titulo);
  const c = strip(o.compositores || "");
  const hay = `${t} ${c}`;
  let tags = null;
  let why = "";

  if (
    /come together|lambada|superstition|smells like teen spirit|i want you back|come and get your love|i can't turn you loose|spirit in the sky|i'm not in love|africa, para percusion|opening, i can't/.test(
      t,
    )
  ) {
    tags = ["Popular"];
    why = "pop/rock title";
  } else if (/spinetta|barro tal vez/.test(hay)) {
    tags = ["Rock Nacional", "Popular"];
    why = "rock nacional";
  } else if (
    /carabajal|tarrago|villarejo|soro|sanchez haase|sonata paraguaya|aires chilenos|fuga con pajarillo|saya diabla|entre a mi pago|maria va|hermanos diaz/.test(
      hay,
    )
  ) {
    tags = ["Folclore", "Popular"];
    why = "folclore";
  } else if (/piaf|hymne a l'amour|feliz cumple/.test(hay)) {
    tags = ["Popular"];
    why = "popular song";
  } else if (/novellis|muchachos/.test(hay)) {
    tags = ["Popular"];
    why = "popular";
  } else if (
    /rautavaara|sammartini|roussel|suk\b|weiner|pasculli|parker, jim|nante|naon|ugarte|divertimento|sinfonietta|concertino|serenade|serenata|piccola overtura|classical feature|londoner in new york|oruga|bajo la estrella|descaminos|homenaje a chaikovsky|carnival, humoresque|jaleo de merengue|estampa|sivak|romero, aldemaro|peguero|pereira|song for belen|ahora, pasado el tiempo|porcelli/.test(
      hay,
    )
  ) {
    tags = ["Académico"];
    why = "academic";
  } else if (/jesse y joy|greenbaum|greebbaum|stewart, eric/.test(hay)) {
    tags = ["Popular"];
    why = "popular artist";
  }

  if (tags) rules.push({ id: o.id, titulo: o.titulo, compositores: o.compositores, tags, why });
}

const remaining = unc.filter((o) => !rules.some((r) => r.id === o.id));

const lines = [
  "-- Review pass palabras clave (cola incierta)",
  "-- Generado por scripts/classify-obras-tags-review-pass.mjs",
  "BEGIN;",
  "",
];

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

fs.writeFileSync(path.join(ROOT, "scripts/_tag_review_pass.json"), JSON.stringify({ applied: rules, remaining }, null, 2));
fs.writeFileSync(path.join(ROOT, "supabase/seed_obras_tags_review_pass_sync.sql"), lines.join("\n"));

console.log(
  JSON.stringify(
    {
      reviewed: rules.length,
      remaining: remaining.length,
      sampleRemaining: remaining.slice(0, 15).map((o) => ({ id: o.id, t: o.titulo, c: o.compositores })),
    },
    null,
    2,
  ),
);
