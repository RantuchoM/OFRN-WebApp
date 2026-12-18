import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import SearchableSelect from "../../ui/SearchableSelect";
import {
  IconCalculator,
  IconChevronDown,
  IconChevronUp,
  IconLoader,
  IconPlus,
  IconTrash,
  IconX,
} from "../../ui/Icons";
import {
  FUELS,
  VEHICULOS,
  armarCostoCombustible,
  corteDeIda,
  costoViaje,
  formatCantidad,
  formatCantidadVuelta,
  formatKm,
  perfilCombustibleDeVehiculo,
  precioSugerido,
  recorridoEsCircuito,
} from "../../../utils/combustibleRuta";
import {
  estimarRuta,
  guardarConsumoTransporte,
  kmTramosDeRecorrido,
} from "../../../services/combustibleRutaService";
import { supabase } from "../../../services/supabase";
import { BotonCopiarMonto } from "./CombustibleMontoLinea";

let filaSeq = 1;
function filaVacia() {
  filaSeq += 1;
  return { key: `c-${filaSeq}`, localidadId: "" };
}

function consumoNumero(value, fallback) {
  const n = Number(String(value ?? "").replace(",", "."));
  if (Number.isFinite(n) && n > 0) return n;
  const base = Number(fallback);
  return Number.isFinite(base) && base > 0 ? base : null;
}

function enteroInicial(total) {
  if (total == null || !Number.isFinite(Number(total))) return "";
  return String(Math.round(Number(total)));
}

function claveParadas(stops) {
  return (stops || []).map((stop) => Number(stop?.id)).join(",");
}

function costoDe({ kmRuta, kmInternos, kmPorUnidad, fuelKey, stops, catalogo, corte }) {
  if (kmRuta == null) return null;
  const sugerido = precioSugerido(fuelKey, stops, catalogo);
  const precio = sugerido ? Math.round(sugerido.precio * 10) / 10 : null;
  const extraRaw = Number(kmInternos);
  const extra = Number.isFinite(extraRaw) && extraRaw > 0 ? extraRaw : 0;
  const consumo = Number(kmPorUnidad);
  if (recorridoEsCircuito(stops)) {
    if (!corte || corte.status === "calculando") return { pendiente: true };
    if (corte.status !== "listo" || !(Number(corte.kmIda) > 0)) return { errorCorte: true };
    const kmIdaRuta = Math.round(Number(corte.kmIda));
    const kmCircuito = Math.round(Number(kmRuta)) + extra;
    const ida = costoViaje(kmIdaRuta + extra, consumo, precio);
    const circuito = costoViaje(kmCircuito, consumo, precio);
    if (!ida) return { errorCorte: true };
    return {
      circuito: true,
      ciudad: corte.ciudad,
      kmIdaRuta,
      kmCircuito,
      kmInternos: extra,
      ida,
      litrosVuelta: circuito?.cantidad,
      vueltaTotal: circuito?.total != null ? Math.round(circuito.total) : null,
    };
  }
  const simple = armarCostoCombustible({
    kmRuta,
    kmInternos: extra,
    kmPorUnidad: consumo,
    precio,
  });
  if (!simple) return null;
  return { circuito: false, ...simple };
}

const COLUMNAS = "grid grid-cols-[minmax(0,1fr)_7.5rem_6.5rem_15rem] gap-x-3";

function FilaMonto({ etiqueta, valor, onChange, copiar }) {
  return (
    <label className="grid grid-cols-[2.5rem_minmax(0,1fr)_4rem] items-center gap-1">
      <span className="text-right text-[11px] font-medium leading-none text-slate-500">{etiqueta}</span>
      <input
        type="number"
        step="1"
        value={valor}
        onChange={(event) => onChange(event.target.value)}
        className="h-8 w-full rounded-md border border-slate-300 bg-white px-2 text-right text-sm font-semibold tabular-nums text-slate-900"
        aria-label={`${etiqueta} en pesos`}
      />
      <BotonCopiarMonto valor={copiar} className="h-8 w-16" />
    </label>
  );
}

function CampoNumero({ etiqueta, unidad, children }) {
  return (
    <label className="flex h-8 items-center gap-1 text-[11px] text-slate-500">
      <span className="sr-only">{etiqueta}</span>
      {children}
      {unidad ? <span className="shrink-0 text-[10px] text-slate-400">{unidad}</span> : null}
    </label>
  );
}

