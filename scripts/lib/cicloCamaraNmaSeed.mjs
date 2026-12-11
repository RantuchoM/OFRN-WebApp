/**
 * Generación de seeds SQL (idempotentes) para el Ciclo de Cámara NMA.
 *
 * Idempotencia: cada obra lleva en `comentarios` (texto interno) un marcador
 * `Ciclo Cámara NMA [<id del catálogo>]` al comienzo; el seed busca ese marcador con
 * `starts_with()` y, si existe, omite la obra (no duplica al correrlo dos veces).
 *
 * Solo lectura contra la BD: compositores / obras por REST con la anon key del repo.
 */
import { SB_URL, SB_KEY, sqlEscape } from "./repertoireSeedUtils.mjs";

const REST_HEADERS = { Authorization: `Bearer ${SB_KEY}`, apikey: SB_KEY };

export const markerFor = (rowId) => `Ciclo Cámara NMA [${rowId}]`;

// ------------------------------------------------------------- lecturas BD

async function restGet(path, extraHeaders = {}) {
  let res;
  for (let attempt = 0; ; attempt++) {
    try {
      res = await fetch(`${SB_URL}/rest/v1/${path}`, { headers: { ...REST_HEADERS, ...extraHeaders } });
      break;
    } catch (e) {
      if (attempt >= 3) throw e; // reintento ante cortes de red/DNS transitorios
      await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
    }
  }
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { ok: res.ok, status: res.status, data };
}

export async function fetchAllCompositores() {
  const all = [];
  for (let from = 0; ; from += 1000) {
    const r = await restGet("compositores?select=id,apellido,nombre&order=id", {
      Range: `${from}-${from + 999}`,
      "Range-Unit": "items",
    });
    if (!r.ok || !Array.isArray(r.data)) throw new Error(`No se pudo leer compositores: ${JSON.stringify(r.data).slice(0, 200)}`);
    all.push(...r.data);
    if (r.data.length < 1000) break;
  }
  return all;
}

