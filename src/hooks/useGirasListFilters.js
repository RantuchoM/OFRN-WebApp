import { useCallback, useEffect, useMemo, useState } from "react";
import { format, parseISO, subMonths } from "date-fns";
import {
  GIRA_ESTADOS,
  GIRA_ESTADOS_DEFAULT_PERSONAL,
  GIRA_ESTADOS_DEFAULT_STAFF,
  isGiraCancelada,
  normalizeGiraEstado,
} from "../utils/giraUtils";
import {
  compareProgramsForList,
  endOfCurrentYearLocal,
  endOfNextYearLocal,
  programOverlapsDateRange,
  shouldSuggestExtendToNextYear,
  toLocalDateString,
} from "../utils/giraDateRange";
import { classifyProgramaEnsambleConvocatoria } from "../utils/serviciosEnsambleReport";
import {
  filterEnsamblesForConvocatoriaView,
  isEnsamblePruebaLabel,
} from "../utils/convocatoriaEnsambleViews";

export const GIRAS_PROGRAM_TYPES = [
  "Sinfónico",
  "Camerata Filarmónica",
  "Ensamble",
  "Jazz Band",
  "Comisión",
];
const GIRAS_PROGRAM_STATUSES = GIRA_ESTADOS;

// ── Persistencia (tipos, estados y ensamble; las fechas y zona/localidad no) ──

function girasListFiltersKey(userId) {
  if (userId == null || userId === "") return null;
  return `ofrn-giras-list-filters:${userId}`;
}

export function readGirasListFilters(userId) {
  const key = girasListFiltersKey(userId);
  if (!key) return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed?.types) || !Array.isArray(parsed?.statuses)) {
      return null;
    }
    const ensambleRaw = parsed.ensambleId;
    const ensambleId =
      ensambleRaw == null || ensambleRaw === "" ? null : Number(ensambleRaw);
    return {
      types: parsed.types.filter((type) => GIRAS_PROGRAM_TYPES.includes(type)),
      statuses: parsed.statuses.filter((status) =>
        GIRAS_PROGRAM_STATUSES.includes(status),
      ),
      ensambleId: Number.isFinite(ensambleId) ? ensambleId : null,
    };
  } catch {
    return null;
  }
}

export function writeGirasListFilters(
  userId,
  types,
  statuses,
  ensambleId = null,
) {
  const key = girasListFiltersKey(userId);
  if (!key) return;
  const eid =
    ensambleId == null || ensambleId === "" ? null : Number(ensambleId);
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        types: [...types],
        statuses: [...statuses],
        ensambleId: Number.isFinite(eid) ? eid : null,
      }),
    );
  } catch {
    /* el filtro sigue en memoria aunque el navegador rechace el guardado */
  }
}

