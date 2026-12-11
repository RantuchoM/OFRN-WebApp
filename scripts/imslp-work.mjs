/**
 * CLI único para solicitudes IMSLP (reemplaza fetch-/process-/generate- por obra).
 *
 *   node scripts/imslp-work.mjs list
 *   node scripts/imslp-work.mjs fetch    <slug>
 *   node scripts/imslp-work.mjs process  <slug> [--dry-run]
 *   node scripts/imslp-work.mjs generate <slug> [--allow-empty-urls]
 *   node scripts/imslp-work.mjs archive  <slug>
 *   node scripts/imslp-work.mjs run      <slug>   (fetch → process → generate)
 *
 * Flag común: --dir "<ruta>" para operar sobre otra carpeta (p. ej. ya archivada).
 * Catálogo de cada obra: scripts/lib/imslpWorks/<slug>.mjs
 */
import {
  archiveWork,
  fetchWork,
  generateWork,
  listWorkSlugs,
  loadWork,
  processWork,
} from "./lib/imslpWorkRunner.mjs";

const [cmd, slug, ...rest] = process.argv.slice(2);
const flag = (name) => rest.includes(name);
const dirIdx = rest.indexOf("--dir");
const dir = dirIdx >= 0 ? rest[dirIdx + 1] : undefined;

async function main() {
  if (!cmd || cmd === "list") {
    console.log(listWorkSlugs().join("\n"));
    return;
  }
  if (!slug) throw new Error("Falta <slug>. Uso: imslp-work.mjs <cmd> <slug>");
  const work = await loadWork(slug);
  if (cmd === "fetch") return fetchWork(work, { dir });
  if (cmd === "process") return processWork(work, { dir, dryRun: flag("--dry-run") });
  if (cmd === "generate") {
    return generateWork(work, { dir, allowEmpty: flag("--allow-empty-urls") });
  }
  if (cmd === "archive") return archiveWork(work, { dir });
  if (cmd === "run") {
    fetchWork(work, { dir });
    processWork(work, { dir });
    return generateWork(work, { dir, allowEmpty: flag("--allow-empty-urls") });
  }
  throw new Error(`Comando desconocido: ${cmd}`);
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
