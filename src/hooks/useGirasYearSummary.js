import { useQuery } from "@tanstack/react-query";
import { membershipActiveOnProgramDate } from "../utils/ensembleMembership";
import {
  applyConcertDateOverlapFilter,
  applyProgramOverlapDateFilter,
  compareProgramsForList,
  mergeProgramsById,
  programOverlapsDateRange,
  toLocalDateString,
} from "../utils/giraDateRange";
import { resolveLocalidadEfectivaViaticos } from "../utils/integranteDomicilioViaticos";
import {
  countConvokedEnsayos,
  countGirasLocalesPersonales,
  countProgramsByTypeSplit,
  currentYearBounds,
  isProgramBorrador,
  yearBounds,
} from "../utils/girasYearSummary";
import { fetchVisibleProgramIds } from "./useGirasList";

const GIRAS_YEAR_SELECT = `
  id, nombre_gira, nomenclador, fecha_desde, fecha_hasta, tipo, estado,
  giras_fuentes(*),
  giras_integrantes(id_integrante, estado, abona_reemplazo, abona_licencia, es_cobertura, cobertura_id_integrante, cobertura_nombre),
  giras_localidades ( id_localidad, localidades ( id, localidad ) ),
  eventos(id, fecha, id_tipo_evento)
`;

const ENSAYO_EVENT_SELECT = `
  id, fecha, id_tipo_evento, id_gira, tecnica, is_deleted,
  eventos_ensambles ( id_ensamble )
`;