function EncabezadoLista() {
  return (
    <div className={`${COLUMNAS} items-end px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-slate-400`}>
      <span className="whitespace-nowrap">Vehículo y recorrido</span>
      <span>Consumo</span>
      <span className="whitespace-nowrap">Km internos</span>
      <span className="text-right">Pesos</span>
    </div>
  );
}

function OpcionCombustible({
  opcion,
  catalogo,
  consumoTexto,
  onConsumo,
  onConsumoBlur,
  kmTexto,
  onKm,
  kmInternos,
  corte,
  editados,
  onMonto,
}) {
  const fuel = FUELS.find((item) => item.key === opcion.fuelKey);
  const consumo = consumoNumero(consumoTexto, opcion.consumoBase);
  const costo =
    opcion.kmRuta != null
      ? costoDe({
          kmRuta: opcion.kmRuta,
          kmInternos,
          kmPorUnidad: consumo,
          fuelKey: opcion.fuelKey,
          stops: opcion.stops,
          catalogo,
          corte,
        })
      : null;
  const idaKey = `${opcion.id}:ida`;
  const vueltaKey = `${opcion.id}:vuelta`;
  const listo = costo && !costo.pendiente && !costo.errorCorte && costo.ida;
  const idaValor = editados[idaKey] != null ? editados[idaKey] : enteroInicial(listo ? costo.ida.total : null);
  const vueltaValor =
    editados[vueltaKey] != null ? editados[vueltaKey] : enteroInicial(listo ? costo.vueltaTotal : null);
  const unidad = fuel?.unidad || "L";

  return (
    <div className={`${COLUMNAS} items-start border-t border-slate-100 px-3 py-2.5`}>
      <div className="min-w-0">
        <p className="text-sm font-semibold leading-8 text-slate-800">
          {opcion.nombre}
        </p>
        <p className="mt-0.5 text-[11px] leading-snug text-slate-500 [overflow-wrap:anywhere]">
          {fuel?.label || "Sin estimado"}
          {opcion.recorrido ? ` · ${opcion.recorrido}` : ""}
        </p>
        {opcion.aviso ? <p className="mt-0.5 text-[11px] text-slate-400">{opcion.aviso}</p> : null}
        {costo?.pendiente ? (
          <p className="mt-0.5 text-[11px] text-slate-400">Estamos ubicando hasta dónde llega la ida.</p>
        ) : null}
        {costo?.errorCorte ? (
          <p className="mt-0.5 text-[11px] text-slate-400">No se pudo ubicar el corte de la ida.</p>
        ) : null}
        {listo && costo.circuito ? (
          <>
            <p className="mt-0.5 text-[11px] leading-snug text-slate-700">
              Ida hasta {costo.ciudad || "la parada más lejos"}
              {" · "}
              {formatKm(costo.kmIdaRuta)}
              {costo.kmInternos > 0 ? ` + ${costo.kmInternos} internos` : ""}
            </p>
            <p className="text-[11px] leading-snug tabular-nums text-slate-600">
              Circuito {formatKm(costo.kmCircuito)}
              {" · "}
              {formatCantidad(costo.ida.cantidad, unidad)} ida
              {" · "}
              {formatCantidad(costo.litrosVuelta, unidad)} vuelta
            </p>
          </>
        ) : null}
        {listo && !costo.circuito ? (
          <p className="mt-0.5 text-[11px] leading-snug tabular-nums text-slate-600">
            {costo.kmInternos > 0
              ? `${formatKm(costo.kmRuta)} + ${Math.round(costo.kmInternos)} internos = ${formatKm(costo.km)}`
              : formatKm(costo.km)}
            {" · "}
            {formatCantidad(costo.ida.cantidad, unidad)} ida
            {" · "}
            {formatCantidadVuelta(costo.ida.cantidad, unidad)} vuelta
          </p>
        ) : null}
      </div>
      {opcion.fuelKey ? (
        <CampoNumero etiqueta="Consumo" unidad={`km/${unidad}`}>
          <input
            type="number"
            min="0.1"
            step="0.1"
            value={consumoTexto}
            onChange={(event) => onConsumo(event.target.value)}
            onBlur={onConsumoBlur}
            aria-label={`Consumo de ${opcion.nombre}`}
            className="h-8 min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-2 text-sm tabular-nums text-slate-800"
          />
        </CampoNumero>
      ) : (
        <span className="text-[11px] text-slate-400">—</span>
      )}
      {onKm ? (
        <CampoNumero etiqueta="Km internos">
          <input
            type="number"
            min="0"
            step="1"
            value={kmTexto}
            onChange={(event) => onKm(event.target.value)}
            aria-label={`Km internos de ${opcion.nombre}`}
            className="h-8 w-full rounded-md border border-slate-300 bg-white px-2 text-sm tabular-nums text-slate-800"
          />
        </CampoNumero>
      ) : (
        <CampoNumero etiqueta="Km internos">
          <span className="flex h-8 items-center text-sm tabular-nums text-slate-600" title="Se cargan abajo, en Armar recorrido">
            {Math.round(Number(kmInternos) || 0)}
          </span>
        </CampoNumero>
      )}
      {listo ? (
        <div className="flex w-full flex-col gap-1">
          <FilaMonto
            etiqueta="Ida"
            valor={idaValor}
            copiar={idaValor}
            onChange={(value) => onMonto(idaKey, value)}
          />
          <FilaMonto
            etiqueta="Vuelta"
            valor={vueltaValor}
            copiar={vueltaValor}
            onChange={(value) => onMonto(vueltaKey, value)}
          />
        </div>
      ) : (
        <span />
      )}
    </div>
  );
}

