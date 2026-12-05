/**
 * Lote diario YouTube Data API (search.list) para imslp_catalog.
 * Cuota free ~100 search.list/día → default limit 90 (margen para uso manual).
 * Reanudable: solo filas con youtube_searched_at IS NULL, sin audio IMSLP,
 * sin link_youtube. En quota/API error: NO marcar searched (reintento mañana).
 *
 * Auth: x-db-backup-cron-secret (mismo vault que el resto de crons).
 * Body opcional: { "limit": 90 }
 *
 * pg_cron 12:00 UTC (09:00 ART) — migración imslp_youtube_daily_cron.
 */
import { createClient } from "npm:@supabase/supabase-js@2";
import {
  buildYoutubeQuery,
  pickBestYoutubeCandidate,
} from "./imslpYoutubePick.mjs";

const CRON_SECRET =
  Deno.env.get("DB_BACKUP_CRON_SECRET") ??
  Deno.env.get("HORAS_RECORDATORIO_CRON_SECRET") ??
  Deno.env.get("ENSAYO_DIARIO_CRON_SECRET") ??
  "";

const DEFAULT_LIMIT = 90;
const MAX_LIMIT = 100;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-db-backup-cron-secret",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function hasImslpAudio(row: { audio_refs?: unknown }): boolean {
  const refs = Array.isArray(row.audio_refs) ? row.audio_refs : [];
  return refs.some(
    (a: { source?: string; url?: string }) =>
      a?.source === "imslp" && Boolean(a?.url),
  );
}

function parseISO8601ToSeconds(iso: string): number | null {
  const m = iso.toUpperCase().match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!m) return null;
  const h = parseInt(m[1] || "0", 10);
  const min = parseInt(m[2] || "0", 10);
  const s = parseInt(m[3] || "0", 10);
  return h * 3600 + min * 60 + s;
}

function isQuotaError(status: number, bodyText: string): boolean {
  if (status === 403 || status === 429) return true;
  return /quota|exceeded|rate.?limit|RESOURCE_EXHAUSTED/i.test(bodyText);
}

