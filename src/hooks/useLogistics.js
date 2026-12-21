import { useState, useEffect, useCallback, useMemo } from "react";
import { useGiraRoster } from "./useGiraRosterQuery";
import {
  normalize,
  getMatchStrength,
  rankMatchingLogisticsRules,
  matchesRule,
  getCategoriaLogistica,
  resolveTransportAdmissionStatus,
  resolveRuleFieldInstant,
  isActiveLogisticsEvent,
  sanitizeLogisticsRouteRules,
} from "../utils/giraUtils";
import {
  resolveLocalidadEfectivaViaticos,
  resolveLocalidadResidencia,
} from "../utils/integranteDomicilioViaticos";
import { fetchGiraSegmentosBundle } from "../services/giraSegmentosService";
import {
  enrichRosterWithGrupoIds,
  fetchGiraGrupos,
} from "../services/giraGruposService";
import { mealSlotToInstant, resolvePersonIsLocal } from "../utils/giraTramos";
import {
  canonicalizeMealSlotService,
  resolveRuleMealSlot,
} from "../utils/mealLogistics";

/** Stable empty — `summary || []` as a new `[]` each render breaks roster-dependent effects. */
const EMPTY_SUMMARY = Object.freeze([]);

// --- 1. RE-EXPORTS PARA COMPATIBILIDAD ---
/** Incluye categoría EXTERNOS (ver `getCategoriaLogistica` en `giraUtils.js`). */
export {
  normalize,
  getMatchStrength,
  getRuleCategoryTiebreak,
  compareLogisticsRulePrecedence,
  rankMatchingLogisticsRules,
  pickWinningLogisticsRule,
  resolveLogisticsRuleCharacteristic,
  matchesRule,
  getCategoriaLogistica,
  ROLES_CATEGORIA_LOGISTICA_PRODUCCION,
  LOGISTICS_MATCH_STRENGTH,
  resolveTransportAdmissionStatus,
  isPersonAdmittedToTransport,
  isPersonVetoedFromTransport,
  isAdmissionExclusionRule,
  getExclusionAdmissionRulesForPerson,
  isActiveLogisticsEvent,
  sanitizeLogisticsRouteRules,
} from "../utils/giraUtils";

export const getPriorityValue = (scope) => {
  const s = normalize(scope);
  if (s === "persona" || s === "p") return 5;
  if (s === "ensamble" || s === "e") return 4;
  if (s === "categoria" || s === "instrumento" || s === "grupo") return 3;
  if (s === "localidad" || s === "l") return 2;
  return 1;
};

// --- 2. CALCULADOR CORE (Integración Quirúrgica) ---

