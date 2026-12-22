import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import SearchableSelect from "../../ui/SearchableSelect";
import ConsumoUnidadToggle from "../../ui/ConsumoUnidadToggle";
import { useConsumoUnidadVista } from "../../../hooks/useConsumoUnidadVista";
import {
  IconBusGrande,
  IconCalculator,
  IconChevronDown,
  IconChevronRight,
  IconChevronUp,
  IconDollarSign,
  IconLoader,
  IconPlus,
  IconTrash,
  IconX,
} from "../../ui/Icons";
import {
  FUELS,
  VEHICULOS,
  armarCostoCombustible,
  formatArs,
  formatCantidad,
  formatKm,
  consumoPropioTransporte,
  etiquetaConsumoVista,
  kmPorUnidadDesdeVista,
  perfilCombustibleDeCatalogo,
  precioConOverride,
  recorridoEsCircuito,
  textoConsumoVista,
  unidadCombustibleDeTipo,
  aplicarAjustesManuales,
  PRECIOS_REFERENCIA,
} from "../../../utils/combustibleRuta";
import {
  estimarRuta,
  guardarConsumoTransporte,
  kmParDeLocalidades,
} from "../../../services/combustibleRutaService";
import { supabase } from "../../../services/supabase";
import { BotonCopiarMonto } from "./CombustibleMontoLinea";
import CatalogoTransportesTab from "./CatalogoTransportesTab";
import PreciosCombustibleBloque from "../../combustible/PreciosCombustibleBloque";
import {
  leerFilaPrecios,
  leerOverridesPrecios,
} from "../../../services/combustibleRutaService";

let filaSeq = 1;
function filaVacia() {
  filaSeq += 1;
  return { key: `c-${filaSeq}`, localidadId: "" };
}

function filaDesdeStop(stop) {
  filaSeq += 1;
  return { key: `c-${filaSeq}`, localidadId: stop?.id ?? "" };
}

function paradasDesdeStops(stops) {
  if (stops?.length) return stops.map(filaDesdeStop);
  return [filaVacia(), filaVacia()];
}

function rolParada(index, total) {
  if (index <= 0) return "Origen";
  if (index === total - 1) return "Destino";
  return "Escala";
}

function mapaLocalidades(localidades) {
  return new Map((localidades || []).map((row) => [Number(row.id), row]));
}