async function youtubeSearch(apiKey: string, query: string) {
  const searchUrl =
    `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=5&q=${
      encodeURIComponent(query)
    }&key=${apiKey}`;
  const searchRes = await fetch(searchUrl);
  const errText = searchRes.ok ? "" : await searchRes.text();
  if (!searchRes.ok) {
    return {
      results: [] as Array<{
        id: string;
        title: string;
        link: string;
        durationSeconds: number | null;
      }>,
      quotaHit: isQuotaError(searchRes.status, errText),
      error: `YouTube search HTTP ${searchRes.status}: ${errText.slice(0, 240)}`,
    };
  }
  const searchData = await searchRes.json();
  const items = searchData.items || [];
  const videoIds = items
    .map((i: { id?: { videoId?: string } }) => i.id?.videoId)
    .filter(Boolean);
  if (!videoIds.length) {
    return { results: [], quotaHit: false, error: null };
  }

  const videosUrl =
    `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${
      videoIds.join(",")
    }&key=${apiKey}`;
  const videosRes = await fetch(videosUrl);
  const videosData = videosRes.ok ? await videosRes.json() : { items: [] };
  const durationById: Record<string, string> = {};
  for (const v of videosData.items || []) {
    if (v.id && v.contentDetails?.duration) {
      durationById[v.id] = v.contentDetails.duration;
    }
  }

  const results = items.slice(0, 5).map(
    (i: {
      id?: { videoId?: string };
      snippet?: { title?: string };
    }) => {
      const id = i.id?.videoId || "";
      const title = i.snippet?.title || "";
      const durationIso = durationById[id] ?? null;
      const durationSeconds = durationIso
        ? parseISO8601ToSeconds(durationIso)
        : null;
      return {
        id,
        title,
        link: id ? `https://www.youtube.com/watch?v=${id}` : "",
        durationSeconds,
      };
    },
  );
  return { results, quotaHit: false, error: null };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (!CRON_SECRET) {
    return json({ ok: false, error: "Falta el secret del cron" }, 500);
  }
  const hdr = req.headers.get("x-db-backup-cron-secret") ?? "";
  if (hdr !== CRON_SECRET) {
    return json({ ok: false, error: "No autorizado" }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const apiKey = Deno.env.get("YOUTUBE_API_KEY") ?? "";
  if (!supabaseUrl || !serviceKey) {
    return json({ ok: false, error: "Falta la service role" }, 500);
  }
  if (!apiKey) {
    return json({ ok: false, error: "YOUTUBE_API_KEY not configured" }, 500);
  }

  let limit = DEFAULT_LIMIT;
  try {
    const body = await req.json();
    const n = Number(body?.limit);
    if (Number.isFinite(n) && n > 0) {
      limit = Math.min(MAX_LIMIT, Math.floor(n));
    }
  } catch {
    // body vacío → default
  }

  const supabase = createClient(supabaseUrl, serviceKey);
  const now = () => new Date().toISOString();

  // Traer más filas de las necesarias: filtrar audio IMSLP / YT ya presente.
  const fetchSize = Math.min(1000, Math.max(limit * 4, limit + 50));
  const { data: rawRows, error: qErr } = await supabase
    .from("imslp_catalog")
    .select(
      "id, work_title, composer_label, composer_apellido, composer_nombre, duration_seconds, audio_refs, link_youtube, youtube_searched_at",
    )
    .is("youtube_searched_at", null)
    .order("id", { ascending: true })
    .limit(fetchSize);
  if (qErr) return json({ ok: false, error: qErr.message }, 500);

  const skipIds: number[] = [];
  const candidates: typeof rawRows = [];
  for (const r of rawRows || []) {
    const hasYt = Boolean(String(r.link_youtube || "").trim());
    if (hasImslpAudio(r) || hasYt) {
      skipIds.push(r.id);
      continue;
    }
    candidates.push(r);
    if (candidates.length >= limit) break;
  }

  // Marcar skips (tienen audio IMSLP o YT) para no re-paginarlos
  const stamp = now();
  for (let i = 0; i < skipIds.length; i += 200) {
    const chunk = skipIds.slice(i, i + 200);
    const { error } = await supabase
      .from("imslp_catalog")
      .update({ youtube_searched_at: stamp, updated_at: stamp })
      .in("id", chunk);
    if (error) {
      console.warn("[skip-mark]", error.message);
    }
  }

  let found = 0;
  let none = 0;
  let failed = 0;
  let quotaHit = false;
  let processed = 0;

  for (const row of candidates) {
    const query = buildYoutubeQuery(row);
    if (!query || query.length < 6) {
      await supabase
        .from("imslp_catalog")
        .update({ youtube_searched_at: now(), updated_at: now() })
        .eq("id", row.id);
      none += 1;
      processed += 1;
      continue;
    }

    const search = await youtubeSearch(apiKey, query);
    if (search.quotaHit) {
      quotaHit = true;
      console.warn(`[quota] stop at processed=${processed}: ${search.error}`);
      // No marcar esta fila ni las restantes
      break;
    }
    if (search.error) {
      failed += 1;
      console.warn(`[fail] ${row.id}: ${search.error}`);
      // No marcar: reintento
      continue;
    }

    const { pick, reason } = pickBestYoutubeCandidate(row, search.results);
    const patch: Record<string, unknown> = {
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
    if (upErr) {
      failed += 1;
      console.warn(`[update-fail] ${row.id}: ${upErr.message}`);
    }
    processed += 1;

    // Pequeña pausa para no martillar la API
    await new Promise((r) => setTimeout(r, 120));
  }

  return json({
    ok: true,
    limit,
    candidates: candidates.length,
    skippedMarked: skipIds.length,
    processed,
    found,
    none,
    failed,
    quotaHit,
    remainingHint:
      "Filas con youtube_searched_at IS NULL y sin audio IMSLP siguen pendientes",
  });
});
