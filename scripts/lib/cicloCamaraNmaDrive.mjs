/**
 * Acceso a Drive para el pipeline Ciclo de Cámara NMA.
 *
 * Todo pasa por la edge function `manage-drive` (cuenta OAuth del Archivo,
 * DRIVE_SERVICE_EMAIL = ofrn.archivo@gmail.com) con la anon key del repo
 * (mismo patrón que process-invap-show.mjs / repertoireSeedUtils.mjs).
 *
 * Sondeo de acceso: `get_file_name` + `list_folder_files` son SOLO LECTURA.
 * `copiar_link_a_carpeta` escribe en «Para acomodar»; si el origen es ajeno y la
 * cuenta no tiene acceso, la edge function intenta `permissions.create` (solicitud
 * de acceso por mail al Archivo) y devuelve code DRIVE_ACCESS_DENIED.
 */
import { SB_URL, headers, sleep } from "./repertoireSeedUtils.mjs";

export const PARA_ACOMODAR_FOLDER_ID = "10ap1aEjq3X9bFRB3z4DQ-F0fB7y3JutI";
export const FOLDER_MIME = "application/vnd.google-apps.folder";
export const SHORTCUT_MIME = "application/vnd.google-apps.shortcut";

export const driveFolderUrl = (id) => `https://drive.google.com/drive/folders/${id}`;
export const driveFileUrl = (id) => `https://drive.google.com/file/d/${id}/view`;

/** POST a manage-drive. Nunca lanza: devuelve { ok, status, data }. */
export async function manageDrive(body, { retries = 2 } = {}) {
  let last;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(`${SB_URL}/functions/v1/manage-drive`, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });
      let data = null;
      const text = await res.text();
      try {
        data = JSON.parse(text);
      } catch {
        data = { raw: text.slice(0, 500) };
      }
      last = { ok: res.ok && data?.success !== false, status: res.status, data };
      // Reintentar solo errores transitorios (5xx genérico sin código de acceso)
      if (last.ok || data?.code === "DRIVE_ACCESS_DENIED" || res.status < 500) return last;
    } catch (e) {
      last = { ok: false, status: 0, data: { error: String(e?.message || e) } };
    }
    await sleep(1200 * (attempt + 1));
  }
  return last;
}

/** Clasifica una respuesta de error de Drive. */
export function classifyDriveError(r) {
  const msg = String(r?.data?.error || r?.data?.raw || "").toLowerCase();
  if (r?.data?.code === "DRIVE_ACCESS_DENIED") return "denegado";
  if (/not found|file not found|forbidden|permission|insufficient|caller does not have|404|403/.test(msg))
    return "denegado";
  if (r?.status === 0) return "red";
  return "error";
}

/** Metadatos mínimos (nombre) – solo lectura. */
export async function getDriveName(idOrUrl) {
  const sourceUrl = /^https?:/.test(idOrUrl) ? idOrUrl : driveFileUrl(idOrUrl);
  const r = await manageDrive({ action: "get_file_name", sourceUrl });
  if (r.ok) return { ok: true, name: fixMojibake(r.data.name) };
  return { ok: false, reason: classifyDriveError(r), detail: r.data };
}

/** Archivos y subcarpetas de primer nivel – solo lectura. */
export async function listFolderTop(folderId) {
  const r = await manageDrive({ action: "list_folder_files", folderUrl: driveFolderUrl(folderId) });
  if (!r.ok) return { ok: false, reason: classifyDriveError(r), detail: r.data };
  const files = (r.data.files || []).map((f) => ({ ...f, name: fixMojibake(f.name) }));
  return { ok: true, files };
}