export const normName = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[´`’']/g, "")
    .replace(/[-–]/g, " ")
    .replace(/\./g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

/** Busca compositor existente: mismo apellido normalizado y primer nombre compatible. */
export function matchComposer(compositores, apellido, nombre) {
  const ap = normName(apellido);
  const first = normName(nombre).split(" ")[0] || "";
  const sameAp = compositores.filter((c) => normName(c.apellido) === ap);
  if (!sameAp.length) return null;
  const exact = sameAp.find((c) => normName(c.nombre) === normName(nombre));
  if (exact) return exact;
  const compat = sameAp.filter((c) => {
    const cf = normName(c.nombre).split(" ")[0] || "";
    return first && cf && (cf === first || cf.startsWith(first) || first.startsWith(cf));
  });
  return compat.length === 1 ? compat[0] : null;
}

/** Obras existentes del mismo compositor cuyo título se parece (posibles duplicados; solo aviso). */
export async function findPossibleDuplicates(compId, tituloPlano) {
  if (!compId) return [];
  const r = await restGet(
    `obras_compositores?select=obras(id,titulo,observaciones)&id_compositor=eq.${compId}&rol=eq.compositor`,
  );
  if (!r.ok || !Array.isArray(r.data)) return [];
  const want = normName(tituloPlano).replace(/\bnro\b|\bop\b|\bn\b/g, "").trim();
  const out = [];
  for (const x of r.data) {
    const o = x.obras;
    if (!o) continue;
    const first = String(o.titulo || "").replace(/<[^>]+>/g, "\n").split("\n").map((l) => l.trim()).find(Boolean) || "";
    const have = normName(first).replace(/\bnro\b|\bop\b|\bn\b/g, "").trim();
    if (!have || !want) continue;
    if (have === want || have.includes(want) || want.includes(have)) {
      out.push({ id: o.id, titulo: first, nmaYa: /Ciclo de Cámara Nueva Música/i.test(o.observaciones || "") });
    }
  }
  return out;
}

/** Obra existente por id (para reutilizarla): datos básicos + particellas + compositores. */
export async function fetchObraById(id) {
  const r = await restGet(
    `obras?select=id,titulo,duracion_segundos,instrumentacion,link_drive,link_youtube,observaciones,audios,obras_particellas(nombre_archivo),obras_compositores(rol,compositores(apellido,nombre))&id=eq.${id}`,
  );
  return r.ok && Array.isArray(r.data) ? r.data[0] || null : null;
}

/** ¿La obra ya fue cargada por este pipeline? (marcador en comentarios). */
export async function fetchExistingObraByMarker(rowId) {
  const r = await restGet(
    `obras?select=id,titulo,link_drive&comentarios=like.${encodeURIComponent(markerFor(rowId) + "%")}&limit=1`,
  );
  return r.ok && Array.isArray(r.data) ? r.data[0] || null : null;
}

/** ¿Existe ya `ciclo_camara_nma_obras`? (PGRST205/404 => no). Anon puede ver 401/[] por RLS: eso cuenta como existente. */
export async function catalogTableExists() {
  const r = await restGet("ciclo_camara_nma_obras?select=id&limit=1");
  if (r.status === 404) return false;
  if (r.data && typeof r.data === "object" && (r.data.code === "PGRST205" || r.data.code === "42P01")) return false;
  return true;
}

// ------------------------------------------------------------------- SQL

const q = (s) => `'${sqlEscape(s)}'`;
const qn = (s) => (s == null || s === "" ? "NULL" : q(s));

/**
 * @param work {
 *   row, marker, tituloHtml, duracion_segundos, instrumentacion, link_drive,
 *   audios:[{url,name,label,drive_file_id}], observaciones, comentarios,
 *   composer:{apellido,nombre}, parts:[{id_instrumento,nombre_archivo,url_archivo,nota_organico?,es_solista?}],
 *   notasSql?: string[] }
 */
export function buildObraBlock(work) {
  if (work.reuse) return buildReuseBlock(work);
  const { row } = work;
  const c = work.composer;
  const nombreSql = c.nombre ? q(c.nombre) : "NULL";
  const audiosJson = JSON.stringify(work.audios || []);
  let sql = `  -- ======== ${row.id} · ${work.folderName || row.titulo} ========
`;
  for (const n of work.notasSql || []) sql += `  -- ${n}\n`;
  sql += `  _id_obra := NULL;
  SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, ${q(work.marker)}) LIMIT 1;
  IF _id_obra IS NULL THEN
    -- misma clave que el índice único compositores_nombre_fold_uidx (apellido+nombre plegados)
    SELECT id INTO _id_comp FROM compositores
      WHERE public.compositores_fold_key(apellido) = public.compositores_fold_key(${q(c.apellido)})
        AND public.compositores_fold_key(nombre) = public.compositores_fold_key(${c.nombre ? q(c.nombre) : "NULL"})
      LIMIT 1;
    IF _id_comp IS NULL THEN
      INSERT INTO compositores (apellido, nombre) VALUES (${q(c.apellido)}, ${nombreSql}) RETURNING id INTO _id_comp;
    END IF;

    INSERT INTO obras (titulo, duracion_segundos, estado, observaciones, comentarios, instrumentacion, link_drive, audios, link_youtube)
    VALUES (
      ${q(work.tituloHtml)},
      ${work.duracion_segundos != null ? work.duracion_segundos : "NULL"},
      'Oficial',
      ${q(work.observaciones)},
      ${q(work.comentarios)},
      ${qn(work.instrumentacion)},
      ${qn(work.link_drive)},
      ${q(audiosJson)}::jsonb,
      ${qn(work.link_youtube)}
    )
    RETURNING id INTO _id_obra;

    INSERT INTO obras_compositores (id_obra, id_compositor, rol) VALUES (_id_obra, _id_comp, 'compositor');
`;
  for (const p of work.parts || []) {
    sql += `    INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
    VALUES (_id_obra, ${q(p.id_instrumento)}, ${q(p.nombre_archivo)}, ${q(p.url_archivo)}, ${qn(p.nota_organico)}, ${p.es_solista ? "true" : "false"});
