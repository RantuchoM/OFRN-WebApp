import { useEffect, useMemo, useRef, useState } from "react";
import { fetchCicloNmaByObraIds } from "../services/cicloCamaraNmaService";

/**
 * Mapa id_obra → { instituciones, organicos } para las obras del catálogo NMA entre `obraIds`.
 * Una sola consulta en lote por cambio de página/lista (sin N+1); solo pide los ids que faltan.
 */
export function useCicloNmaObraMap(supabase, obraIds) {
  const [map, setMap] = useState(() => new Map());
  const requestedRef = useRef(new Set());

  const key = useMemo(() => {
    const ids = [
      ...new Set(
        (obraIds || [])
          .map((id) => Number(id))
          .filter((id) => Number.isFinite(id) && id > 0),
      ),
    ];
    ids.sort((a, b) => a - b);
    return ids.join(",");
  }, [obraIds]);

  useEffect(() => {
    if (!supabase || !key) return undefined;
    const missing = key
      .split(",")
      .map(Number)
      .filter((id) => !requestedRef.current.has(id));
    if (missing.length === 0) return undefined;
    missing.forEach((id) => requestedRef.current.add(id));
    let cancelled = false;
    fetchCicloNmaByObraIds(supabase, missing)
      .then((found) => {
        if (cancelled || found.size === 0) return;
        setMap((prev) => {
          const next = new Map(prev);
          for (const [id, value] of found) next.set(id, value);
          return next;
        });
      })
      .catch((err) => {
        missing.forEach((id) => requestedRef.current.delete(id));
        console.warn("useCicloNmaObraMap:", err);
      });
    return () => {
      cancelled = true;
    };
  }, [supabase, key]);

  return map;
}

export default useCicloNmaObraMap;