/** Árbol completo: devuelve archivos con su ruta relativa (subcarpetas incluidas). */
export async function listFolderTree(folderId, prefix = "", depth = 0) {
  const top = await listFolderTop(folderId);
  if (!top.ok) return top;
  const out = [];
  for (const f of top.files) {
    if (f.mimeType === FOLDER_MIME) {
      if (depth >= 4) continue;
      const sub = await listFolderTree(f.id, `${prefix}${f.name}/`, depth + 1);
      if (sub.ok) out.push(...sub.files);
      else out.push({ id: f.id, name: f.name, path: `${prefix}${f.name}/`, mimeType: FOLDER_MIME, error: sub.reason });
    } else {
      // `dir` con el mismo formato que walkLocal (sin «/» final, separador «\»)
      out.push({ ...f, path: `${prefix}${f.name}`, dir: prefix.replace(/\/+$/, "").replace(/\//g, "\\") });
    }
  }
  return { ok: true, files: out };
}

/**
 * Sondea una fila del catálogo: carpeta -> lista contenido; archivo -> metadatos.
 * Devuelve { estado: 'accesible'|'denegado'|'error'|'red', nombre, entradas, detalle }.
 */
export async function probeRow(row) {
  if (!row.driveId) return { estado: "error", detalle: "sin driveId" };
  if (row.tipo === "carpeta") {
    const nm = await getDriveName(driveFolderUrl(row.driveId));
    if (!nm.ok) return { estado: nm.reason, detalle: nm.detail };
    const tree = await listFolderTree(row.driveId);
    if (!tree.ok) return { estado: tree.reason, nombre: nm.name, detalle: tree.detail };
    const files = tree.files.filter((f) => f.mimeType !== FOLDER_MIME);
    return { estado: "accesible", nombre: nm.name, entradas: files.length, archivos: files.map((f) => f.path) };
  }
  const nm = await getDriveName(driveFileUrl(row.driveId));
  if (!nm.ok) return { estado: nm.reason, detalle: nm.detail };
  return { estado: "accesible", nombre: nm.name, entradas: 1, archivos: [nm.name] };
}

/** Solicita acceso a la cuenta del Archivo (ESCRIBE: manda mail de permiso). Solo con --solicitar-acceso. */
export async function requestAccess(row) {
  const link_origen = row.tipo === "carpeta" ? driveFolderUrl(row.driveId) : driveFileUrl(row.driveId);
  const r = await manageDrive({ action: "solicitar_acceso_drive_origen", link_origen });
  return { ok: r.ok, data: r.data };
}

/** Copia una carpeta/archivo a «Para acomodar» con el nombre dado. */
export async function copyToParaAcomodar(row, nombreCarpeta) {
  const link_origen = row.tipo === "carpeta" ? driveFolderUrl(row.driveId) : driveFileUrl(row.driveId);
  const r = await manageDrive(
    {
      action: "copiar_link_a_carpeta",
      link_origen,
      nombre_carpeta: nombreCarpeta,
      id_carpeta_destino: PARA_ACOMODAR_FOLDER_ID,
    },
    { retries: 0 }, // no reintentar: podría duplicar carpetas
  );
  if (!r.ok) return { ok: false, reason: classifyDriveError(r), detail: r.data };
  const id = String(r.data.link_drive || "").match(/\/folders\/([A-Za-z0-9_-]+)/)?.[1] || null;
  return { ok: true, link_drive: r.data.link_drive, folderId: id, folderName: r.data.folder_name };
}

/** Busca (por nombre exacto, plegado) una carpeta hija de «Para acomodar» – evita copias duplicadas. */
export async function findInParaAcomodar(folderName) {
  const top = await listFolderTop(PARA_ACOMODAR_FOLDER_ID);
  if (!top.ok) return null;
  const want = fold(folderName);
  return top.files.find((f) => f.mimeType === FOLDER_MIME && fold(f.name) === want) || null;
}

export function fold(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** manage-drive devuelve UTF-8 mal decodificado en algunos nombres (Ã³ -> ó). */
export function fixMojibake(s) {
  const t = String(s ?? "");
  if (!/[ÃÂ][\u0080-\u00bf]/.test(t)) return t;
  try {
    return Buffer.from(t, "latin1").toString("utf8");
  } catch {
    return t;
  }
}
