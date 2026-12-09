import { PWA_SKIP_WAITING_TYPE, unregisterAndClearCaches } from "./pwaApplyUpdate.js";

/** Página de rescate. El SW ya instalado no la precachea ni la usa como fallback. */
export const FRESH_START_PATH = "/refrescar.html";
export const FRESH_START_STORAGE_KEY = "ofrn:cache-reset";
/** Pasos ya anunciados. Sobrevive la recarga intermedia de esta misma página. */
export const FRESH_START_LOG_KEY = "ofrn:cache-reset-log";
/** La app que se abre después no debe mostrar «Actualizar versión» por un version.json viejo. */
export const FRESH_OPEN_KEY = "ofrn:fresh-open";
/**
 * El banner ya mandó a esta página. Sobrevive el rescate para no volver a entrar
 * solo si `version.json` sigue desfasado un momento. El tap del usuario no lo mira.
 */
export const FRESH_NAV_KEY = "ofrn:fresh-nav-at";
/** Ventana anti-bucle tras ir a /refrescar.html (deploys seguidos / needRefresh espurio). */
export const FRESH_NAV_WINDOW_MS = 3 * 60 * 1000;
/**
 * Destino ya resuelto. Sobrevive la recarga intermedia (el referrer pasa a ser
 * esta misma página) y un query que el shell reescribió.
 */
export const FRESH_DEST_KEY = "ofrn:fresh-dest";
export const FRESH_DEST_TTL_MS = 2 * 60 * 1000;
/** Recargas de esta misma página mientras el SW viejo sigue en control. */
export const FRESH_START_MAX_ATTEMPTS = 2;

/** El cache-buster `&r=` no es parte de la pantalla. `next` se lee aparte. */
const FRESH_QUERY_NOISE = new Set(["next", "r"]);

/** now: lo que está pasando. done: cómo queda en la lista de arriba. */
export const FRESH_START_STATUS_TEXT = {
  check: {
    now: "Estoy viendo si en esta pestaña quedó una versión vieja",
    done: "Revisé si había una versión vieja",
  },
  release: {
    now: "La encontré. La estoy soltando para poder empezar de cero",
    done: "Solté la versión vieja",
  },
  reload: {
    now: "Ya la solté. Vuelvo a entrar para confirmar que no sigue ahí",
    done: "Confirmé que la versión vieja ya no está",
  },
  caches: {
    now: "Estoy borrando lo que el navegador tenía guardado",
    done: "Borré lo que el navegador tenía guardado",
  },
  open: { now: "Listo. Te abro la app." },
  openTimeout: { now: "Está tardando un poco. Igual te abro la app." },
  openError: { now: "No llegué a borrar todo. Igual te abro la app." },
  stuck: {
    now: "No pude soltar la versión vieja. Cerrá las otras pestañas de la app y abrí de nuevo este enlace.",
  },
  error: { now: "Algo no salió. Volvé a abrir esta página." },
};

const FRESH_START_BUSY = new Set(["check", "release", "reload", "caches"]);

export function freshStartStatusLabel(code, phase = "now") {
  const row = FRESH_START_STATUS_TEXT[code];
  if (!row) return "";
  if (phase === "done") return row.done || row.now || "";
  return row.now || "";
}

export function freshStartStatusBusy(code) {
  return FRESH_START_BUSY.has(code);
}

function markFreshOpen(storage) {
  try {
    storage?.setItem(FRESH_OPEN_KEY, "1");
  } catch {
    /* ignore */
  }
}

export function takeFreshOpenMark(storage) {
  try {
    const on = storage?.getItem(FRESH_OPEN_KEY) === "1";
    if (on) storage.removeItem(FRESH_OPEN_KEY);
    return on;
  } catch {
    return false;
  }
}

/** URL de rescate que vuelve a `next` (solo path interno; si no, abre `/`). */
export function freshStartHref(next = "/") {
  const safe = freshStartDestination(`?next=${encodeURIComponent(String(next || "/"))}`);
  if (!safe || safe === "/") return FRESH_START_PATH;
  return `${FRESH_START_PATH}?next=${encodeURIComponent(safe)}`;
}

export function markFreshNav(storage, now = Date.now()) {
  try {
    storage?.setItem(FRESH_NAV_KEY, String(now));
  } catch {
    /* ignore */
  }
}

export function freshNavRecently(storage, now = Date.now(), windowMs = FRESH_NAV_WINDOW_MS) {
  try {
    const stamp = Number(storage?.getItem(FRESH_NAV_KEY) || 0);
    return stamp > 0 && now - stamp < windowMs;
  } catch {
    return false;
  }
}

