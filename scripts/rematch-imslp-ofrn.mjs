#!/usr/bin/env node
/**
 * Rematch imslp_catalog ↔ obras OFRN por compositor en común + título/opus.
 * Actualiza id_obra_ofrn / id_obra_solicitada sin pisar matches existentes.
 *
 *   node scripts/rematch-imslp-ofrn.mjs
 *   node scripts/rematch-imslp-ofrn.mjs --dry-run
 *   node scripts/rematch-imslp-ofrn.mjs --min-score=70 --apellido=Farrenc
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import {
  buildObrasMatchIndex,
  matchImslpRowWithIndex,
} from "./lib/imslpOfrnMatch.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let val = m[2];
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (process.env[m[1]] == null || process.env[m[1]] === "") {
      process.env[m[1]] = val;
    }
  }
}

loadEnvFile(path.join(ROOT, ".env.local"));
loadEnvFile(path.join(ROOT, ".env"));

function argFlag(name) {
  return process.argv.includes(name);
}
function argValue(name, fallback = null) {
  const hit = process.argv.find((a) => a.startsWith(`${name}=`));
  return hit ? hit.slice(name.length + 1) : fallback;
}

async function fetchAll(supabase, table, select, { filters } = {}) {
  const page = 1000;
  const out = [];
  for (let from = 0; ; from += page) {
    let q = supabase.from(table).select(select).range(from, from + page - 1);
    if (typeof filters === "function") q = filters(q);
    const { data, error } = await q;
    if (error) throw error;
    out.push(...(data || []));
    if (!data || data.length < page) break;
  }
  return out;
}

async function main() {
  const dryRun = argFlag("--dry-run");
  const minScore = Number(argValue("--min-score", "70")) || 70;
  const apellidoFilter = argValue("--apellido", null);

  const url =
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    "https://muxrbuivopnawnxlcjxq.supabase.co";
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    // fallback: anon del cliente web (RLS permite update en imslp_catalog)
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im11eHJidWl2b3BuYXdueGxjanhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ3ODI5MzIsImV4cCI6MjA4MDM1ODkzMn0._tMDAJg2r5vfR1y0JPYd3LVDB66CcyXtj5dY4RqrxIg";

  const supabase = createClient(url, key);

  console.log("[rematch] cargando obras…");
  const obras = await fetchAll(
    supabase,
    "obras",
    "id, titulo, estado, obras_compositores ( rol, id_compositor, compositores ( id, apellido, nombre ) )",
  );
  console.log(`[rematch] obras=${obras.length}`);

  console.log("[rematch] cargando imslp_catalog sin match…");
  const imslp = await fetchAll(
    supabase,
    "imslp_catalog",
    "id, work_title, work_title_alt, imslp_page_title, composer_apellido, composer_nombre, id_compositor, id_obra_ofrn, id_obra_solicitada",
    {
      filters: (q) => {
        let qq = q.is("id_obra_ofrn", null).is("id_obra_solicitada", null);
        if (apellidoFilter) qq = qq.ilike("composer_apellido", apellidoFilter);
        return qq;
      },
    },
  );
  console.log(`[rematch] candidatos=${imslp.length}`);

  const index = buildObrasMatchIndex(obras);
  const updates = [];
  for (const row of imslp) {
    const hit = matchImslpRowWithIndex(row, index, { minScore });
    if (!hit?.obra?.id) continue;
    const patch =
      hit.obra.estado === "Solicitud"
        ? { id_obra_solicitada: hit.obra.id }
        : { id_obra_ofrn: hit.obra.id };
    updates.push({
      id: row.id,
      ...patch,
      updated_at: new Date().toISOString(),
      _meta: {
        score: hit.score,
        reason: hit.reason,
        obraId: hit.obra.id,
        title: row.work_title,
        composer: row.composer_apellido,
      },
    });
  }

  console.log(`[rematch] matches=${updates.length} dryRun=${dryRun}`);
  const sample = updates.slice(0, 15).map((u) => u._meta);
  console.log("[rematch] sample", JSON.stringify(sample, null, 2));

  if (dryRun) return;

  let ok = 0;
  for (let i = 0; i < updates.length; i += 50) {
    const chunk = updates.slice(i, i + 50).map(({ _meta, ...rest }) => rest);
    for (const row of chunk) {
      const { id, ...patch } = row;
      const { error } = await supabase
        .from("imslp_catalog")
        .update(patch)
        .eq("id", id)
        .is("id_obra_ofrn", null)
        .is("id_obra_solicitada", null);
      if (error) {
        console.warn("[rematch] update fail", id, error.message || error);
      } else {
        ok += 1;
      }
    }
    console.log(`[rematch] progress ${Math.min(i + chunk.length, updates.length)}/${updates.length}`);
  }
  console.log(`[rematch] OK updated=${ok}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
