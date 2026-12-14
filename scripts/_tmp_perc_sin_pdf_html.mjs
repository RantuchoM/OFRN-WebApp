/**
 * HTML de stubs Perc* sin PDF perc en Drive (fase 2b skip no_perc_pdf).
 *   node scripts/_tmp_perc_sin_pdf_html.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { join } from "path";
import { homedir } from "os";
import { SB_KEY, SB_URL } from "./lib/repertoireSeedUtils.mjs";

const REPORT = "supabase/.temp/backfill_bulk20251206_urls_perc_report.json";
const OUT_TEMP = "supabase/.temp/perc_sin_pdf_bulk20251206.html";
const OUT_DL = join(homedir(), "Downloads", "perc_sin_pdf_bulk20251206.html");

function stripHtml(s) {
  return String(s || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function restGet(path) {
  const res = await fetch(`${SB_URL}/rest/v1/${path}`, {
    headers: { Authorization: `Bearer ${SB_KEY}`, apikey: SB_KEY },
  });
  if (!res.ok) throw new Error(`REST ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

const report = JSON.parse(readFileSync(REPORT, "utf8"));
const skipped = (report.skipped || []).filter((s) => s.reason === "no_perc_pdf");
console.log("no_perc_pdf:", skipped.length);

const rows = [];
for (const s of skipped) {
  const [obra] = await restGet(
    `obras?select=id,titulo,link_drive,estado,instrumentacion&id=eq.${s.obraId}`,
  );
  const parts = await restGet(
    `obras_particellas?select=id,nombre_archivo,url_archivo&id_obra=eq.${s.obraId}&nombre_archivo=ilike.perc*`,
  );
  rows.push({
    id: s.obraId,
    partId: s.partId,
    stubName: s.nombre_archivo,
    titulo: stripHtml(obra?.titulo),
    link_drive: obra?.link_drive || "",
    instrumentacion: obra?.instrumentacion || "",
    percParts: (parts || []).map((p) => ({
      id: p.id,
      nombre: p.nombre_archivo,
      hasUrl: !(
        p.url_archivo == null ||
        ["", "null", "[]"].includes(String(p.url_archivo).trim())
      ),
    })),
  });
}
rows.sort((a, b) => a.id - b.id);

const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>Perc sin PDF — alta 2025-12-06 (${rows.length})</title>
<style>
  :root { font-family: system-ui, Segoe UI, sans-serif; color: #0f172a; }
  body { margin: 1.5rem; background: #f8fafc; }
  h1 { font-size: 1.25rem; margin: 0 0 .25rem; }
  .meta { color: #64748b; font-size: .875rem; margin-bottom: 1rem; }
  table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #e2e8f0; }
  th, td { padding: .55rem .65rem; border-bottom: 1px solid #e2e8f0; text-align: left; vertical-align: top; font-size: .875rem; }
  th { background: #f1f5f9; position: sticky; top: 0; z-index: 1; }
  tr:hover td { background: #f8fafc; }
  a { color: #4338ca; }
  .id { font-variant-numeric: tabular-nums; font-weight: 700; white-space: nowrap; }
  .stub { font-family: ui-monospace, Consolas, monospace; font-size: .8rem; background: #fef3c7; padding: .1rem .35rem; border-radius: 4px; }
  .org { font-family: ui-monospace, Consolas, monospace; font-size: .75rem; color: #475569; }
  .ok { color: #15803d; }
  .miss { color: #b45309; }
  .note { margin-top: 1rem; font-size: .8rem; color: #64748b; max-width: 60rem; }
</style>
</head>
<body>
<h1>Stubs Perc* sin PDF de percusión en Drive</h1>
<p class="meta">Alta masiva 2025-12-06 · <strong>${rows.length}</strong> obras · generado ${new Date().toISOString()} · el stub BD espera Percusión pero el backfill no encontró en la carpeta ningún PDF cuyo prefijo sea Perc / Timp / Marimba / Xilo / …</p>
<table>
<thead>
<tr>
  <th>#</th>
  <th>Obra</th>
  <th>Orgánico BD</th>
  <th>Stub vacío</th>
  <th>Links</th>
</tr>
</thead>
<tbody>
${rows
  .map((r, i) => {
    const drive = r.link_drive
      ? `<a href="${esc(r.link_drive)}" target="_blank" rel="noopener">Drive carpeta</a>`
      : `<span class="miss">sin link_drive</span>`;
    const parts =
      (r.percParts || [])
        .map(
          (p) =>
            `<div class="${p.hasUrl ? "ok" : "miss"}">${esc(p.nombre)}${p.hasUrl ? " ✓" : ""}</div>`,
        )
        .join("") || `<span class="miss">—</span>`;
    return `<tr>
  <td class="id">${i + 1}. #${r.id}</td>
  <td><div><strong>${esc(r.titulo) || "(sin título)"}</strong></div><div style="margin-top:.35rem">${parts}</div></td>
  <td class="org">${esc(r.instrumentacion) || "—"}</td>
  <td><span class="stub">${esc(r.stubName)}</span><div style="font-size:.7rem;color:#94a3b8;margin-top:.25rem">part #${r.partId}</div></td>
  <td>${drive}</td>
</tr>`;
  })
  .join("\n")}
</tbody>
</table>
<p class="note">Qué mirar: (1) ¿el orgánico pide Perc/Timp y el PDF está mal nombrado (sin prefijo Perc)? (2) ¿no lleva percusión y el stub sobra? (3) ¿archivo en subcarpeta / sin compartir con la cuenta de archivo? Abrí Drive y confirmá.</p>
</body>
</html>
`;

mkdirSync("supabase/.temp", { recursive: true });
writeFileSync(OUT_TEMP, html, "utf8");
writeFileSync(OUT_DL, html, "utf8");
console.log("Wrote", OUT_DL);
console.log("Also", OUT_TEMP);
console.log("ids:", rows.map((r) => r.id).join(","));
