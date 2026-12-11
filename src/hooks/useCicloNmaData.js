import { useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchCicloNmaCatalogo,
  fetchCicloNmaOcupacion,
  fetchCicloNmaProgramasPorEnsamble,
  groupCicloNmaCatalogo,
  ocupacionByObra,
} from "../services/cicloCamaraNmaService";

export const CICLO_NMA_QUERY_KEY = ["cicloCamaraNma"];
const EMPTY_MAP = new Map();

/**
 * Catálogo NMA + ocupación (quién eligió qué) + programas Ciclo II por ensamble.
 * La ocupación se refresca cada 30 s para ver cuando otro ensamble llena un cupo.
 */
export function useCicloNmaData(supabase, ensembleIds = []) {
  const queryClient = useQueryClient();
  const idsKey = useMemo(
    () =>
      [...new Set((ensembleIds || []).map(Number).filter(Number.isFinite))]
        .sort((a, b) => a - b)
        .join(","),
    [ensembleIds],
  );

  const catalogoQ = useQuery({
    queryKey: [...CICLO_NMA_QUERY_KEY, "catalogo"],
    queryFn: () => fetchCicloNmaCatalogo(supabase),
    enabled: !!supabase,
    staleTime: 5 * 60 * 1000,
  });

  const ocupacionQ = useQuery({
    queryKey: [...CICLO_NMA_QUERY_KEY, "ocupacion"],
    queryFn: () => fetchCicloNmaOcupacion(supabase),
    enabled: !!supabase,
    staleTime: 5 * 1000,
    refetchInterval: 30 * 1000,
  });

  const programasQ = useQuery({
    queryKey: [...CICLO_NMA_QUERY_KEY, "programas", idsKey],
    queryFn: () =>
      fetchCicloNmaProgramasPorEnsamble(
        supabase,
        idsKey ? idsKey.split(",").map(Number) : [],
      ),
    enabled: !!supabase && !!idsKey,
    staleTime: 10 * 60 * 1000,
  });

  const catalogo = useMemo(
    () => groupCicloNmaCatalogo(catalogoQ.data || []),
    [catalogoQ.data],
  );
  const ocupacionPorObra = useMemo(
    () => ocupacionByObra(ocupacionQ.data || []),
    [ocupacionQ.data],
  );

  const refreshOcupacion = useCallback(
    () =>
      queryClient.invalidateQueries({
        queryKey: [...CICLO_NMA_QUERY_KEY, "ocupacion"],
      }),
    [queryClient],
  );

  return {
    catalogo,
    ocupacionRows: ocupacionQ.data || [],
    ocupacionPorObra,
    programasPorEnsamble: programasQ.data || EMPTY_MAP,
    isLoading: catalogoQ.isLoading || ocupacionQ.isLoading,
    isLoadingProgramas: programasQ.isLoading,
    error: catalogoQ.error || ocupacionQ.error || programasQ.error || null,
    refreshOcupacion,
  };
}

export default useCicloNmaData;