export const calculateLogisticsSummary = (
  roster,
  logisticsRules = [],
  admissionRules = [],
  routeRules = [],
  transportesFisicos = [],
  allRooms = [],
  allLocalities = [],
  allEvents = [],
  segments = [],
) => {
  if (!roster || roster.length === 0) return [];
  const transportMap = Object.fromEntries(
    (transportesFisicos || []).map((t) => [t.id, t]),
  );

  // --- HELPERS INTERNOS ---
  const getSourceCode = (r) => {
    const s = normalize(r.alcance);
    if (s === "persona") return "P";
    if (s === "grupo") return "U"; // grupo de convocatoria (giras_grupos)
    if (s === "ensamble") return "E";
    if (s === "categoria" || s === "instrumento") return "C";
    if (s === "localidad") return "L";
    if (s === "region") return "R";
    if ((r.target_ensambles || []).length > 0) return "E";
    if ((r.target_categories || []).length > 0) return "C";
    if ((r.target_localities || []).length > 0) return "L";
    if ((r.target_regions || []).length > 0) return "R";
    // target_ids legacy = persona (no Grupo/Categoria)
    if ((r.target_ids || []).length > 0) return "P";
    return "G";
  };

  const enrichEvent = (evt) => {
    if (!evt) return null;
    return {
      ...evt,
      date: evt.fecha,
      time: evt.hora_inicio || evt.hora,
      hora: evt.hora_inicio || evt.hora,
      nombre_localidad: evt?.locaciones?.localidades?.localidad || null,
    };
  };

  return roster.map((person) => {
    const pId = person.id || person.id_integrante;
    const habitacion =
      allRooms?.find(
        (room) =>
          (room.id_integrantes_asignados || []).some(
            (id) => String(id) === String(pId),
          ) ||
          (Array.isArray(room.asignaciones_config) &&
            room.asignaciones_config.some(
              (c) => c?.id != null && String(c.id) === String(pId),
            )),
      ) || null;

    const cunaCfg = Array.isArray(habitacion?.asignaciones_config)
      ? habitacion.asignaciones_config.find(
          (c) => c?.id != null && String(c.id) === String(pId),
        )
      : null;
    const en_cuna = cunaCfg?.ocupa_cama === false;

    let log = {
      checkin: {},
      checkout: {},
      checkin_early: {},
      checkout_late: {},
      comida_inicio: {},
      comida_fin: {},
      prov_des: "-",
      prov_alm: "-",
      prov_mer: "-",
      prov_cen: "-",
      transports: [],
      transports_src: "-",
    };

    // --- BLOQUE A: RESOLUCIÓN DE HITOS (por campo, localía al instante del hito) ---

    const resolve = (key, legacyDate, legacyTime, svcField, r, strength) => {
      const src = getSourceCode(r);
      if (key === "comida_inicio" || key === "comida_fin") {
        const slot = resolveRuleMealSlot(
          r,
          key === "comida_fin" ? "fin" : "inicio",
        );
        if (!slot?.fecha) return;
        const svc =
          slot.servicio ||
          canonicalizeMealSlotService(r[svcField]) ||
          (key === "comida_fin" ? "Cena" : "Desayuno");
        const instant = mealSlotToInstant(slot.fecha, svc);
        log[key] = {
          date: slot.fecha,
          time: instant.hora,
          hora: instant.hora,
          isLinked: false,
          isSlot: true,
          src,
          ruleId: r.id,
          field: key,
          svc,
          descripcion: svc,
          strength,
        };
        return;
      }

      const eventId = r[`id_evento_${key}`];
      const linkedEvent = eventId
        ? allEvents.find((e) => String(e.id) === String(eventId))
        : null;

      if (linkedEvent) {
        log[key] = {
          ...enrichEvent(linkedEvent),
          id_evento: linkedEvent.id,
          isLinked: true,
          src,
          ruleId: r.id,
          field: `id_evento_${key}`,
          svc: svcField ? r[svcField] : null,
          strength,
        };
      } else if (r[legacyDate]) {
        log[key] = {
          date: r[legacyDate],
          time: r[legacyTime],
          isLinked: false,
          src,
          ruleId: r.id,
          svc: svcField ? r[svcField] : null,
          descripcion: r[svcField] || "Manual",
          strength,
        };
      }
    };

    const applyFieldRules = (field, legacyDate, legacyTime, svcField) => {
      const rulesWithStrength = rankMatchingLogisticsRules(
        person,
        logisticsRules,
        allLocalities,
        (r) => ({
          segments,
          instant: resolveRuleFieldInstant(r, field, allEvents),
          field,
        }),
      );

      rulesWithStrength.forEach(({ rule: r, strength }) => {
        resolve(field, legacyDate, legacyTime, svcField, r, strength);
      });
    };

    applyFieldRules("checkin", "fecha_checkin", "hora_checkin", "Check-In");
    applyFieldRules("checkout", "fecha_checkout", "hora_checkout", "Check-Out");
    applyFieldRules("checkin_early", null, null, "Early check-in");
    applyFieldRules("checkout_late", null, null, "Late check-out");
    applyFieldRules(
      "comida_inicio",
      "comida_inicio_fecha",
      "comida_inicio_servicio",
      "comida_inicio_servicio",
    );
    applyFieldRules(
      "comida_fin",
      "comida_fin_fecha",
      "comida_fin_servicio",
      "comida_fin_servicio",
    );

    const provRulesWithStrength = rankMatchingLogisticsRules(
      person,
      logisticsRules,
      allLocalities,
      (r) => ({
        segments,
        instant:
          resolveRuleFieldInstant(r, "checkin", allEvents) ||
          resolveRuleFieldInstant(r, "checkout", allEvents),
      }),
    );

    provRulesWithStrength.forEach(({ rule: r }) => {
      if (r.prov_desayuno && r.prov_desayuno !== "-")
        log.prov_des = r.prov_desayuno;
      if (r.prov_almuerzo && r.prov_almuerzo !== "-")
        log.prov_alm = r.prov_almuerzo;
      if (r.prov_merienda && r.prov_merienda !== "-")
        log.prov_mer = r.prov_merienda;
      if (r.prov_cena && r.prov_cena !== "-") log.prov_cen = r.prov_cena;
    });

    // --- BLOQUE B: TRANSPORTE (con prioridad de reglas personales) ---
    const internalTids = new Set(
      (transportesFisicos || [])
        .filter(
          (t) =>
            String(t.categoria_logistica || "PASAJEROS").toUpperCase() ===
            "INTERNO",
        )
        .map((t) => Number(t.id))
        .filter((id) => !Number.isNaN(id)),
    );
    const allowedTids = new Set();
    const transportIdsForAdmission = new Set([
      ...internalTids,
      ...(admissionRules || [])
        .map((r) => Number(r.id_transporte_fisico))
        .filter((id) => !Number.isNaN(id)),
    ]);

    transportIdsForAdmission.forEach((tid) => {
      const status = resolveTransportAdmissionStatus(
        person,
        tid,
        admissionRules,
        allLocalities,
        { isInternalTransport: internalTids.has(tid) },
      );
      if (status === "admitted") allowedTids.add(tid);
    });

    // Reglas de trayecto único:
    // si un integrante tiene reglas de alcance Persona/Integrante para subida/bajada,
    // esas deben anular reglas de Localidad para ese mismo trayecto.
    allowedTids.forEach((tid) => {
      const myRoutes = (routeRules || []).filter(
        (r) =>
          String(r.id_transporte_fisico) === String(tid) &&
          matchesRule(r, person, allLocalities),
      );

      // Usar id_evento_* como fuente de verdad; el embed PostgREST puede
      // faltar. Soft-deleted nunca cuenta como parada (fecha de viáticos).
      const resolveRouteEvent = (joined, rawId) => {
        let evt = null;
        if (joined?.id != null) evt = joined;
        else if (rawId != null && rawId !== "") {
          evt =
            (allEvents || []).find((e) => String(e.id) === String(rawId)) ||
            null;
        }
        return isActiveLogisticsEvent(evt) ? evt : null;
      };

      // Importante: la existencia de reglas "Persona" se evalúa
      // por transporte, no de forma global. Así evitamos que una
      // excepción en otro bus anule reglas de localidad aquí.
      // Solo cuenta si el evento de subida/bajada sigue activo.
      const hasPersonalSubida = myRoutes.some(
        (r) =>
          ["persona", "integrante"].includes(normalize(r.alcance)) &&
          Boolean(resolveRouteEvent(r.evento_subida, r.id_evento_subida)),
      );
      const hasPersonalBajada = myRoutes.some(
        (r) =>
          ["persona", "integrante"].includes(normalize(r.alcance)) &&
          Boolean(resolveRouteEvent(r.evento_bajada, r.id_evento_bajada)),
      );
      let sub = {
          prio: -1,
          data: null,
          scope: null,
          rawId: null,
          es_chofer: false,
        },
        baj = { prio: -1, data: null, scope: null, rawId: null };
      let maxPrio = 0;

      /** Fecha-hora del extremo de ruta (para empate de prioridad). */
      const routeEventDateTime = (evt) => {
        if (!evt?.fecha) return null;
        const dt = new Date(
          `${evt.fecha}T${evt.hora_inicio || evt.hora || "00:00"}`,
        );
        return Number.isNaN(dt.getTime()) ? null : dt;
      };

      /**
       * Colapso por persona×unidad: mayor fuerza gana; a igual fuerza,
       * subida = evento más temprano, bajada = más tardío (primera ↑ / última ↓).
       * Evita que hops multi-leg posteriores (p. ej. 21/09) pisen la ↑ del 13/09
       * con `p >=` last-wins — eso corrían mal los viáticos.
       */
      const shouldTakeRouteEndpoint = (
        prio,
        existing,
        candidateEvt,
        preferEarliest,
      ) => {
        if (prio > existing.prio) return true;
        if (prio < existing.prio) return false;
        const candDt = routeEventDateTime(candidateEvt);
        const existDt = routeEventDateTime(existing.data);
        if (!candDt) return !existing.data;
        if (!existDt) return true;
        return preferEarliest ? candDt < existDt : candDt > existDt;
      };

      myRoutes.forEach((r) => {
        const scope = normalize(r.alcance);
        const p = getMatchStrength(r, person, allLocalities);
        if (p > maxPrio) maxPrio = p;

        const allowSubida =
          !hasPersonalSubida || ["persona", "integrante"].includes(scope);
        const allowBajada =
          !hasPersonalBajada || ["persona", "integrante"].includes(scope);

        if (r.id_evento_subida && allowSubida) {
          const data = resolveRouteEvent(r.evento_subida, r.id_evento_subida);
          if (data && shouldTakeRouteEndpoint(p, sub, data, true)) {
            sub = {
              prio: p,
              data,
              scope,
              rawId: data.id,
              es_chofer: Boolean(r.es_chofer),
            };
          }
        }
        if (r.id_evento_bajada && allowBajada) {
          const data = resolveRouteEvent(r.evento_bajada, r.id_evento_bajada);
          if (data && shouldTakeRouteEndpoint(p, baj, data, false)) {
            baj = {
              prio: p,
              data,
              scope,
              rawId: data.id,
            };
          }
        }
      });

      log.transports.push({
        id: Number(tid),
        categoria_logistica:
          String(transportMap[tid]?.categoria_logistica || "PASAJEROS").toUpperCase(),
        nombre: transportMap[tid]?.transportes?.nombre || "Bus",
        nombreVehiculo: transportMap[tid]?.transportes?.nombre || "",
        id_transporte: transportMap[tid]?.id_transporte ?? null,
        detalle: transportMap[tid]?.detalle || "",
        patente:
          transportMap[tid]?.transportes?.patente ||
          transportMap[tid]?.patente ||
          "",
        es_oficial: transportMap[tid]?.transportes?.es_oficial === true,
        icon: transportMap[tid]?.transportes?.icon || "",
        km_internos: Number(transportMap[tid]?.km_internos) || 0,
        km_por_unidad:
          transportMap[tid]?.km_por_unidad == null
            ? null
            : Number(transportMap[tid].km_por_unidad),
        km_por_unidad_catalogo:
          transportMap[tid]?.transportes?.km_por_unidad == null
            ? null
            : Number(transportMap[tid].transportes.km_por_unidad),
        tipo_combustible: transportMap[tid]?.transportes?.tipo_combustible || null,
        vehicleDocumentation: transportMap[tid]?.transportes?.documentacion || "",
        id_chofer: transportMap[tid]?.id_chofer || null,
        chofer: transportMap[tid]?.chofer || null,
        subidaId: sub.data?.id ?? null,
        bajadaId: baj.data?.id ?? null,
        subidaData: enrichEvent(sub.data),
        bajadaData: enrichEvent(baj.data),
        subidaScope: sub.scope,
        bajadaScope: baj.scope,
        es_chofer: Boolean(sub.es_chofer),
        priority: maxPrio,
      });
    });

    return {
      ...person,
      habitacion,
      en_cuna,
      ...(cunaCfg ? { ocupa_cama: cunaCfg.ocupa_cama !== false } : {}),
      ...log,
      logistics: log,
    };
  });
};
// --- 3. HOOK useLogistics PRINCIPAL ---

