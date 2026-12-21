import { useEffect, useState } from "react";
import { toast } from "sonner";
import { IconLoader, IconSave } from "../../ui/Icons";
import {
  FUELS,
  etiquetaConsumoVista,
  kmPorUnidadDesdeVista,
  textoConsumoVista,
  tipoCombustibleValido,
  unidadCombustibleDeTipo,
} from "../../../utils/combustibleRuta";
import { supabase } from "../../../services/supabase";

function kmCatalogoNumero(value) {
  if (value == null || String(value).trim() === "") return null;
  const n = Number(String(value).replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
}

export default function CatalogoTransportesTab({
  consumoVistaUnidad,
  onCatalogoChange,
}) {
  const [filas, setFilas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardandoId, setGuardandoId] = useState(null);
  const [vistaTexto, setVistaTexto] = useState({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setCargando(true);
      const { data, error } = await supabase
        .from("transportes")
        .select("id, nombre, patente, tipo_combustible, km_por_unidad, icon")
        .order("nombre");
      if (cancelled) return;
      if (error) {
        toast.error(error.message || "No se pudo leer el catálogo de transportes");
        setFilas([]);
        setCargando(false);
        return;
      }
      setFilas(data || []);
      setCargando(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setVistaTexto({});
  }, [consumoVistaUnidad]);

  const actualizarFila = (id, patch) => {
    setFilas((prev) => prev.map((fila) => (fila.id === id ? { ...fila, ...patch } : fila)));
  };

  const textoVisible = (fila) => {
    if (vistaTexto[fila.id] != null) return vistaTexto[fila.id];
    return textoConsumoVista(fila.km_por_unidad, consumoVistaUnidad);
  };

  const cambiarConsumo = (fila, raw) => {
    setVistaTexto((prev) => ({ ...prev, [fila.id]: raw }));
    if (String(raw ?? "").trim() === "") {
      actualizarFila(fila.id, { km_por_unidad: null });
      return;
    }
    const km = kmPorUnidadDesdeVista(raw, consumoVistaUnidad, fila.km_por_unidad);
    if (km == null) return;
    actualizarFila(fila.id, { km_por_unidad: km });
  };

  const guardarFila = async (fila) => {
    const tipo = tipoCombustibleValido(fila.tipo_combustible);
    const km = kmCatalogoNumero(fila.km_por_unidad);
    if (fila.km_por_unidad != null && String(fila.km_por_unidad).trim() !== "" && km == null) {
      toast.error("El consumo tiene que ser mayor a cero, o vacío");
      return;
    }
    setGuardandoId(fila.id);
    try {
      const { data, error } = await supabase
        .from("transportes")
        .update({
          tipo_combustible: tipo,
          km_por_unidad: km,
        })
        .eq("id", fila.id)
        .select("id, nombre, patente, tipo_combustible, km_por_unidad, icon")
        .single();
      if (error) throw error;
      setFilas((prev) => prev.map((item) => (item.id === fila.id ? data : item)));
      setVistaTexto((prev) => {
        if (prev[fila.id] == null) return prev;
        const next = { ...prev };
        delete next[fila.id];
        return next;
      });
      onCatalogoChange?.(data);
      toast.success("Vehículo del catálogo guardado");
    } catch (error) {
      toast.error(error?.message || "No se guardó el vehículo");
    } finally {
      setGuardandoId(null);
    }
  };

  if (cargando) {
    return (
      <p className="flex items-center gap-2 text-sm text-slate-500">
        <IconLoader size={16} className="animate-spin" />
        Cargando el catálogo de transportes…
      </p>
    );
  }

  if (!filas.length) {
    return <p className="text-sm text-slate-500">No hay vehículos en Datos → Transporte.</p>;
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-500">
        Editá el combustible estándar y el consumo promedio de cada vehículo. Se guarda en el
        catálogo, igual que en Datos → Transporte. El consumo vacío queda vacío: la calculadora
        usa el perfil. El override de la gira, si está cargado, sigue ganando.
      </p>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-slate-50 text-left text-[10px] font-bold uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-3 py-2">Vehículo</th>
              <th className="px-3 py-2">Combustible</th>
              <th className="px-3 py-2">Consumo</th>
              <th className="px-3 py-2 text-right"> </th>
            </tr>
          </thead>
          <tbody>
            {filas.map((fila) => {
              const unidad = etiquetaConsumoVista(
                consumoVistaUnidad,
                unidadCombustibleDeTipo(fila.tipo_combustible),
              );
              const guardando = guardandoId === fila.id;
              return (
                <tr key={fila.id} className="border-t border-slate-100">
                  <td className="px-3 py-2">
                    <p className="font-semibold text-slate-800">{fila.nombre || "Sin nombre"}</p>
                    {fila.patente ? (
                      <p className="text-[11px] font-mono text-slate-400">{fila.patente}</p>
                    ) : null}
                  </td>
                  <td className="px-3 py-2">
                    <select
                      value={fila.tipo_combustible || ""}
                      onChange={(event) =>
                        actualizarFila(fila.id, {
                          tipo_combustible: event.target.value || null,
                        })
                      }
                      aria-label={`Combustible de ${fila.nombre || "vehículo"}`}
                      className="h-8 w-full min-w-[14rem] rounded-md border border-slate-300 bg-white px-2 text-xs font-medium text-slate-800"
                    >
                      <option value="">Sin tipo</option>
                      {FUELS.map((item) => (
                        <option key={item.key} value={item.key}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <label className="flex h-8 items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        value={textoVisible(fila)}
                        onChange={(event) => cambiarConsumo(fila, event.target.value)}
                        aria-label={`Consumo de ${fila.nombre || "vehículo"}`}
                        placeholder="Vacío = perfil"
                        className="h-8 w-24 rounded-md border border-slate-300 bg-white px-2 text-sm tabular-nums text-slate-800"
                      />
                      <span className="shrink-0 text-[10px] text-slate-400 whitespace-nowrap">
                        {unidad}
                      </span>
                    </label>
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => guardarFila(fila)}
                      disabled={guardando}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-600 disabled:opacity-60"
                    >
                      {guardando ? <IconLoader size={14} className="animate-spin" /> : <IconSave size={14} />}
                      Guardar
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