async function fetchProgramsByProgramDates(supabase, desde, hasta) {
  let query = supabase.from("programas").select(GIRAS_YEAR_SELECT);
  query = applyProgramOverlapDateFilter(query, desde, hasta);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

async function fetchProgramIdsWithConcertsInRange(supabase, desde, hasta) {
  let query = supabase.from("programas").select("id, eventos!inner(id)");
  query = applyConcertDateOverlapFilter(query, desde, hasta);
  const { data, error } = await query;
  if (error) throw error;
  return [...new Set((data || []).map((p) => p.id).filter((id) => id != null))];
}

async function fetchProgramsByIds(supabase, ids) {
  if (!ids?.length) return [];
  const { data, error } = await supabase
    .from("programas")
    .select(GIRAS_YEAR_SELECT)
    .in("id", ids);
  if (error) throw error;
  return data || [];
}

function isIntegranteUser(user, isGuest, isDifusion) {
  if (isGuest || isDifusion || user?.id === "guest-general") return false;
  return Number.isFinite(Number(user?.id));
}

async function fetchYearProgramsForUser(
  supabase,
  {
    user,
    isGuest,
    isDifusion,
    allPrograms,
    desde,
    hasta,
  },
) {
  const applyPersonalFilter =
    !allPrograms && isIntegranteUser(user, isGuest, isDifusion);

  const listReferenceDate = toLocalDateString();

  if (applyPersonalFilter) {
    const ids = await fetchVisibleProgramIds(supabase, {
      integranteId: user.id,
      filterDateStart: desde,
      filterDateEnd: hasta,
      coordinatedEnsembleIds: [],
      incluirAusenteConAbono: true,
    });
    if (!ids.length) return [];
    const programs = await fetchProgramsByIds(supabase, ids);
    const uid = Number(user.id);
    const result = programs.filter((g) => {
      if (!programOverlapsDateRange(g, desde, hasta, listReferenceDate)) {
        return false;
      }
      // Cobertura (C verde): viaja pero no suma en el resumen personal.
      const ov = (g.giras_integrantes || []).find(
        (gi) => Number(gi.id_integrante) === uid,
      );
      if (ov?.es_cobertura) return false;
      return true;
    });
    result.sort((a, b) => compareProgramsForList(a, b, listReferenceDate));
    return result;
  }

  const [byProgramDates, concertProgramIds] = await Promise.all([
    fetchProgramsByProgramDates(supabase, desde, hasta),
    fetchProgramIdsWithConcertsInRange(supabase, desde, hasta),
  ]);

  const programIdsFromDates = new Set(byProgramDates.map((p) => p.id));
  const extraIds = concertProgramIds.filter((id) => !programIdsFromDates.has(id));
  const extraByConcerts = await fetchProgramsByIds(supabase, extraIds);

  let merged = mergeProgramsById([byProgramDates, extraByConcerts]);

  let result = merged.filter((g) =>
    programOverlapsDateRange(g, desde, hasta, listReferenceDate),
  );
  result.sort((a, b) => compareProgramsForList(a, b, listReferenceDate));

  return result;
}

async function fetchIntegranteHomeLocalidad(supabase, integranteId) {
  const uid = Number(integranteId);
  if (!Number.isFinite(uid)) return null;
  const { data, error } = await supabase
    .from("integrantes")
    .select(
      `id, id_localidad, id_loc_viaticos,
       residencia:localidades!id_localidad(id, localidad, id_region),
       viaticos:localidades!id_loc_viaticos(id, localidad, id_region)`,
    )
    .eq("id", uid)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return resolveLocalidadEfectivaViaticos(data);
}

/**
 * Programas del universo personal (ensamble / familia / individual),
 * aunque el resumen de chips muestre todos (editor/admin).
 */
async function fetchPersonalProgramsForLocales(
  supabase,
  { user, isGuest, isDifusion, desde, hasta },
) {
  if (!isIntegranteUser(user, isGuest, isDifusion)) return [];
  return fetchYearProgramsForUser(supabase, {
    user,
    isGuest,
    isDifusion,
    allPrograms: false,
    desde,
    hasta,
  });
}

async function fetchYearEnsayosConvocados(supabase, integranteId, desde, hasta) {
  const uid = Number(integranteId);
  if (!Number.isFinite(uid)) {
    return { ensayosConvocados: 0, ensayosBorrador: 0 };
  }

  const { data: memberships, error: memErr } = await supabase
    .from("integrantes_ensambles")
    .select("id_integrante, id_ensamble, fecha_desde, fecha_hasta")
    .eq("id_integrante", uid);
  if (memErr) throw memErr;

  const activeEnsembleIds = [
    ...new Set(
      (memberships || [])
        .filter((m) => membershipActiveOnProgramDate(m, hasta))
        .map((m) => Number(m.id_ensamble))
        .filter(Number.isFinite),
    ),
  ];

  let eventIds = [];
  if (activeEnsembleIds.length > 0) {
    const { data: eeRows, error: eeErr } = await supabase
      .from("eventos_ensambles")
      .select("id_evento")
      .in("id_ensamble", activeEnsembleIds);
    if (eeErr) throw eeErr;
    eventIds = [
      ...new Set((eeRows || []).map((r) => r.id_evento).filter(Boolean)),
    ];
  }

  const { data: customRows, error: customErr } = await supabase
    .from("eventos_asistencia_custom")
    .select("id_evento, tipo")
    .eq("id_integrante", uid);
  if (customErr) throw customErr;

  const invitedEventIds = (customRows || [])
    .filter((r) => r.tipo === "invitado" || r.tipo === "adicional")
    .map((r) => r.id_evento)
    .filter(Boolean);

  const allEventIds = [...new Set([...eventIds, ...invitedEventIds])];
  if (!allEventIds.length) {
    return { ensayosConvocados: 0, ensayosBorrador: 0 };
  }

  const { data: events, error: evErr } = await supabase
    .from("eventos")
    .select(ENSAYO_EVENT_SELECT)
    .in("id", allEventIds)
    .eq("id_tipo_evento", 13)
    .eq("is_deleted", false)
    .eq("tecnica", false)
    .gte("fecha", desde)
    .lte("fecha", hasta);
  if (evErr) throw evErr;

  const eventList = events || [];
  const giraIds = [
    ...new Set(
      eventList.map((e) => e.id_gira).filter((id) => id != null),
    ),
  ];
  let draftGiraIds = new Set();
  if (giraIds.length > 0) {
    const { data: programRows, error: progErr } = await supabase
      .from("programas")
      .select("id, estado")
      .in("id", giraIds);
    if (progErr) throw progErr;
    draftGiraIds = new Set(
      (programRows || []).filter(isProgramBorrador).map((p) => p.id),
    );
  }

  const split = countConvokedEnsayos(
    eventList,
    uid,
    memberships || [],
    customRows || [],
    draftGiraIds,
  );

  return {
    ensayosConvocados: split.count,
    ensayosBorrador: split.draftCount,
  };
}

export function girasYearSummaryQueryKey({
  userId,
  isGuest,
  isDifusion,
  year,
  allPrograms,
}) {
  return [
    "giras-year-summary",
    userId,
    isGuest,
    isDifusion,
    year,
    allPrograms ? "all" : "personal",
  ];
}

export function useGirasYearSummary(
  supabase,
  {
    user,
    isGuest,
    isDifusion,
    allPrograms = false,
    enabled = true,
    year: yearOpt,
  } = {},
) {
  const bounds =
    yearOpt != null && Number.isFinite(Number(yearOpt))
      ? yearBounds(yearOpt)
      : currentYearBounds();
  const { year, desde, hasta } = bounds;

  const query = useQuery({
    queryKey: girasYearSummaryQueryKey({
      userId: user?.id,
      isGuest,
      isDifusion,
      year,
      allPrograms,
    }),
    enabled: Boolean(enabled && user),
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      if (isGuest) {
        return {
          year,
          programCounts: {},
          draftProgramCounts: {},
          ensayosConvocados: null,
          ensayosBorrador: null,
          girasLocales: null,
          girasLocalesByTipo: null,
          homeLocalidadLabel: null,
          totalPrograms: 0,
        };
      }

      const programs = await fetchYearProgramsForUser(supabase, {
        user,
        isGuest,
        isDifusion,
        allPrograms,
        desde,
        hasta,
      });

      const { counts: programCounts, draftCounts: draftProgramCounts } =
        countProgramsByTypeSplit(programs, { desde, hasta });

      let ensayosConvocados = null;
      let ensayosBorrador = null;
      let girasLocales = null;
      let girasLocalesByTipo = null;
      let homeLocalidadLabel = null;

      if (!isGuest && Number.isFinite(Number(user?.id))) {
        const [ensayoData, homeLoc, personalPrograms] = await Promise.all([
          fetchYearEnsayosConvocados(supabase, user.id, desde, hasta),
          fetchIntegranteHomeLocalidad(supabase, user.id),
          allPrograms
            ? fetchPersonalProgramsForLocales(supabase, {
                user,
                isGuest,
                isDifusion,
                desde,
                hasta,
              })
            : Promise.resolve(programs),
        ]);
        ensayosConvocados = ensayoData.ensayosConvocados;
        ensayosBorrador = ensayoData.ensayosBorrador;
        homeLocalidadLabel = homeLoc?.nombre || null;
        const locales = countGirasLocalesPersonales(
          personalPrograms,
          homeLoc?.id,
          { desde, hasta },
        );
        girasLocales = locales.total;
        girasLocalesByTipo = locales.byTipo;
      }

      return {
        year,
        programCounts,
        draftProgramCounts,
        ensayosConvocados,
        ensayosBorrador,
        girasLocales,
        girasLocalesByTipo,
        homeLocalidadLabel,
        totalPrograms: Object.values(programCounts).reduce((a, b) => a + b, 0),
      };
    },
  });

  return {
    year,
    programCounts: query.data?.programCounts ?? {},
    draftProgramCounts: query.data?.draftProgramCounts ?? {},
    ensayosConvocados: query.data?.ensayosConvocados ?? null,
    ensayosBorrador: query.data?.ensayosBorrador ?? 0,
    girasLocales: query.data?.girasLocales ?? null,
    girasLocalesByTipo: query.data?.girasLocalesByTipo ?? null,
    homeLocalidadLabel: query.data?.homeLocalidadLabel ?? null,
    totalPrograms: query.data?.totalPrograms ?? 0,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
  };
}
