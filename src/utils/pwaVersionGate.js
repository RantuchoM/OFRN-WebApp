/**
 * Reglas para no entrar en bucle /refrescar.html cuando el SW dice
 * `needRefresh` pero `version.json` ya coincide con el build embebido.
 */

import { postSkipWaiting } from "./pwaApplyUpdate.js";

/** Tras un rescate, no auto-aplicar de nuevo aunque el SW dispare needRefresh. */
export const FRESH_COOLDOWN_KEY = "ofrn:fresh-cooldown-until";
export const FRESH_COOLDOWN_MS = 5 * 60 * 1000;

export function markFreshCooldown(
  storage,
  now = Date.now(),
  windowMs = FRESH_COOLDOWN_MS,
) {
  try {
    storage?.setItem(FRESH_COOLDOWN_KEY, String(now + windowMs));
  } catch {
    /* ignore */
  }
}

export function inFreshCooldown(storage, now = Date.now()) {
  try {
    const until = Number(storage?.getItem(FRESH_COOLDOWN_KEY) || 0);
    return Number.isFinite(until) && until > now;
  } catch {
    return false;
  }
}

/**
 * Solo un desfase real de version.json justifica ir a /refrescar.html.
 * needRefresh sin desfase = SW waiting espurio → claim silencioso, no nuke.
 */
export function shouldAutoFreshStart({
  buildOutdated = false,
  openedFresh = false,
  inCooldown = false,
  freshNavRecent = false,
  hasDirty = false,
} = {}) {
  if (openedFresh) return false;
  if (inCooldown) return false;
  if (freshNavRecent) return false;
  if (hasDirty) return false;
  return Boolean(buildOutdated);
}

export function shouldShowUpdateBanner({
  buildOutdated = false,
  openedFresh = false,
  silentRoute = false,
  bannerDismissed = false,
} = {}) {
  if (openedFresh || silentRoute || bannerDismissed) return false;
  return Boolean(buildOutdated);
}

/**
 * Confirma mismatch: un HIT de cache de version.json no debe forzar rescate.
 * Solo revalida con reload cuando el primer valor difiere del build local.
 */
export async function resolveRemoteBuildId(
  fetchRemote,
  { localBuildId = "", preferReload = false } = {},
) {
  const first = await fetchRemote({ reload: preferReload });
  if (!first) return null;
  if (preferReload || !localBuildId || first === localBuildId) return first;
  const confirmed = await fetchRemote({ reload: true });
  return confirmed || first;
}

export function claimWaitingWorkerQuietly(registration) {
  const waiting = registration?.waiting;
  if (!waiting) return false;
  return postSkipWaiting(waiting);
}
