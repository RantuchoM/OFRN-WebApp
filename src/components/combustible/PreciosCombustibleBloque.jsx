import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { IconLoader, IconRefresh, IconSave } from "../ui/Icons";
import {
  FUELS,
  PRECIOS_REFERENCIA,
  aplicarAjustesManuales,
  precioConOverride,
} from "../../utils/combustibleRuta";
import {
  actualizarPreciosEnergia,
  guardarAjustesManuales,
  guardarOverridesPrecios,
  guardarPrecioNacional,
  guardarPreciosRuta,
  leerFilaPrecios,
  leerOverridesPrecios,
  mensajeActualizacionPrecios,
} from "../../services/combustibleRutaService";

function formatDia(value) {
  const iso = String(value || "").slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return "";
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export default function PreciosCombustibleBloque({
  supabase,
  stops = [],
  rotuloRecorrido = "",
  overrides,
  onOverridesChange,
  filaPrecios,
  onFilaPreciosChange,
}) {
  const [filaLocal, setFilaLocal] = useState(filaPrecios || null);
  const [overridesLocal, setOverridesLocal] = useState(() => overrides || leerOverridesPrecios());
  const [borradorNacional, setBorradorNacional] = useState({});
  const [actualizandoPrecios, setActualizandoPrecios] = useState(false);
  const [progresoPrecios, setProgresoPrecios] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [precioError, setPrecioError] = useState("");

  const fila = filaPrecios !== undefined ? filaPrecios : filaLocal;
  const overridesActuales = overrides !== undefined ? overrides : overridesLocal;

  const setFila = (next) => {
    if (onFilaPreciosChange) onFilaPreciosChange(next);
    else setFilaLocal(next);
  };

  const setOverrides = (next) => {
    guardarOverridesPrecios(next);
    if (onOverridesChange) onOverridesChange(next);
    else setOverridesLocal(next);
  };

  useEffect(() => {
    if (filaPrecios !== undefined || !supabase) return undefined;
    let cancelled = false;
    leerFilaPrecios()
      .then((row) => {
        if (!cancelled && row?.nacional) setFilaLocal(row);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [filaPrecios, supabase]);

  const catalogo = useMemo(
    () => aplicarAjustesManuales(fila) || PRECIOS_REFERENCIA,
    [fila],
  );
  const fechaArchivo = formatDia(catalogo.actualizado);
  const fechaCorte = formatDia(catalogo.corte);

  const setPrecio = (fuelKey, raw) => {
    const value = String(raw ?? "").trim() === "" ? null : Number(String(raw).replace(",", "."));
    const next = { ...overridesActuales };
    if (!Number.isFinite(value) || value <= 0) delete next[fuelKey];
    else next[fuelKey] = value;
    setOverrides(next);
  };

  const precioNacionalDe = (fuelKey) => {
    if (borradorNacional[fuelKey] != null) return borradorNacional[fuelKey];
    const precio = Number(catalogo.nacional?.[fuelKey]?.precio);
    return Number.isFinite(precio) && precio > 0 ? String(Math.round(precio * 10) / 10) : "";
  };

  const persistirNacional = async (fuelKey) => {
    const raw = borradorNacional[fuelKey];
    if (raw == null) return fila;
    try {
      const ajustes = await guardarPrecioNacional(fila, fuelKey, raw);
      const row = await leerFilaPrecios();
      const next = row?.nacional ? row : fila ? { ...fila, ajustes_manuales: ajustes } : fila;
      setFila(next);
      setBorradorNacional((prev) => {
        const copy = { ...prev };
        delete copy[fuelKey];
        return copy;
      });
      return next;
    } catch (error) {
      toast.error(error?.message || "No se guardó el catálogo");
      return fila;
    }
  };

  const guardarTodo = async () => {
    setGuardando(true);
    try {
      let actual = fila;
      for (const fuel of FUELS) {
        if (borradorNacional[fuel.key] == null) continue;
        const ajustes = await guardarPrecioNacional(actual, fuel.key, borradorNacional[fuel.key]);
        actual = actual ? { ...actual, ajustes_manuales: ajustes } : actual;
      }
      if (Object.keys(overridesActuales).length) {
        const ajustes = await guardarPreciosRuta(actual, stops, overridesActuales);
        actual = actual ? { ...actual, ajustes_manuales: ajustes } : actual;
        setOverrides({});
      }
      const row = await leerFilaPrecios();
      setFila(row?.nacional ? row : actual);
      setBorradorNacional({});
      toast.success("Precios guardados para todos");
    } catch (error) {
      toast.error(error?.message || "No se guardaron los precios");
    } finally {
      setGuardando(false);
    }
  };

  const soltarAjustes = async () => {
    try {
      await guardarAjustesManuales({});
      const row = await leerFilaPrecios();
      setFila(row?.nacional ? row : fila ? { ...fila, ajustes_manuales: {} } : fila);
      setBorradorNacional({});
    } catch (error) {
      toast.error(error?.message || "No se pudieron soltar los ajustes");
    }
  };

  const restaurarPrecios = () => {
    setOverrides({});
  };

  const actualizarPrecios = async () => {
    setActualizandoPrecios(true);
    setPrecioError("");
    setProgresoPrecios("Consultando el archivo de Energía…");
    const aviso = setTimeout(() => {
      setProgresoPrecios("Sigue la consulta. Si Energía no responde, se corta sola.");
    }, 4000);
    try {
      const row = await actualizarPreciosEnergia();
      setFila(row);
    } catch (error) {
      setPrecioError(error?.message || mensajeActualizacionPrecios(null, error));
    } finally {
      clearTimeout(aviso);
      setProgresoPrecios("");
      setActualizandoPrecios(false);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Precios zona fría</h3>
          <p className="mt-0.5 max-w-xl text-xs text-slate-500">
            {`Promedio recortado del archivo de la Secretaría de Energía${
              fechaArchivo ? ` del ${fechaArchivo}` : ""
            }${
              fechaCorte ? ` (precios diurnos vigentes desde el ${fechaCorte})` : ""
            }. Con paradas cargadas se usa el promedio de esas ciudades cuando hay dato. Si el surtidor cambió, corregí el número de este cálculo: queda en este navegador hasta Restaurar. Guardar lo escribe en el catálogo compartido.`}
          </p>
          {rotuloRecorrido ? (
            <p className="mt-1 max-w-xl text-xs font-semibold text-slate-600">
              {rotuloRecorrido}
            </p>
          ) : null}
          {progresoPrecios ? (
            <p className="mt-1 max-w-xl text-xs font-semibold text-slate-600">{progresoPrecios}</p>
          ) : null}
          {precioError ? (
            <p className="mt-1 max-w-xl text-xs font-semibold text-red-600">{precioError}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={actualizarPrecios}
            disabled={actualizandoPrecios}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-slate-300 disabled:opacity-60"
          >
            {actualizandoPrecios ? <IconLoader size={14} /> : <IconRefresh size={14} />}
            {actualizandoPrecios ? "Actualizando…" : "Actualizar precios"}
          </button>
          <button
            type="button"
            onClick={restaurarPrecios}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-slate-300"
          >
            Restaurar
          </button>
          <button
            type="button"
            onClick={guardarTodo}
            disabled={guardando}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-600 disabled:opacity-60"
          >
            {guardando ? <IconLoader size={14} /> : <IconSave size={14} />}
            Guardar
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {FUELS.map((fuel) => {
          const info = precioConOverride(fuel.key, stops, catalogo, overridesActuales);
          return (
            <label key={fuel.key} className="block text-xs font-semibold text-slate-600">
              {fuel.label}
              <span className="ml-1 font-normal text-slate-400">
                {info.manual
                  ? "manual"
                  : info.origen === "ciudades"
                    ? "en la ruta"
                    : info.origen === "provincia"
                      ? "provincia"
                      : "nacional"}
              </span>
              <span className="mt-1 flex items-center gap-1">
                <span className="text-slate-400">$</span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={info.precio != null ? String(Math.round(info.precio * 10) / 10) : ""}
                  onChange={(event) => setPrecio(fuel.key, event.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-300 px-2 text-sm font-semibold text-slate-800"
                />
                <span className="shrink-0 text-slate-400">/ {fuel.unidad}</span>
              </span>
            </label>
          );
        })}
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3">
        <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold text-slate-700">Catálogo nacional</h4>
            <p className="mt-0.5 max-w-xl text-xs text-slate-500">
              Lo ven todos cuando la ciudad o la provincia no tienen dato. Un número
              que corrijas acá no se pisa al actualizar los precios. Guardar o salir
              del campo lo escribe en la fila compartida.
            </p>
          </div>
          <button
            type="button"
            onClick={soltarAjustes}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-slate-300"
          >
            Soltar ajustes
          </button>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {FUELS.map((fuel) => {
            const ajusteNacional = Number(fila?.ajustes_manuales?.nacional?.[fuel.key]);
            return (
              <label key={fuel.key} className="block text-xs font-semibold text-slate-600">
                {fuel.label}
                <span className="ml-1 font-normal text-slate-400">
                  {ajusteNacional > 0 ? "ajuste" : "nacional"}
                </span>
                <span className="mt-1 flex items-center gap-1">
                  <span className="text-slate-400">$</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={precioNacionalDe(fuel.key)}
                    onChange={(event) =>
                      setBorradorNacional((prev) => ({
                        ...prev,
                        [fuel.key]: event.target.value,
                      }))
                    }
                    onBlur={() => persistirNacional(fuel.key)}
                    className="h-9 w-full rounded-lg border border-slate-300 px-2 text-sm font-semibold text-slate-800"
                  />
                  <span className="shrink-0 text-slate-400">/ {fuel.unidad}</span>
                </span>
              </label>
            );
          })}
        </div>
      </div>
    </section>
  );
}
