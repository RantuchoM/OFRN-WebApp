/**
 * Procesa obras del Ciclo de Cámara Nueva Música Argentina (86 filas en 5 orgánicos).
 *
 *   node scripts/process-ciclo-camara-nma.mjs --organico cuarteto_cuerdas --dry-run
 *   node scripts/process-ciclo-camara-nma.mjs --organico cuarteto_cuerdas --obra 5
 *   node scripts/process-ciclo-camara-nma.mjs --organico vientos            # orgánico completo
 *
 * Opciones:
 *   --organico <cuarteto_cuerdas|quinteto_cuerdas|metales|vientos|percusion>   (obligatorio)
 *   --obra <n|1,3,5|2-6|id>   subconjunto del orgánico (n.º de la tabla del PDF)
 *   --dry-run                 no copia, no renombra, no escribe seeds (solo plan por stdout)
 *   --print-sql               con --dry-run: imprime el seed que saldría (link_drive = PENDIENTE_COPIA)
 *   --no-copy                 no copia a «Para acomodar» (usa la copia ya existente por nombre)
 *   --force                   procesa aunque la obra ya esté cargada en la BD (marcador en comentarios)
 *   --catalogo <auto|inline|separate>   dónde va el INSERT en ciclo_camara_nma_obras (default auto:
 *                             inline si la tabla existe, si no archivo aparte *_catalogo.sql)
 *   --out <ruta.sql>          ruta del seed de obras (default supabase/seed_ciclo_camara_nma_<organico>[_obra-<x>].sql)
 *   --sync-timeout <seg>      espera por File Stream / propagación de renombres (default 240)
 *
 * Pasos por obra: (a) copiar_link_a_carpeta a «Para acomodar» como `Apellido, I. - Título`;
 * (b) listar y clasificar (score / partes / audio / otros); (c) renombrar a la convención
 * canónica (PDF `Instrumento - Título - Compositor, I.pdf`, audio `AUDIO - …`) por File Stream
 * local; (d) ffprobe del audio si el PDF dice «sin dato»; (e) seeds SQL idempotentes.
 *
 * NO ejecuta SQL contra la BD ni archiva carpetas. Los seeds se aplican a mano
 * (`npx supabase db query --linked -f <seed>`), después del deploy del esquema para el catálogo.
 */
import { existsSync, writeFileSync } from "fs";
import { join } from "path";
import {
  ARCHIVO_DESTINO,
  PARA_ACOMODAR_ROOT,
  applyLocalRenames,
  classifyFiles,
  convertAudioItems,
  decideDuration,
  decideInstrumentation,
  ffprobeAvailable,
  ffprobeSeconds,
  folderNameFor,
  getOverride,
  loadCatalog,
  localFolderFor,
  observacionPublica,
  programTitleHtml,
  programTitleText,
  selectRows,
  walkLocal,
} from "./lib/cicloCamaraNmaProcess.mjs";
import {
  FOLDER_MIME,
  copyToParaAcomodar,
  driveFileUrl,
  driveFolderUrl,
  findInParaAcomodar,
  fold,
  listFolderTop,
  listFolderTree,
  manageDrive,
  probeRow,
} from "./lib/cicloCamaraNmaDrive.mjs";
import {
  buildCatalogSql,
  buildObrasSql,
  catalogTableExists,
  fetchAllCompositores,
  fetchExistingObraByMarker,
  fetchObraById,
  findPossibleDuplicates,
  markerFor,
  matchComposer,
  normName,
} from "./lib/cicloCamaraNmaSeed.mjs";
import { applyPostprocess } from "./lib/cicloCamaraNmaPost.mjs";
import { appendSeedPartsFromFile, collapseSameChairTranspositions } from "./lib/drivePartMatcher.mjs";
import { fetchInstrumentos, sleep } from "./lib/repertoireSeedUtils.mjs";

// ------------------------------------------------------------------ args
const argv = process.argv.slice(2);
const flag = (k) => argv.includes(k);
const opt = (k, d = null) => {
  const i = argv.indexOf(k);
  return i >= 0 ? argv[i + 1] : d;
};
const dryRun = flag("--dry-run");
const printSql = flag("--print-sql");
const noCopy = flag("--no-copy");
const force = flag("--force");
const syncTimeoutMs = Number(opt("--sync-timeout", 240)) * 1000;
const catalogoMode = opt("--catalogo", "auto");
const organicoArg = opt("--organico");
const obraArg = opt("--obra");

