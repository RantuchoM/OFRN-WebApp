import React, { useState } from "react";
import { toast } from "sonner";
import { IconCopy } from "../../ui/Icons";
import {
  FUELS,
  armarCostoCombustible,
  formatArs,
  formatKm,
  consumoPropioTransporte,
  perfilCombustibleDeCatalogo,
  precioSugerido,
} from "../../../utils/combustibleRuta";
import { guardarConsumoTransporte } from "../../../services/combustibleRutaService";

/**
 * Número listo para un input. Entero si el monto está redondeado.
 * Si el texto trae decimal, se conserva el punto.
 */
export function textoMontoParaPegar(value) {
  if (value == null || value === "") return "";
  if (typeof value === "string") {
    const raw = value.trim().replace(/\s/g, "").replace(",", ".");
    if (!raw || raw === "-" || raw === ".") return "";
    const n = Number(raw);
    if (!Number.isFinite(n)) return "";
    if (/^-?\d+$/.test(raw)) return String(Math.round(n));
    return String(n);
  }
  const n = Number(value);
  if (!Number.isFinite(n)) return "";
  return String(Math.round(n));
}

export function BotonCopiarMonto({ valor, className = "" }) {
  const [copiado, setCopiado] = useState(false);
  const texto = textoMontoParaPegar(valor);
  if (!texto) return null;
  const medida = className || "h-5 px-1";
  return (
    <button
      type="button"
      data-monto={texto}
      title={copiado ? "Copiado" : "Copiar monto"}
      aria-label={copiado ? "Copiado" : `Copiar ${texto}`}
      className={`inline-flex shrink-0 items-center justify-center rounded border border-slate-200 bg-white text-[10px] font-bold text-slate-500 hover:border-slate-300 hover:text-slate-800 ${medida}`}
      onClick={(event) => {
        event.stopPropagation();
        event.preventDefault();
        const marcar = () => {
          setCopiado(true);
          window.setTimeout(() => setCopiado(false), 1200);
        };
        const porTextarea = () => {
          const el = document.createElement("textarea");
          el.value = texto;
          el.setAttribute("readonly", "");
          el.style.position = "fixed";
          el.style.left = "-9999px";
          document.body.appendChild(el);
          el.select();
          const ok = document.execCommand("copy");
          el.remove();
          return ok;
        };
        const listo = (ok) => {
          if (ok) marcar();
        };
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(texto).then(() => listo(true)).catch(() => listo(porTextarea()));
          return;
        }
        listo(porTextarea());
      }}
    >
      {copiado ? "Copiado" : <IconCopy size={12} />}
    </button>
  );
}

export function montoCombustibleDe({
  entrada,
  catalogo,
  consumos,
  kmInternos,
  kmPorUnidad,
  kmCatalogo,
}) {
  if (!entrada || entrada.status !== "listo" || !entrada.perfil) return null;
  const fuel = FUELS.find((item) => item.key === entrada.perfil.fuelKey);
  const propio = consumoPropioTransporte(kmPorUnidad, kmCatalogo);
  const consumo =
    propio != null
      ? propio
      : Number(consumos?.[entrada.perfil.id] ?? entrada.perfil.kmPorUnidad);
  const sugerido = precioSugerido(entrada.perfil.fuelKey, entrada.stops, catalogo);
  const precio = sugerido ? Math.round(sugerido.precio * 10) / 10 : null;
  const costo = armarCostoCombustible({
    kmRuta: entrada.kmRuta,
    kmInternos,
    kmPorUnidad: consumo,
    precio,
  });
  if (!costo?.costo) return null;
  return { ...costo, fuel, perfil: entrada.perfil, precio };
}

