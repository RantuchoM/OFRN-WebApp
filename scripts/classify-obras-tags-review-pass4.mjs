/**
 * Pasada final sobre remaining de pass3 (~100 obras).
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

const { left: remaining } = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/_tag_review_pass3.json"), "utf8"));
const rules = [];

for (const o of remaining) {
  const titulo = o.titulo || o.t || "";
  const compositores = o.compositores || o.c || "";
  const hay = `${strip(titulo)} ${strip(compositores)}`;
  let tags = null;

  // Jazz / blues
  if (/bernie'?s tune|beale street|spain"|buyanovsky|miller, bernard|handy|w\. c\./.test(hay)) tags = ["Jazz", "Popular"];
  // Tango
  else if (/nostalgias|discepolo|disc[eé]polo|del carril|cobian|cobi[aá]n|gallo ciego|bardi|pavadita|deangelis|de angelis|se acaba la mufa/.test(hay)) tags = ["Tango", "Popular"];
  // Folclore / latinoamericano popular
  else if (
    /magnolario|chayera|chazarreta|misquishitu|huella de los|los pinta|serenatero|viaje a arguello|luz de catriel|kilometro 11|cocomarola|alma llanera|gutierrez|urupampa|aguirre|manuelita|walsh|eh! bumba|acuarela do brasil|barroso|bella cubana|huapango|moncayo|danza cubana|cervantes|adios a la alhambra|marinero de luces|perales|no se tu|manzanero|besame mucho|velazquez|a mi manera|desconfio|pappo|sin tu latido|aute|nuestra cancion|monsieur periné|monsieur perine|dejame estar|valles|remamos|kany|la reina|maluma|del mismo rio|from the start|laufey|mi estrella|estoy enamorado|maybe this time|kander|azul|cuervo|libertad|corazon malherido|el tiempo es veloz|lebon|leb[oó]n|la nave del olvido|i will always love you|parton|cae el sol|airbag|tu poeta|viaje cantor|el arte del querer|vientos de agua|sorry seems|elton|dime que si|despedida|grever|esparza|claro de luna|page d'album|pagina d'album/.test(
      hay,
    )
  ) {
    tags = ["Popular"];
    if (/magnolario|chayera|chazarreta|misquishitu|huella|serenatero|luz de catriel|kilometro 11|cocomarola|alma llanera|urupampa|aguirre|huapango|moncayo/.test(hay)) {
      tags = ["Folclore", "Popular"];
    }
  }
  // Cine
  else if (/mision imposible|schifrin|hirdaith/.test(hay)) tags = ["Película", "Popular"];
  // Musical / opereta
  else if (/csardasfurstin|kalman|k[aá]lm[aá]n|giuditta|lehar|leh[aá]r|maybe this time/.test(hay)) tags = ["Musical", "Popular"];
  // Académico
  else if (
    /borodin|polovtsianas|vitali|chaconne|cilea|ancella|caccini|amarilli|lauridsen|dirait-on|rutter|for the beauty|guarnieri|tres dancas|sutermeister|capriccio|benzecry|tinoco|mangani|paz, mariela|esnaola|minue|barbieri|ave maria|d'esposito|duo de amor|lin calel|gounod|cervantes|monasterio|white, jose|rey, venus|frida kahlo|coppola|imaginarios|garcia islas|in memoriam|enrique, anabella|cecchini|selser|trillo|inaken|barda y cielo|impensa|donjuan|gonzalez|vox|dei|partida|fiebre|la chancha|milici|miniaturas|trevino|koshinski|ford, mark|cangelosi|pace|harnsberguer|cheung|kato|liu|peck|lift-off|2\+1|as one|afta stuba|theatric|salamanca|dark passenger|nian|kerberos|face 2|spain from/.test(
      hay,
    )
  ) {
    tags = ["Académico"];
  }
  // Infantil
  else if (/manuelita/.test(hay)) tags = ["Infantil", "Popular"];

  if (tags) rules.push({ id: o.id, titulo, compositores, tags });
}

const left = remaining.filter((o) => !rules.some((r) => r.id === o.id));
const lines = ["-- Review pass 4 final", "BEGIN;", ""];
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

fs.writeFileSync(path.join(ROOT, "scripts/_tag_review_pass4.json"), JSON.stringify({ rules, left }, null, 2));
fs.writeFileSync(path.join(ROOT, "supabase/seed_obras_tags_review_pass4_sync.sql"), lines.join("\n"));
console.log(JSON.stringify({ applied: rules.length, left: left.length, leftSample: left.map((o) => ({ id: o.id, t: o.titulo || o.t, c: o.compositores || o.c })) }, null, 2));