export function clearFreshNav(storage) {
  try {
    storage?.removeItem(FRESH_NAV_KEY);
  } catch {
    /* ignore */
  }
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let timer;
    const finish = (fn, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      fn(value);
    };
    timer = setTimeout(() => finish(reject, new Error("timeout")), ms);
    Promise.resolve(promise).then(
      (value) => finish(resolve, value),
      (err) => finish(reject, err),
    );
  });
}

/**
 * Instala el service worker que está en el servidor y lo pone en control,
 * para que `/` salga de esa versión y no quede otro esperando.
 * Si `register()` no termina, devuelve `"timeout"` para que la página igual abra la app.
 * @returns {Promise<boolean | "timeout">}
 */
export async function activateLatestServiceWorker(env, timeoutMs = 4000) {
  const sw = env?.serviceWorker;
  if (!sw || typeof sw.register !== "function") return false;
  let registration;
  try {
    registration = await withTimeout(sw.register("/sw.js", { scope: "/" }), timeoutMs);
  } catch (err) {
    return err && err.message === "timeout" ? "timeout" : false;
  }
  const skip = (worker) => {
    if (!worker || typeof worker.postMessage !== "function") return;
    try {
      worker.postMessage({ type: PWA_SKIP_WAITING_TYPE });
    } catch {
      /* ignore */
    }
  };
  skip(registration?.waiting);
  skip(registration?.installing);
  if (sw.controller) return true;

  await new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    try {
      sw.addEventListener?.("controllerchange", finish);
    } catch {
      /* ignore */
    }
    const installing = registration?.installing;
    if (installing?.addEventListener) {
      installing.addEventListener("statechange", () => {
        if (installing.state === "installed" || installing.state === "activated") {
          skip(registration.waiting || installing);
          if (sw.controller || installing.state === "activated") finish();
        }
      });
    }
    setTimeout(finish, timeoutMs);
  });
  return Boolean(sw.controller);
}

const SHELL_SESSION_KEYS = [
  "ofrn:pwa-reload-guard",
  "ofrn:preload-reload",
  "ofrn:main-chunk-reload",
  "ofrn:transporte-auto-apply-at",
  // Tras soltar el SW de verdad, hay que borrar el sello. Si queda, el cartel
  // «No se pudo cargar la versión nueva» bloquea a quien ya pasó por acá.
  "ofrn:chunk-rescue-at",
  // El aviso lo deja cuando el shell de la app se sirvió en /refrescar.html.
  "ofrn:chunk-rescue-shell-at",
];

function isSafeQueryKey(key) {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(key);
}

function isSafeQueryValue(value) {
  const text = String(value ?? "");
  return !text.includes("\\") && !text.includes("..");
}

/** Params de la app que quedaron hermanos de `next` (o en lugar de `next`). */
function appQueryParams(params) {
  const extra = new URLSearchParams();
  for (const [key, value] of params.entries()) {
    if (FRESH_QUERY_NOISE.has(key)) continue;
    if (!isSafeQueryKey(key) || !isSafeQueryValue(value)) continue;
    extra.append(key, value);
  }
  return extra;
}

function mergeAppQuery(dest, extra) {
  if (![...extra.keys()].length) return dest;
  let url;
  try {
    url = new URL(dest && dest.startsWith("/") ? dest : "/", "https://ofrn.local");
  } catch {
    return dest || "/";
  }
  if (url.origin !== "https://ofrn.local") return dest || "/";
  for (const [key, value] of extra.entries()) {
    if (!url.searchParams.has(key)) url.searchParams.append(key, value);
  }
  const merged = `${url.pathname}${url.search}`;
  if (!merged.startsWith("/") || merged.startsWith("//") || merged.includes("\\") || merged.includes("..")) {
    return "/";
  }
  return merged;
}

/**
 * Destino interno después de limpiar. Rechaza URLs absolutas, protocol-relative y esta misma página.
 * Si `next` es otra vez `/refrescar.html?next=…` (el shell de la app se sirvió en esa URL
 * y el aviso leyó la ruta actual), desempaqueta el destino de adentro.
 * Si no hay `next` pero el query es el de la app (`?tab=giras&…&seatingView=escenario`),
 * esa es la pantalla: alguien cambió solo el path a `/refrescar.html`.
 * Si `next` se cortó en el primer `&` (`next=/?tab=giras&view=…`), los params hermanos
 * se vuelven a colgar del destino.
 * @param {string} [search]
 * @param {number} [depth]
 * @returns {string}
 */
export function freshStartDestination(search = "", depth = 0) {
  const raw = String(search || "");
  const params = new URLSearchParams(raw.startsWith("?") ? raw.slice(1) : raw);
  const extra = appQueryParams(params);
  const next = params.get("next");
  let dest = "/";
  if (next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") && !next.includes("..")) {
    let url;
    try {
      url = new URL(next, "https://ofrn.local");
    } catch {
      url = null;
    }
    if (url && url.origin === "https://ofrn.local") {
      if (url.pathname === FRESH_START_PATH) {
        if (depth < 3 && url.search) {
          const inner = freshStartDestination(url.search, depth + 1);
          if (inner !== "/") dest = inner;
        }
      } else {
        dest = `${url.pathname}${url.search}`;
      }
    }
  }
  return mergeAppQuery(dest, extra);
}

