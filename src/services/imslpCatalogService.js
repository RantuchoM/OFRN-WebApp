/**
 * Catálogo IMSLP (pasada A): lectura + Solicitar → obra Solicitud.
 */

import {
  ensureImslpCatalogCache,
  upsertImslpRowInCache,
} from "../utils/repertoireDailyCache";
import {
  buildImslpWorkUrl,
  parseImslpPageTitle,
} from "../utils/imslpInstrDetail";

function buildSolicitudTitulo(row) {
  if (row?.titulo_programa && String(row.titulo_programa).trim()) {
    return row.titulo_programa.trim();
  }
  const main = String(row?.work_title || "").trim() || "Sin título";
  const alt = String(row?.work_title_alt || "").trim();
  if (alt) return `${main} [${alt}]`;
  return main;
}

function formatEditionLine(ed, index) {
  if (!ed || typeof ed !== "object") return null;
  const bits = [
    ed.label || `Edición ${index + 1}`,
    ed.hasScore && ed.hasParts
      ? "score+partes"
      : ed.hasParts
        ? "partes"
        : ed.hasScore
          ? "score"
          : null,
    ed.copyright || null,
  ].filter(Boolean);
  return bits.join(" · ");
}

function buildObservaciones(row, { selectedEdition = null, selectedEditionIndex = 0 } = {}) {
  const editions = Array.isArray(row?.editions) ? row.editions : [];
  const picked =
    selectedEdition ||
    (editions.length ? editions[selectedEditionIndex] || editions[0] : null);
  const lines = [
    `IMSLP: ${row.imslp_url || ""}`,
    row.imslp_page_title ? `Página: ${row.imslp_page_title}` : null,
    row.genre_bucket ? `Lista: ${row.genre_bucket}` : null,
    row.instrumentation_raw
      ? `InstrDetail IMSLP: ${row.instrumentation_raw}`
      : null,
    row.copyright_status ? `Copyright: ${row.copyright_status}` : null,
    picked
      ? `Edición preferida: ${formatEditionLine(picked, selectedEditionIndex)}`
      : editions.length
        ? `Ediciones IMSLP (sin preferida): ${editions.length}`
        : "Ediciones IMSLP: (ninguna parseada)",
    (() => {
      const refs = Array.isArray(row?.audio_refs) ? row.audio_refs : [];
      const imslp = refs.filter((a) => a?.source === "imslp" && a?.url);
      if (!imslp.length) return null;
      return `Audio IMSLP: ${imslp
        .slice(0, 3)
        .map((a) => a.label || a.fileName || a.url)
        .join(" · ")}`;
    })(),
    (() => {
      const scores = listImslpScoreRefs(row);
      if (!scores.length) return null;
      if (scores.length === 1) return `Score PDF: ${scores[0].url}`;
      return `Scores PDF (${scores.length}):\n${scores
        .map((s, i) => `  ${i + 1}. ${s.label || "Score"} — ${s.url}`)
        .join("\n")}`;
    })(),
    row?.link_youtube ? `YouTube: ${row.link_youtube}` : null,
  ].filter(Boolean);
  return lines.join("\n");
}

/**
 * Lista de Scores PDF (Pass E). Preferir score_refs[]; fallback score_url / editions.
 * @returns {{ url: string, fileName?: string, label?: string, editionIndex?: number|null }[]}
 */
