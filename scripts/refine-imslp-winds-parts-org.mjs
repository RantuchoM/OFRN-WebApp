#!/usr/bin/env node
/**
 * Vientos sin orgánico: inferir desde File Description de partes IMSLP;
 * si no hay detalle → "Vientos (sin detalle)".
 *
 *   node scripts/refine-imslp-winds-parts-org.mjs --no-mail
 *   node scripts/refine-imslp-winds-parts-org.mjs --limit=50 --delay-ms=250
 *
 * Spec: docs/specs/imslp-catalog-repertorio.md
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import {
  VIENTOS_SIN_DETALLE,
  resolveWindsOrgFromWikitext,
} from "./lib/imslpWindsPartsOrg.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ARCHIVO_EMAIL = "ofrn.archivo@gmail.com";
const UA = "OFRN-IMSLP-Catalog/0.3 (OFRN WebApp; winds parts org)";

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
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function imslpParse(pageTitle) {
  const url = new URL("https://imslp.org/api.php");
  url.searchParams.set("action", "parse");
  url.searchParams.set("page", pageTitle);
  url.searchParams.set("prop", "wikitext");
  url.searchParams.set("format", "json");
  url.searchParams.set("redirects", "1");
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/json" },
  });
  if (res.status === 429) {
    const err = new Error("IMSLP 429");
    err.code = 429;
    throw err;
  }
  if (!res.ok) throw new Error(`IMSLP HTTP ${res.status}`);
  const data = await res.json();
  if (data?.error) throw new Error(data.error.info || data.error.code);
  return data?.parse?.wikitext?.["*"] || "";
}

async function sendMail(supabase, extras) {
  const { error } = await supabase.functions.invoke("mails_produccion", {
    body: {
      action: "enviar_mail",
      templateId: "nueva_obra",
      email: ARCHIVO_EMAIL,
      nombre: "Cloud Agent · IMSLP Vientos orgánico",
      gira: null,
      detalle: {
        titulo: "[IMSLP Catálogo] Vientos — orgánico desde partes",
        compositores: "—",
        instrumentacion: "—",
        estado: "Informe",
        observaciones: extras,
        comentarios:
          "Inferencia de orgánico OFRN desde File Description de partes; fallback Vientos (sin detalle).",
      },
    },
  });
  if (error) console.warn("[mail]", error.message || error);
  else console.log("[mail] enviado");
}

async function main() {
  const noMail = argFlag("--no-mail");
  const delayMs = Math.max(
    100,
    parseInt(argValue("--delay-ms", "250"), 10) || 250,
  );
  const limit = parseInt(argValue("--limit", "0"), 10) || 0;

  const url =
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    "https://muxrbuivopnawnxlcjxq.supabase.co";
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY;

  if (!key) {
    console.error("Falta SUPABASE_ANON_KEY");
    process.exit(1);
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const pageSize = 1000;
  const rows = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from("imslp_catalog")
      .select("id, imslp_page_title, work_title, instrumentacion")
      .eq("genre_bucket", "Winds")
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);
    if (error) throw error;
    if (!data?.length) break;
    for (const r of data) {
      const instr = String(r.instrumentacion || "").trim();
      if (!instr || instr === VIENTOS_SIN_DETALLE) rows.push(r);
    }
    if (data.length < pageSize) break;
  }
  const targets = limit ? rows.slice(0, limit) : rows;
  console.log(`[winds-org] pendientes: ${targets.length}; delay=${delayMs}ms`);

  let fromParts = 0;
  let fallback = 0;
  let failed = 0;
  const errors = [];

  for (let i = 0; i < targets.length; i++) {
    const row = targets[i];
    const n = i + 1;
    try {
      let wt;
      let attempts = 0;
      while (true) {
        attempts += 1;
        try {
          wt = await imslpParse(row.imslp_page_title);
          break;
        } catch (e) {
          if ((e.code === 429 || /429|fetch/i.test(String(e))) && attempts < 5) {
            await sleep(delayMs * attempts * 3);
            continue;
          }
          throw e;
        }
      }

      const resolved = resolveWindsOrgFromWikitext(wt, {
        existingInstr: "",
      });
      const { error } = await supabase
        .from("imslp_catalog")
        .update({
          instrumentacion: resolved.instrumentacion,
          updated_at: new Date().toISOString(),
        })
        .eq("id", row.id);
      if (error) throw error;

      if (resolved.source === "parts") fromParts += 1;
      else fallback += 1;

      if (n % 25 === 0 || n === targets.length || resolved.source === "parts") {
        console.log(
          `[winds-org] ${n}/${targets.length} parts=${fromParts} fallback=${fallback} fail=${failed} :: ${row.work_title} → ${resolved.instrumentacion} (${resolved.source})`,
        );
      }
    } catch (e) {
      failed += 1;
      const msg = e?.message || String(e);
      errors.push(`${row.imslp_page_title}: ${msg}`);
      console.warn(`[fail] ${row.imslp_page_title}: ${msg}`);
      await supabase
        .from("imslp_catalog")
        .update({
          instrumentacion: VIENTOS_SIN_DETALLE,
          updated_at: new Date().toISOString(),
        })
        .eq("id", row.id);
      fallback += 1;
    }
    await sleep(delayMs);
  }

  const summary = [
    `Procesados: ${targets.length}`,
    `Desde partes individuales: ${fromParts}`,
    `Fallback "${VIENTOS_SIN_DETALLE}": ${fallback}`,
    `Fallos API: ${failed}`,
  ].join("\n");

  if (!noMail) await sendMail(supabase, summary);
  console.log("OK winds-org\n" + summary);
  if (errors.length) {
    for (const e of errors.slice(0, 15)) console.log(" -", e);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