/**
 * Si el query no trae `next` (un shell viejo lo tiró al armar el enlace),
 * la página anterior misma-origen sigue siendo el lugar de trabajo.
 * @param {string} [referrer]
 * @param {string} [origin]
 * @returns {string} vacío si no hay un destino usable
 */
export function freshStartReferrerDestination(referrer = "", origin = "") {
  if (!referrer || !origin) return "";
  let url;
  try {
    url = new URL(referrer);
  } catch {
    return "";
  }
  if (url.origin !== origin) return "";
  const dest = freshStartDestination(
    `?next=${encodeURIComponent(`${url.pathname}${url.search}`)}`,
  );
  return dest === "/" ? "" : dest;
}

function rememberFreshDest(storage, dest, now) {
  if (!storage || !dest || dest === "/") return;
  try {
    storage.setItem(FRESH_DEST_KEY, JSON.stringify({ dest, at: now }));
  } catch {
    /* ignore */
  }
}

function readRememberedFreshDest(storage, now) {
  try {
    const raw = storage?.getItem(FRESH_DEST_KEY);
    if (!raw) return "";
    const parsed = JSON.parse(raw);
    const at = Number(parsed?.at);
    const saved = typeof parsed?.dest === "string" ? parsed.dest : "";
    if (!saved || !Number.isFinite(at) || now - at > FRESH_DEST_TTL_MS) return "";
    const dest = freshStartDestination(`?next=${encodeURIComponent(saved)}`);
    return dest === "/" ? "" : dest;
  } catch {
    return "";
  }
}

/**
 * @param {{ search?: string, referrer?: string, origin?: string, storage?: Storage, now?: number }} [input]
 * @returns {string}
 */
export function resolveFreshStartDestination({
  search = "",
  referrer = "",
  origin = "",
  storage = null,
  now = Date.now(),
} = {}) {
  const fromQuery = freshStartDestination(search);
  if (fromQuery !== "/") {
    rememberFreshDest(storage, fromQuery, now);
    return fromQuery;
  }
  const fromReferrer = freshStartReferrerDestination(referrer, origin);
  if (fromReferrer) {
    rememberFreshDest(storage, fromReferrer, now);
    return fromReferrer;
  }
  return readRememberedFreshDest(storage, now) || "/";
}

/** Espera a que `unregister()` suelte el controlador, para no recargar el shell viejo. */
function waitForControllerRelease(serviceWorker, timeoutMs) {
  if (!timeoutMs || timeoutMs < 0) return Promise.resolve();
  if (!serviceWorker?.controller) return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      try {
        serviceWorker.removeEventListener?.("controllerchange", onChange);
      } catch {
        /* ignore */
      }
      resolve();
    };
    const onChange = () => {
      if (!serviceWorker.controller) finish();
    };
    try {
      serviceWorker.addEventListener?.("controllerchange", onChange);
    } catch {
      /* ignore */
    }
    if (!serviceWorker.controller) {
      finish();
      return;
    }
    setTimeout(finish, timeoutMs);
  });
}