`;
  }
  // Sin partes reales (solo SCORE) el trigger de particellas deja instrumentacion en NULL: se fija a mano (override/observaciones del PDF)
  if (work.instrumentacion && !(work.parts || []).some((p) => String(p.id_instrumento) !== "50")) {
    sql += `    UPDATE obras SET instrumentacion = ${q(work.instrumentacion)} WHERE id = _id_obra;
`;
  }
  sql += `  ELSE
    RAISE NOTICE 'Obra ya existente (omitida): ${sqlEscape(row.id)} -> id %', _id_obra;
`;
  if (work.sync) sql += buildSyncExisting(work);
  sql += `  END IF;

`;
  return sql;
}

/**
 * Re-proceso de una obra ya cargada por este pipeline (`--force`): actualiza SU contenido (título, duración,
 * audios, comentarios, partes/particellas) sin duplicar la obra ni tocar `link_drive`. Idempotente.
 * Particellas: se borran las que ya no figuran (p. ej. un SCORE único que ahora viene dividido por silla),
 * se actualiza `url_archivo`/`nota_organico` de las que coinciden por `nombre_archivo` y se insertan las nuevas.
 */
function buildSyncExisting(work) {
  const parts = work.parts || [];
  const names = parts.map((p) => q(p.nombre_archivo)).join(", ");
  let sql = `    -- re-proceso (--force): sincroniza la obra existente con la carpeta actual
    UPDATE obras SET
      titulo = ${q(work.tituloHtml)},
      duracion_segundos = ${work.duracion_segundos != null ? work.duracion_segundos : "duracion_segundos"},
      observaciones = ${q(work.observaciones)},
      comentarios = ${q(work.comentarios)},
      audios = ${q(JSON.stringify(work.audios || []))}::jsonb
    WHERE id = _id_obra;
    DELETE FROM obras_particellas WHERE id_obra = _id_obra${parts.length ? ` AND nombre_archivo NOT IN (${names})` : ""};
`;
  for (const p of parts) {
    sql += `    UPDATE obras_particellas SET id_instrumento = ${q(p.id_instrumento)}, url_archivo = ${q(p.url_archivo)}, nota_organico = ${qn(p.nota_organico)}, es_solista = ${p.es_solista ? "true" : "false"}
      WHERE id_obra = _id_obra AND nombre_archivo = ${q(p.nombre_archivo)};
    IF NOT FOUND THEN
      INSERT INTO obras_particellas (id_obra, id_instrumento, nombre_archivo, url_archivo, nota_organico, es_solista)
      VALUES (_id_obra, ${q(p.id_instrumento)}, ${q(p.nombre_archivo)}, ${q(p.url_archivo)}, ${qn(p.nota_organico)}, ${p.es_solista ? "true" : "false"});
    END IF;
`;
  }
  // Instrumentación: con partes reales la calcula el trigger de particellas; sin ellas (solo SCORE) se fija a mano.
  if (work.instrumentacion && !parts.some((p) => String(p.id_instrumento) !== "50")) {
    sql += `    UPDATE obras SET instrumentacion = ${q(work.instrumentacion)} WHERE id = _id_obra;
`;
  }
  return sql;
}

/**
 * Obra preexistente reutilizada (decisión del usuario: no duplicar, no pisar link_drive / particellas / audios ya cargados).
 * work.reuse = { id, audios|null (solo si la obra no tenía audios), duracion|null (solo si no tenía), fuente }.
 * Idempotente: la frase se agrega a `observaciones` solo si todavía no figura.
 */
export function buildReuseBlock(work) {
  const { row, reuse } = work;
  const frase = work.observaciones;
  let sql = `  -- ======== ${row.id} · REUTILIZA obra ${reuse.id} (${work.folderName || row.titulo}) ========
