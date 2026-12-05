/**
 * Elige un buen candidato YouTube para una fila IMSLP.
 * Preferir títulos con Score / Score-Video, pero si no hay,
 * aceptar una versión válida (compositor + obra).
 */

const STOP = new Set(
  [
    "the",
    "a",
    "an",
    "and",
    "or",
    "of",
    "in",
    "on",
    "for",
    "to",
    "de",
    "del",
    "la",
    "el",
    "los",
    "las",
    "y",
    "e",
    "op",
    "ops",
    "no",
    "nr",
    "nro",
    "number",
    "major",
    "minor",
    "mayor",
    "menor",
    "flat",
    "sharp",
    "key",
    "in",
    "by",
    "arr",
    "arrangement",
    "arranged",
    "ed",
    "edition",
  ].map((s) => s.toLowerCase()),
);

const REJECT_RE =
  /\b(karaoke|tutorial|lesson|reaction|synthesia|midi\s*only|how\s*to|1\s*hour|10\s*hours|sleep|lofi|cover\s*lesson|practice\s*track|minus\s*one)\b/i;

const SCORE_BONUS_RE =
  /\b(score[\s-]?video|full\s*score|conductor'?s?\s*score|partitura|score)\b/i;

export function foldText(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function significantTokens(s, { minLen = 3 } = {}) {
  return foldText(s)
    .split(" ")
    .filter((t) => t.length >= minLen && !STOP.has(t) && !/^\d+$/.test(t));
}

export function buildYoutubeQuery(row) {
  const composer =
    String(row.composer_label || "").trim() ||
    [row.composer_apellido, row.composer_nombre].filter(Boolean).join(", ");
  const title = String(row.work_title || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return `${composer} ${title}`.replace(/\s+/g, " ").trim();
}

/**
 * @param {object} row imslp_catalog-ish
 * @param {{ id:string, title:string, link:string, durationSeconds?:number|null }[]} results
 * @returns {{ pick: object|null, scores: object[], reason: string }}
 */
export function pickBestYoutubeCandidate(row, results) {
  const list = Array.isArray(results) ? results : [];
  const apellido = foldText(
    row.composer_apellido ||
      String(row.composer_label || "").split(",")[0] ||
      "",
  );
  const titleTokens = significantTokens(row.work_title || "");
  const catalogDur =
    row.duration_seconds != null ? Number(row.duration_seconds) : null;

  if (!apellido || apellido.length < 3) {
    return { pick: null, scores: [], reason: "sin_apellido" };
  }
  if (titleTokens.length < 1) {
    return { pick: null, scores: [], reason: "sin_titulo" };
  }

  const scored = [];
  for (const r of list) {
    const ytTitle = String(r.title || "");
    const folded = foldText(ytTitle);
    let score = 0;
    const notes = [];

    if (REJECT_RE.test(ytTitle)) {
      scored.push({
        id: r.id,
        title: ytTitle,
        link: r.link,
        score: -100,
        reject: true,
        notes: ["reject_pattern"],
      });
      continue;
    }

    if (folded.includes(apellido)) {
      score += 35;
      notes.push("apellido");
    } else {
      scored.push({
        id: r.id,
        title: ytTitle,
        link: r.link,
        score: 0,
        reject: true,
        notes: ["no_apellido"],
      });
      continue;
    }

    const matched = titleTokens.filter((t) => folded.includes(t));
    const ratio = matched.length / titleTokens.length;
    if (matched.length === 0) {
      scored.push({
        id: r.id,
        title: ytTitle,
        link: r.link,
        score,
        reject: true,
        notes: ["no_title_tokens"],
      });
      continue;
    }
    // Al menos 1 token; si hay varios, exigir ≥50%
    const titleOk =
      titleTokens.length === 1
        ? matched.length >= 1
        : matched.length >= Math.max(1, Math.ceil(titleTokens.length * 0.5));
    if (!titleOk) {
      scored.push({
        id: r.id,
        title: ytTitle,
        link: r.link,
        score,
        reject: true,
        notes: [`title_weak:${matched.length}/${titleTokens.length}`],
      });
      continue;
    }
    score += 25 + Math.min(15, matched.length * 5);
    notes.push(`title:${matched.length}/${titleTokens.length}`);

    const hasScoreBonus = SCORE_BONUS_RE.test(ytTitle);
    if (hasScoreBonus) {
      score += 12;
      notes.push("score_bonus");
    }

    const dur = r.durationSeconds != null ? Number(r.durationSeconds) : null;
    if (dur != null && dur > 0) {
      if (dur < 45) {
        score -= 25;
        notes.push("too_short");
      } else if (catalogDur && catalogDur > 0) {
        const diff = Math.abs(dur - catalogDur) / catalogDur;
        if (diff <= 0.35) {
          score += 10;
          notes.push("dur_close");
        } else if (diff <= 0.6) {
          score += 3;
          notes.push("dur_ok");
        } else {
          score -= 8;
          notes.push("dur_far");
        }
      } else if (dur >= 90) {
        score += 3;
        notes.push("dur_plausible");
      }
    }

    scored.push({
      id: r.id,
      title: ytTitle,
      link: r.link || (r.id ? `https://www.youtube.com/watch?v=${r.id}` : ""),
      durationSeconds: dur,
      score,
      hasScoreBonus,
      reject: false,
      notes,
    });
  }

  const viable = scored
    .filter((s) => !s.reject && s.score >= 55 && s.link)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      // Empate: preferir el que tenga bonus Score
      if (Boolean(b.hasScoreBonus) !== Boolean(a.hasScoreBonus)) {
        return b.hasScoreBonus ? 1 : -1;
      }
      return 0;
    });

  if (!viable.length) {
    return { pick: null, scores: scored, reason: "sin_candidato" };
  }
  return {
    pick: viable[0],
    scores: scored,
    reason: viable[0].hasScoreBonus ? "ok_score" : "ok_valid",
  };
}
