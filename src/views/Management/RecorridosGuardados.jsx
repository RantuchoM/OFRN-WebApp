import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { IconSearch, IconTrash } from "../../components/ui/Icons";
import { formatDuration } from "../../utils/combustibleRuta";
import {
  borrarRecorrido,
  guardarKmManual,
  listarRecorridos,
} from "../../services/combustibleRutaService";

function idsDe(row) {
  if (Array.isArray(row.secuencia) && row.secuencia.length) {
    return row.secuencia.map((id) => Number(id)).filter((id) => Number.isInteger(id));
  }
  return String(row.clave || "")
    .split(",")
    .map((part) => Number(part.trim()))
    .filter((id) => Number.isInteger(id));
}

function etiqueta(ids, byId) {
  const names = ids.map((id) => byId.get(String(id))?.localidad || `#${id}`);
  return names.join(" → ");
}

function fuenteLabel(fuente) {
  if (fuente === "manual") return "manual";
  if (fuente === "linea-recta") return "línea recta";
  return "OSM";
}

function formatFecha(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" });
}

export default function RecorridosGuardados({ localidades, onKmGuardado }) {
  const [filas, setFilas] = useState(null);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [borradores, setBorradores] = useState({});
  const [guardando, setGuardando] = useState("");

  const byId = useMemo(() => {
    const map = new Map();
    for (const row of localidades || []) map.set(String(row.id), row);
    return map;
  }, [localidades]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await listarRecorridos();
        if (!cancelled) setFilas(data);
      } catch (err) {
        if (!cancelled) {
          setFilas([]);
          setError(err?.message || "No se pudieron leer los recorridos");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return (filas || []).filter((row) => {
      if (!q) return true;
      const texto = etiqueta(idsDe(row), byId).toLowerCase();
      return texto.includes(q) || String(row.clave).includes(q);
    });
  }, [filas, busqueda, byId]);

  const guardar = async (row) => {
    const raw = borradores[row.clave];
    const actual = raw == null ? String(row.km) : String(raw);
    const siguiente = Number(actual.replace(",", "."));
    if (!(siguiente > 0)) {
      toast.error("El kilómetro tiene que ser mayor a cero");
      return;
    }
    if (Math.round(siguiente * 10) === Math.round(Number(row.km) * 10)) {
      setBorradores((prev) => {
        const next = { ...prev };
        delete next[row.clave];
        return next;
      });
      return;
    }
    setGuardando(row.clave);
    try {
      const valor = await guardarKmManual(row.clave, siguiente);
      setFilas((prev) =>
        (prev || []).map((item) =>
          item.clave === row.clave
            ? { ...item, km: valor, fuente: "manual", updated_at: new Date().toISOString() }
            : item,
        ),
      );
      setBorradores((prev) => {
        const next = { ...prev };
        delete next[row.clave];
        return next;
      });
      onKmGuardado?.(row.clave, valor);
      toast.success("Kilómetros guardados como corrección manual");
    } catch (err) {
      toast.error(err?.message || "No se pudieron guardar los kilómetros");
    } finally {
      setGuardando("");
    }
  };

  const borrar = async (row) => {
    const nombre = etiqueta(idsDe(row), byId);
    if (!window.confirm(`¿Borrar el recorrido ${nombre}?`)) return;
    setGuardando(row.clave);
    try {
      await borrarRecorrido(row.clave);
      setFilas((prev) => (prev || []).filter((item) => item.clave !== row.clave));
      toast.success("Recorrido borrado");
    } catch (err) {
      toast.error(err?.message || "No se pudo borrar el recorrido");
    } finally {
      setGuardando("");
    }
  };

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-100 px-4 py-3">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Recorridos guardados</h3>
          <p className="mt-0.5 max-w-xl text-xs text-slate-500">
            Origen, paradas y destino en el orden del viaje. Si corregís los kilómetros,
            la fuente pasa a manual. Borrar obliga a calcular de nuevo la próxima vez.
          </p>
          {error ? <p className="mt-1 text-xs font-semibold text-red-600">{error}</p> : null}
        </div>
        <label className="relative block">
          <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-slate-400">
            <IconSearch size={14} />
          </span>
          <input
            type="search"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar localidad"
            className="h-8 w-48 rounded-lg border border-slate-300 pl-7 pr-2 text-xs text-slate-800"
          />
        </label>
      </div>
      {filas == null ? (
        <p className="px-4 py-6 text-sm text-slate-500">Cargando recorridos…</p>
      ) : visibles.length === 0 ? (
        <p className="px-4 py-6 text-sm text-slate-500">
          {filas.length === 0
            ? "Todavía no hay recorridos guardados."
            : "Ningún recorrido coincide con la búsqueda."}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2 font-semibold">Recorrido</th>
                <th className="px-3 py-2 font-semibold">Km</th>
                <th className="px-3 py-2 font-semibold">Duración</th>
                <th className="px-3 py-2 font-semibold">Fuente</th>
                <th className="px-3 py-2 font-semibold">Fecha</th>
                <th className="px-3 py-2 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {visibles.map((row) => {
                const ids = idsDe(row);
                const nombres = ids.map((id) => byId.get(String(id))?.localidad || `#${id}`);
                const origen = nombres[0] || "—";
                const destino = nombres[nombres.length - 1] || "—";
                const escalas = nombres.slice(1, -1);
                const valor = borradores[row.clave] ?? String(row.km);
                return (
                  <tr key={row.clave} className="border-t border-slate-100">
                    <td className="px-4 py-2 text-slate-800">
                      <span className="font-medium">{origen}</span>
                      {escalas.length ? (
                        <span className="text-slate-500"> → {escalas.join(" → ")}</span>
                      ) : null}
                      <span className="text-slate-500"> → </span>
                      <span className="font-medium">{destino}</span>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        min="0.1"
                        step="0.1"
                        value={valor}
                        disabled={guardando === row.clave}
                        onChange={(event) =>
                          setBorradores((prev) => ({ ...prev, [row.clave]: event.target.value }))
                        }
                        onBlur={() => guardar(row)}
                        className="h-8 w-24 rounded-md border border-slate-300 px-2 text-sm text-slate-800"
                        aria-label={`Kilómetros de ${etiqueta(ids, byId)}`}
                      />
                    </td>
                    <td className="px-3 py-2 text-slate-600">{formatDuration(Number(row.segundos))}</td>
                    <td className="px-3 py-2 text-slate-600">{fuenteLabel(row.fuente)}</td>
                    <td className="px-3 py-2 text-slate-500">{formatFecha(row.updated_at)}</td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        aria-label={`Borrar ${etiqueta(ids, byId)}`}
                        disabled={guardando === row.clave}
                        onClick={() => borrar(row)}
                        className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                      >
                        <IconTrash size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
