// Chequeo rápido de `audioLinks`:  node src/utils/audioLinks.check.mjs
import assert from "node:assert/strict";
import {
  appendAudioLink,
  getExternalAudioLinks,
  getYoutubeVideoId,
  getYoutubeVideoLinks,
  joinAudioLinks,
  parseAudioLinks,
} from "./audioLinks.js";

const ID = "dQw4w9WgXcQ";
const ID2 = "9bZkp7q19f0";
const ID3 = "kJQP7kiw5Fk";

// YouTube: formatos de un solo video (mismo resultado que el helper histórico).
for (const u of [
  `https://www.youtube.com/watch?v=${ID}`,
  `https://youtu.be/${ID}?t=42`,
  `https://youtu.be/${ID}`,
  `https://www.youtube.com/embed/${ID}`,
  `https://www.youtube.com/watch?feature=share&v=${ID}`,
  `https://m.youtube.com/watch?v=${ID}&t=10s`,
  `https://music.youtube.com/watch?v=${ID}`,
  `https://www.youtube.com/shorts/${ID}`,
  `www.youtube.com/watch?v=${ID}`,
  `youtu.be/${ID}`,
]) {
  const [l, ...rest] = parseAudioLinks(u);
  assert.equal(rest.length, 0, u);
  assert.equal(l.tipo, "youtube", u);
  assert.equal(l.id, ID, u);
  assert.equal(l.embedUrl, `https://www.youtube.com/embed/${ID}`, u);
  assert.equal(getYoutubeVideoId(u), ID, u);
}

// Video dentro de una lista: sigue siendo el video (como hoy), con listId.
{
  const [l] = parseAudioLinks(`https://www.youtube.com/watch?v=${ID}&list=PLabc123_-x`);
  assert.equal(l.tipo, "youtube");
  assert.equal(l.id, ID);
  assert.equal(l.listId, "PLabc123_-x");
}

// Playlist pura.
{
  const [l] = parseAudioLinks("https://www.youtube.com/playlist?list=PLabc123_-x");
  assert.equal(l.tipo, "youtube_playlist");
  assert.equal(l.id, "PLabc123_-x");
  assert.equal(l.embedUrl, "https://www.youtube.com/embed/videoseries?list=PLabc123_-x");
  assert.equal(getYoutubeVideoId(l.url), null);
}

// SoundCloud.
{
  const [l] = parseAudioLinks("https://soundcloud.com/duello/obra-uno?si=abc");
  assert.equal(l.tipo, "soundcloud");
  assert.equal(
    l.embedUrl,
    `https://w.soundcloud.com/player/?url=${encodeURIComponent("https://soundcloud.com/duello/obra-uno?si=abc")}`,
  );
  const [s] = parseAudioLinks("https://on.soundcloud.com/AbCdEf");
  assert.equal(s.tipo, "soundcloud");
  assert.equal(s.embedUrl, null);
}

// Spotify: track, playlist, locale, short link.
{
  const [t] = parseAudioLinks("https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC?si=xyz");
  assert.equal(t.tipo, "spotify");
  assert.equal(t.id, "4uLU6hMCjMI75M1A2tKUQC");
  assert.equal(t.embedUrl, "https://open.spotify.com/embed/track/4uLU6hMCjMI75M1A2tKUQC");
  const [p] = parseAudioLinks("https://open.spotify.com/intl-es/playlist/37i9dQZF1DXcBWIGoYBM5M");
  assert.equal(p.tipo, "spotify");
  assert.equal(p.embedUrl, "https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M");
  const [sl] = parseAudioLinks("https://spotify.link/abc123");
  assert.equal(sl.tipo, "spotify");
  assert.equal(sl.embedUrl, null);
}

// Otro.
{
  const [o] = parseAudioLinks("https://example.com/audio.mp3");
  assert.equal(o.tipo, "otro");
  assert.equal(o.embedUrl, null);
}

// Varios links: líneas, espacios, comas; labels y orden; duplicados descartados.
{
  const text = [
    `https://www.youtube.com/watch?v=${ID}`,
    `https://youtu.be/${ID2}?t=3`,
    "",
    `  https://youtu.be/${ID3}  `,
    `https://www.youtube.com/watch?v=${ID}`,
  ].join("\n");
  const links = parseAudioLinks(text);
  assert.deepEqual(links.map((l) => l.id), [ID, ID2, ID3]);
  assert.deepEqual(links.map((l) => l.label), ["Link 1", "Link 2", "Link 3"]);
  assert.equal(getYoutubeVideoLinks(text).length, 3);

  const mixed = parseAudioLinks(
    `https://youtu.be/${ID}, https://soundcloud.com/a/b https://open.spotify.com/track/abc123`,
  );
  assert.deepEqual(mixed.map((l) => l.tipo), ["youtube", "soundcloud", "spotify"]);
  assert.deepEqual(getExternalAudioLinks(`https://youtu.be/${ID} https://soundcloud.com/a/b`).map((l) => l.tipo), [
    "soundcloud",
  ]);
}

// Vacío y basura.
for (const v of [null, undefined, "", "   ", "\n\n", "Spotify / Youtube…", "hola mundo", "javascript:alert(1)", "http://", "https://nodot"]) {
  assert.deepEqual(parseAudioLinks(v), [], String(v));
}
assert.equal(getYoutubeVideoId(""), null);
assert.equal(getYoutubeVideoId(null), null);
// Texto con basura alrededor del link.
assert.equal(getYoutubeVideoId(`Ver: https://youtu.be/${ID}.`), ID);

// Serialización.
assert.equal(joinAudioLinks([`https://youtu.be/${ID}`, `https://youtu.be/${ID}`, "basura", "https://soundcloud.com/a/b"]), `https://youtu.be/${ID}\nhttps://soundcloud.com/a/b`);
assert.equal(appendAudioLink("", `https://youtu.be/${ID}`), `https://youtu.be/${ID}`);
assert.equal(appendAudioLink(`https://youtu.be/${ID}`, `https://youtu.be/${ID2}`), `https://youtu.be/${ID}\nhttps://youtu.be/${ID2}`);
assert.equal(appendAudioLink(`https://youtu.be/${ID}`, `https://youtu.be/${ID}`), `https://youtu.be/${ID}`);

console.log("audioLinks.check OK");