function stopsDesdeParadas(paradas, mapa) {
  const elegidas = [];
  for (const fila of paradas || []) {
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
  return elegidas;
}

function idsDeParadas(paradas) {
  return (paradas || [])
    .map((fila) => Number(fila.localidadId))
    .filter((id) => Number.isInteger(id));
}

function mismaSecuencia(paradas, stops) {
  const ids = idsDeParadas(paradas);
  const stopIds = (stops || []).map((stop) => Number(stop.id)).filter((id) => Number.isInteger(id));
  if (ids.length !== stopIds.length) return false;
  return ids.every((id, index) => id === stopIds[index]);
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

function stopsDeFila(sesion, entrada) {
  if (sesion?.tocado) return sesion.stops || [];
  if (sesion?.stops?.length) return sesion.stops;
  return entrada?.stops || [];
}

function perfilParaFuel(fuelKey, perfilBase) {
  if (!fuelKey) return perfilBase || null;
  if (perfilBase?.fuelKey === fuelKey) return perfilBase;
  const mismaFamilia = VEHICULOS.find(
    (item) => item.fuelKey === fuelKey && perfilBase && item.vehiculo === perfilBase.vehiculo,
  );
  return mismaFamilia || VEHICULOS.find((item) => item.fuelKey === fuelKey) || perfilBase || null;
}

function consumoParaFuel(fuelKey, perfilBase, consumos, consumoPropio) {
  if (perfilBase?.fuelKey === fuelKey) {
    const propio = Number(consumoPropio);
    if (Number.isFinite(propio) && propio > 0) return propio;
    return consumos?.[perfilBase.id] ?? perfilBase.kmPorUnidad;
  }
  const perfil = perfilParaFuel(fuelKey, perfilBase);
  if (!perfil) return null;
  return consumos?.[perfil.id] ?? perfil.kmPorUnidad;
}

function precioDeFila(fuelKey, stops, catalogo, overrides) {
  if (!fuelKey) return null;
  const info = precioConOverride(fuelKey, stops, catalogo, overrides);
  return info.precio;
}

function stopsConLocalidad(stops) {
  return (stops || []).filter((stop) => stop?.localidad);
}

function textoRecorridoPrecios(stops, nombre) {
  const ciudades = stopsConLocalidad(stops)
    .map((stop) => stop.localidad)
    .filter(Boolean);
  if (ciudades.length < 2) return "";
  const camino = ciudades.join(" → ");
  return nombre ? `${nombre}: ${camino}` : camino;
}

/**
 * Paradas del bloque Precios zona fría: el transporte expandido, si no el
 * primero con recorrido, si no el recorrido armado. No promedia transportes.
 */
function recorridoParaPrecios({ opcionesTransporte, abiertas, rutaArmada, paradasArmadas }) {
  const conParadas = (opcionesTransporte || []).filter(
    (opcion) => stopsConLocalidad(opcion.stops).length >= 2,
  );
  const expandido = conParadas.find((opcion) => abiertas?.[opcion.id]);
  const elegido = expandido || conParadas[0] || null;
  if (elegido) {
    return {
      stops: elegido.stops,
      rotulo: textoRecorridoPrecios(elegido.stops, elegido.nombre),
    };
  }
  const armado = rutaArmada?.stops?.length >= 2 ? rutaArmada.stops : paradasArmadas;
  return {
    stops: armado || [],
    rotulo:
      stopsConLocalidad(armado).length >= 2
        ? textoRecorridoPrecios(armado, "Recorrido armado")
        : "",
  };
}

function costoDe({ kmRuta, kmInternos, kmPorUnidad, fuelKey, stops, catalogo, overrides }) {
  if (kmRuta == null) return null;
  const precio = precioDeFila(fuelKey, stops, catalogo, overrides);
  const extraRaw = Number(kmInternos);
  const extra = Number.isFinite(extraRaw) && extraRaw > 0 ? extraRaw : 0;
  const simple = armarCostoCombustible({
    kmRuta,
    kmInternos: extra,
    kmPorUnidad: Number(kmPorUnidad),
    precio,
  });
  if (!simple) return null;
  return { circuito: recorridoEsCircuito(stops), ...simple };
}

function extraKm(kmInternos) {
  const extraRaw = Number(kmInternos);
  return Number.isFinite(extraRaw) && extraRaw > 0 ? extraRaw : 0;
}

function resumenKmColapsado({ kmRuta, kmInternos, stops }) {
  if (kmRuta == null || !Number.isFinite(Number(kmRuta))) return { km: "—", nota: "" };
  const extra = extraKm(kmInternos);
  const circuito = recorridoEsCircuito(stops);
  const base = Math.round(Number(kmRuta));
  const total = base + extra;
  const etiqueta = circuito ? "circuito" : "";
  const internos = extra > 0 ? `incluye ${Math.round(extra)} internos` : "";
  const nota = [etiqueta, internos].filter(Boolean).join(" · ");
  return {
    km: formatKm(total),
    nota,
  };
}

function montoVisible(editado, calculado) {
  if (editado != null && String(editado).trim() !== "") {
    const n = Number(String(editado).replace(",", "."));
    if (Number.isFinite(n)) return formatArs(n);
  }
  if (calculado == null || !Number.isFinite(Number(calculado))) return "—";
  return formatArs(Math.round(Number(calculado)));
}

function paresDeParadas(paradas, mapa) {
  const pares = [];
  for (let i = 0; i < (paradas || []).length - 1; i += 1) {
    const idA = Number(paradas[i]?.localidadId);
    const idB = Number(paradas[i + 1]?.localidadId);
    if (!Number.isInteger(idA) || !Number.isInteger(idB) || idA === idB) continue;
    const a = mapa.get(idA);
    const b = mapa.get(idB);
    if (!a || !b) continue;
    pares.push({
      clave: `${idA},${idB}`,
      a: { id: idA, localidad: a.localidad || "", provincia: a.provincias?.nombre || "" },
      b: { id: idB, localidad: b.localidad || "", provincia: b.provincias?.nombre || "" },
    });
  }
  return pares;
}

function textoKmTramo(paradas, index, kmPares) {
  const idA = Number(paradas[index]?.localidadId);
  const idB = Number(paradas[index + 1]?.localidadId);
  if (!Number.isInteger(idA) || !Number.isInteger(idB)) return "";
  if (idA === idB) return "—";
  const valor = kmPares?.[`${idA},${idB}`];
  if (valor === undefined) return "…";
  if (valor == null || !(Number(valor) > 0)) return "—";
  return formatKm(valor);
}

const COLUMNAS = "grid grid-cols-[minmax(22rem,1fr)_11rem_6.5rem_12rem] gap-x-3";
const COLUMNAS_COLAPSADAS = "grid grid-cols-[minmax(0,1fr)_8.5rem_minmax(8rem,auto)] gap-x-3";

function FilaMonto({ valor, onChange, copiar, nombre }) {
  return (
    <label className="grid grid-cols-[minmax(0,1fr)_4rem] items-center gap-1">
      <input
        type="number"
        step="1"
        value={valor}
        onChange={(event) => onChange(event.target.value)}
        className="h-8 w-full rounded-md border border-slate-300 bg-white px-2 text-right text-sm font-semibold tabular-nums text-slate-900"
        aria-label={`Pesos de ${nombre}`}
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
    <div className={`${COLUMNAS_COLAPSADAS} items-end px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-slate-400`}>
      <span className="whitespace-nowrap">Vehículo</span>
      <span>Km</span>
      <span className="text-right">Pesos</span>
    </div>
  );
}

function EncabezadoExpandido() {
  return (
    <div className={`${COLUMNAS} items-end border-t border-slate-100 px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-slate-400`}>
      <span className="whitespace-nowrap">Recorrido</span>
      <span>Consumo</span>
      <span className="whitespace-nowrap">Km internos</span>
      <span className="text-right">Pesos</span>
    </div>
  );
}

function RecorridoEtiquetado({ stops, vacio }) {
  const lista = (stops || []).filter((stop) => stop?.localidad);
  if (lista.length < 2) {
    return (
      <p className="text-[11px] leading-snug text-slate-400">
        {vacio || "Todavía no hay origen y destino para calcular."}
      </p>
    );
  }
  const origen = lista[0].localidad;
  const destino = lista[lista.length - 1].localidad;
  return (
    <div className="mt-1">
      <p className="text-[11px] font-semibold leading-snug text-slate-700">
        De {origen} a {destino}
      </p>
      <ol className="mt-1 space-y-0.5">
        {lista.map((stop, index) => (
          <li key={`${stop.id}-${index}`} className="flex items-baseline gap-2 text-[11px] leading-snug">
            <span className="w-14 shrink-0 font-medium text-slate-400">{rolParada(index, lista.length)}</span>
            <span className="min-w-0 text-slate-700 [overflow-wrap:anywhere]">{stop.localidad}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function EditorParadas({ paradas = [], options, onChange, compacto, kmPares }) {
  const total = paradas.length;
  const mover = (index, delta) => {
    const destino = index + delta;
    if (destino < 0 || destino >= total) return;
    const next = [...paradas];
    const [item] = next.splice(index, 1);
    next.splice(destino, 0, item);
    onChange(next);
  };
  return (
    <div className={compacto ? "mt-1.5 space-y-1" : "space-y-1"}>
      {paradas.map((fila, index) => {
        const kmTramo = index < total - 1 ? textoKmTramo(paradas, index, kmPares) : "";
        return (
          <div key={fila.key}>
            <div className="grid grid-cols-[4.5rem_minmax(12rem,1fr)_auto] items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                {rolParada(index, total)}
              </span>
              <div className="min-w-[12rem]">
                <SearchableSelect
                  options={options}
                  value={fila.localidadId}
                  onChange={(id) =>
                    onChange(
                      paradas.map((item) =>
                        item.key === fila.key ? { ...item, localidadId: id || "" } : item,
                      ),
                    )
                  }
                  placeholder={index === 0 ? "Origen" : index === total - 1 ? "Destino" : "Escala"}
                />
              </div>
              <div className="flex items-center">
                <button
                  type="button"
                  aria-label="Subir parada"
                  disabled={index === 0}
                  onClick={() => mover(index, -1)}
                  className="rounded-md p-1 text-slate-400 hover:bg-slate-100 disabled:opacity-30"
                >
                  <IconChevronUp size={16} />
                </button>
                <button
                  type="button"
                  aria-label="Bajar parada"
                  disabled={index === total - 1}
                  onClick={() => mover(index, 1)}
                  className="rounded-md p-1 text-slate-400 hover:bg-slate-100 disabled:opacity-30"
                >
                  <IconChevronDown size={16} />
                </button>
                <button
                  type="button"
                  aria-label="Quitar parada"
                  onClick={() =>
                    onChange(
                      total <= 2
                        ? paradas.map((item) =>
                            item.key === fila.key ? { ...item, localidadId: "" } : item,
                          )
                        : paradas.filter((item) => item.key !== fila.key),
                    )
                  }
                  className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <IconTrash size={16} />
                </button>
              </div>
            </div>
            {kmTramo ? (
              <p className="pl-[4.5rem] text-[11px] tabular-nums text-slate-500" aria-label="Kilómetros de este tramo">
                {kmTramo}
              </p>
            ) : null}
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => onChange([...paradas, filaVacia()])}
        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-600 hover:border-slate-300"
      >
        <IconPlus size={14} />
        Parada
      </button>
    </div>
  );
}

function FilaColapsada({
  opcion,
  kmInternos,
  catalogo,
  overrides,
  consumoTexto,
  editados,
  abierta,
  onToggle,
}) {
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
          overrides,
        })
      : null;
  const listo = Boolean(costo?.costo);
  const resumen = resumenKmColapsado({
    kmRuta: opcion.kmRuta,
    kmInternos,
    stops: opcion.stops,
  });
  const montoTexto = listo
    ? montoVisible(editados[opcion.id], costo.total ?? costo.costo.total)
    : "—";

  return (
    <button
      type="button"
      aria-expanded={abierta}
      onClick={onToggle}
      className={`${COLUMNAS_COLAPSADAS} w-full items-center border-t border-slate-100 px-3 py-2.5 text-left hover:bg-slate-50`}
    >
      <span className="flex min-w-0 items-center gap-2">
        {abierta ? (
          <IconChevronDown size={16} className="shrink-0 text-slate-400" />
        ) : (
          <IconChevronRight size={16} className="shrink-0 text-slate-400" />
        )}
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-slate-800">{opcion.nombre}</span>
          {opcion.nombreVehiculo ? (
            <span className="block truncate text-[11px] leading-snug text-slate-500">
              {opcion.nombreVehiculo}
            </span>
          ) : null}
        </span>
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold tabular-nums text-slate-800">{resumen.km}</span>
        {resumen.nota ? (
          <span className="block text-[10px] leading-snug text-slate-400">{resumen.nota}</span>
        ) : null}
      </span>
      <span className="text-right text-xs font-semibold tabular-nums text-slate-800">
        {montoTexto}
      </span>
    </button>
  );
}

function OpcionCombustible({
  opcion,
  catalogo,
  overrides,
  consumoTexto,
  consumoVistaTexto,
  unidadConsumo,
  onConsumo,
  onConsumoBlur,
  kmTexto,
  onKm,
  kmInternos,
  editados,
  onMonto,
  options,
  onParadas,
  onFuel,
  kmPares,
}) {
  const fuel = FUELS.find((item) => item.key === opcion.fuelKey);
  const consumo = consumoNumero(consumoTexto, opcion.consumoBase);
  const precio = precioDeFila(opcion.fuelKey, opcion.stops, catalogo, overrides);
  const costo =
    opcion.kmRuta != null
      ? costoDe({
          kmRuta: opcion.kmRuta,
          kmInternos,
          kmPorUnidad: consumo,
          fuelKey: opcion.fuelKey,
          stops: opcion.stops,
          catalogo,
          overrides,
        })
      : null;
  const listo = Boolean(costo?.costo);
  const montoValor =
    editados[opcion.id] != null
      ? editados[opcion.id]
      : enteroInicial(listo ? (costo.total ?? costo.costo.total) : null);
  const unidad = fuel?.unidad || "L";

  return (
    <div>
      <EncabezadoExpandido />
      <div className={`${COLUMNAS} items-start px-3 py-2.5`}>
      <div className="min-w-0">
        {opcion.fuelKey && onFuel ? (
          <div className="mt-1 flex items-center gap-2">
            <select
              value={opcion.fuelKey}
              onChange={(event) => onFuel(event.target.value)}
              aria-label={`Combustible de ${opcion.nombre}`}
              className="h-8 min-w-[16.5rem] rounded-md border border-slate-300 bg-white px-2 text-xs font-medium text-slate-800"
            >
              {FUELS.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label}
                </option>
              ))}
            </select>
            <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-700">
              {precio != null ? `${formatArs(precio, 1)} / ${unidad}` : "Sin precio"}
            </span>
          </div>
        ) : (
          <p className="text-[11px] leading-snug text-slate-500">
            {fuel?.label || "Sin estimado"}
          </p>
        )}
        {onParadas ? (
          <>
            <p className="mt-1 text-[10px] leading-snug text-slate-400">
              Estos cambios valen solo en esta calculadora. No se guardan en el transporte.
            </p>
            <EditorParadas
              paradas={opcion.paradas}
              options={options}
              onChange={onParadas}
              compacto
              kmPares={kmPares}
            />
          </>
        ) : (
          <RecorridoEtiquetado
            stops={opcion.stops}
            vacio="Armá el recorrido abajo para ver de dónde a dónde calcula."
          />
        )}
        {opcion.aviso ? <p className="mt-0.5 text-[11px] text-slate-400">{opcion.aviso}</p> : null}
        {listo ? (
          <p className="mt-0.5 text-[11px] leading-snug tabular-nums text-slate-600">
            {costo.circuito ? "Circuito " : ""}
            {costo.kmInternos > 0
              ? `${formatKm(costo.kmRuta)} + ${Math.round(costo.kmInternos)} internos = ${formatKm(costo.km)}`
              : formatKm(costo.km)}
            {" · "}
            {formatCantidad(costo.costo.cantidad, unidad)}
          </p>
        ) : null}
      </div>
      {opcion.fuelKey ? (
        <CampoNumero etiqueta="Consumo" unidad={unidadConsumo || `km/${unidad}`}>
          <input
            type="number"
            min="0"
            step="0.1"
            value={consumoVistaTexto ?? consumoTexto}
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
        <FilaMonto
          nombre={opcion.nombre}
          valor={montoValor}
          copiar={montoValor}
          onChange={(value) => onMonto(opcion.id, value)}
        />
      ) : (
        <span />
      )}
      </div>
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
  const consumos = combustible?.consumos || {};
  const porId = combustible?.porId || {};

  const [localidades, setLocalidades] = useState([]);
  const [paradas, setParadas] = useState(() => [filaVacia(), filaVacia()]);
  const [kmExtra, setKmExtra] = useState("0");
  const [rutaArmada, setRutaArmada] = useState(null);
  const [calculando, setCalculando] = useState(false);
  const [consumosTexto, setConsumosTexto] = useState({});
  const [consumoVistaTexto, setConsumoVistaTexto] = useState({});
  const [consumoVistaUnidad, setConsumoVistaUnidad] = useConsumoUnidadVista();
  const [pestana, setPestana] = useState("calculadora");
  const [catalogoPorId, setCatalogoPorId] = useState({});
  const [filaPrecios, setFilaPrecios] = useState(null);
  const [overridesPrecios, setOverridesPrecios] = useState(() => leerOverridesPrecios());
  const [kmFila, setKmFila] = useState({});
  const [editados, setEditados] = useState({});
  const [tiposFila, setTiposFila] = useState({});
  const [abiertas, setAbiertas] = useState({});
  const [kmPares, setKmPares] = useState({});
  const [sesionFilas, setSesionFilas] = useState(() => {
    const init = {};
    for (const grupo of grupos || []) {
      init[grupo.id] = {
        tocado: false,
        paradas: [filaVacia(), filaVacia()],
        stops: [],
        kmRuta: null,
        status: null,
      };
    }
    return init;
  });
  const calcSeq = useRef({});
  const paresPedidos = useRef(new Set());
  const localidadesRef = useRef(localidades);
  localidadesRef.current = localidades;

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
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("transportes")
        .select("id, nombre, patente, tipo_combustible, km_por_unidad, icon");
      if (cancelled || error) return;
      const mapa = {};
      for (const row of data || []) {
        mapa[Number(row.id)] = row;
      }
      setCatalogoPorId(mapa);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    leerFilaPrecios()
      .then((row) => {
        if (!cancelled && row?.nacional) setFilaPrecios(row);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const catalogo = useMemo(
    () => aplicarAjustesManuales(filaPrecios) || combustible?.catalogo || PRECIOS_REFERENCIA,
    [filaPrecios, combustible?.catalogo],
  );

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

  useEffect(() => {
    setSesionFilas((prev) => {
      let cambio = false;
      const next = { ...prev };
      for (const grupo of grupos || []) {
        if (prev[grupo.id]?.tocado) continue;
        const entrada = porId[grupo.id];
        const stops = entrada?.stops || [];
        const kmRuta = entrada?.status === "listo" ? entrada.kmRuta : null;
        const status =
          entrada?.status ||
          (stops.length >= 2 ? "calculando" : "vacio");
        const actual = prev[grupo.id];
        if (
          actual &&
          mismaSecuencia(actual.paradas, stops) &&
          actual.status === status &&
          actual.kmRuta === kmRuta
        ) {
          continue;
        }
        cambio = true;
        next[grupo.id] = {
          tocado: false,
          paradas: actual && mismaSecuencia(actual.paradas, stops) ? actual.paradas : paradasDesdeStops(stops),
          stops,
          kmRuta,
          status,
        };
      }
      return cambio ? next : prev;
    });
  }, [grupos, porId]);

  useEffect(() => {
    if (!localidades.length) return;
    const mapa = mapaLocalidades(localidades);
    for (const grupo of grupos || []) {
      const sesion = sesionFilas[grupo.id];
      if (!sesion?.tocado) continue;
      const stops = stopsDesdeParadas(sesion.paradas, mapa);
      if (claveParadas(stops) === claveParadas(sesion.stops) && sesion.status !== "calculando") {
        continue;
      }
      if (sesion.status === "calculando" && claveParadas(stops) === claveParadas(sesion.stops)) {
        continue;
      }
      recalcularFila(grupo.id, sesion.paradas);
    }
    // Solo al cargar el catálogo: las ediciones posteriores ya recalculan solas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localidades]);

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

  const paradasArmadas = useMemo(() => {
    const mapa = mapaLocalidades(localidades);
    return stopsDesdeParadas(paradas, mapa);
  }, [paradas, localidades]);

  useEffect(() => {
    if (!localidades.length) return undefined;
    const mapa = mapaLocalidades(localidades);
    const pares = [...paresDeParadas(paradas, mapa)];
    for (const grupo of grupos || []) {
      if (!abiertas[`t-${grupo.id}`]) continue;
      pares.push(...paresDeParadas(sesionFilas[grupo.id]?.paradas, mapa));
    }
    const vistos = new Set();
    for (const par of pares) {
      if (vistos.has(par.clave) || paresPedidos.current.has(par.clave)) continue;
      vistos.add(par.clave);
      paresPedidos.current.add(par.clave);
      kmParDeLocalidades(par.a, par.b).then((km) => {
        setKmPares((prev) => ({ ...prev, [par.clave]: km }));
      });
    }
    return undefined;
  }, [localidades, paradas, grupos, abiertas, sesionFilas]);

  const gruposCatalogo = (grupos || []).map((grupo) => {
    const idVehiculo = Number(grupo.idVehiculo);
    const row = Number.isInteger(idVehiculo) ? catalogoPorId[idVehiculo] : null;
    if (!row) return grupo;
    return {
      ...grupo,
      nombre: row.nombre || grupo.nombre,
      nombreVehiculo: row.nombre || grupo.nombreVehiculo,
      icon: row.icon || grupo.icon,
      kmCatalogo:
        row.km_por_unidad == null || row.km_por_unidad === ""
          ? null
          : Number(row.km_por_unidad),
      tipoCombustible: row.tipo_combustible || null,
    };
  });

  const opcionesTransporte = gruposCatalogo.map((grupo) => {
    const entrada = porId[grupo.id];
    const sesion = sesionFilas[grupo.id];
    const perfil = perfilCombustibleDeCatalogo(
      grupo.nombre,
      grupo.icon,
      grupo.tipoCombustible,
    );
    const nombreTransporte = String(grupo.detalle || "").trim();
    const nombreVehiculoCatalogo = String(grupo.nombreVehiculo || "").trim();
    const nombre = nombreTransporte || nombreVehiculoCatalogo || "Transporte";
    const nombreVehiculo =
      nombreVehiculoCatalogo && nombreVehiculoCatalogo !== nombre
        ? nombreVehiculoCatalogo
        : "";
    if (!perfil) {
      return {
        id: `t-${grupo.id}`,
        nombre,
        nombreVehiculo,
        fuelKey: null,
        aviso: "Este vehículo no se estima por ruta.",
        consumoBase: null,
        stops: [],
        paradas: [],
        kmRuta: null,
        esTransporte: true,
        persistir: false,
        editable: false,
      };
    }
    const fuelOriginal = perfil.fuelKey;
    const fuelKey = tiposFila[`t-${grupo.id}`] || fuelOriginal;
    const consumoPropio = consumoPropioTransporte(grupo.kmPorUnidad, grupo.kmCatalogo);
    const consumoBase = consumoParaFuel(fuelKey, perfil, consumos, consumoPropio);
    const status = sesion?.status || entrada?.status;
    const stops = stopsDeFila(sesion, entrada);
    let aviso = "";
    if (status === "calculando" || status == null) {
      aviso = "Estamos estimando el recorrido.";
    } else if (status === "vacio") {
      aviso = "Sin paradas suficientes. Elegí origen y destino en esta fila.";
    } else if (status === "error") {
      aviso = "No se pudo estimar este recorrido.";
    }
    return {
      id: `t-${grupo.id}`,
      transporteId: grupo.id,
      nombre,
      nombreVehiculo,
      fuelKey,
      fuelOriginal,
      perfil,
      consumoBase,
      stops,
      paradas: sesion?.paradas || [],
      kmRuta: status === "listo" ? (sesion?.kmRuta ?? entrada?.kmRuta) : null,
      esTransporte: true,
      aviso,
      persistir: fuelKey === fuelOriginal,
      editable: true,
    };
  });

  const opcionesEstandar = baseEstandar
    ? VEHICULOS.map((vehiculo) => {
        const fuelOriginal = vehiculo.fuelKey;
        const fuelKey = tiposFila[`std-${vehiculo.id}`] || fuelOriginal;
        return {
          id: `std-${vehiculo.id}`,
          nombre: `${vehiculo.vehiculo} · ${
            FUELS.find((item) => item.key === fuelOriginal)?.label || ""
          }`,
          fuelKey,
          fuelOriginal,
          perfil: vehiculo,
          consumoBase: consumoParaFuel(fuelKey, vehiculo, consumos, null),
          stops: baseEstandar.stops,
          kmRuta: baseEstandar.kmRuta,
          kmInternos: kmExtraNum,
          esTransporte: false,
          aviso: "",
          persistir: false,
          editable: false,
        };
      })
    : [];

  const textoConsumo = (opcion) =>
    consumosTexto[opcion.id] != null ? consumosTexto[opcion.id] : String(opcion.consumoBase ?? "");

  const textoConsumoVisible = (opcion) => {
    if (consumoVistaTexto[opcion.id] != null) return consumoVistaTexto[opcion.id];
    return textoConsumoVista(textoConsumo(opcion), consumoVistaUnidad);
  };

  const soltarMontos = (id) => {
    setEditados((prev) => {
      if (prev[id] == null) return prev;
      const next = { ...prev };
      delete next[id];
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
    setConsumoVistaTexto((prev) => ({ ...prev, [opcion.id]: value }));
    if (String(value ?? "").trim() === "") {
      setConsumosTexto((prev) => ({ ...prev, [opcion.id]: "" }));
      soltarMontos(opcion.id);
      return;
    }
    const km = kmPorUnidadDesdeVista(value, consumoVistaUnidad, textoConsumo(opcion));
    if (km == null) {
      soltarMontos(opcion.id);
      return;
    }
    setConsumosTexto((prev) => ({ ...prev, [opcion.id]: String(km) }));
    soltarMontos(opcion.id);
  };

  const cambiarKmFila = (opcion, value) => {
    const limpio = String(value).replace(/[^\d]/g, "");
    setKmFila((prev) => ({ ...prev, [opcion.id]: limpio }));
    soltarMontos(opcion.id);
  };

  const cambiarTipo = (opcion, fuelKey) => {
    if (!FUELS.some((item) => item.key === fuelKey)) return;
    setTiposFila((prev) => ({ ...prev, [opcion.id]: fuelKey }));
    const grupoFila = opcion.esTransporte
      ? gruposCatalogo.find((grupo) => grupo.id === opcion.transporteId)
      : null;
    const consumo = consumoParaFuel(
      fuelKey,
      opcion.perfil,
      consumos,
      grupoFila ? consumoPropioTransporte(grupoFila.kmPorUnidad, grupoFila.kmCatalogo) : null,
    );
    setConsumosTexto((prev) => ({
      ...prev,
      [opcion.id]: consumo != null ? String(consumo) : "",
    }));
    setConsumoVistaTexto((prev) => {
      if (prev[opcion.id] == null) return prev;
      const next = { ...prev };
      delete next[opcion.id];
      return next;
    });
    soltarMontos(opcion.id);
  };

  const recalcularFila = async (grupoId, nuevasParadas) => {
    const seq = (calcSeq.current[grupoId] || 0) + 1;
    calcSeq.current[grupoId] = seq;
    const mapa = mapaLocalidades(localidadesRef.current);
    const stops = stopsDesdeParadas(nuevasParadas, mapa);
    soltarMontos(`t-${grupoId}`);
    if (stops.length < 2) {
      setSesionFilas((prev) => ({
        ...prev,
        [grupoId]: {
          tocado: true,
          paradas: nuevasParadas,
          stops,
          kmRuta: null,
          status: "vacio",
        },
      }));
      return;
    }
    setSesionFilas((prev) => ({
      ...prev,
      [grupoId]: {
        tocado: true,
        paradas: nuevasParadas,
        stops,
        kmRuta: prev[grupoId]?.kmRuta ?? null,
        status: "calculando",
      },
    }));
    try {
      const ruta = await estimarRuta(stops);
      if (calcSeq.current[grupoId] !== seq) return;
      setSesionFilas((prev) => ({
        ...prev,
        [grupoId]: {
          tocado: true,
          paradas: nuevasParadas,
          stops,
          kmRuta: Number(ruta.distanciaMetros) / 1000,
          status: "listo",
        },
      }));
    } catch {
      if (calcSeq.current[grupoId] !== seq) return;
      setSesionFilas((prev) => ({
        ...prev,
        [grupoId]: {
          tocado: true,
          paradas: nuevasParadas,
          stops,
          kmRuta: null,
          status: "error",
        },
      }));
    }
  };

  const cambiarParadasFila = (grupoId, nuevasParadas) => {
    const actual = sesionFilas[grupoId];
    const soloVacias =
      idsDeParadas(nuevasParadas).join(",") === idsDeParadas(actual?.paradas).join(",");
    setSesionFilas((prev) => ({
      ...prev,
      [grupoId]: {
        ...(prev[grupoId] || {}),
        tocado: true,
        paradas: nuevasParadas,
      },
    }));
    if (soloVacias && nuevasParadas.some((fila) => !Number.isInteger(Number(fila.localidadId)))) {
      return;
    }
    if (!localidadesRef.current.length) return;
    recalcularFila(grupoId, nuevasParadas);
  };

  const guardarConsumo = async (opcion) => {
    setConsumoVistaTexto((prev) => {
      if (prev[opcion.id] == null) return prev;
      const next = { ...prev };
      delete next[opcion.id];
      return next;
    });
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
    const mapa = mapaLocalidades(localidades);
    const elegidas = stopsDesdeParadas(paradas, mapa);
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

  const recorridoPrecios = recorridoParaPrecios({
    opcionesTransporte,
    abiertas,
    rutaArmada,
    paradasArmadas,
  });

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-slate-900/40 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Calculadora de combustible"
        className="my-6 w-full max-w-7xl rounded-xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Calculadora de combustible</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {pestana === "transportes"
                ? "Catálogo de Datos → Transporte: combustible estándar y consumo promedio de cada vehículo. El toggle cambia solo cómo ves y editás el consumo."
                : pestana === "precios"
                  ? "Precios zona fría del recorrido y catálogo nacional. Guardar escribe la fila compartida que ven todos."
                  : "Cada vehículo arranca cerrado: nombre, kilómetros y el monto del recorrido. Abrilo para cambiar paradas, combustible y pesos. Esos cambios valen solo para esta cuenta. Copiá el peso si hace falta. No se carga solo en el viático de cada persona."}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <div
                className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5"
                role="tablist"
                aria-label="Secciones de la calculadora"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={pestana === "calculadora"}
                  onClick={() => setPestana("calculadora")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold ${
                    pestana === "calculadora"
                      ? "bg-white text-slate-800 shadow-sm"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <IconCalculator size={14} />
                  Calculadora
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={pestana === "transportes"}
                  onClick={() => setPestana("transportes")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold ${
                    pestana === "transportes"
                      ? "bg-white text-slate-800 shadow-sm"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <IconBusGrande size={14} />
                  Transportes
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={pestana === "precios"}
                  onClick={() => setPestana("precios")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold ${
                    pestana === "precios"
                      ? "bg-white text-slate-800 shadow-sm"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <IconDollarSign size={14} />
                  Precios
                </button>
              </div>
              {pestana !== "precios" ? (
                <ConsumoUnidadToggle
                  value={consumoVistaUnidad}
                  onChange={(next) => {
                    setConsumoVistaUnidad(next);
                    setConsumoVistaTexto({});
                  }}
                />
              ) : null}
              <Link
                to="/management/combustible"
                onClick={onClose}
                className="text-[11px] font-semibold text-slate-400 underline-offset-2 hover:text-slate-600 hover:underline"
              >
                Abrir Gestión → Combustible
              </Link>
              <Link
                to="/?tab=datos&tabla=transportes"
                onClick={onClose}
                className="text-[11px] font-semibold text-slate-400 underline-offset-2 hover:text-slate-600 hover:underline"
              >
                Abrir Datos → Transporte
              </Link>
            </div>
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
          <div className={pestana === "precios" ? "" : "hidden"}>
            <PreciosCombustibleBloque
              supabase={supabase}
              stops={recorridoPrecios.stops}
              rotuloRecorrido={recorridoPrecios.rotulo}
              overrides={overridesPrecios}
              onOverridesChange={(next) => {
                setOverridesPrecios(next);
                setEditados({});
              }}
              filaPrecios={filaPrecios}
              onFilaPreciosChange={(row) => {
                setFilaPrecios(row);
                setEditados({});
              }}
            />
          </div>
          <div className={pestana === "transportes" ? "" : "hidden"}>
            <CatalogoTransportesTab
              consumoVistaUnidad={consumoVistaUnidad}
              onCatalogoChange={(row) => {
                if (!row?.id) return;
                setCatalogoPorId((prev) => ({ ...prev, [Number(row.id)]: row }));
                const afectados = (grupos || [])
                  .filter((grupo) => Number(grupo.idVehiculo) === Number(row.id))
                  .map((grupo) => `t-${grupo.id}`);
                if (!afectados.length) return;
                setConsumosTexto((prev) => {
                  const next = { ...prev };
                  for (const id of afectados) delete next[id];
                  return next;
                });
                setConsumoVistaTexto((prev) => {
                  const next = { ...prev };
                  for (const id of afectados) delete next[id];
                  return next;
                });
                setTiposFila((prev) => {
                  const next = { ...prev };
                  for (const id of afectados) delete next[id];
                  return next;
                });
                setEditados((prev) => {
                  const next = { ...prev };
                  for (const id of afectados) delete next[id];
                  return next;
                });
              }}
            />
          </div>
          <div className={pestana === "calculadora" ? "space-y-5" : "hidden"}>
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
                  {bloque.items.map((opcion) => {
                    const kmInternosFila = opcion.esTransporte ? kmDeFila(opcion.id) : opcion.kmInternos;
                    const abierta = Boolean(abiertas[opcion.id]);
                    return (
                      <div key={opcion.id}>
                        <FilaColapsada
                          opcion={opcion}
                          kmInternos={kmInternosFila}
                          catalogo={catalogo}
                          overrides={overridesPrecios}
                          consumoTexto={textoConsumo(opcion)}
                          editados={editados}
                          abierta={abierta}
                          onToggle={() =>
                            setAbiertas((prev) => ({ ...prev, [opcion.id]: !prev[opcion.id] }))
                          }
                        />
                        {abierta ? (
                          <OpcionCombustible
                            opcion={opcion}
                            catalogo={catalogo}
                            overrides={overridesPrecios}
                            consumoTexto={textoConsumo(opcion)}
                            consumoVistaTexto={textoConsumoVisible(opcion)}
                            unidadConsumo={etiquetaConsumoVista(
                              consumoVistaUnidad,
                              unidadCombustibleDeTipo(opcion.fuelKey),
                            )}
                            onConsumo={(value) => cambiarConsumo(opcion, value)}
                            onConsumoBlur={() => guardarConsumo(opcion)}
                            kmTexto={
                              opcion.esTransporte ? (kmFila[opcion.id] ?? "0") : String(opcion.kmInternos || 0)
                            }
                            onKm={opcion.esTransporte ? (value) => cambiarKmFila(opcion, value) : null}
                            kmInternos={kmInternosFila}
                            editados={editados}
                            onMonto={(key, value) =>
                              setEditados((prev) => ({ ...prev, [key]: value }))
                            }
                            options={options}
                            onParadas={
                              opcion.editable
                                ? (nuevas) => cambiarParadasFila(opcion.transporteId, nuevas)
                                : null
                            }
                            onFuel={
                              opcion.fuelKey
                                ? (fuelKey) => cambiarTipo(opcion, fuelKey)
                                : null
                            }
                            kmPares={kmPares}
                          />
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ) : bloque.titulo === "Transportes de la gira" ? (
                <p className="text-sm text-slate-500">Esta gira no tiene transportes cargados.</p>
              ) : null}
              {bloque.titulo === "Vehículos de referencia" && baseEstandar ? (
                <div className="mt-2">
                  <RecorridoEtiquetado stops={baseEstandar.stops} />
                  <p className="mt-1 text-[11px] text-slate-400">
                    {rutaArmada
                      ? rutaArmada.desdeCache
                        ? "Recorrido guardado."
                        : "Recorrido calculado ahora."
                      : "Mismo recorrido de los transportes de la gira."}{" "}
                    El consumo es el de Gestión. Si lo cambiás acá, no pisa el catálogo: solo esta cuenta.
                    El monto es el del recorrido cargado, con los km internos. Si vuelve al origen, ese km ya es el circuito completo.
                  </p>
                </div>
              ) : null}
            </section>
          ))}

          <section className="rounded-lg border border-slate-200 p-3">
            <div className="mb-2">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Armar recorrido
              </h4>
              <p className="mt-0.5 text-xs text-slate-500">
                Origen, escalas y destino de los vehículos de referencia. Entre parada y parada van los km de ese tramo. Estos km internos suman solo a esos vehículos.
              </p>
            </div>
            <EditorParadas paradas={paradas} options={options} onChange={setParadas} kmPares={kmPares} />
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
      </div>
    </div>,
    document.body,
  );
}