export function BotonCalculadoraCombustible({ grupos, combustible }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button
        type="button"
        title="Calculadora de combustible"
        aria-label="Calculadora de combustible"
        className="mt-1 inline-flex h-6 w-6 items-center justify-center rounded border border-orange-200 bg-white text-orange-700 hover:bg-orange-50"
        onClick={(event) => {
          event.stopPropagation();
          setAbierto(true);
        }}
      >
        <IconCalculator size={14} />
      </button>
      {abierto ? (
        <CalculadoraCombustibleModal
          grupos={grupos}
          combustible={combustible}
          onClose={() => setAbierto(false)}
        />
      ) : null}
    </>
  );
}

export default function CalculadoraCombustibleModal({ grupos, combustible, onClose }) {
  const catalogo = combustible?.catalogo;
  const consumos = combustible?.consumos || {};
  const porId = combustible?.porId || {};

  const [localidades, setLocalidades] = useState([]);
  const [paradas, setParadas] = useState(() => [filaVacia(), filaVacia()]);
  const [kmExtra, setKmExtra] = useState("0");
  const [rutaArmada, setRutaArmada] = useState(null);
  const [calculando, setCalculando] = useState(false);
  const [consumosTexto, setConsumosTexto] = useState({});
  const [kmFila, setKmFila] = useState({});
  const [editados, setEditados] = useState({});
  const [cortes, setCortes] = useState({});
  const cortesVistos = useRef({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("localidades")
        .select("id, localidad, provincias(nombre)")
        .order("localidad");
      if (cancelled || error) return;
      setLocalidades(data || []);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const options = useMemo(
    () =>
      localidades.map((row) => ({
        id: row.id,
        label: row.localidad,
        subLabel: row.provincias?.nombre || "",
      })),
    [localidades],
  );

  const rutaClara = useMemo(() => {
    const listas = (grupos || [])
      .map((grupo) => porId[grupo.id])
      .filter((entrada) => entrada?.status === "listo" && entrada.stops?.length >= 2)
      .map((entrada) => ({
        stops: entrada.stops,
        kmRuta: entrada.kmRuta,
        clave: entrada.stops.map((stop) => stop.id).join(","),
      }));
    const claves = [...new Set(listas.map((item) => item.clave))];
    return claves.length === 1 ? listas[0] : null;
  }, [grupos, porId]);

  const kmExtraNum = (() => {
    const n = Number(String(kmExtra).replace(",", "."));
    return Number.isFinite(n) && n > 0 ? n : 0;
  })();

  const baseEstandar = rutaArmada || (rutaClara
    ? { kmRuta: rutaClara.kmRuta, stops: rutaClara.stops }
    : null);

  const opcionesTransporte = (grupos || []).map((grupo) => {
    const entrada = porId[grupo.id];
    const perfil = entrada?.perfil || perfilCombustibleDeVehiculo(grupo.nombre, grupo.icon);
    const nombre = String(grupo.detalle || grupo.nombre || "Transporte").trim();
    if (!perfil) {
      return {
        id: `t-${grupo.id}`,
        nombre,
        fuelKey: null,
        aviso: "Este vehículo no se estima por ruta.",
        consumoBase: null,
        stops: [],
        kmRuta: null,
        recorrido: "",
        esTransporte: true,
        persistir: false,
      };
    }
    const compartido = consumos[perfil.id] ?? perfil.kmPorUnidad;
    const propio = Number(grupo.kmPorUnidad);
    const consumoBase = Number.isFinite(propio) && propio > 0 ? propio : compartido;
    let aviso = "";
    if (!entrada || entrada.status === "calculando" || entrada.status == null) {
      aviso = "Estamos estimando el recorrido.";
    } else if (entrada.status === "vacio") {
      aviso = "Sin paradas suficientes. Armá el recorrido abajo.";
    } else if (entrada.status === "error") {
      aviso = "No se pudo estimar este recorrido.";
    }
    const stops = entrada?.stops || [];
    return {
      id: `t-${grupo.id}`,
      transporteId: grupo.id,
      nombre,
      fuelKey: perfil.fuelKey,
      consumoBase,
      stops,
      kmRuta: entrada?.status === "listo" ? entrada.kmRuta : null,
      recorrido: stops.map((stop) => stop.localidad).filter(Boolean).join(" → "),
      esTransporte: true,
      aviso,
      persistir: true,
    };
  });

  const opcionesEstandar = baseEstandar
    ? VEHICULOS.map((vehiculo) => ({
        id: `std-${vehiculo.id}`,
        nombre: `${vehiculo.vehiculo} · ${
          FUELS.find((item) => item.key === vehiculo.fuelKey)?.label || ""
        }`,
        fuelKey: vehiculo.fuelKey,
        consumoBase: consumos[vehiculo.id] ?? vehiculo.kmPorUnidad,
        stops: baseEstandar.stops,
        kmRuta: baseEstandar.kmRuta,
        recorrido: (baseEstandar.stops || [])
          .map((stop) => stop.localidad)
          .filter(Boolean)
          .join(" → "),
        kmInternos: kmExtraNum,
        esTransporte: false,
        aviso: "",
        persistir: false,
      }))
    : [];

  const textoConsumo = (opcion) =>
    consumosTexto[opcion.id] != null ? consumosTexto[opcion.id] : String(opcion.consumoBase ?? "");

  const soltarMontos = (id) => {
    setEditados((prev) => {
      const next = { ...prev };
      delete next[`${id}:ida`];
      delete next[`${id}:vuelta`];
      return next;
    });
  };

  const kmDeFila = (id) => {
    const raw = kmFila[id];
    if (raw == null || String(raw).trim() === "") return 0;
    const n = Math.round(Number(String(raw).replace(",", ".")));
    return Number.isFinite(n) && n > 0 ? n : 0;
  };

  const cambiarConsumo = (opcion, value) => {
    setConsumosTexto((prev) => ({ ...prev, [opcion.id]: value }));
    soltarMontos(opcion.id);
  };

  const cambiarKmFila = (opcion, value) => {
    const limpio = String(value).replace(/[^\d]/g, "");
    setKmFila((prev) => ({ ...prev, [opcion.id]: limpio }));
    soltarMontos(opcion.id);
  };

  const firmaCortes = useMemo(() => {
    const claves = [];
    const sumar = (stops) => {
      if (!recorridoEsCircuito(stops)) return;
      claves.push(claveParadas(stops));
    };
    for (const grupo of grupos || []) {
      const entrada = porId[grupo.id];
      if (entrada?.status === "listo") sumar(entrada.stops);
    }
    if (rutaClara?.stops) sumar(rutaClara.stops);
    if (rutaArmada?.stops) sumar(rutaArmada.stops);
    return [...new Set(claves)].sort().join("|");
  }, [grupos, porId, rutaClara, rutaArmada]);

  useEffect(() => {
    if (!firmaCortes) return undefined;
    let cancelled = false;
    const rutas = new Map();
    const sumar = (stops) => {
      if (!recorridoEsCircuito(stops)) return;
      const clave = claveParadas(stops);
      if (!rutas.has(clave)) rutas.set(clave, stops);
    };
    for (const grupo of grupos || []) {
      const entrada = porId[grupo.id];
      if (entrada?.status === "listo") sumar(entrada.stops);
    }
    if (rutaClara?.stops) sumar(rutaClara.stops);
    if (rutaArmada?.stops) sumar(rutaArmada.stops);

    const idsDe = (clave) => {
      const ids = [];
      for (const grupo of grupos || []) {
        const entrada = porId[grupo.id];
        if (entrada?.status === "listo" && claveParadas(entrada.stops) === clave) {
          ids.push(`t-${grupo.id}`);
        }
      }
      const base = rutaArmada?.stops || rutaClara?.stops;
      if (base && claveParadas(base) === clave) {
        for (const vehiculo of VEHICULOS) ids.push(`std-${vehiculo.id}`);
      }
      return ids;
    };

    for (const [clave, stops] of rutas) {
      setCortes((prev) =>
        prev[clave]?.status === "listo" ? prev : { ...prev, [clave]: { status: "calculando" } },
      );
      kmTramosDeRecorrido(stops).then((legs) => {
        if (cancelled) return;
        const corte = legs ? corteDeIda(stops, legs) : null;
        const firma = corte ? `${corte.ciudad}|${Math.round(corte.kmIda * 10)}` : "error";
        const cambio = cortesVistos.current[clave] !== firma;
        cortesVistos.current[clave] = firma;
        setCortes((prev) => ({
          ...prev,
          [clave]: corte
            ? { status: "listo", ciudad: corte.ciudad, kmIda: corte.kmIda }
            : { status: "error" },
        }));
        if (!cambio) return;
        const ids = idsDe(clave);
        setEditados((prev) => {
          const next = { ...prev };
          for (const id of ids) {
            delete next[`${id}:ida`];
            delete next[`${id}:vuelta`];
          }
          return next;
        });
      });
    }
    return () => {
      cancelled = true;
    };
  }, [firmaCortes, grupos, porId, rutaClara, rutaArmada]);

  const guardarConsumo = async (opcion) => {
    if (!opcion.persistir || opcion.transporteId == null) return;
    const texto = textoConsumo(opcion);
    const n = Number(String(texto).replace(",", "."));
    const valor = Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
    const anterior =
      opcion.consumoBase != null ? Math.round(Number(opcion.consumoBase) * 100) / 100 : null;
    if (valor === anterior) return;
    try {
      await guardarConsumoTransporte(opcion.transporteId, valor);
      toast.success("Consumo del transporte guardado");
    } catch (error) {
      toast.error(error?.message || "No se guardó el consumo");
    }
  };

  const calcularParadas = async () => {
    const mapa = new Map(localidades.map((row) => [Number(row.id), row]));
    const elegidas = [];
    for (const fila of paradas) {
      const id = Number(fila.localidadId);
      if (!Number.isInteger(id)) continue;
      const row = mapa.get(id);
      if (!row) continue;
      const prev = elegidas[elegidas.length - 1];
      if (prev && prev.id === id) continue;
      elegidas.push({
        id,
        localidad: row.localidad || "",
        provincia: row.provincias?.nombre || "",
      });
    }
    if (elegidas.length < 2) {
      toast.error("Elegí origen y destino");
      return;
    }
    setCalculando(true);
    try {
      const ruta = await estimarRuta(elegidas);
      setRutaArmada({
        kmRuta: Number(ruta.distanciaMetros) / 1000,
        stops: elegidas,
        desdeCache: ruta.desdeCache === true,
      });
      setEditados((prev) => {
        const next = { ...prev };
        for (const key of Object.keys(next)) {
          if (key.startsWith("std-")) delete next[key];
        }
        return next;
      });
    } catch (error) {
      toast.error(error?.message || "No se pudo estimar el recorrido");
    } finally {
      setCalculando(false);
    }
  };

  const bloques = [
    { titulo: "Transportes de la gira", items: opcionesTransporte },
    { titulo: "Vehículos de referencia", items: opcionesEstandar },
  ];

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-slate-900/40 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Calculadora de combustible"
        className="my-6 w-full max-w-5xl rounded-xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Calculadora de combustible</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Editá el peso si hace falta y copialo. No se carga solo en el viático de cada persona.
            </p>
          </div>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <IconX size={18} />
          </button>
        </div>

        <div className="max-h-[75vh] space-y-5 overflow-y-auto px-4 py-4">
          {bloques.map((bloque) => (
            <section key={bloque.titulo}>
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                {bloque.titulo}
              </h4>
              {bloque.titulo === "Vehículos de referencia" && !baseEstandar ? (
                <p className="text-sm text-slate-500">
                  No hay un recorrido único de la gira. Armá las paradas abajo para ver estos vehículos.
                </p>
              ) : null}
              {bloque.items.length ? (
                <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                  <EncabezadoLista />
                  {bloque.items.map((opcion) => (
                    <OpcionCombustible
                      key={opcion.id}
                      opcion={opcion}
                      catalogo={catalogo}
                      consumoTexto={textoConsumo(opcion)}
                      onConsumo={(value) => cambiarConsumo(opcion, value)}
                      onConsumoBlur={() => guardarConsumo(opcion)}
                      kmTexto={
                        opcion.esTransporte ? (kmFila[opcion.id] ?? "0") : String(opcion.kmInternos || 0)
                      }
                      onKm={opcion.esTransporte ? (value) => cambiarKmFila(opcion, value) : null}
                      kmInternos={
                        opcion.esTransporte ? kmDeFila(opcion.id) : opcion.kmInternos
                      }
                      corte={
                        recorridoEsCircuito(opcion.stops)
                          ? cortes[claveParadas(opcion.stops)] || { status: "calculando" }
                          : null
                      }
                      editados={editados}
                      onMonto={(key, value) =>
                        setEditados((prev) => ({ ...prev, [key]: value }))
                      }
                    />
                  ))}
                </div>
              ) : bloque.titulo === "Transportes de la gira" ? (
                <p className="text-sm text-slate-500">Esta gira no tiene transportes cargados.</p>
              ) : null}
              {bloque.titulo === "Vehículos de referencia" && baseEstandar ? (
                <p className="mt-2 text-[11px] text-slate-400">
                  {rutaArmada
                    ? rutaArmada.desdeCache
                      ? "Recorrido guardado."
                      : "Recorrido calculado ahora."
                    : "Mismo recorrido de los transportes de la gira."}{" "}
                  El consumo es el de Gestión. Si lo cambiás acá, no pisa el catálogo: solo esta cuenta.
                  Si el recorrido vuelve al origen, la vuelta es el circuito completo. Si no, es el peso de la ida por dos.
                </p>
              ) : null}
            </section>
          ))}

          <section className="rounded-lg border border-slate-200 p-3">
            <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Armar recorrido
                </h4>
                <p className="mt-0.5 text-xs text-slate-500">
                  Origen, escalas y destino. Estos km internos suman solo a los vehículos de referencia.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setParadas((prev) => [...prev, filaVacia()])}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-600 hover:border-slate-300"
              >
                <IconPlus size={14} />
                Parada
              </button>
            </div>
            <div className="space-y-2">
              {paradas.map((fila, index) => (
                <div key={fila.key} className="flex items-center gap-2">
                  <span className="w-4 text-xs font-bold text-slate-400">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <SearchableSelect
                      options={options}
                      value={fila.localidadId}
                      onChange={(id) =>
                        setParadas((prev) =>
                          prev.map((item) =>
                            item.key === fila.key ? { ...item, localidadId: id || "" } : item,
                          ),
                        )
                      }
                      placeholder={index === 0 ? "Origen" : "Destino o escala"}
                    />
                  </div>
                  <button
                    type="button"
                    aria-label="Subir parada"
                    disabled={index === 0}
                    onClick={() =>
                      setParadas((prev) => {
                        const next = [...prev];
                        const [item] = next.splice(index, 1);
                        next.splice(index - 1, 0, item);
                        return next;
                      })
                    }
                    className="rounded-md p-1 text-slate-400 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <IconChevronUp size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="Bajar parada"
                    disabled={index === paradas.length - 1}
                    onClick={() =>
                      setParadas((prev) => {
                        const next = [...prev];
                        const [item] = next.splice(index, 1);
                        next.splice(index + 1, 0, item);
                        return next;
                      })
                    }
                    className="rounded-md p-1 text-slate-400 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <IconChevronDown size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="Quitar parada"
                    onClick={() =>
                      setParadas((prev) =>
                        prev.length <= 2
                          ? prev.map((item) =>
                              item.key === fila.key ? { ...item, localidadId: "" } : item,
                            )
                          : prev.filter((item) => item.key !== fila.key),
                      )
                    }
                    className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <IconTrash size={16} />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs text-slate-600">
                Km internos
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={kmExtra}
                  onChange={(event) => {
                    setKmExtra(event.target.value);
                    setEditados((prev) => {
                      const next = { ...prev };
                      for (const key of Object.keys(next)) {
                        if (key.startsWith("std-")) delete next[key];
                      }
                      return next;
                    });
                  }}
                  className="h-8 w-20 rounded-md border border-slate-300 px-2 text-sm"
                />
              </label>
              <button
                type="button"
                onClick={calcularParadas}
                disabled={calculando}
                className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-3 py-2 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-60"
              >
                {calculando ? <IconLoader size={16} /> : null}
                {calculando ? "Calculando…" : "Calcular recorrido"}
              </button>
              {rutaArmada ? (
                <span className="text-sm font-semibold text-slate-700">
                  {formatKm(rutaArmada.kmRuta)}
                </span>
              ) : null}
            </div>
          </section>
        </div>
      </div>
    </div>,
    document.body,
  );
}
