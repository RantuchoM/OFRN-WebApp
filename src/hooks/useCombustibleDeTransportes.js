import { useEffect, useMemo, useRef, useState } from "react";
import {
  PRECIOS_REFERENCIA,
  aplicarAjustesManuales,
  paradasCombustibleDeEventos,
  perfilCombustibleDeCatalogo,
} from "../utils/combustibleRuta";
import { estimarRuta, leerLocalidadesCombustible } from "../services/combustibleRutaService";
import { supabase } from "../services/supabase";

function firmaEventos(eventos) {
  return (eventos || [])
    .filter((evt) => evt && evt.is_deleted !== true)
    .map((evt) => {
      const id = evt.locaciones?.id_localidad ?? evt.locaciones?.localidades?.id ?? "";
      return `${evt.id}:${id}:${evt.fecha || ""}:${evt.hora_inicio || evt.hora || ""}`;
    })
    .join(",");
}

/**
 * Estima una vez por vehículo (caché de rutas_distancia, si no OSRM).
 * No escribe gasto_combustible.
 */
export function useCombustibleDeTransportes(grupos) {
  const [ctx, setCtx] = useState(null);
  const [porId, setPorId] = useState({});
  const gruposRef = useRef(grupos);
  gruposRef.current = grupos;

  const firma = useMemo(
    () =>
      (grupos || [])
        .map(
          (grupo) =>
            `${grupo.id}|${grupo.nombre || ""}|${grupo.icon || ""}|${grupo.tipoCombustible || ""}|${firmaEventos(grupo.eventos)}`,
        )
        .join("||"),
    [grupos],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [precios, consumos, localidades] = await Promise.all([
          supabase
            .from("combustible_precios")
            .select("actualizado, corte, fuente, nacional, provincias, ciudades, ajustes_manuales")
            .eq("id", 1)
            .maybeSingle(),
          supabase.from("combustible_consumos").select("id, km_por_unidad"),
          leerLocalidadesCombustible(),
        ]);
        if (cancelled) return;
        const consumosMap = {};
        if (!consumos.error) {
          for (const row of consumos.data || []) {
            const n = Number(row.km_por_unidad);
            if (n > 0) consumosMap[row.id] = n;
          }
        }
        const fila = precios.error ? null : precios.data;
        setCtx({
          catalogo: aplicarAjustesManuales(fila) || PRECIOS_REFERENCIA,
          consumos: consumosMap,
          localidades,
        });
      } catch {
        if (!cancelled) {
          setCtx({
            catalogo: PRECIOS_REFERENCIA,
            consumos: {},
            localidades: new Map(),
          });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ctx) return undefined;
    let cancelled = false;
    const actuales = gruposRef.current || [];

    (async () => {
      await Promise.all(actuales.map(async (grupo) => {
        const id = grupo.id;
        const perfil = perfilCombustibleDeCatalogo(
          grupo.nombre,
          grupo.icon,
          grupo.tipoCombustible,
        );
        if (!perfil) {
          if (!cancelled) {
            setPorId((prev) => ({ ...prev, [id]: { status: "aereo" } }));
          }
          return;
        }
        const stops = paradasCombustibleDeEventos(grupo.eventos, ctx.localidades);
        if (stops.length < 2) {
          if (!cancelled) {
            setPorId((prev) => ({
              ...prev,
              [id]: { status: "vacio", perfil },
            }));
          }
          return;
        }
        if (!cancelled) {
          setPorId((prev) => ({
            ...prev,
            [id]: { ...(prev[id] || {}), status: "calculando", perfil, stops },
          }));
        }
        try {
          const ruta = await estimarRuta(stops);
          if (cancelled) return;
          setPorId((prev) => ({
            ...prev,
            [id]: {
              status: "listo",
              perfil,
              stops,
              kmRuta: Number(ruta.distanciaMetros) / 1000,
              fuente: ruta.fuente,
            },
          }));
        } catch {
          if (cancelled) return;
          setPorId((prev) => ({
            ...prev,
            [id]: { status: "error", perfil, stops },
          }));
        }
      }));
    })();

    return () => {
      cancelled = true;
    };
  }, [ctx, firma]);

  return {
    catalogo: ctx?.catalogo || PRECIOS_REFERENCIA,
    consumos: ctx?.consumos || {},
    porId,
  };
}