export function listImslpScoreRefs(row) {
  const refs = Array.isArray(row?.score_refs) ? row.score_refs : [];
  const fromRefs = [];
  const seen = new Set();
  for (const r of refs) {
    const url = String(r?.url || "").trim();
    if (!url || !/^https?:\/\//i.test(url) || seen.has(url)) continue;
    seen.add(url);
    fromRefs.push({
      url,
      fileName: r.fileName || null,
      label: r.label || r.fileName || "Score",
      editionIndex: r.editionIndex ?? null,
    });
  }
  if (fromRefs.length) return fromRefs;

  const editions = Array.isArray(row?.editions) ? row.editions : [];
  for (let i = 0; i < editions.length; i++) {
    const ed = editions[i] || {};
    const url = String(ed?.scoreUrl || "").trim();
    if (!url || !/^https?:\/\//i.test(url) || seen.has(url)) continue;
    seen.add(url);
    fromRefs.push({
      url,
      fileName: ed.scoreFileName || null,
      label: ed.label || ed.scoreFileName || `Edición ${i + 1}`,
      editionIndex: i,
    });
  }
  if (fromRefs.length) return fromRefs;

  const direct = String(row?.score_url || "").trim();
  if (direct && /^https?:\/\//i.test(direct)) {
    return [
      {
        url: direct,
        fileName: row?.score_file_name || null,
        label: row?.score_file_name || "Score",
        editionIndex: null,
      },
    ];
  }
  return [];
}

/** URL directa al PDF del Full Score preferido (primer ítem de listImslpScoreRefs). */
export function pickImslpScoreUrl(row) {
  return listImslpScoreRefs(row)[0]?.url || null;
}

/**
 * Abre un PDF/URL IMSLP fuera de la app (pestaña nueva del navegador).
 * Evita que la PWA / WebView embele o navegue dentro del shell.
 * @param {string} url
 * @param {Event} [event]
 * @returns {boolean}
 */
export function openImslpExternalUrl(url, event) {
  if (event?.preventDefault) event.preventDefault();
  if (event?.stopPropagation) event.stopPropagation();
  const u = String(url || "").trim();
  if (!u || !/^https?:\/\//i.test(u)) return false;
  const win = window.open(u, "_blank", "noopener,noreferrer");
  if (win) {
    try {
      win.opener = null;
    } catch {
      // ignore
    }
    return true;
  }
  // Popup bloqueado (o PWA): forzar <a target=_blank>
  const a = document.createElement("a");
  a.href = u;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  document.body.appendChild(a);
  a.click();
  a.remove();
  return true;
}

/** Primer URL YouTube usable desde Pass D (columna o audio_refs). */
export function pickImslpYoutubeUrl(row) {
  if (row?.link_youtube && String(row.link_youtube).trim()) {
    return String(row.link_youtube).trim();
  }
  const refs = Array.isArray(row?.audio_refs) ? row.audio_refs : [];
  const yt = refs.find((a) => a?.source === "youtube" && a?.url);
  return yt?.url || null;
}

const BROWSER_AUDIO_EXT = /\.(mp3|ogg|oga|m4a|wav)(?:\?|$)/i;
const FLAKY_AUDIO_EXT = /\.(flac)(?:\?|$)/i;

function audioExtRank(ref) {
  const name = `${ref?.fileName || ""} ${ref?.url || ""}`.toLowerCase();
  const mime = String(ref?.mime || "").toLowerCase();
  if (BROWSER_AUDIO_EXT.test(name) || /audio\/(mpeg|mp3|ogg|mp4|wav)/.test(mime))
    return 0;
  if (FLAKY_AUDIO_EXT.test(name) || /flac/.test(mime)) return 2;
  return 1;
}

/**
 * Audios IMSLP de referencia (no YouTube).
 * Preferir mp3/ogg (reproducibles en móvil); flac al final.
 * Nota: IMSLP anti-bot bloquea GET embebido cross-site → la UI abre File: en pestaña.
 */
export function pickImslpPlayableAudio(row) {
  const refs = Array.isArray(row?.audio_refs) ? row.audio_refs : [];
  return refs
    .filter((a) => a?.source === "imslp" && a?.url && /^https:\/\//i.test(a.url))
    .slice()
    .sort((a, b) => audioExtRank(a) - audioExtRank(b));
}

const IMSLP_CATALOG_SELECT = `
  id,
  imslp_page_title,
  imslp_url,
  work_title,
  work_title_alt,
  titulo_programa,
  composer_label,
  composer_apellido,
  composer_nombre,
  genre_bucket,
  work_number,
  key_raw,
  instrumentation_raw,
  instrumentacion,
  duration_seconds,
  has_full_score,
  has_parts,
  copyright_status,
  editions,
  suggested_tag_ids,
  audio_refs,
  link_youtube,
  audio_enriched_at,
  score_url,
  score_file_name,
  score_refs,
  score_enriched_at,
  id_compositor,
  id_pais,
  nationality_raw,
  id_obra_ofrn,
  id_obra_solicitada,
  scraped_at,
  enriched_at,
  compositores:id_compositor ( id, apellido, nombre, id_pais, paises:id_pais ( id, nombre ) ),
  paises:id_pais ( id, nombre )
`;

/** PostgREST/Supabase suele capear en 1000 filas aunque pidas `.limit(5000)`. */
const IMSLP_FETCH_PAGE = 1000;

/**
 * Cuenta exacta en DB (sin bajar filas).
 */
export async function countImslpCatalog(supabase) {
  const { count, error } = await supabase
    .from("imslp_catalog")
    .select("id", { count: "exact", head: true });
  if (error) throw error;
  return count ?? 0;
}

/**
 * Catálogo IMSLP vía cache local + sync delta (`updated_at > last_sync`).
 * Full solo vacío / schema / TTL largo / force; reentrada: solo deltas.
 * @returns {{ rows: object[], total: number, mode?: string, newSinceLastAccess?: number[] }}
 */
export async function fetchImslpCatalog(supabase, opts = {}) {
  const result = await ensureImslpCatalogCache(supabase, opts);
  return {
    rows: result.rows || [],
    total: result.total ?? (result.rows || []).length,
    mode: result.mode,
    newSinceLastAccess: result.newSinceLastAccess || [],
    lastSyncAt: result.lastSyncAt,
  };
}

/**
 * Baja el catálogo sin cache (paginado). Uso excepcional / scripts.
 * @returns {{ rows: object[], total: number }}
 */
export async function fetchImslpCatalogFresh(
  supabase,
  { pageSize = IMSLP_FETCH_PAGE } = {},
) {
  const size = Math.max(100, Math.min(1000, pageSize | 0) || IMSLP_FETCH_PAGE);
  const rows = [];
  for (let from = 0; ; from += size) {
    const to = from + size - 1;
    const { data, error, count } = await supabase
      .from("imslp_catalog")
      .select(IMSLP_CATALOG_SELECT, from === 0 ? { count: "exact" } : undefined)
      .order("composer_apellido", { ascending: true })
      .order("work_title", { ascending: true })
      .order("id", { ascending: true })
      .range(from, to);
    if (error) throw error;
    const chunk = data || [];
    rows.push(...chunk);
    if (from === 0 && typeof count === "number" && rows.length >= count) {
      return { rows, total: count };
    }
    if (chunk.length < size) {
      return { rows, total: rows.length };
    }
  }
}

/**
 * Crea obra estado Solicitud (fecha_esperada null), tags sugeridos, mail archivista.
 * @param {{ selectedEditionIndex?: number, selectedEdition?: object, comentarios?: string }} [opts]
 */
export async function solicitarImslpCatalogRow(supabase, row, user, opts = {}) {
  if (!row?.id) throw new Error("Fila IMSLP inválida");
  if (!user?.id) throw new Error("Sesión inválida");
  if (row.id_obra_ofrn) {
    throw new Error(
      `Ya está en Archivo (#${row.id_obra_ofrn}): no se puede solicitar.`,
    );
  }
  if (row.id_obra_solicitada) {
    return { obraId: row.id_obra_solicitada, already: true };
  }

  const selectedEditionIndex = Number.isFinite(opts.selectedEditionIndex)
    ? opts.selectedEditionIndex
    : 0;
  const editions = Array.isArray(row.editions) ? row.editions : [];
  const selectedEdition =
    opts.selectedEdition ||
    (editions.length ? editions[selectedEditionIndex] || editions[0] : null);

  const titulo = buildSolicitudTitulo(row);
  const ytUrl = pickImslpYoutubeUrl(row);
  const comentarios =
    typeof opts.comentarios === "string" && opts.comentarios.trim()
      ? opts.comentarios.trim()
      : "Solicitada desde catálogo IMSLP (Repertorio).";
  const imslpUrl = String(row.imslp_url || "").trim() || null;
  const payload = {
    titulo,
    estado: "Solicitud",
    fecha_esperada: null,
    instrumentacion: row.instrumentacion || null,
    duracion_segundos: row.duration_seconds || null,
    observaciones: buildObservaciones(row, {
      selectedEdition,
      selectedEditionIndex,
    }),
    comentarios,
    id_usuario_carga: user.id,
    link_drive: null,
    link_youtube: ytUrl,
    link_imslp: imslpUrl,
  };

  const { data: obra, error } = await supabase
    .from("obras")
    .insert([payload])
    .select("id")
    .single();
  if (error) throw error;

  const obraId = obra.id;

  if (row.id_compositor) {
    const { error: relErr } = await supabase.from("obras_compositores").insert([
      {
        id_obra: obraId,
        id_compositor: row.id_compositor,
        rol: "compositor",
      },
    ]);
    if (relErr) throw relErr;
  }

  const tagIds = Array.isArray(row.suggested_tag_ids)
    ? [...new Set(row.suggested_tag_ids.filter(Boolean))]
    : [];
  if (tagIds.length) {
    const { error: tagErr } = await supabase.from("obras_palabras_clave").insert(
      tagIds.map((id_palabra_clave) => ({
        id_obra: obraId,
        id_palabra_clave,
      })),
    );
    if (tagErr) throw tagErr;
  }

  const { data: updatedRow, error: upErr } = await supabase
    .from("imslp_catalog")
    .update({
      id_obra_solicitada: obraId,
    })
    .eq("id", row.id)
    .select("id, id_obra_solicitada, updated_at")
    .maybeSingle();
  if (upErr) throw upErr;
  await upsertImslpRowInCache({
    ...row,
    id_obra_solicitada: obraId,
    updated_at: updatedRow?.updated_at || new Date().toISOString(),
  });

  const composerLabel =
    row.composer_label ||
    [row.composer_apellido, row.composer_nombre].filter(Boolean).join(", ") ||
    null;

  // Misma alerta que WorkForm (no bloquea si falla el mail)
  supabase.functions
    .invoke("mails_produccion", {
      body: {
        action: "enviar_mail",
        templateId: "nueva_obra",
        email: "ofrn.archivo@gmail.com",
        nombre: `${user.nombre || ""} ${user.apellido || ""}`.trim() || "Usuario",
        gira: null,
        detalle: {
          titulo,
          compositores: composerLabel,
          arregladores: null,
          duracion: row.duration_seconds
            ? String(Math.round(row.duration_seconds / 60))
            : null,
          anio: null,
          estado: "Solicitud",
          instrumentacion: payload.instrumentacion,
          link_drive: null,
          link_youtube: ytUrl,
          observaciones: payload.observaciones,
          comentarios: payload.comentarios,
        },
      },
    })
    .then(({ error: mailErr }) => {
      if (mailErr) console.error("mails_produccion nueva_obra (IMSLP):", mailErr);
    });

  return { obraId, already: false };
}

function foldText(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function stripHtmlText(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Extrae el page title IMSLP desde una URL o slug.
 * @param {string} raw
 * @returns {string|null}
 */
export function parseImslpWikiPageTitleFromUrl(raw) {
  const s = String(raw || "").trim();
  if (!s) return null;
  let path = s;
  const urlMatch = s.match(/imslp\.org\/wiki\/([^#?\s]+)/i);
  if (urlMatch) path = urlMatch[1];
  else if (/^https?:\/\//i.test(s)) return null;
  // Links copiados de Google (redirect): `…%26ved=…&opi=…` y comas doble-codificadas.
  for (let i = 0; i < 2; i++) {
    try {
      const decoded = decodeURIComponent(path);
      if (decoded === path) break;
      path = decoded;
    } catch {
      break;
    }
  }
  path = path.replace(
    /&(?:ved|opi|cd|psig|ust|sa|usg|source|rct|esrc|cad|uact|url|q)\b.*$/i,
    "",
  );
  const title = path.replace(/_/g, " ").trim();
  if (!title || /^(Special|Category|File|Template|Help|User):/i.test(title)) {
    return null;
  }
  return title;
}

function inferGenreBucketFromTitle(workTitle) {
  const t = foldText(workTitle);
  if (/\bsymphon/.test(t)) return "Symphonies";
  if (/\bconcerto|\bconcerti|\bconcertante/.test(t)) return "Concertante";
  if (
    /\boverture|\bouverture|\bobertura|\bsuite|\bvariation|\bserenade|\bcaprice|\bfantasia|\brhapsod|\bjota\b/.test(
      t,
    )
  ) {
    return "Overtures/Suites";
  }
  return "Miscellaneous";
}

const BUCKET_IMPORT_TAGS = {
  Symphonies: ["Sinfonía", "IMSLP"],
  "Overtures/Suites": ["Obertura", "IMSLP"],
  Miscellaneous: ["Instrumental", "IMSLP"],
  Concertante: ["Concierto", "IMSLP"],
  "String Orchestra": ["Cámara", "IMSLP"],
  "Vocal/Choral": ["Coral", "IMSLP"],
};

/**
 * Escape hatch: inserta (o reutiliza) una fila Pass A mínima desde URL IMSLP.
 * Sin fetch al wiki (CORS); has_parts=true asumido; enriched_at null.
 * @returns {{ row: object, already: boolean }}
 */
export async function importImslpCatalogFromUrl(supabase, rawUrl) {
  if (!supabase) throw new Error("Cliente Supabase inválido");
  const pageTitle = parseImslpWikiPageTitleFromUrl(rawUrl);
  if (!pageTitle) {
    throw new Error("Pegá un link de página de obra IMSLP (imslp.org/wiki/…).");
  }

  const { data: existing, error: exErr } = await supabase
    .from("imslp_catalog")
    .select(IMSLP_CATALOG_SELECT)
    .eq("imslp_page_title", pageTitle)
    .maybeSingle();
  if (exErr) throw exErr;
  if (existing) {
    await upsertImslpRowInCache(existing);
    return { row: existing, already: true };
  }

  const meta = parseImslpPageTitle(pageTitle);
  const genre_bucket = inferGenreBucketFromTitle(meta.workTitle || pageTitle);
  const tagNames = BUCKET_IMPORT_TAGS[genre_bucket] || ["IMSLP"];

  const { data: tags, error: tagErr } = await supabase
    .from("palabras_clave")
    .select("id, tag")
    .in("tag", [...new Set(["IMSLP", ...tagNames])]);
  if (tagErr) throw tagErr;
  const tagByName = new Map((tags || []).map((t) => [t.tag, t.id]));
  for (const name of tagNames) {
    if (tagByName.has(name)) continue;
    const { data: created, error } = await supabase
      .from("palabras_clave")
      .insert({ tag: name })
      .select("id, tag")
      .single();
    if (error) throw error;
    tagByName.set(created.tag, created.id);
  }
  const suggested_tag_ids = [
    ...new Set(tagNames.map((n) => tagByName.get(n)).filter(Boolean)),
  ];

  let id_compositor = null;
  let id_pais = null;
  if (meta.composerApellido) {
    const { data: comps, error: cErr } = await supabase
      .from("compositores")
      .select("id, apellido, nombre, id_pais")
      .ilike("apellido", meta.composerApellido);
    if (cErr) throw cErr;
    const a = foldText(meta.composerApellido);
    const n = foldText(meta.composerNombre);
    const same = (comps || []).filter((c) => foldText(c.apellido) === a);
    const pickBestComposer = (list) =>
      [...list].sort((x, y) => {
        const xp = x.id_pais != null ? 1 : 0;
        const yp = y.id_pais != null ? 1 : 0;
        if (yp !== xp) return yp - xp;
        const xl = foldText(x.nombre).length;
        const yl = foldText(y.nombre).length;
        if (yl !== xl) return yl - xl;
        return (x.id || 0) - (y.id || 0);
      })[0] || null;
    let hit = null;
    if (same.length) {
      if (!n) {
        hit = pickBestComposer(same);
      } else {
        const exact = same.filter((c) => foldText(c.nombre) === n);
        if (exact.length) hit = pickBestComposer(exact);
        else {
          const longer = same.filter((c) => {
            const cn = foldText(c.nombre);
            return cn.length > n.length && cn.startsWith(`${n} `);
          });
          if (longer.length) hit = pickBestComposer(longer);
          else {
            const shorter = same.filter((c) => {
              const cn = foldText(c.nombre);
              return cn && n.length > cn.length && n.startsWith(`${cn} `);
            });
            if (shorter.length === 1) hit = shorter[0];
          }
        }
      }
    }
    if (!hit) {
      const { data: inserted, error: insErr } = await supabase
        .from("compositores")
        .insert({
          apellido: meta.composerApellido,
          nombre: meta.composerNombre || null,
        })
        .select("id, apellido, nombre, id_pais")
        .single();
      if (insErr) throw insErr;
      hit = inserted;
    }
    id_compositor = hit?.id ?? null;
    id_pais = hit?.id_pais ?? null;
  }

  let id_obra_ofrn = null;
  let id_obra_solicitada = null;
  const tFold = foldText(meta.workTitle);
  const aFold = foldText(meta.composerApellido);
  if (tFold.length >= 3) {
    const { data: obras, error: oErr } = await supabase
      .from("obras")
      .select(
        "id, titulo, estado, obras_compositores ( rol, compositores ( apellido ) )",
      )
      .ilike("titulo", `%${meta.workTitle}%`)
      .limit(40);
    if (oErr) throw oErr;
    const hits = (obras || []).filter((o) => {
      const ot = foldText(stripHtmlText(o.titulo));
      if (!ot.includes(tFold) && !tFold.includes(ot)) return false;
      if (!aFold) return true;
      return (o.obras_compositores || [])
        .filter((x) => x.rol === "compositor" || !x.rol)
        .some((x) => foldText(x.compositores?.apellido) === aFold);
    });
    const oficial = hits.find((o) => o.estado !== "Solicitud") || hits[0];
    if (oficial) {
      if (oficial.estado === "Solicitud") id_obra_solicitada = oficial.id;
      else id_obra_ofrn = oficial.id;
    }
    const solicitud = hits.find((o) => o.estado === "Solicitud");
    if (solicitud && !id_obra_solicitada) id_obra_solicitada = solicitud.id;
  }

  const now = new Date().toISOString();
  const payload = {
    imslp_page_title: pageTitle,
    imslp_url: buildImslpWorkUrl(pageTitle),
    work_title: meta.workTitle || pageTitle,
    composer_label: meta.composerLabel || "",
    composer_apellido: meta.composerApellido || null,
    composer_nombre: meta.composerNombre || null,
    genre_bucket,
    has_parts: true,
    has_full_score: false,
    suggested_tag_ids,
    id_compositor,
    id_pais,
    id_obra_ofrn,
    id_obra_solicitada,
    scraped_at: now,
    updated_at: now,
  };

  const { data: inserted, error: insCatErr } = await supabase
    .from("imslp_catalog")
    .insert(payload)
    .select(IMSLP_CATALOG_SELECT)
    .single();
  if (insCatErr) {
    // Carrera: otro cliente insertó el mismo título
    if (insCatErr.code === "23505") {
      const { data: again, error } = await supabase
        .from("imslp_catalog")
        .select(IMSLP_CATALOG_SELECT)
        .eq("imslp_page_title", pageTitle)
        .maybeSingle();
      if (error) throw error;
      if (again) {
        await upsertImslpRowInCache(again);
        return { row: again, already: true };
      }
    }
    throw insCatErr;
  }

  await upsertImslpRowInCache(inserted);
  return { row: inserted, already: false };
}
