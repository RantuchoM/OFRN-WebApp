import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import SearchableSelect from "../../components/ui/SearchableSelect";
import {
  IconPlus,
  IconTrash,
  IconLink,
  IconChevronUp,
  IconChevronDown,
  IconLoader,
  IconRefresh,
} from "../../components/ui/Icons";
import {
  FUELS,
  VEHICULOS,
  PRECIOS_REFERENCIA,
  aplicarAjustesManuales,
  ruta0Url,
  formatKm,
  formatDuration,
  formatArs,
  formatCantidad,
  formatCantidadVuelta,
  precioSugerido,
  costoViaje,
} from "../../utils/combustibleRuta";
import { estimarRuta, guardarConsumoCompartido, leerConsumosCompartidos } from "../../services/combustibleRutaService";
import RecorridosGuardados from "./RecorridosGuardados";
import { BotonCopiarMonto } from "../../components/giras/transport/CombustibleMontoLinea";

const OVERRIDES_KEY = "ofrn-combustible-overrides";
const PARADAS_KEY = "ofrn-combustible-paradas";
const PRECIOS_SELECT =
  "actualizado, corte, fuente, nacional, provincias, ciudades, ajustes_manuales";

function conTope(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const error = new Error("timeout");
      error.name = "AbortError";
      reject(error);
    }, ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

let rowSeq = 1;
function newRow(localidadId = "") {
  rowSeq += 1;
  return { key: `p-${rowSeq}`, localidadId };
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* sigue en memoria */
  }
}