if (!organicoArg) {
  console.error("Falta --organico. Ver encabezado de scripts/process-ciclo-camara-nma.mjs");
  process.exit(2);
}

const catalog = loadCatalog();
const rows = selectRows(catalog, { organico: organicoArg, obra: obraArg });
const log = (...a) => console.log(...a);
const fmtDur = (s) => (s == null ? "—" : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`);

async function waitFor(fn, timeoutMs, everyMs = 3000) {
  const t0 = Date.now();
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() - t0 > timeoutMs) return null;
    await sleep(everyMs);
    process.stdout.write(".");
  }
}

function printPlan(plan) {
  for (const it of plan) {
    const tag = it.kind.padEnd(20);
    const arrow = it.targetName !== it.file.name ? ` → ${it.targetName}` : " (sin cambios)";
    log(`    [${tag}] ${it.file.path || it.file.name}${["score", "parte", "audio"].includes(it.kind) ? arrow : ""}`);
    for (const w of it.warnings) log(`        ⚠ ${w}`);
  }
}

// ------------------------------------------------- reutilizar obra existente
/**
 * Override `reutilizarObra: <id>`: la obra ya está en la BD (misma obra, verificada). No se copia la carpeta ni se tocan
 * link_drive / particellas / audios existentes. Solo se completa lo que falte (audio, duración) y se agrega la
 * observación pública. El audio faltante se copia (copy_file, server-side) DENTRO de la carpeta existente de la obra.
 */
async function processReuse(row, ov, ctx, res) {
  const ex = await fetchObraById(ov.reutilizarObra);
  if (!ex) {
    log(`   ✖ La obra a reutilizar (${ov.reutilizarObra}) no existe`);
    res.estado = "error";
    return res;
  }
  const comps = (ex.obras_compositores || []).filter((c) => c.rol === "compositor").map((c) => c.compositores).filter(Boolean);
  const sameComposer = comps.some((c) => normName(c.apellido) === normName(row.autor_apellido) || normName(c.apellido).startsWith(normName(row.autor_apellido)));
  const parts = (ex.obras_particellas || []).map((p) => p.nombre_archivo);
  const firstLine = String(ex.titulo || "").replace(/<[^>]+>/g, "\n").split("\n").map((l) => l.trim()).find(Boolean);
  log(`   REUTILIZA obra ${ex.id} «${firstLine}» · compositor BD: ${comps.map((c) => `${c.apellido}, ${c.nombre ?? ""}`).join("; ")} · dur BD ${fmtDur(ex.duracion_segundos)} vs PDF ${fmtDur(row.duracion_segundos)} · inst ${ex.instrumentacion} · partes: ${parts.join(", ")}`);
  if (!sameComposer) {
    log("   ✖ El compositor de la obra existente no coincide: NO se reutiliza (tratar como obra nueva)");
    res.estado = "error";
    res.warnings.push("reutilizarObra: compositor no coincide");
    return res;
  }
  const probe = await probeRow(row);
  if (probe.estado !== "accesible") {
    log(`   ✖ Origen ${probe.estado}`);
    res.estado = "denegado";
    return res;
  }
  let sourceFiles = [];
  if (row.tipo === "carpeta") {
    const t = await listFolderTree(row.driveId);
    sourceFiles = t.files.filter((f) => f.mimeType !== FOLDER_MIME);
  }
  const srcPlan = classifyFiles(sourceFiles, row);
  const srcAudios = srcPlan.filter((p) => p.kind === "audio" && !p.convert);
  const hasAudio = Array.isArray(ex.audios) && ex.audios.length > 0;
  const folderId = String(ex.link_drive || "").match(/(?:folders\/|[?&]id=)([A-Za-z0-9_-]+)/)?.[1] || null;
  let newAudios = null;
  if (!hasAudio && srcAudios.length) {
    if (!folderId) {
      res.warnings.push("la obra existente no tiene carpeta Drive: audio no cargado");
    } else if (dryRun) {
      log(`   [dry-run] copiaría ${srcAudios.length} audio(s) a la carpeta existente ${folderId}: ${srcAudios.map((a) => a.targetName).join(", ")}`);
    } else {
      newAudios = [];
      const there = await listFolderTop(folderId);
      for (const a of srcAudios) {
        let f = there.ok ? there.files.find((x) => fold(x.name) === fold(a.targetName)) : null;
        if (!f) {
          const r = await manageDrive({ action: "copy_file", sourceUrl: driveFileUrl(a.file.id), targetParentId: folderId, newName: a.targetName }, { retries: 0 });
          if (!r.ok) {
            res.warnings.push(`no se pudo copiar el audio «${a.targetName}» a la carpeta existente: ${JSON.stringify(r.data).slice(0, 200)}`);
            continue;
          }
          f = r.data.file;
          log(`   Audio copiado a la carpeta existente: ${a.targetName} (${f.id})`);
        }
        newAudios.push({
          url: `${driveFileUrl(f.id)}?usp=drivesdk`,
          name: a.targetName,
          label: a.targetName.replace(/^AUDIO\s*-\s*/i, "").replace(/\.[^.]+$/, ""),
          drive_file_id: f.id,
        });
      }
      if (!newAudios.length) newAudios = null;
    }
  }
  const duracion = !ex.duracion_segundos && row.duracion_segundos ? row.duracion_segundos : null;
  const dur = ex.duracion_segundos || duracion;
  const materialEstado = !parts.length ? "sin_material" : !dur ? "duracion_pendiente" : "completo";
  const notas = [
    row.observaciones,
    `Obra preexistente reutilizada (obras.id ${ex.id}); no se copió la carpeta del PDF`,
    row.duracion_segundos && ex.duracion_segundos && Math.abs(ex.duracion_segundos - row.duracion_segundos) / row.duracion_segundos > 0.1
      ? `Duración en BD ${fmtDur(ex.duracion_segundos)} vs PDF ${row.duracion_texto}`
      : null,
    ...(ov.notasCatalogo || []),
  ]
    .filter(Boolean)
    .join(" · ");
  res.work = {
    row,
    folderName: folderNameFor(row),
    observaciones: observacionPublica(row.instituciones),
    reuse: { id: ex.id, audios: newAudios, duracion, linkYoutube: ov.linkYoutube || null },
    notasSql: [`REUTILIZA obra ${ex.id}: no se pisan link_drive, particellas ni audios existentes`],
  };
  res.catalogEntry = { row, obraId: ex.id, material_estado: materialEstado, notas: ov.notas || notas };
  ctx.materialByRow.set(row.id, materialEstado);
  res.estado = dryRun ? "dry" : "ok";
  log(`   Material: ${materialEstado} · audio nuevo ${newAudios ? newAudios.length : 0}`);
  return res;
}

// --------------------------------------------------------------- por fila
async function processRow(row, ctx) {
  const res = {
    row,
    estado: null, // 'ok' | 'alias' | 'ya_cargada' | 'denegado' | 'error' | 'dry'
    warnings: [],
    work: null,
    catalogEntry: null,
  };
  const ov = getOverride(row);
  log(`\n━━ ${row.id} · ${row.autor} — ${row.titulo} (${row.tipo}, ${row.instituciones.join("/")})`);

  if (row.mismaObraQue) {
    log(`   Alias: misma obra que ${row.mismaObraQue} (una sola fila en obras; solo se agrega la fila de catálogo).`);
    res.estado = "alias";
    res.catalogEntry = {
      row,
      aliasOf: row.mismaObraQue,
      material_estado: ov.materialEstado || ctx.materialByRow.get(row.mismaObraQue) || "completo",
      notas: ov.notas || [row.observaciones, "Misma obra y materiales que " + row.mismaObraQue].filter(Boolean).join(" · "),
    };
    return res;
  }

  if (ov.reutilizarObra) return processReuse(row, ov, ctx, res);

  if (!force) {
    const ex = await fetchExistingObraByMarker(row.id);
    if (ex) {
      log(`   Ya cargada en BD (obra ${ex.id}). Use --force para reprocesar.`);
      res.estado = "ya_cargada";
      return res;
    }
  }

  const folderName = folderNameFor(row);
  log(`   Carpeta destino: «${folderName}»`);

  // 1) acceso + listado de origen
  const probe = await probeRow(row);
  if (probe.estado !== "accesible") {
    log(`   ✖ Origen ${probe.estado}: ${JSON.stringify(probe.detalle || "").slice(0, 300)}`);
    res.estado = "denegado";
    return res;
  }
  let sourceFiles;
  if (row.tipo === "carpeta") {
    const t = await listFolderTree(row.driveId);
    sourceFiles = t.files.filter((f) => f.mimeType !== FOLDER_MIME);
  } else {
    sourceFiles = [{ id: row.driveId, name: probe.nombre, path: probe.nombre, dir: "", mimeType: /\.pdf$/i.test(probe.nombre) ? "application/pdf" : "" }];
  }

  // 2) copia (o plan en dry-run)
  let linkDrive = null;
  let filesNow = sourceFiles;
  let localDir = localFolderFor(folderName);
  if (dryRun) {
    log("   [dry-run] No se copia. Plan sobre los nombres de origen:");
  } else if (noCopy) {
    const ex = await findInParaAcomodar(folderName);
    if (!ex) {
      log("   ✖ --no-copy y no existe la copia en Para acomodar");
      res.estado = "error";
      return res;
    }
    linkDrive = driveFolderUrl(ex.id);
    res.folderId = ex.id;
  } else {
    const ex = await findInParaAcomodar(folderName);
    if (ex) {
      log(`   Copia previa encontrada (${ex.id}); se reutiliza.`);
      linkDrive = driveFolderUrl(ex.id);
      res.folderId = ex.id;
    } else {
      log("   Copiando a «Para acomodar»…");
      const c = await copyToParaAcomodar(row, folderName);
      if (!c.ok) {
        log(`   ✖ Copia fallida (${c.reason}): ${JSON.stringify(c.detail).slice(0, 400)}`);
        res.estado = c.reason === "denegado" ? "denegado" : "error";
        return res;
      }
      linkDrive = c.link_drive;
      res.folderId = c.folderId;
      log(`   Copia OK: ${linkDrive}`);
    }
  }

  // 3) clasificar + renombrar
  let plan = classifyFiles(filesNow, row);
  if (!dryRun) {
    process.stdout.write("   Esperando File Stream local");
    const found = await waitFor(() => existsSync(localDir) && walkLocal(localDir).length >= Math.min(1, sourceFiles.length), syncTimeoutMs);
    log("");
    if (!found) {
      log(`   ✖ La carpeta local no apareció en ${localDir} (¿File Stream sincronizando?). Reintentar con --no-copy.`);
      res.estado = "error";
      return res;
    }
    const t = await listFolderTree(res.folderId);
    filesNow = (t.files || []).filter((f) => f.mimeType !== FOLDER_MIME);
    plan = classifyFiles(filesNow, row);
  }
  printPlan(plan);

  if (!dryRun) {
    const ren = applyLocalRenames(localDir, plan, { dryRun: false });
    for (const r of ren) log(`    ${r.action === "rename" ? "✔ renombrado" : r.action}: ${r.from} → ${r.to}`);
    for (const r of convertAudioItems(localDir, plan)) {
      log(`    ${r.action === "convertido" ? "✔ convertido a mp3" : r.action}: ${r.from} → ${r.to}`);
      if (!/^(convertido|ya-existe)$/.test(r.action)) res.warnings.push(`conversión de audio ${r.from}: ${r.action}`);
    }
    // postproceso local: unir movimientos en SCORE (mergeScore) / dividir PDF combinado por silla (splitCombined)
    for (const r of applyPostprocess(row, ov, plan, localDir)) {
      log(`    ${r.action}: ${r.detail}`);
      if (r.warning) res.warnings.push(r.warning);
    }
    // esperar propagación a Drive
    const wanted = plan.filter((p) => ["score", "parte", "audio"].includes(p.kind)).map((p) => fold(p.targetName));
    process.stdout.write("   Esperando propagación a Drive");
    let listed = null;
    await waitFor(async () => {
      const t = await listFolderTree(res.folderId);
      listed = (t.files || []).filter((f) => f.mimeType !== FOLDER_MIME);
      const have = new Set(listed.map((f) => fold(f.name)));
      return wanted.every((w) => have.has(w));
    }, syncTimeoutMs, 4000);
    log("");
    if (listed) {
      filesNow = listed;
      const missing = wanted.filter((w) => !new Set(listed.map((f) => fold(f.name))).has(w));
      if (missing.length) res.warnings.push(`Drive aún no refleja ${missing.length} renombre(s): ${missing.join("; ")}`);
    }
  }

  // 4) duraciones (ffprobe local) — solo con copia real
  const audioItems = plan.filter((p) => p.kind === "audio");
  const audios = [];
  for (const it of audioItems) {
    let seconds = null;
    if (!dryRun) {
      const local = walkLocal(localDir).find((l) => fold(l.name) === fold(it.targetName) && fold(l.dir) === fold(it.file.dir || ""));
      seconds = local ? ffprobeSeconds(local.abs) : null;
    }
    audios.push({ name: it.targetName, seconds });
  }
  const dur = decideDuration(row, audios);
  // Override `duracionSegundos` (2026-12-11): duración tomada del audio de archivo → deja de ser «aproximada».
  if (ov.duracionSegundos != null) Object.assign(dur, { segundos: ov.duracionSegundos, fuente: "audio (override duracionSegundos)", aproximada: false });
  log(`   Duración: ${fmtDur(dur.segundos)} (${dur.fuente || "sin dato"}${dur.aproximada ? ", aproximada" : ""})` + (dur.audioSegundos != null ? ` · audio ${fmtDur(dur.audioSegundos)}` : ""));
  for (const w of dur.warnings) log(`      ⚠ ${w}`);
  res.warnings.push(...dur.warnings);

  // 5) particellas (matcher) + audios para el seed
  const finalByName = new Map(filesNow.map((f) => [fold(f.name), f]));
  const parts = [];
  for (const it of plan.filter((p) => ["score", "parte"].includes(p.kind))) {
    const f = finalByName.get(fold(it.targetName)) || { name: it.targetName, webViewLink: null };
    const link = f.webViewLink || (f.id ? driveFileUrl(f.id) : "PENDIENTE_COPIA");
    const before = parts.length;
    appendSeedPartsFromFile(parts, { name: f.name, webViewLink: link }, ctx.instrumentos);
    if (parts.length === before) res.warnings.push(`El matcher no reconoció «${f.name}»`);
  }
  const partsFinal = collapseSameChairTranspositions(parts).map((p) => ({
    ...p,
    nota_organico: ov.notaOrganico?.[p.nombre_archivo] || null,
  }));
  const hasScore = plan.some((p) => p.kind === "score");
  const realParts = partsFinal.filter((p) => String(p.id_instrumento) !== "50");
  const inst = decideInstrumentation(row, realParts);
  log(`   Instrumentación: ${inst.valor ?? "NULL"}  [${inst.fuente}]`);

  const audiosJson = audioItems
    .filter((it) => it.kind === "audio")
    .map((it) => {
      const f = finalByName.get(fold(it.targetName));
      return {
        url: f?.webViewLink || (f?.id ? `${driveFileUrl(f.id)}?usp=drivesdk` : "PENDIENTE_COPIA"),
        name: it.targetName,
        label: it.targetName.replace(/^AUDIO\s*-\s*/i, "").replace(/\.[^.]+$/, ""),
        drive_file_id: f?.id || null,
      };
    });
  const unplayable = plan.filter((p) => p.kind === "audio_no_reproducible");

  // 6) compositor + posibles duplicados
  const matched = matchComposer(ctx.compositores, row.autor_apellido, row.autor_nombre);
  const composer = matched
    ? { apellido: matched.apellido, nombre: matched.nombre }
    : { apellido: row.autor_apellido, nombre: row.autor_nombre };
  log(`   Compositor: ${composer.apellido}, ${composer.nombre ?? ""} ${matched ? `(existente id ${matched.id})` : "(NUEVO)"}`);
  const dups = await findPossibleDuplicates(matched?.id, programTitleText(row));
  for (const d of dups) {
    const msg = `Posible duplicado en BD: obra ${d.id} «${d.titulo}»${d.nmaYa ? " (ya es del ciclo NMA)" : ""}`;
    log(`      ⚠ ${msg}`);
    res.warnings.push(msg);
  }

  // 7) material
  const hasPdf = plan.some((p) => ["score", "parte", "ambiguo"].includes(p.kind));
  const sinMaterial = !!ov.sinMaterial || !hasPdf;
  if (!hasScore && hasPdf && !ov.sinMaterial)
    res.warnings.push("hay PDFs pero ninguno resuelto como SCORE/parte (ver «ambiguo»): resolver con overrides.scoreFile o merge antes de aplicar");
  const materialEstado = sinMaterial ? "sin_material" : dur.segundos == null ? "duracion_pendiente" : "completo";
  if (sinMaterial) res.warnings.push("sin material (carpeta sin PDF/partitura)");
  if (!audiosJson.length) res.warnings.push("sin audio");
  for (const u of unplayable) res.warnings.push(`audio no reproducible sin convertir: ${u.file.name}`);
  for (const it of plan) for (const w of it.warnings) if (/duplicad|ambig|candidata|sin marcas|combinado/i.test(w)) res.warnings.push(`${it.file.name}: ${w}`);
  log(`   Material: ${materialEstado} · SCORE ${hasScore ? "sí" : "no"} · partes ${realParts.length} · audios ${audiosJson.length}`);

  const comentarios = [
    markerFor(row.id),
    `Origen: PDF «Obras Festival Nueva Música Argentina Río Negro», ${row.organico.replace("_", " ")} n.º ${row.n} (${row.tipo} de ${row.instituciones.join(" / ")}).`,
    row.observaciones ? `Observación del PDF: ${row.observaciones}` : null,
    `Duración: PDF «${row.duracion_texto}»${row.duracion_aproximada ? " (aproximada)" : ""}${dur.fuente && dur.fuente !== "pdf" ? `; valor cargado según ${dur.fuente}` : ""}.`,
    `Instrumentación: ${inst.fuente}.`,
    ov.comentarios || null,
    (() => {
      const skipped = plan
        .filter((p) => p.kind === "otro" && !/cv |curricul|biograf|comentario/i.test(p.file.name) && !/PDF no usado|ignorado por override/.test(p.warnings.join(" ")) && !/ya convertido/.test(p.warnings.join(" ")))
        .map((p) => p.file.name);
      return skipped.length ? `Archivos de la carpeta original no importados como particella/audio: ${skipped.join("; ")}.` : null;
    })(),
    `Carpeta original: ${row.link}`,
  ]
    .filter(Boolean)
    .join("\n");

  res.work = {
    row,
    sync: force, // --force sobre una obra ya cargada: actualiza título/duración/audios/particellas en el seed (sin duplicar)
    marker: markerFor(row.id),
    folderName,
    tituloHtml: programTitleHtml(row),
    duracion_segundos: dur.segundos,
    instrumentacion: inst.valor,
    link_drive: linkDrive || "PENDIENTE_COPIA",
    audios: audiosJson,
    link_youtube: ov.linkYoutube || null,
    observaciones: observacionPublica(row.instituciones),
    comentarios,
    composer,
    parts: partsFinal.map((p) => ({
      id_instrumento: p.id_instrumento,
      nombre_archivo: p.nombre_archivo,
      url_archivo: p.url_archivo,
      nota_organico: p.nota_organico,
      es_solista: !!p.es_solista,
    })),
    notasSql: [
      ...dups.map((d) => `POSIBLE DUPLICADO: obra ${d.id} «${d.titulo}» (revisar antes de aplicar)`),
      ...(sinMaterial ? ["SIN MATERIAL: la carpeta no trae PDF utilizable"] : []),
    ],
  };
  res.catalogEntry = {
    row,
    material_estado: materialEstado,
    // `ov.notas` (texto final, públicas primero y luego «[interno] …», separadas por « · ») reemplaza a las notas generadas
    notas:
      ov.notas ||
      [
        row.observaciones,
        dur.aproximada ? "duracion_aproximada" : null,
        /^formación por defecto/.test(inst.fuente || "") ? "Formación estándar asumida (sin evidencia en el PDF ni en los archivos)" : null,
        ...(ov.notasCatalogo || []),
        ...(sinMaterial && !ov.notasCatalogo?.length ? ["Sin material en la carpeta"] : []),
      ]
        .filter(Boolean)
        .join(" · ") || null,
  };
  ctx.materialByRow.set(row.id, materialEstado);
  res.estado = dryRun ? "dry" : "ok";
  return res;
}

// ------------------------------------------------------------------ main
log(dryRun ? "=== DRY RUN (sin copiar, renombrar ni escribir seeds) ===" : "=== APLICANDO ===");
log(`Orgánico: ${organicoArg} · filas: ${rows.length} · archivado futuro → ${ARCHIVO_DESTINO[organicoArg]}`);
log(`Para acomodar local: ${PARA_ACOMODAR_ROOT}`);
if (!dryRun && !ffprobeAvailable()) log("⚠ ffprobe no disponible (variable FFPROBE): no se medirán duraciones de audio");

const ctx = {
  instrumentos: await fetchInstrumentos(),
  compositores: await fetchAllCompositores(),
  materialByRow: new Map(),
};

const results = [];
for (const row of rows) {
  try {
    results.push(await processRow(row, ctx));
  } catch (e) {
    console.error(`   ✖ Error inesperado en ${row.id}:`, e);
    results.push({ row, estado: "error", warnings: [String(e?.message || e)] });
  }
}

// ------------------------------------------------------------- seeds
const works = results.filter((r) => r.work).map((r) => r.work);
const catalogEntries = results.filter((r) => r.catalogEntry).map((r) => r.catalogEntry);
const suffix = obraArg ? `_obra-${String(obraArg).replace(/[^\w-]+/g, "-")}` : "";
const outPath = opt("--out", join("supabase", `seed_ciclo_camara_nma_${organicoArg}${suffix}.sql`));
const comment = `-- Ciclo de Cámara Nueva Música Argentina — ${organicoArg}\n-- Generado: ${new Date().toISOString().slice(0, 10)} por scripts/process-ciclo-camara-nma.mjs${dryRun ? " (DRY-RUN: sin copia ni renombrado)" : ""}`;

if (works.length || catalogEntries.length) {
  const obrasSql = works.length ? buildObrasSql({ organico: organicoArg, works, outComment: comment }) : null;
  const catSql = catalogEntries.length ? buildCatalogSql({ entries: catalogEntries, outComment: comment }) : null;
  let inline = catalogoMode === "inline";
  if (catalogoMode === "auto") inline = await catalogTableExists();
  const catPath = outPath.replace(/\.sql$/, "_catalogo.sql");
  if (dryRun && !printSql) {
    log(`\n(dry-run) seed no escrito. Usar --print-sql para verlo. Salida prevista: ${outPath}${catSql ? ` + ${inline ? "bloque de catálogo inline" : catPath}` : ""}`);
  } else if (dryRun) {
    log(`\n----- seed obras (${outPath}) -----\n${obrasSql || "(sin obras)"}`);
    if (catSql) log(`----- catálogo (${inline ? "inline" : catPath}) -----\n${catSql}`);
  } else {
    if (obrasSql) {
      writeFileSync(outPath, obrasSql + (inline && catSql ? `\n${catSql}` : ""), "utf8");
      log(`\nSeed escrito: ${outPath} (${works.length} obra(s))${inline ? " + catálogo inline" : ""}`);
    }
    if (catSql && !inline) {
      writeFileSync(catPath, catSql, "utf8");
      log(`Seed de catálogo (tabla aún inexistente o --catalogo separate): ${catPath} (${catalogEntries.length} fila(s))`);
    }
  }
}

// ---------------------------------------------------------- resumen stdout
log("\n=== Resumen ===");
const by = {};
for (const r of results) by[r.estado] = (by[r.estado] || 0) + 1;
log(by);
for (const r of results) if (r.warnings?.length) log(`  ${r.row.id}: ${[...new Set(r.warnings)].join(" | ")}`);
const denied = results.filter((r) => r.estado === "denegado").map((r) => r.row.id);
if (denied.length) log(`Acceso denegado (${denied.length}): ${denied.join(", ")}  → solicitar acceso a ofrn.archivo@gmail.com o compartir la carpeta.`);