export default function CombustibleMontoLinea({
  entrada,
  catalogo,
  consumos,
  kmInternos = 0,
  kmPorUnidad,
  kmCatalogo,
  compact = false,
}) {
  if (!entrada || entrada.status === "calculando" || entrada.status == null) {
    return (
      <p className="text-[10px] text-slate-400">Estimando combustible…</p>
    );
  }
  if (entrada.status === "aereo") {
    return (
      <p className="text-[10px] text-slate-400">Sin estimado de ruta para este vehículo.</p>
    );
  }
  if (entrada.status === "vacio") {
    return (
      <p className="text-[10px] text-slate-400">
        Cargá al menos dos paradas para ver el combustible.
      </p>
    );
  }
  if (entrada.status === "error") {
    return (
      <p className="text-[10px] font-semibold text-red-600">
        No se pudo estimar. Quedó sin monto.
      </p>
    );
  }

  const monto = montoCombustibleDe({
    entrada,
    catalogo,
    consumos,
    kmInternos,
    kmPorUnidad,
    kmCatalogo,
  });
  if (!monto) {
    return <p className="text-[10px] text-slate-400">Sin precio para este combustible.</p>;
  }

  const kmTxt =
    monto.kmInternos > 0
      ? `${formatKm(monto.kmRuta)} + ${formatKm(monto.kmInternos)} internos`
      : formatKm(monto.kmRuta);

  return (
    <p
      className={compact ? "text-[10px] leading-snug text-slate-600" : "text-xs text-slate-700"}
      title="Estimado del vehículo para el recorrido. No se carga solo en el reintegro por persona."
    >
      <span className="font-semibold text-slate-800">
        {monto.total != null ? formatArs(monto.total) : "—"}
      </span>
      <span className="text-slate-400">
        {" "}
        · {kmTxt} · {monto.perfil.vehiculo}
      </span>
    </p>
  );
}

/** Consumo propio del vehículo en la gira. Vacío usa el catálogo y, si no hay, el perfil. */
export function CampoConsumoTransporte({ transporte, consumos, onGuardado }) {
  const perfil = perfilCombustibleDeCatalogo(
    transporte.transportes?.nombre || transporte.nombre || transporte.detalle,
    transporte.transportes?.icon || transporte.icon,
    transporte.transportes?.tipo_combustible,
  );
  if (!perfil) return null;
  const fuel = FUELS.find((item) => item.key === perfil.fuelKey);
  const catalogo = consumoPropioTransporte(null, transporte.transportes?.km_por_unidad);
  const compartido = catalogo ?? Number(consumos?.[perfil.id] ?? perfil.kmPorUnidad);
  const guardado =
    transporte.km_por_unidad == null || transporte.km_por_unidad === ""
      ? null
      : Number(transporte.km_por_unidad);
  const inicial = guardado != null && guardado > 0 ? guardado : compartido;

  return (
    <label className="inline-flex items-center gap-1 text-[10px] text-slate-500">
      Consumo
      <input
        key={`${transporte.id}-${inicial}`}
        type="number"
        min="0.1"
        step="0.1"
        defaultValue={Number.isFinite(inicial) ? inicial : ""}
        title="Km por litro o m³ de este vehículo en la gira. Vacío usa el catálogo o el perfil."
        onBlur={async (event) => {
          const texto = String(event.target.value || "").trim().replace(",", ".");
          const n = Number(texto);
          const ingresado = texto === "" || !(n > 0) ? null : Math.round(n * 100) / 100;
          const anterior = guardado != null && guardado > 0 ? Math.round(guardado * 100) / 100 : null;
          if (ingresado === anterior) return;
          if (
            anterior == null &&
            ingresado != null &&
            Number.isFinite(compartido) &&
            ingresado === Math.round(compartido * 100) / 100
          ) {
            return;
          }
          try {
            const saved = await guardarConsumoTransporte(transporte.id, ingresado);
            onGuardado?.(saved);
            toast.success("Consumo guardado");
          } catch (error) {
            toast.error(error?.message || "No se guardó el consumo");
          }
        }}
        className="h-6 w-16 rounded border border-slate-300 bg-white px-1 text-xs text-slate-800"
      />
      <span>km/{fuel?.unidad || "L"}</span>
    </label>
  );
}

