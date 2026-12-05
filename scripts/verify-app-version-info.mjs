/**
 * Metadatos de versión + historial local del sidebar.
 * Run: node scripts/verify-app-version-info.mjs
 */
import {
  APP_VERSION_HISTORY_KEY,
  APP_VERSION_HISTORY_MAX,
  formatBuildDateTime,
  formatBuildIdShort,
  normalizeVersionEntry,
  readAppVersionHistory,
  recordAppVersionSeen,
} from "../src/utils/appVersionInfo.js";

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
    getItem: (key) => (Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value);
    },
    removeItem: (key) => {
      delete data[key];
    },
    dump: () => data,
  };
}

assert(formatBuildIdShort("abcdef0123456789") === "abcdef0", "SHA se acorta a 7");
assert(formatBuildIdShort("local-dev") === "local-dev", "ids cortos quedan enteros");
assert(formatBuildIdShort("") === "—", "sin id muestra guión");
assert(
  formatBuildDateTime("2026-12-05T15:30:00.000Z").length > 0,
  "formatea fecha ISO",
);
assert(formatBuildDateTime("no-es-fecha") === "", "fecha inválida queda vacía");

assert(normalizeVersionEntry(null) === null, "rechaza null");
assert(normalizeVersionEntry({ buildId: "" }) === null, "rechaza build vacío");
assert(
  normalizeVersionEntry({
    buildId: "abc1234",
    builtAt: "2026-12-05T12:00:00.000Z",
    message: "feat: algo",
    ref: "main",
  })?.message === "feat: algo",
  "normaliza mensaje",
);

{
  const storage = memoryStorage();
  const first = recordAppVersionSeen(
    {
      buildId: "aaa1111bbbbbbb",
      builtAt: "2026-12-01T10:00:00.000Z",
      message: "primera",
      ref: "main",
    },
    storage,
    Date.parse("2026-12-01T10:05:00.000Z"),
  );
  assert(first.length === 1, "primera vista queda en historial");
  assert(storage.dump()[APP_VERSION_HISTORY_KEY], "persiste en storage");

  recordAppVersionSeen(
    {
      buildId: "ccc2222ddddddd",
      builtAt: "2026-12-05T11:00:00.000Z",
      message: "segunda",
      ref: "main",
    },
    storage,
    Date.parse("2026-12-05T11:05:00.000Z"),
  );
  const list = readAppVersionHistory(storage);
  assert(list.length === 2, "acumula builds distintas");
  assert(list[0].buildId === "ccc2222ddddddd", "la más reciente va primero");
  assert(list[1].buildId === "aaa1111bbbbbbb", "conserva la anterior");

  recordAppVersionSeen(
    {
      buildId: "ccc2222ddddddd",
      builtAt: "2026-12-05T11:00:00.000Z",
      message: "segunda otra vez",
      ref: "main",
    },
    storage,
    Date.parse("2026-12-05T12:00:00.000Z"),
  );
  const again = readAppVersionHistory(storage);
  assert(again.length === 2, "no duplica la misma build");
  assert(again[0].message === "segunda otra vez", "actualiza metadatos al re-ver");
}

{
  const storage = memoryStorage();
  for (let i = 0; i < APP_VERSION_HISTORY_MAX + 5; i += 1) {
    recordAppVersionSeen(
      { buildId: `build-${i}`, builtAt: `2026-01-${String((i % 28) + 1).padStart(2, "0")}T00:00:00.000Z` },
      storage,
      Date.parse("2026-01-01T00:00:00.000Z") + i * 1000,
    );
  }
  assert(
    readAppVersionHistory(storage).length === APP_VERSION_HISTORY_MAX,
    "respeta el tope de historial",
  );
}

if (process.exitCode) {
  console.error("verify-app-version-info: falló");
  process.exit(process.exitCode);
}
console.log("verify-app-version-info: ok");