/** Clave estable de zona: sin tildes, mayúsculas ni espacios de más. */
export function zonaFilterKey(zona) {
  return String(zona ?? "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

// ── Estado de los filtros ────────────────────────────────────────────────────

/**
 * Estado y acciones de los filtros del listado de programas: rango de fechas
 * (con presets), tipo, estado, ensamble convocado, zona y localidad.
 *
 * Por defecto «Comisión» solo está activo para editores; el resto lo puede
 * activar. Tipos, estados y ensamble se restauran de localStorage; fechas,
 * zona y localidad no.
 */
export function useGirasListFilters({
  userId,
  isEditor,
  isManagement,
  isPersonal,
  coordinatedEnsemblesSize = 0,
  ensemblesCatalog = [],
}) {
  // Fechas
  const today = toLocalDateString();
  const [filterDateStart, setFilterDateStart] = useState(today);
  const [filterDateEnd, setFilterDateEnd] = useState(() =>
    endOfCurrentYearLocal(),
  );
  const yearEnd = endOfCurrentYearLocal();
  const nextYearEnd = endOfNextYearLocal();
  const yearStart = `${today.slice(0, 4)}-01-01`;
  const twoMonthsAgo = format(subMonths(parseISO(today), 2), "yyyy-MM-dd");
  const isFullYearRange =
    filterDateStart === yearStart && filterDateEnd === yearEnd;
  const isTwoMonthsRange =
    filterDateStart === twoMonthsAgo && filterDateEnd === yearEnd;
  const showNextYearSuggestion = shouldSuggestExtendToNextYear(filterDateEnd);

  const applyListDatePreset = (preset) => {
    const active = preset === "year" ? isFullYearRange : isTwoMonthsRange;
    if (active) {
      setFilterDateStart(today);
      setFilterDateEnd(yearEnd);
      return;
    }
    setFilterDateStart(preset === "year" ? yearStart : twoMonthsAgo);
    setFilterDateEnd(yearEnd);
  };

  const extendRangeToNextYear = () => {
    setFilterDateEnd(nextYearEnd);
  };

  // Tipo / estado / ensamble
  const [filterType, setFilterType] = useState(() => {
    const stored = readGirasListFilters(userId);
    if (stored) return new Set(stored.types);
    return new Set(["Sinfónico", "Camerata Filarmónica", "Ensamble", "Jazz Band"]);
  });
  const [filterStatus, setFilterStatus] = useState(() => {
    const stored = readGirasListFilters(userId);
    // Cancelada nunca entra por defecto; solo si el usuario la tildó antes.
    if (stored) return new Set(stored.statuses);
    return new Set(GIRA_ESTADOS_DEFAULT_STAFF);
  });
  const [filterEnsambleId, setFilterEnsambleId] = useState(() => {
    const stored = readGirasListFilters(userId);
    return stored?.ensambleId ?? null;
  });

  /** Zonas (claves normalizadas) y localidades (ids); OR dentro, AND entre ambos. */
  const [filterZonas, setFilterZonas] = useState([]);
  const [filterLocalidades, setFilterLocalidades] = useState([]);

  // Sin preferencia guardada, el rol define el primer filtro.
  // Con preferencia, esa gana y no se vuelve a pisar al recargar.
  useEffect(() => {
    if (!userId) return;

    const stored = readGirasListFilters(userId);
    if (stored) {
      setFilterType(new Set(stored.types));
      setFilterStatus(new Set(stored.statuses));
      setFilterEnsambleId(stored.ensambleId ?? null);
      return;
    }

    const isCoord = !isEditor && coordinatedEnsemblesSize > 0;
    if (isEditor || isManagement) {
      setFilterStatus(new Set(GIRA_ESTADOS_DEFAULT_STAFF));
    } else if (isCoord || isPersonal) {
      setFilterStatus(new Set(GIRA_ESTADOS_DEFAULT_PERSONAL));
    }

    setFilterType((prev) => {
      const next = new Set(prev);
      if (isEditor) next.add("Comisión");
      else next.delete("Comisión");
      return next;
    });
  }, [userId, isEditor, isManagement, isPersonal, coordinatedEnsemblesSize]);

  const toggleFilterType = (type) =>
    setFilterType((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(type)) newSet.delete(type);
      else newSet.add(type);
      writeGirasListFilters(userId, newSet, filterStatus, filterEnsambleId);
      return newSet;
    });

  const toggleFilterStatus = (status) =>
    setFilterStatus((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(status)) newSet.delete(status);
      else newSet.add(status);
      writeGirasListFilters(userId, filterType, newSet, filterEnsambleId);
      return newSet;
    });

  // Ensamble convocado
  const ensambleFilterOptions = useMemo(() => {
    // Solo ensambles regionales: sin CF ni Jazz Band (siguen matcheando vía familia/CF).
    return filterEnsamblesForConvocatoriaView(ensemblesCatalog, "ensambles")
      .filter((e) => !isEnsamblePruebaLabel(e?.ensamble))
      .sort((a, b) =>
        String(a.ensamble || "").localeCompare(String(b.ensamble || ""), "es"),
      )
      .map((e) => ({
        id: e.id,
        label: e.ensamble,
        subLabel: e.id_familia || undefined,
      }));
  }, [ensemblesCatalog]);

  const selectedFilterEnsamble = useMemo(() => {
    if (filterEnsambleId == null) return null;
    return (
      ensemblesCatalog.find((e) => Number(e.id) === Number(filterEnsambleId)) ||
      null
    );
  }, [ensemblesCatalog, filterEnsambleId]);

  // Un ensamble guardado que ya no es elegible (CF, Jazz Band, borrado) se descarta.
  useEffect(() => {
    if (filterEnsambleId == null || ensambleFilterOptions.length === 0) return;
    const allowed = ensambleFilterOptions.some(
      (o) => Number(o.id) === Number(filterEnsambleId),
    );
    if (allowed) return;
    setFilterEnsambleId(null);
    writeGirasListFilters(userId, filterType, filterStatus, null);
  }, [filterEnsambleId, ensambleFilterOptions, userId, filterType, filterStatus]);

  const setFilterEnsambleAndPersist = (ensambleId) => {
    const eid =
      ensambleId == null || ensambleId === "" ? null : Number(ensambleId);
    const next = Number.isFinite(eid) ? eid : null;
    setFilterEnsambleId(next);
    writeGirasListFilters(userId, filterType, filterStatus, next);
  };

  return {
    today,
    nextYearEnd,
    programTypes: GIRAS_PROGRAM_TYPES,
    // fechas
    filterDateStart,
    setFilterDateStart,
    filterDateEnd,
    setFilterDateEnd,
    isFullYearRange,
    isTwoMonthsRange,
    showNextYearSuggestion,
    applyListDatePreset,
    extendRangeToNextYear,
    // tipo / estado
    filterType,
    toggleFilterType,
    filterStatus,
    toggleFilterStatus,
    // ensamble
    filterEnsambleId,
    setFilterEnsambleId: setFilterEnsambleAndPersist,
    ensambleFilterOptions,
    selectedFilterEnsamble,
    // zona / localidad
    filterZonas,
    setFilterZonas,
    filterLocalidades,
    setFilterLocalidades,
  };
}