export function useLogistics(supabase, gira, trigger = 0) {
  const {
    roster: baseRoster,
    loading: rosterLoading,
    refreshRoster,
  } = useGiraRoster(supabase, gira);
  const [db, setDb] = useState({
    log: [],
    adm: [],
    route: [],
    trans: [],
    locs: [],
    regs: [],
    sedes: [],
    events: [],
    segments: [],
    cortesCount: 0,
    giraGrupos: [],
  });
  const [loading, setLoading] = useState(true);
  const giraId = gira?.id;

  const fetchAll = useCallback(async () => {
    if (!giraId) return;
    setLoading(true);
    try {
      const [l, a, r, t, locs, regs, sedes, vDet, dCfg, evs, roomsData, segmentBundle, gruposPack] =
        await Promise.all([
          supabase
            .from("giras_logistica_reglas")
            .select("*")
            .eq("id_gira", giraId),
          supabase
            .from("giras_logistica_admision")
            .select("*")
            .eq("id_gira", giraId),
          supabase
            .from("giras_logistica_rutas")
            .select(
              `*, evento_subida:id_evento_subida(*, locaciones(*, localidades(*))), evento_bajada:id_evento_bajada(*, locaciones(*, localidades(*)))`,
            )
            .eq("id_gira", giraId),
          supabase
            .from("giras_transportes")
            .select(
              "*, transportes(nombre, patente, icon, documentacion, es_oficial, km_por_unidad, tipo_combustible), chofer:integrantes!giras_transportes_id_chofer_fkey(id, nombre, apellido, dni, link_carnet, link_dni_img)",
            )
            .eq("id_gira", giraId),
          supabase.from("localidades").select("id, localidad, id_region"),
          supabase.from("regiones").select("id, region"),
          supabase
            .from("giras_localidades")
            .select("id_localidad")
            .eq("id_gira", giraId),
          supabase
            .from("giras_viaticos_detalle")
            .select("id_integrante")
            .eq("id_gira", giraId)
            .not("fecha_ultima_exportacion", "is", null),
          supabase
            .from("giras_destaques_config")
            .select("id_localidad")
            .eq("id_gira", giraId)
            .not("fecha_ultima_exportacion", "is", null),
      supabase
        .from("eventos")
        .select(
          `*, locaciones(*, localidades(*)), tipos_evento(id, nombre, color, id_categoria)`,
        )
        .eq("id_gira", giraId)
        .eq("is_deleted", false),
          supabase
            .from("programas_hospedajes")
            .select("id")
            .eq("id_programa", giraId),
          fetchGiraSegmentosBundle(supabase, giraId, gira).catch(() => ({
            segments: [],
            cortesCount: 0,
          })),
          fetchGiraGrupos(supabase, giraId).catch(() => ({
            grupos: [],
            error: null,
          })),
        ]);

      // Soft-deleted no alimentan paradas ni fechas de viáticos (embed PostgREST
      // sí los trae; allEvents ya filtra is_deleted=false).
      const routeSanitized = sanitizeLogisticsRouteRules(r.data || []);

      // 1. Cálculo de destinos para giraStatsCalculator
      const destinations = new Set();
      routeSanitized.forEach((route) => {
        if (route.evento_subida?.locaciones?.id_localidad)
          destinations.add(Number(route.evento_subida.locaciones.id_localidad));
        if (route.evento_bajada?.locaciones?.id_localidad)
          destinations.add(Number(route.evento_bajada.locaciones.id_localidad));
      });

      // 2. Carga de habitaciones para LogisticsDashboard
      let fetchedRooms = [];
      const hospIds = (roomsData.data || []).map((h) => h.id);
      if (hospIds.length > 0) {
        const { data: rData } = await supabase
          .from("hospedaje_habitaciones")
          .select("*")
          .in("id_hospedaje", hospIds);
        fetchedRooms = rData || [];
      }

      // 3. Asistencia a comidas para computeMealsRaw
      const mealEvents = (evs.data || []).filter(
        (e) => e.tipos_evento?.id_categoria === 4,
      );
      let mealResps = [];
      if (mealEvents.length > 0) {
        const { data: att } = await supabase
          .from("eventos_asistencia")
          .select("id_integrante, id_evento, estado")
          .in(
            "id_evento",
            mealEvents.map((e) => e.id),
          );
        mealResps = att || [];
      }

      const sedeIdsList = (sedes.data || []).map((s) => Number(s.id_localidad));

      setDb({
        log: l.data || [],
        adm: a.data || [],
        route: routeSanitized,
        trans: t.data || [],
        locs: locs.data || [],
        regs: regs.data || [],
        sedes: sedeIdsList,
        events: evs.data || [],
        rooms: fetchedRooms,
        viaticosMeta: {
          exportedPeopleIds: (vDet.data || []).map((x) => x.id_integrante),
          exportedLocationIds: (dCfg.data || []).map((x) => x.id_localidad),
          tourLocationIds: Array.from(destinations),
          sedeIds: sedeIdsList,
        },
        mealsMeta: { events: mealEvents, responses: mealResps },
        segments: segmentBundle?.segments ?? [],
        cortesCount: segmentBundle?.cortesCount ?? 0,
        giraGrupos: gruposPack?.grupos || [],
      });
    } catch (e) {
      console.error("useLogistics Error:", e);
    }
    setLoading(false);
  }, [supabase, giraId]);
  useEffect(() => {
    fetchAll();
  }, [fetchAll, trigger]);

  const summary = useMemo(() => {
    const rosterEnriquecido = (baseRoster || []).map((p) => {
      const integrante = p.integrantes || p.integrante || p;
      const locViaticos = resolveLocalidadEfectivaViaticos(integrante);
      const locResidencia = resolveLocalidadResidencia(integrante);

      const locId =
        locViaticos.id != null && locViaticos.id !== ""
          ? String(locViaticos.id)
          : "";
      const locObj =
        db.locs.find((l) => String(l.id) === locId) || locViaticos.objeto;

      const residenciaId =
        locResidencia.id != null && locResidencia.id !== ""
          ? String(locResidencia.id)
          : "";
      const residenciaObj =
        db.locs.find((l) => String(l.id) === residenciaId) ||
        locResidencia.objeto;

      // Local de gira: segmentos dinámicos o sedes planas (0 cortes).
      const tourLocSet = new Set(db.sedes.map(String));
      const isLocal = resolvePersonIsLocal(p, {
        segments: db.segments,
        tourLocSet,
        cortesCount: db.cortesCount,
      });

      return {
        ...p,
        id_localidad: locId,
        localidades: locObj || p.localidades || null,
        id_localidad_residencia: residenciaId,
        localidades_residencia: residenciaObj || p._loc_residencia || null,
        id_region_residencia: locResidencia.regionId,
        is_local: isLocal,
      };
    });

    // Pasamos db.rooms (antes iba []) para que se calculen las habitaciones asignadas
    const rosterWithGrupos = enrichRosterWithGrupoIds(
      rosterEnriquecido,
      db.giraGrupos,
    );
    const res = calculateLogisticsSummary(
      rosterWithGrupos,
      db.log,
      db.adm,
      db.route,
      db.trans,
      db.rooms,
      db.locs,
      db.events,
      db.segments,
    );

    if (res && Array.isArray(res)) {
      // Adjuntamos la metadata al array para los motores de Dashboard y Stats
      res.viaticosMeta = db.viaticosMeta;
      res.mealsMeta = db.mealsMeta;
      res.segments = db.segments;
      res.cortesCount = db.cortesCount;
    }
    return res;
  }, [baseRoster, db]);

  /** Refetch roster + rutas/admisión/eventos. Awaitable so UI chips wait for new rules. */
  const refresh = useCallback(async () => {
    await Promise.all([
      Promise.resolve(refreshRoster()),
      fetchAll(),
    ]);
  }, [refreshRoster, fetchAll]);

  return {
    summary: summary || EMPTY_SUMMARY,
    roster: baseRoster,
    rooms: db.rooms, // Restaurado para el Dashboard
    logisticsRules: db.log,
    admissionRules: db.adm,
    routeRules: db.route,
    transportes: db.trans,
    allLocalities: db.locs,
    allRegions: db.regs,
    allEvents: db.events,
    sedeIds: db.sedes,
    segments: db.segments,
    cortesCount: db.cortesCount,
    loading: rosterLoading || loading,
    refresh,
    helpers: { matchesRule },
  };
}
