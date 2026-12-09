/**
 * Gate anti-bucle PWA: version.json manda; needRefresh solo no rescata.
 * Run: node scripts/verify-pwa-version-gate.mjs
 */
import {
  FRESH_COOLDOWN_KEY,
  claimWaitingWorkerQuietly,
  inFreshCooldown,
  markFreshCooldown,
  resolveRemoteBuildId,
  shouldAutoFreshStart,
  shouldShowUpdateBanner,
} from "../src/utils/pwaVersionGate.js";

function assert(cond, msg) {
  if (!cond) {
    console.error("FAIL:", msg);
    process.exitCode = 1;
  } else {
    console.log("ok:", msg);
  }
}

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (key) =>
      Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null,
    setItem: (key, value) => {
      data[key] = String(value);
    },
    removeItem: (key) => {
      delete data[key];
    },
  };
}

{
  assert(
    shouldAutoFreshStart({ buildOutdated: true }) === true,
    "outdated → auto fresh",
  );
  assert(
    shouldAutoFreshStart({ buildOutdated: false }) === false,
    "matched → no auto fresh",
  );
  assert(
    shouldAutoFreshStart({
      buildOutdated: true,
      inCooldown: true,
    }) === false,
    "cooldown blocks auto",
  );
  assert(
    shouldAutoFreshStart({
      buildOutdated: true,
      freshNavRecent: true,
    }) === false,
    "fresh-nav blocks auto",
  );
  assert(
    shouldAutoFreshStart({
      buildOutdated: true,
      hasDirty: true,
    }) === false,
    "dirty blocks auto",
  );
  assert(
    shouldAutoFreshStart({
      buildOutdated: true,
      openedFresh: true,
    }) === false,
    "openedFresh blocks auto",
  );
}

{
  assert(
    shouldShowUpdateBanner({ buildOutdated: true }) === true,
    "banner on outdated",
  );
  assert(
    shouldShowUpdateBanner({ buildOutdated: false }) === false,
    "no banner when matched (needRefresh alone ignored)",
  );
  assert(
    shouldShowUpdateBanner({
      buildOutdated: true,
      silentRoute: true,
    }) === false,
    "silent hides banner",
  );
}

{
  const storage = memoryStorage();
  const now = 1_000_000;
  markFreshCooldown(storage, now, 5_000);
  assert(inFreshCooldown(storage, now + 1_000) === true, "cooldown active");
  assert(inFreshCooldown(storage, now + 6_000) === false, "cooldown expired");
  assert(storage.getItem(FRESH_COOLDOWN_KEY) != null, "cooldown key set");
}

{
  let calls = 0;
  const fetchRemote = async ({ reload } = {}) => {
    calls += 1;
    if (reload) return "new";
    return "old";
  };
  const remote = await resolveRemoteBuildId(fetchRemote, {
    localBuildId: "local",
    preferReload: false,
  });
  assert(remote === "new", "stale first read revalidated");
  assert(calls === 2, "only revalidates on mismatch");
}

{
  let calls = 0;
  const fetchRemote = async () => {
    calls += 1;
    return "same";
  };
  const remote = await resolveRemoteBuildId(fetchRemote, {
    localBuildId: "same",
    preferReload: false,
  });
  assert(remote === "same", "match returns first read");
  assert(calls === 1, "no extra fetch when matched");
}

{
  const messages = [];
  const ok = claimWaitingWorkerQuietly({
    waiting: { postMessage: (m) => messages.push(m) },
  });
  assert(ok === true, "claims waiting");
  assert(messages[0]?.type === "SKIP_WAITING", "SKIP_WAITING");
  assert(claimWaitingWorkerQuietly({}) === false, "no waiting");
}

if (!process.exitCode) console.log("verify-pwa-version-gate: all ok");