// ── Aplicación de los filtros ────────────────────────────────────────────────

/** Opciones de zona y localidad (con conteo) de los programas visibles. */
export function buildUbicacionFilterOptions(giras, isVisible) {
  const zonas = new Map();
  const locs = new Map();
  for (const g of giras) {
    if (!isVisible(g)) continue;
    const zKey = zonaFilterKey(g.zona);
    if (zKey) {
      const prev = zonas.get(zKey);
      if (prev) prev.count += 1;
      else
        zonas.set(zKey, { value: zKey, label: String(g.zona).trim(), count: 1 });
    }
    const seen = new Set();
    for (const row of g.giras_localidades || []) {
      const id = row.id_localidad;
      const name = row.localidades?.localidad;
      if (id == null || !name || seen.has(id)) continue;
      seen.add(id);
      const prev = locs.get(id);
      if (prev) prev.count += 1;
      else locs.set(id, { value: id, label: name, count: 1 });
    }
  }
  const byLabel = (a, b) => a.label.localeCompare(b.label, "es");
  return {
    zonaFilterOptions: [...zonas.values()].sort(byLabel),
    localidadFilterOptions: [...locs.values()].sort(byLabel),
  };
}

/**
 * Programas del listado: aplica los filtros y ordena.
 * @param {object} filters salida de `useGirasListFilters`
 * @param {{ isOrchestralDraftHidden: (g) => boolean, canSeeCanceladas: boolean }} access
 */
export function useFilteredGiras(
  giras,
  filters,
  { isOrchestralDraftHidden, canSeeCanceladas },
) {
  const {
    today,
    filterDateStart,
    filterDateEnd,
    filterType,
    filterStatus,
    filterZonas,
    filterLocalidades,
    selectedFilterEnsamble,
  } = filters;

  const isVisible = useCallback(
    (g) =>
      !isOrchestralDraftHidden(g) && !(isGiraCancelada(g) && !canSeeCanceladas),
    [isOrchestralDraftHidden, canSeeCanceladas],
  );

  const { zonaFilterOptions, localidadFilterOptions } = useMemo(
    () => buildUbicacionFilterOptions(giras, isVisible),
    [giras, isVisible],
  );

  const filteredGiras = useMemo(() => {
    const zonaSet = new Set(filterZonas);
    const locSet = new Set(filterLocalidades.map(String));
    return giras
      .filter((g) => {
        if (filterType.size > 0 && !filterType.has(g.tipo)) return false;
        if (zonaSet.size > 0 && !zonaSet.has(zonaFilterKey(g.zona))) {
          return false;
        }
        if (
          locSet.size > 0 &&
          !(g.giras_localidades || []).some((row) =>
            locSet.has(String(row.id_localidad)),
          )
        ) {
          return false;
        }
        if (
          !programOverlapsDateRange(g, filterDateStart, filterDateEnd, today)
        ) {
          return false;
        }
        const estadoGira = normalizeGiraEstado(g.estado);
        if (isGiraCancelada(estadoGira) && !canSeeCanceladas) return false;
        if (filterStatus.size > 0 && !filterStatus.has(estadoGira)) return false;
        if (isOrchestralDraftHidden(g)) return false;
        if (selectedFilterEnsamble) {
          const cls = classifyProgramaEnsambleConvocatoria(
            g,
            selectedFilterEnsamble,
          );
          if (cls.status !== "convocado") return false;
        }
        return true;
      })
      .sort((a, b) => compareProgramsForList(a, b, today));
  }, [
    giras,
    today,
    filterType,
    filterDateStart,
    filterDateEnd,
    filterStatus,
    filterZonas,
    filterLocalidades,
    selectedFilterEnsamble,
    isOrchestralDraftHidden,
    canSeeCanceladas,
  ]);

  return { filteredGiras, zonaFilterOptions, localidadFilterOptions };
}