function readStep(storage) {
  try {
    const n = Number(storage?.getItem(FRESH_START_STORAGE_KEY) || 0);
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

function writeStep(storage, step) {
  try {
    storage?.setItem(FRESH_START_STORAGE_KEY, String(step));
  } catch {
    /* ignore */
  }
}

function removeStep(storage) {
  try {
    storage?.removeItem(FRESH_START_STORAGE_KEY);
    storage?.removeItem(FRESH_START_LOG_KEY);
    storage?.removeItem(FRESH_DEST_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * Deja el intento y el historial en cero para volver a correr el rescate.
 * Conserva el destino (`ofrn:fresh-dest`) si ya estaba resuelto.
 */
export function resetFreshStartForRetry(storage) {
  try {
    storage?.removeItem(FRESH_START_STORAGE_KEY);
    storage?.removeItem(FRESH_START_LOG_KEY);
  } catch {
    /* ignore */
  }
}

export function readFreshStartLog(storage) {
  try {
    const raw = storage?.getItem(FRESH_START_LOG_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function appendFreshStartLog(storage, code) {
  const log = readFreshStartLog(storage);
  if (log[log.length - 1] !== code) log.push(code);
  try {
    storage?.setItem(FRESH_START_LOG_KEY, JSON.stringify(log));
  } catch {
    /* ignore */
  }
  return log;
}

function report(env, code) {
  const log = appendFreshStartLog(env.sessionStorage, code);
  try {
    env.onStatus?.(code, log);
  } catch {
    /* el aviso no puede frenar la limpieza */
  }
  return log;
}

function clearShellSessionKeys(storage) {
  if (!storage) return;
  for (const key of SHELL_SESSION_KEYS) {
    try {
      storage.removeItem(key);
    } catch {
      /* ignore */
    }
  }
}

/**
 * @param {{ controlled?: boolean, step?: number }} state
 * @returns {"clear-then-redirect" | "unregister-then-reload" | "stuck"}
 */
export function planFreshStart({ controlled = false, step = 0 } = {}) {
  if (!controlled) return "clear-then-redirect";
  if (step >= FRESH_START_MAX_ATTEMPTS) return "stuck";
  return "unregister-then-reload";
}

/**
 * Suelta el service worker y, si se pide, la Cache Storage.
 * No toca localStorage ni IndexedDB (sesión y borradores).
 */
export async function clearAppShellCaches(env = {}, { deleteCaches = true } = {}) {
  const result = await unregisterAndClearCaches({
    serviceWorker: env.serviceWorker ?? null,
    cacheStorage: deleteCaches ? (env.cacheStorage ?? null) : null,
  });
  if (deleteCaches) clearShellSessionKeys(env.sessionStorage);
  return result;
}

/**
 * Abre la app de cero.
 * Con SW en control: solo lo desregistra y recarga esta página (la caché sigue, para no dejar `/` sin shell).
 * Sin SW: borra la caché y navega al destino.
 * @param {object} env
 * @param {ServiceWorkerContainer | { controller?: unknown, getRegistrations?: Function } | null} [env.serviceWorker]
 * @param {CacheStorage | null} [env.cacheStorage]
 * @param {Storage} [env.sessionStorage]
 * @param {{ search?: string, replace?: Function, reload?: Function }} [env.location]
 * @param {number} [env.timeoutMs]
 * @param {number} [env.swTimeoutMs] tope de `register()` del SW nuevo
 * @param {number} [env.minStepMs] tiempo mínimo del paso en curso, para que se pueda leer
 * @param {number} [env.closingMs] pausa del aviso final antes de irse
 * @param {(code: string, log: string[]) => void} [env.onStatus]
 */
export async function runFreshStart(env = {}) {
  const storage = env.sessionStorage ?? null;
  const location = env.location;
  const step = readStep(storage);
  const controlled = Boolean(env.serviceWorker?.controller);
  const plan = planFreshStart({ controlled, step });
  const dest = resolveFreshStartDestination({
    search: location?.search || "",
    referrer: env.referrer || "",
    origin: env.origin || location?.origin || "",
    storage,
    now: env.now ?? Date.now(),
  });

  const prior = readFreshStartLog(storage);
  const resumed = !controlled && prior.includes("release");
  if (!resumed) report(env, "check");
  if (plan === "stuck") {
    report(env, "stuck");
    return plan;
  }

  let left = false;
  const leave = () => {
    if (left) return;
    left = true;
    if (plan === "unregister-then-reload") {
      location?.reload?.();
      return;
    }
    removeStep(storage);
    markFreshOpen(storage);
    location?.replace?.(dest);
  };

  if (plan === "unregister-then-reload") {
    writeStep(storage, step + 1);
    report(env, "release");
  } else {
    report(env, "caches");
  }

  const timeoutMs = env.timeoutMs ?? 8000;
  const minStepMs = env.minStepMs ?? 0;
  const closingMs = env.closingMs ?? 0;
  const started = Date.now();
  let timer;
  let outcome = "timeout";
  const timeout = new Promise((resolve) => {
    timer = setTimeout(resolve, timeoutMs);
  });

  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  try {
    await Promise.race([
      clearAppShellCaches(env, { deleteCaches: plan !== "unregister-then-reload" }).then(
        () => {
          outcome = "ok";
        },
        () => {
          outcome = "error";
        },
      ),
      timeout,
    ]);
  } finally {
    clearTimeout(timer);
    const rest = minStepMs - (Date.now() - started);
    if (rest > 0) await pause(rest);
    let swGate = true;
    if (plan === "clear-then-redirect") {
      swGate = await activateLatestServiceWorker(env, env.swTimeoutMs ?? 4000);
    }
    if (plan === "unregister-then-reload") report(env, "reload");
    else if (outcome === "error") report(env, "openError");
    else if (outcome === "ok" && swGate !== "timeout") report(env, "open");
    else report(env, "openTimeout");
    if (closingMs > 0) await pause(closingMs);
    // Recargar con el SW todavía en control vuelve a servir el shell (el inicio)
    // y el aviso pierde `next`. Primero se espera a que unregister lo suelte.
    if (plan === "unregister-then-reload") {
      await waitForControllerRelease(
        env.serviceWorker,
        env.controllerReleaseMs ?? 1500,
      );
    }
    leave();
  }
  return plan;
}
