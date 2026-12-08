#!/usr/bin/env node
/**
 * Espera a que termine Pass B (proceso externo o relanza pendientes) y encadena
 * C → D → E → YouTube mientras la máquina esté encendida.
 *
 *   node scripts/run-imslp-pipeline-after-b.mjs
 *   node scripts/run-imslp-pipeline-after-b.mjs --skip-wait-b
 *   node scripts/run-imslp-pipeline-after-b.mjs --skip-youtube
 *
 * Env: SUPABASE_URL + SUPABASE_ANON_KEY (o .env / .env.local).
 */
import { spawn, execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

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

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function runNode(scriptRel, args = []) {
  return new Promise((resolve, reject) => {
    const script = path.join(ROOT, scriptRel);
    console.log(`\n[pipeline] ▶ node ${scriptRel} ${args.join(" ")}`);
    const child = spawn(process.execPath, [script, ...args], {
      cwd: ROOT,
      env: process.env,
      stdio: "inherit",
    });
    child.on("error", reject);
    child.on("exit", (code, signal) => {
      if (signal) {
        reject(new Error(`${scriptRel} killed by ${signal}`));
        return;
      }
      if (code !== 0) {
        reject(new Error(`${scriptRel} exit ${code}`));
        return;
      }
      resolve();
    });
  });
}

function passBAlive() {
  try {
    const out = execSync(
      "powershell -NoProfile -Command \"@(Get-CimInstance Win32_Process -Filter \\\"Name='node.exe'\\\" | Where-Object { $_.CommandLine -like '*enrich-imslp-catalog-pass-b*' }).Count\"",
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    );
    return Number(String(out).trim()) > 0;
  } catch {
    return false;
  }
}

function killPassB() {
  try {
    execSync(
      "powershell -NoProfile -Command \"Get-CimInstance Win32_Process -Filter \\\"Name='node.exe'\\\" | Where-Object { $_.CommandLine -like '*enrich-imslp-catalog-pass-b*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }\"",
      { stdio: "ignore" },
    );
    console.warn("[pipeline] Pass B matado por stall / reinicio");
  } catch {
    /* ignore */
  }
}

async function countPending(supabase, column) {
  const { count, error } = await supabase
    .from("imslp_catalog")
    .select("id", { count: "exact", head: true })
    .is(column, null);
  if (error) throw error;
  return count ?? 0;
}

async function main() {
  const skipWaitB = argFlag("--skip-wait-b");
  const skipYoutube = argFlag("--skip-youtube");

  const url =
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    "https://muxrbuivopnawnxlcjxq.supabase.co";
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.IMSLP_SYNC_ANON_KEY;

  if (!key) {
    console.error("Falta SUPABASE_ANON_KEY");
    process.exit(1);
  }
  process.env.SUPABASE_URL = url;
  process.env.SUPABASE_ANON_KEY = key;

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  if (!skipWaitB) {
    console.log("[pipeline] esperando Pass B en curso…");
    let lastPending = -1;
    let stalledRounds = 0;
    while (passBAlive()) {
      const pending = await countPending(supabase, "enriched_at");
      if (pending === lastPending) stalledRounds += 1;
      else stalledRounds = 0;
      lastPending = pending;
      console.log(
        `[pipeline] B vivo; enriched_at null=${pending}; stalledRounds=${stalledRounds}`,
      );
      // ~10 min sin bajar pendientes → kill y el loop de reintentos retoma.
      if (stalledRounds >= 5) {
        killPassB();
        break;
      }
      await sleep(120_000);
    }
    console.log("[pipeline] no hay proceso pass-b activo (o stall kill)");
  }

  // Reintentos de B hasta vaciar (o estabilizar) pendientes.
  for (let round = 1; round <= 4; round++) {
    const pending = await countPending(supabase, "enriched_at");
    console.log(`[pipeline] Pass B pendientes enriched_at null=${pending} (round ${round})`);
    if (pending === 0) break;
    await runNode("scripts/enrich-imslp-catalog-pass-b.mjs", [
      "--delay-ms=280",
      "--report-every=100",
      "--no-mail",
    ]);
  }

  const afterB = await countPending(supabase, "enriched_at");
  console.log(`[pipeline] Pass B listo (quedan enriched_at null=${afterB})`);

  console.log("[pipeline] Pass C…");
  await runNode("scripts/refine-imslp-catalog-pass-c.mjs", ["--no-mail"]);

  let dPending = await countPending(supabase, "audio_enriched_at");
  console.log(`[pipeline] Pass D pendientes=${dPending}`);
  if (dPending > 0) {
    await runNode("scripts/enrich-imslp-catalog-pass-d.mjs", [
      "--delay-ms=250",
      "--no-mail",
    ]);
  }

  let ePending = await countPending(supabase, "score_enriched_at");
  console.log(`[pipeline] Pass E pendientes=${ePending}`);
  if (ePending > 0) {
    await runNode("scripts/enrich-imslp-catalog-pass-e.mjs", [
      "--delay-ms=200",
      "--no-mail",
    ]);
  }

  if (!skipYoutube) {
    console.log("[pipeline] YouTube (reanudable; puede cortar por cuota API)…");
    try {
      await runNode("scripts/enrich-imslp-catalog-youtube.mjs", [
        "--delay-ms=400",
        "--no-mail",
      ]);
    } catch (e) {
      console.warn("[pipeline] YouTube no completó:", e.message || e);
    }
  }

  const summary = {
    enriched_null: await countPending(supabase, "enriched_at"),
    audio_null: await countPending(supabase, "audio_enriched_at"),
    score_null: await countPending(supabase, "score_enriched_at"),
  };
  console.log("[pipeline] FIN", summary);
}

main().catch((e) => {
  console.error("[pipeline] FATAL", e);
  process.exit(1);
});
