import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../services/supabase";
import { createZona, fetchZonas } from "../services/zonasService";

export const ZONAS_QUERY_KEY = ["zonas"];

/** Catálogo de zonas (tabla `zonas`) con alta rápida. */
export function useZonas() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ZONAS_QUERY_KEY,
    queryFn: () => fetchZonas(supabase),
    staleTime: 5 * 60 * 1000,
  });

  const create = useCallback(
    async (nombre) => {
      const result = await createZona(supabase, nombre);
      await queryClient.invalidateQueries({ queryKey: ZONAS_QUERY_KEY });
      return result;
    },
    [queryClient],
  );

  return {
    zonas: query.data || [],
    isLoading: query.isLoading,
    createZona: create,
  };
}
