/**
 * Sondea (SOLO LECTURA) el acceso de la cuenta del Archivo a las 86 carpetas/archivos
 * del catálogo NMA y a las 3 carpetas raíz institucionales.
 *
 *   node scripts/probe-ciclo-camara-nma-access.mjs                 # todo
 *   node scripts/probe-ciclo-camara-nma-access.mjs --organico vientos
 *   node scripts/probe-ciclo-camara-nma-access.mjs --list          # muestra los archivos de cada carpeta
 *   node scripts/probe-ciclo-camara-nma-access.mjs --json          # salida JSON por stdout
 *
 * No escribe nada en Drive ni en la BD (get_file_name + list_folder_files).
 */
import { loadCatalog, selectRows } from "./lib/cicloCamaraNmaProcess.mjs";
import { probeRow, getDriveName, listFolderTop } from "./lib/cicloCamaraNmaDrive.mjs";

const argv = process.argv.slice(2);
const arg = (k) => {
  const i = argv.indexOf(k);
  return i >= 0 ? argv[i + 1] : null;
};
const showList = argv.includes("--list");
const asJson = argv.includes("--json");

const catalog = loadCatalog();
const rows = selectRows(catalog, { organico: arg("--organico"), obra: arg("--obra") });

async function pool(items, n, fn) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k], k);
      }
    }),
  );
  return out;
}

const roots = [];
for (const [inst, url] of Object.entries(catalog.institucionesRaiz || {})) {
  const id = url.match(/folders\/([A-Za-z0-9_-]+)/)?.[1];
  const nm = await getDriveName(url);
  const top = nm.ok ? await listFolderTop(id) : null;
  roots.push({
    institucion: inst,
    id,
    estado: nm.ok ? "accesible" : nm.reason,
    nombre: nm.name,
    hijos: top?.ok ? top.files.length : null,
  });
}

const results = await pool(rows, 4, async (row) => ({ row, res: await probeRow(row) }));

if (asJson) {
  console.log(
    JSON.stringify(
      {
        roots,
        rows: results.map(({ row, res }) => ({
          id: row.id,
          titulo: row.titulo,
          tipo: row.tipo,
          estado: res.estado,
          entradas: res.entradas ?? null,
        })),
      },
      null,
      2,
    ),
  );
  process.exit(0);
}

console.log("== Carpetas raíz institucionales ==");
for (const r of roots) console.log(`  ${r.institucion.padEnd(7)} ${r.estado.padEnd(10)} ${r.nombre ?? ""} (${r.hijos ?? "?"} hijos)`);

console.log("\n== Filas del catálogo ==");
const counts = {};
for (const { row, res } of results) {
  counts[res.estado] = (counts[res.estado] || 0) + 1;
  console.log(
    `${row.id.padEnd(20)} ${row.tipo.padEnd(8)} ${res.estado.padEnd(10)} n=${String(res.entradas ?? "-").padStart(3)}  ${row.autor_tag} - ${row.titulo}`,
  );
  if (showList && res.archivos) for (const f of res.archivos) console.log(`      · ${f}`);
}
console.log("\nResumen:", counts);
const vacias = results.filter(({ res }) => res.estado === "accesible" && res.entradas === 0);
if (vacias.length) console.log("Accesibles pero VACÍAS:", vacias.map(({ row }) => row.id).join(", "));
const denegadas = results.filter(({ res }) => res.estado !== "accesible");
if (denegadas.length) console.log("No accesibles:", denegadas.map(({ row, res }) => `${row.id}(${res.estado})`).join(", "));