`;
  for (const n of work.notasSql || []) sql += `  -- ${n}\n`;
  sql += `  IF NOT EXISTS (SELECT 1 FROM obras WHERE id = ${reuse.id}) THEN
    RAISE EXCEPTION 'Obra a reutilizar % no existe (${sqlEscape(row.id)})', ${reuse.id};
  END IF;
  UPDATE obras SET
    observaciones = CASE
      WHEN position('Proviene del Ciclo de Cámara Nueva Música Argentina' IN coalesce(observaciones, '')) > 0 THEN observaciones
      WHEN coalesce(btrim(observaciones), '') = '' THEN ${q(frase)}
      ELSE observaciones || E'\\n' || ${q(frase)}
    END`;
  if (reuse.duracion != null) sql += `,\n    duracion_segundos = CASE WHEN coalesce(duracion_segundos, 0) = 0 THEN ${reuse.duracion} ELSE duracion_segundos END`;
  if (reuse.audios && reuse.audios.length)
    sql += `,\n    audios = CASE WHEN audios IS NULL OR audios = '[]'::jsonb THEN ${q(JSON.stringify(reuse.audios))}::jsonb ELSE audios END`;
  if (reuse.linkYoutube)
    sql += `,\n    link_youtube = CASE WHEN coalesce(btrim(link_youtube), '') = '' THEN ${q(reuse.linkYoutube)} ELSE link_youtube END`;
  sql += `
  WHERE id = ${reuse.id};

`;
  return sql;
}

export function buildObrasSql({ organico, works, outComment }) {
  return `${outComment}
-- Orgánico: ${organico} · ${works.length} fila(s)
-- Idempotente: cada obra se identifica por el marcador «Ciclo Cámara NMA [id]» al comienzo de obras.comentarios.
-- El INSERT en ciclo_camara_nma_obras va al final de este archivo, o en el *_catalogo.sql hermano si la tabla no existía al generar.

DO $$
DECLARE
  _id_obra bigint;
  _id_comp bigint;
BEGIN
${works.map(buildObraBlock).join("")}END $$;
`;
}

/**
 * INSERT/UPDATE en ciclo_camara_nma_obras. Resuelve id_obra por marcador (el de la obra
 * canónica si la fila es un alias, p. ej. Quipus en quinteto_cuerdas → cuarteto_cuerdas-10).
 * entries: [{ row, aliasOf?, material_estado, notas }]
 */
export function buildCatalogSql({ entries, outComment }) {
  let sql = `${outComment}
-- Catálogo NMA (tabla ciclo_camara_nma_obras: id_obra, organico, instituciones text[], orden, material_estado, notas).
-- Requiere que las obras ya estén cargadas (seed *_<organico>.sql). Idempotente: INSERT … WHERE NOT EXISTS + UPDATE.

DO $$
DECLARE
  _id_obra bigint;
BEGIN
`;
  for (const e of entries) {
    const markerId = e.aliasOf || e.row.id;
    const inst = `ARRAY[${e.row.instituciones.map(q).join(", ")}]::text[]`;
    sql += `  -- ${e.row.id}${e.aliasOf ? ` (misma obra que ${e.aliasOf})` : ""}
  _id_obra := NULL;
  ${e.obraId ? `SELECT id INTO _id_obra FROM obras WHERE id = ${Number(e.obraId)};` : `SELECT id INTO _id_obra FROM obras WHERE starts_with(comentarios, ${q(markerFor(markerId))}) LIMIT 1;`}
  IF _id_obra IS NULL THEN
    RAISE NOTICE 'Catálogo: falta la obra ${sqlEscape(markerId)} (cargar primero su seed); fila omitida';
  ELSE
    INSERT INTO ciclo_camara_nma_obras (id_obra, organico, instituciones, orden, material_estado, notas)
    SELECT _id_obra, ${q(e.row.organico)}, ${inst}, ${e.row.n}, ${q(e.material_estado)}, ${qn(e.notas)}
    WHERE NOT EXISTS (
      SELECT 1 FROM ciclo_camara_nma_obras WHERE id_obra = _id_obra AND organico = ${q(e.row.organico)}
    );
    UPDATE ciclo_camara_nma_obras
       SET instituciones = ${inst}, orden = ${e.row.n}, material_estado = ${q(e.material_estado)}, notas = ${qn(e.notas)}
     WHERE id_obra = _id_obra AND organico = ${q(e.row.organico)};
  END IF;

`;
  }
  sql += `END $$;
`;
  return sql;
}