function formatDia(value) {
  const iso = String(value || "").slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return "";
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function mensajeActualizacion(data, error) {
  if (data?.error) return String(data.error).slice(0, 160);
  const name = error?.name || "";
  const message = error?.message || "";
  if (name === "AbortError" || /abort|timed out|timeout/i.test(message)) {
    return "Energía no respondió a tiempo. Siguen los precios anteriores.";
  }
  return "No se pudo actualizar. Siguen los precios anteriores.";
}

export default function CombustibleRutaPanel({ supabase }) {
  const [localidades, setLocalidades] = useState([]);
  const [stops, setStops] = useState(() => [newRow(), newRow()]);
  const [overrides, setOverrides] = useState(() => readJson(OVERRIDES_KEY, {}));
  const [consumos, setConsumos] = useState({});
  const [ruta, setRuta] = useState(null);
  const [calculando, setCalculando] = useState(false);
  const [filaPrecios, setFilaPrecios] = useState(null);
  const [borradorNacional, setBorradorNacional] = useState({});
  const [actualizandoPrecios, setActualizandoPrecios] = useState(false);
  const [precioError, setPrecioError] = useState("");
  const consumoTimer = useRef({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("localidades")
        .select("id, localidad, provincias(nombre)")
        .order("localidad");
      if (cancelled) return;
      if (error) {
        toast.error(error.message || "No se pudieron cargar las localidades");
        return;
      }
      const rows = (data || []).map((row) => ({
        id: String(row.id),
        localidad: row.localidad,
        provincia: row.provincias?.nombre || "",
      }));
      setLocalidades(rows);
      const saved = readJson(PARADAS_KEY, []);
      const known = new Set(rows.map((row) => row.id));
      const restored = Array.isArray(saved)
        ? saved.map(String).filter((id) => known.has(id))
        : [];
      if (restored.length >= 2) {
        setStops(restored.map((id) => newRow(id)));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [supabase]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("combustible_precios")
        .select(PRECIOS_SELECT)
        .eq("id", 1)
        .maybeSingle();
      if (cancelled || error || !data?.nacional) return;
      setFilaPrecios(data);
    })();
    return () => {
      cancelled = true;
    };
  }, [supabase]);

  useEffect(() => {
    let cancelled = false;
    leerConsumosCompartidos()
      .then((map) => {
        if (!cancelled) setConsumos(map);
      })
      .catch((error) => {
        if (!cancelled) toast.error(error?.message || "No se pudieron leer los consumos");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const catalogo = useMemo(
    () => aplicarAjustesManuales(filaPrecios),
    [filaPrecios],
  );

  useEffect(() => {
    const ids = stops.map((stop) => stop.localidadId).filter(Boolean);
    if (ids.length >= 2) writeJson(PARADAS_KEY, ids);
  }, [stops]);

  const options = useMemo(
    () =>
      localidades.map((row) => ({
        id: row.id,
        label: row.localidad,
        subLabel: row.provincia || undefined,
      })),
    [localidades],
  );

  const byId = useMemo(() => {
    const map = new Map();
    for (const row of localidades) map.set(row.id, row);
    return map;
  }, [localidades]);

  const seleccion = useMemo(
    () =>
      stops
        .map((stop) => byId.get(stop.localidadId))
        .filter(Boolean),
    [stops, byId],
  );

  const linkRuta0 = ruta0Url(seleccion.map((row) => row.localidad));

  const precioDe = useCallback(
    (fuelKey) => {
      const manual = Number(overrides[fuelKey]);
      if (manual > 0) return { precio: manual, manual: true };
      const sugerido = precioSugerido(fuelKey, seleccion, catalogo || PRECIOS_REFERENCIA);
      return sugerido
        ? {
            precio: Math.round(sugerido.precio * 10) / 10,
            manual: false,
            origen: sugerido.origen,
          }
        : { precio: null, manual: false, origen: null };
    },
    [overrides, seleccion, catalogo],
  );

  const setStopId = (key, localidadId) => {
    setStops((prev) =>
      prev.map((stop) =>
        stop.key === key
          ? { ...stop, localidadId: localidadId ? String(localidadId) : "" }
          : stop,
      ),
    );
    setRuta(null);
  };

  const moveStop = (index, delta) => {
    setStops((prev) => {
      const next = prev.slice();
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
    setRuta(null);
  };

  const removeStop = (key) => {
    setStops((prev) => {
      if (prev.length <= 2) {
        return prev.map((stop) =>
          stop.key === key ? { ...stop, localidadId: "" } : stop,
        );
      }
      return prev.filter((stop) => stop.key !== key);
    });
    setRuta(null);
  };

  const calcular = async () => {
    const compact = [];
    for (const row of seleccion) {
      const prev = compact[compact.length - 1];
      if (prev && prev.id === row.id) continue;
      compact.push(row);
    }
    if (compact.length < 2) {
      toast.error("Elegí origen y destino");
      return;
    }
    setCalculando(true);
    try {
      const result = await estimarRuta(compact);
      setRuta({
        ...result,
        km: result.distanciaMetros / 1000,
        paradas: compact,
      });
    } catch (error) {
      toast.error(error?.message || "No se pudo calcular la ruta");
    } finally {
      setCalculando(false);
    }
  };

  const setPrecio = (fuelKey, raw) => {
    const value = raw.trim() === "" ? null : Number(raw.replace(",", "."));
    setOverrides((prev) => {
      const next = { ...prev };
      if (!Number.isFinite(value) || value <= 0) delete next[fuelKey];
      else next[fuelKey] = value;
      writeJson(OVERRIDES_KEY, next);
      return next;
    });
  };

  const setConsumo = (id, raw) => {
    const value = raw.trim() === "" ? null : Number(raw.replace(",", "."));
    setConsumos((prev) => {
      const next = { ...prev };
      if (!Number.isFinite(value) || value <= 0) delete next[id];
      else next[id] = value;
      return next;
    });
    const perfil = VEHICULOS.find((item) => item.id === id);
    const guardar = Number.isFinite(value) && value > 0 ? value : perfil?.kmPorUnidad;
    clearTimeout(consumoTimer.current[id]);
    if (!(guardar > 0)) return;
    consumoTimer.current[id] = setTimeout(() => {
      guardarConsumoCompartido(id, guardar).catch((error) => {
        toast.error(error?.message || "No se guardó el consumo");
      });
    }, 400);
  };

  const precioNacionalDe = (fuelKey) => {
    if (borradorNacional[fuelKey] != null) return borradorNacional[fuelKey];
    const precio = Number((catalogo || PRECIOS_REFERENCIA).nacional?.[fuelKey]?.precio);
    return Number.isFinite(precio) && precio > 0 ? String(Math.round(precio * 10) / 10) : "";
  };

  const guardarNacional = async (fuelKey) => {
    const raw = borradorNacional[fuelKey];
    if (raw == null) return;
    const value = String(raw).trim() === "" ? null : Number(String(raw).replace(",", "."));
    if (value != null && (!(value > 0) || !Number.isFinite(value))) {
      toast.error("El precio tiene que ser mayor a cero");
      return;
    }
    const ajustes = {
      ...(filaPrecios?.ajustes_manuales && typeof filaPrecios.ajustes_manuales === "object"
        ? filaPrecios.ajustes_manuales
        : {}),
    };
    const nacional = { ...(ajustes.nacional || {}) };
    if (value == null) delete nacional[fuelKey];
    else nacional[fuelKey] = Math.round(value * 10) / 10;
    ajustes.nacional = nacional;
    const { error } = await supabase
      .from("combustible_precios")
      .update({ ajustes_manuales: ajustes })
      .eq("id", 1);
    if (error) {
      toast.error(error.message || "No se guardó el catálogo");
      return;
    }
    setFilaPrecios((prev) => (prev ? { ...prev, ajustes_manuales: ajustes } : prev));
    setBorradorNacional((prev) => {
      const next = { ...prev };
      delete next[fuelKey];
      return next;
    });
  };

  const soltarAjustes = async () => {
    const { error } = await supabase
      .from("combustible_precios")
      .update({ ajustes_manuales: {} })
      .eq("id", 1);
    if (error) {
      toast.error(error.message || "No se pudieron soltar los ajustes");
      return;
    }
    setFilaPrecios((prev) => (prev ? { ...prev, ajustes_manuales: {} } : prev));
    setBorradorNacional({});
  };

  const restaurarPrecios = () => {
    setOverrides({});
    writeJson(OVERRIDES_KEY, {});
  };

  const actualizarPrecios = async () => {
    setActualizandoPrecios(true);
    setPrecioError("");
    try {
      const { data, error } = await conTope(
        supabase.functions.invoke("precios-combustible", {
          body: {},
          region: "sa-east-1",
          timeout: 18000,
        }),
        20000,
      );
      if (error || !data?.ok) {
        setPrecioError(mensajeActualizacion(data, error));
        return;
      }
      const { data: row, error: readError } = await supabase
        .from("combustible_precios")
        .select(PRECIOS_SELECT)
        .eq("id", 1)
        .maybeSingle();
      if (readError || !row?.nacional) {
        setPrecioError("No se pudo leer el resultado. Siguen los precios anteriores.");
        return;
      }
      setFilaPrecios(row);
    } catch (error) {
      setPrecioError(mensajeActualizacion(null, error));
    } finally {
      setActualizandoPrecios(false);
    }
  };

  const km = ruta ? Math.round(ruta.km) : null;
  const preciosBase = catalogo || PRECIOS_REFERENCIA;
  const fechaArchivo = formatDia(preciosBase.actualizado);
  const fechaCorte = formatDia(preciosBase.corte);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Paradas</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Origen, escalas y destino, en el orden del viaje.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setStops((prev) => [...prev, newRow()])}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-slate-300 hover:text-slate-800"
            >
              <IconPlus size={14} />
              Parada
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {stops.map((stop, index) => (
            <div key={stop.key} className="flex items-center gap-1.5">
              <span className="w-5 shrink-0 text-center text-xs font-semibold text-slate-400">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <SearchableSelect
                  options={options}
                  value={stop.localidadId}
                  onChange={(id) => setStopId(stop.key, id)}
                  placeholder={index === 0 ? "Origen" : "Destino o escala"}
                />
              </div>
              <button
                type="button"
                aria-label="Subir parada"
                disabled={index === 0}
                onClick={() => moveStop(index, -1)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
              >
                <IconChevronUp size={16} />
              </button>
              <button
                type="button"
                aria-label="Bajar parada"
                disabled={index === stops.length - 1}
                onClick={() => moveStop(index, 1)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
              >
                <IconChevronDown size={16} />
              </button>
              <button
                type="button"
                aria-label="Quitar parada"
                onClick={() => removeStop(stop.key)}
                className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
              >
                <IconTrash size={16} />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={calcular}
            disabled={calculando}
            className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-60"
          >
            {calculando ? <IconLoader size={16} /> : null}
            {calculando ? "Calculando…" : "Calcular ruta"}
          </button>
          {linkRuta0 ? (
            <a
              href={linkRuta0}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:border-slate-300 hover:text-slate-800"
            >
              <IconLink size={15} />
              Ver en Ruta0
            </a>
          ) : null}
        </div>
      </section>

      {ruta ? (
        <section className="rounded-xl border border-orange-100 bg-orange-50/60 p-4">
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
            <p className="text-2xl font-bold text-slate-900">{formatKm(ruta.km)}</p>
            <p className="text-lg font-semibold text-slate-700">
              {formatDuration(ruta.duracionSeg)}
            </p>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {ruta.desdeCache ? "Recorrido guardado. " : "Calculado ahora. "}
            {ruta.fuente === "manual"
              ? "Kilómetros corregidos a mano."
              : ruta.fuente === "osrm"
                ? "Ruta más rápida de OpenStreetMap. Si el viaje pasa por otras ciudades, agregalas como paradas."
                : "Estimación en línea recta corregida (× 1,35), a 75 km/h. OpenStreetMap no devolvió un camino."}
          </p>
          {ruta.legs?.length > 1 ? (
            <ul className="mt-3 space-y-1 text-sm text-slate-700">
              {ruta.legs.map((leg, index) => {
                const desde = ruta.paradas[index]?.localidad;
                const hasta = ruta.paradas[index + 1]?.localidad;
                if (!desde || !hasta) return null;
                return (
                  <li key={`${desde}-${hasta}-${index}`}>
                    {desde} → {hasta}
                    <span className="text-slate-500">
                      {" "}
                      · {formatKm(leg.distance / 1000)} · {formatDuration(leg.duration)}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </section>
      ) : null}

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Precios por litro o m³</h3>
            <p className="mt-0.5 max-w-xl text-xs text-slate-500">
              {`Promedio recortado del archivo de la Secretaría de Energía${
                fechaArchivo ? ` del ${fechaArchivo}` : ""
              }${
                fechaCorte ? ` (precios diurnos vigentes desde el ${fechaCorte})` : ""
              }. Con paradas cargadas se usa el promedio de esas ciudades cuando hay dato. Si el surtidor cambió, corregí el número de este cálculo: queda en este navegador hasta Restaurar.`}
            </p>
            {precioError ? (
              <p className="mt-1 max-w-xl text-xs font-semibold text-red-600">{precioError}</p>
            ) : null}
          </div>
          <div className="flex gap-2">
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
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {FUELS.map((fuel) => {
            const info = precioDe(fuel.key);
            return (
              <label key={fuel.key} className="block text-xs font-semibold text-slate-600">
                {fuel.label}
                <span className="ml-1 font-normal text-slate-400">
                  {info.manual ? "manual" : info.origen === "ciudades" ? "en la ruta" : info.origen === "provincia" ? "provincia" : "nacional"}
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
                que corrijas acá no se pisa al actualizar los precios.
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
              const ajuste = Number(filaPrecios?.ajustes_manuales?.nacional?.[fuel.key]);
              return (
                <label key={fuel.key} className="block text-xs font-semibold text-slate-600">
                  {fuel.label}
                  <span className="ml-1 font-normal text-slate-400">
                    {ajuste > 0 ? "ajuste" : "nacional"}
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
                      onBlur={() => guardarNacional(fuel.key)}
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

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-4 py-3">
          <h3 className="text-sm font-bold text-slate-800">Consumo y costo del viaje</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            El consumo es el de todos (km por litro, o por m³ en GNC). Si lo cambiás, se guarda para el resto.
            Vuelta duplica litros y pesos de la ida, con el mismo estimado.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th rowSpan={2} className="px-4 py-2 align-bottom font-semibold">
                  Vehículo
                </th>
                <th rowSpan={2} className="px-3 py-2 align-bottom font-semibold">
                  Combustible
                </th>
                <th rowSpan={2} className="px-3 py-2 align-bottom font-semibold">
                  Consumo
                </th>
                <th colSpan={2} className="px-3 pt-2 pb-1 text-center font-semibold">
                  Cantidad
                </th>
                <th colSpan={2} className="px-4 pt-2 pb-1 text-center font-semibold">
                  Total
                </th>
              </tr>
              <tr>
                <th className="px-3 py-1.5 font-semibold">Ida</th>
                <th className="px-3 py-1.5 font-semibold">Vuelta</th>
                <th className="px-3 py-1.5 text-right font-semibold">Ida</th>
                <th className="px-4 py-1.5 text-right font-semibold">Vuelta</th>
              </tr>
            </thead>
            <tbody>
              {VEHICULOS.map((row) => {
                const fuel = FUELS.find((item) => item.key === row.fuelKey);
                const consumo = consumos[row.id] ?? row.kmPorUnidad;
                const precio = precioDe(row.fuelKey).precio;
                const costo = costoViaje(km, Number(consumo), precio);
                const vueltaTotal =
                  costo?.total != null ? Math.round(costo.total) * 2 : null;
                return (
                  <tr key={row.id} className="border-t border-slate-100">
                    <td className="px-4 py-2 font-medium text-slate-800">{row.vehiculo}</td>
                    <td className="px-3 py-2 text-slate-600">{fuel?.label}</td>
                    <td className="px-3 py-2">
                      <span className="inline-flex items-center gap-1">
                        <input
                          type="number"
                          min="0.1"
                          step="0.1"
                          value={consumo}
                          onChange={(event) => setConsumo(row.id, event.target.value)}
                          className="h-8 w-20 rounded-md border border-slate-300 px-2 text-sm text-slate-800"
                        />
                        <span className="text-xs text-slate-400">km/{fuel?.unidad}</span>
                      </span>
                    </td>
                    <td className="px-3 py-2 text-slate-700">
                      {costo ? formatCantidad(costo.cantidad, fuel?.unidad || "") : "—"}
                    </td>
                    <td className="px-3 py-2 text-slate-700">
                      {costo
                        ? formatCantidadVuelta(costo.cantidad, fuel?.unidad || "")
                        : "—"}
                    </td>
                    <td className="px-3 py-2 text-right font-semibold text-slate-900">
                      {costo?.total != null ? (
                        <span className="inline-flex items-center justify-end gap-1">
                          {formatArs(costo.total)}
                          <BotonCopiarMonto valor={costo.total} />
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-2 text-right font-semibold text-slate-900">
                      {vueltaTotal != null ? (
                        <span className="inline-flex items-center justify-end gap-1">
                          {formatArs(vueltaTotal)}
                          <BotonCopiarMonto valor={vueltaTotal} />
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <RecorridosGuardados
        localidades={localidades}
        onKmGuardado={(clave, kmGuardado) => {
          setRuta((prev) => {
            if (!prev?.paradas?.length) return prev;
            const ids = [];
            for (const parada of prev.paradas) {
              const id = Number(parada.id);
              if (!Number.isInteger(id)) continue;
              if (ids[ids.length - 1] === id) continue;
              ids.push(id);
            }
            if (ids.join(",") !== clave) return prev;
            return {
              ...prev,
              km: kmGuardado,
              distanciaMetros: kmGuardado * 1000,
              fuente: "manual",
              desdeCache: true,
            };
          });
        }}
      />
    </div>
  );
}
