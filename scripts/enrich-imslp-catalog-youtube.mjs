#!/usr/bin/env node
/**
 * Búsqueda YouTube para filas IMSLP sin audio IMSLP y sin link_youtube.
 * Preferir candidato con Score/Score-Video; si no hay, una versión válida
 * (apellido + tokens de título; duración si existe).
 *
 * Usa edge function `youtube-search` (YOUTUBE_API_KEY).
 * Reanudable: youtube_searched_at IS NULL.
 *
 *   node scripts/enrich-imslp-catalog-youtube.mjs --no-mail
 *   node scripts/enrich-imslp-catalog-youtube.mjs --limit=90 --delay-ms=400
 *
 * Producción: edge `imslp-youtube-daily-cron` + pg_cron diario (~90/día).
 * Spec: docs/specs/imslp-catalog-repertorio.md
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import {
  buildYoutubeQuery,
  pickBestYoutubeCandidate,
} from "./lib/imslpYoutubePick.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ARCHIVO_EMAIL = "ofrn.archivo@gmail.com";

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

function hasImslpAudio(row) {
  const refs = Array.isArray(row.audio_refs) ? row.audio_refs : [];
  return refs.some((a) => a?.source === "imslp" && a?.url);
}

async function sendMail(supabase, extras) {
  const { error } = await supabase.functions.invoke("mails_produccion", {
    body: {
      action: "enviar_mail",
      templateId: "nueva_obra",
      email: ARCHIVO_EMAIL,
      nombre: "Cloud Agent · IMSLP YouTube search",
      gira: null,
      detalle: {
        titulo: "[IMSLP Catálogo] YouTube search — fin",
        compositores: "—",
        instrumentacion: "—",
        estado: "Informe",
        observaciones: extras,
        comentarios:
          "Búsqueda YT para filas sin audio IMSLP; prefer Score, si no versión válida.",
      },
    },
  });
  if (error) console.warn("[mail]", error.message || error);
  else console.log("[mail] enviado");
}

async function main() {
  const noMail = argFlag("--no-mail");
  const force = argFlag("--force");
  const delayMs = Math.max(
    200,
    parseInt(argValue("--delay-ms", "350"), 10) || 350,
  );
  const limit = parseInt(argValue("--limit", "0"), 10) || 0;
  const genreBucket = argValue("--genre-bucket", null);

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
  const skipIds = [];
  for (let from = 0; ; from += pageSize) {
    let q = supabase
      .from("imslp_catalog")
      .select(
        "id, work_title, composer_label, composer_apellido, composer_nombre, duration_seconds, audio_refs, link_youtube, youtube_searched_at",
      )
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);
    if (!force) q = q.is("youtube_searched_at", null);
    if (genreBucket) q = q.eq("genre_bucket", genreBucket);
    const { data, error } = await q;
    if (error) throw error;
    if (!data?.length) break;
    for (const r of data) {
      if (hasImslpAudio(r) || String(r.link_youtube || "").trim()) {
        skipIds.push(r.id);
        continue;
      }
      rows.push(r);
    }
    if (data.length < pageSize) break;
  }

  // Marcar con audio IMSLP / YT ya presente para no re-paginarlas
  const stamp = new Date().toISOString();
  for (let i = 0; i < skipIds.length; i += 200) {
    const chunk = skipIds.slice(i, i + 200);
    const { error } = await supabase
      .from("imslp_catalog")
      .update({ youtube_searched_at: stamp, updated_at: stamp })
      .in("id", chunk);
    if (error) console.warn("[skip-mark]", error.message);
  }
  if (skipIds.length) {
    console.log(
      `[yt-search] marcadas sin buscar (ya tienen audio IMSLP o YT): ${skipIds.length}`,
    );
  }

  const targets = limit ? rows.slice(0, limit) : rows;
  console.log(
    `[yt-search] candidatos: ${targets.length}; delay=${delayMs}ms (quota YT ~100 searches/día en plan free)`,
  );

  let found = 0;
  let none = 0;
  let failed = 0;
  let quotaHit = false;
  const now = () => new Date().toISOString();

  for (let i = 0; i < targets.length; i++) {
    const row = targets[i];
    const n = i + 1;
    const query = buildYoutubeQuery(row);
    if (!query || query.length < 6) {
      await supabase
        .from("imslp_catalog")
        .update({ youtube_searched_at: now(), updated_at: now() })
        .eq("id", row.id);
      none += 1;
      continue;
    }

    try {
      const { data, error } = await supabase.functions.invoke("youtube-search", {
        body: { query },
      });
      if (error) throw error;
      if (data?.error) {
        const msg = String(data.error);
        if (/quota|exceeded|403/i.test(msg)) {
          quotaHit = true;
          console.warn(`[quota] ${msg} — paro en ${n}/${targets.length}`);
          break;
        }
        throw new Error(msg);
      }

      const { pick, reason } = pickBestYoutubeCandidate(row, data?.results || []);
      const patch = {
        youtube_searched_at: now(),
        updated_at: now(),
      };
      if (pick?.link) {
        patch.link_youtube = pick.link;
        const refs = Array.isArray(row.audio_refs) ? [...row.audio_refs] : [];
        if (!refs.some((a) => a?.source === "youtube" && a?.url === pick.link)) {
          refs.push({
            url: pick.link,
            label: pick.title || "YouTube",
            mime: null,
            source: "youtube",
            match: reason,
            score: pick.score,
          });
        }
        patch.audio_refs = refs;
        found += 1;
      } else {
        none += 1;
      }

      const { error: upErr } = await supabase
        .from("imslp_catalog")
        .update(patch)
        .eq("id", row.id);
      if (upErr) throw upErr;

      if (n % 25 === 0 || pick || n === targets.length) {
        console.log(
          `[yt-search] ${n}/${targets.length} found=${found} none=${none} fail=${failed}${
            pick
              ? ` :: ${row.composer_label} — ${String(row.work_title).slice(0, 40)} → ${reason} (${pick.score})`
              : ""
          }`,
        );
      }
    } catch (e) {
      const msg = e?.message || String(e);
      // No marcar youtube_searched_at en fallos de API/edge/quota:
      // si no, se pierden reintentos (p.ej. "Edge Function returned a non-2xx").
      if (/quota|429|rate|non-2xx|403|RESOURCE_EXHAUSTED/i.test(msg)) {
        quotaHit = true;
        console.warn(`[quota/api] ${msg} — paro sin marcar searched`);
        break;
      }
      failed += 1;
      console.warn(`[fail] ${row.id}: ${msg} (sin marcar searched)`);
    }
    await sleep(delayMs);
  }

  const summary = [
    `Procesados intento: ${found + none + failed}`,
    `Con link_youtube nuevo: ${found}`,
    `Sin candidato válido: ${none}`,
    `Fallos: ${failed}`,
    `Quota hit: ${quotaHit ? "sí (reanudable)" : "no"}`,
    `Pendientes restantes: ~${Math.max(0, targets.length - found - none - failed)}`,
  ].join("\n");

  if (!noMail) await sendMail(supabase, summary);
  console.log("OK yt-search\n" + summary);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
