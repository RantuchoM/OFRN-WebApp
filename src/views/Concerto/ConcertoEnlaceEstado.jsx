import React, { useState } from "react";
import { toast } from "sonner";
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconLoader,
  IconMail,
  IconRefresh,
} from "../../components/ui/Icons";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";
import { formatDateTimeAR, formatParticipanteNombres } from "../../utils/concertoCompeticion";
import {
  ARCHIVO_DRIVE_EMAIL,
  ESPERA_SOLICITUD_ACCESO_MS,
  clasificarEnlacePartitura,
  estadoVerificacionGuardada,
  fetchFichaImslp,
  solicitarAccesoPartitura,
  verificarDrivePartitura,
} from "../../utils/concertoPartitura";

const botonClass =
  "inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50";

/**
 * Estado del enlace de partitura: `vacio`, `sin_verificar`, `verificando`, `ok` o `error`.
 * El ícono es un botón: verifica (o vuelve a verificar) al hacer clic.
 */
export function EstadoEnlace({ estado, error, detalle, verificadaEn, onVerificar, disabled, compacto, children }) {
  if (!estado || estado === "vacio") return null;
  const fecha = verificadaEn ? formatDateTimeAR(verificadaEn) : "";
  const config = {
    sin_verificar: {
      icon: <IconAlertTriangle size={16} />,
      color: "text-amber-500 hover:bg-amber-50",
      tooltip: "Enlace sin verificar",
      label: "Enlace sin verificar. Verificar",
    },
    verificando: {
      icon: <IconLoader size={16} className="animate-spin" />,
      color: "text-slate-400",
      tooltip: "Verificando…",
      label: "Verificando el enlace",
    },
    ok: {
      icon: <IconCheckCircle size={16} />,
      color: "text-emerald-600 hover:bg-emerald-50",
      tooltip: `Enlace verificado${fecha ? ` · ${fecha}` : ""}`,
      label: `Enlace verificado${fecha ? ` el ${fecha}` : ""}; volver a verificar`,
    },
    error: {
      icon: <IconAlertTriangle size={16} />,
      color: "text-rose-600 hover:bg-rose-50",
      tooltip: error || "Sin acceso",
      label: `Enlace con problemas: ${String(error || "sin acceso").replace(/\.$/, "")}; volver a verificar`,
    },
  }[estado];
  if (!config) return null;
  const ocupado = estado === "verificando";
  return (
    <div className="mt-1 font-normal normal-case">
      <div className="flex flex-wrap items-center gap-2">
        <span className="group relative inline-flex">
          <button
            type="button"
            onClick={onVerificar}
            disabled={disabled || ocupado}
            aria-label={config.label}
            className={`rounded-full p-1 transition-colors disabled:cursor-default ${config.color}`}
          >
            {config.icon}
          </button>
          <span
            role="tooltip"
            className="pointer-events-none absolute bottom-full left-0 z-[110] mb-1 hidden w-max max-w-[16rem] rounded-md bg-slate-800 px-2 py-1 text-[11px] text-white shadow-lg group-hover:block group-focus-within:block"
          >
            {config.tooltip}
          </span>
        </span>
        <span aria-live="polite" className="text-xs">
          {estado === "sin_verificar" ? <span className="text-amber-700">Sin verificar</span> : null}
          {estado === "verificando" ? <span className="text-slate-500">Verificando…</span> : null}
          {estado === "ok" ? (
            <span className="text-emerald-700">
              {detalle || "Verificado"}
              {fecha && !compacto ? <span className="text-slate-400"> · {fecha}</span> : null}
            </span>
          ) : null}
          {estado === "error" && !compacto ? <span className="text-rose-600">{error}</span> : null}
          {estado === "error" && compacto ? <span className="text-rose-600">Sin acceso</span> : null}
        </span>
        {estado === "sin_verificar" ? (
          <button type="button" onClick={onVerificar} disabled={disabled} className={botonClass}>
            Verificar
          </button>
        ) : null}
        {estado === "error" ? (
          <button type="button" onClick={onVerificar} disabled={disabled} className={botonClass}>
            <IconRefresh size={12} />
            Volver a verificar
          </button>
        ) : null}
        {children}
      </div>
    </div>
  );
}

/** Pasos para que el músico comparta su enlace con la cuenta del Archivo. */
export function InstruccionesCompartir() {
  return (
    <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-[11px] font-normal normal-case text-slate-600">
      <li>
        En Drive, abrí el archivo o la carpeta y tocá <b>Compartir</b>.
      </li>
      <li>
        Agregá <b>{ARCHIVO_DRIVE_EMAIL}</b> como <b>Lector</b>, o en «Acceso general» elegí{" "}
        <b>Cualquier persona con el enlace</b>.
      </li>
      <li>Volvé acá y tocá «Volver a verificar».</li>
    </ol>
  );
}

/** Revisa el enlace (Drive o IMSLP) y, con `participanteId`, deja guardado el resultado. */
export async function verificarEnlacePartitura(supabase, url, participanteId = null) {
  const clase = clasificarEnlacePartitura(url);
  if (clase.error) return { ok: false, error: clase.error, verificada_en: null };
  if (clase.tipo === "drive") {
    const result = await verificarDrivePartitura(supabase, url, participanteId);
    const ok = !!(result?.ok && result?.acceso);
    return {
      ...result,
      ok,
      error: ok
        ? ""
        : result?.error || `Compartí el enlace con ${ARCHIVO_DRIVE_EMAIL} o hacé que cualquiera pueda verlo.`,
    };
  }
  const ficha = await fetchFichaImslp(supabase, url, participanteId);
  return { ...ficha, ok: !!ficha?.ok, error: ficha?.ok ? "" : ficha?.error || "No se pudo leer la ficha de IMSLP." };
}

function camposVerificacion(url, result) {
  return {
    partitura_verificada_url: url,
    partitura_verificada_en: result.verificada_en || new Date().toISOString(),
    partitura_verificacion_ok: !!result.ok,
    partitura_verificacion_error: result.ok ? null : result.error,
  };
}

/**
 * Indicador del enlace de una fila del listado (editor o admin), con «Volver a verificar»
 * y, si es Drive sin acceso, «Solicitar acceso» (mail desde la cuenta del Archivo al integrante).
 */
export function AccesoPartituraFila({ supabase, viewerId, row, onRowChange }) {
  const { confirm, dialog } = useConfirmDialog();
  const [verificando, setVerificando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const url = String(row.propuesta_enlace_partitura || "").trim();
  if (!url) return null;
  const guardado = estadoVerificacionGuardada(row);
  const esDrive = clasificarEnlacePartitura(url).tipo === "drive";
  const solicitadoEn = row.propuesta_acceso_solicitado_en;
  const enEspera =
    solicitadoEn && Date.now() - new Date(solicitadoEn).getTime() < ESPERA_SOLICITUD_ACCESO_MS;

  const verificar = async () => {
    setVerificando(true);
    const result = await verificarEnlacePartitura(supabase, url, row.id);
    setVerificando(false);
    onRowChange?.({ ...row, ...camposVerificacion(url, result) });
  };

  const solicitar = async () => {
    const nombre = formatParticipanteNombres(row.integrantes) || "el integrante";
    const ok = await confirm({
      title: "Solicitar acceso",
      message: `Se le envía a ${nombre} un mail del Archivo (las respuestas van a ${ARCHIVO_DRIVE_EMAIL}) con el enlace y los pasos para compartirlo con esa cuenta.`,
      confirmText: "Enviar mail",
      cancelText: "Volver",
    });
    if (!ok) return;
    setEnviando(true);
    const result = await solicitarAccesoPartitura(supabase, viewerId, row.id);
    setEnviando(false);
    if (!result?.ok) {
      toast.error(result?.error || "No se pudo enviar la solicitud.");
      if (result?.solicitado_en) onRowChange?.({ ...row, propuesta_acceso_solicitado_en: result.solicitado_en });
      return;
    }
    if (!result.enviado && result.acceso) {
      toast.success("El Archivo ya puede abrir el enlace; no hizo falta enviar el mail.");
      onRowChange?.({ ...row, ...camposVerificacion(url, { ok: true, verificada_en: result.verificada_en }) });
      return;
    }
    toast.success(`Solicitud enviada a ${result.destinatario} (desde ${result.remitente})`);
    onRowChange?.({
      ...row,
      propuesta_acceso_solicitado_en: result.solicitado_en,
      ...camposVerificacion(url, { ok: false, error: result.error, verificada_en: result.verificada_en }),
    });
  };

  const estado = verificando ? "verificando" : guardado.estado;
  const sinMail = row.inscriptor_tiene_mail === false;
  return (
    <>
      {dialog}
      <EstadoEnlace
        estado={estado}
        error={guardado.error}
        verificadaEn={guardado.verificadaEn}
        onVerificar={verificar}
        disabled={enviando}
        compacto
      >
        {estado === "error" && esDrive ? (
          <button
            type="button"
            onClick={solicitar}
            disabled={enviando || verificando || sinMail || enEspera}
            title={
              sinMail
                ? "El integrante no tiene mail cargado."
                : enEspera
                  ? "Ya se pidió hace menos de 10 minutos."
                  : "Mail del Archivo al integrante con los pasos para compartir"
            }
            className={botonClass}
          >
            <IconMail size={12} />
            {enviando ? "Enviando…" : "Solicitar acceso"}
          </button>
        ) : null}
      </EstadoEnlace>
      {estado === "error" ? (
        <p className="mt-0.5 text-[11px] text-rose-600">{guardado.error}</p>
      ) : null}
      {sinMail && estado === "error" && esDrive ? (
        <p className="text-[11px] text-slate-500">Sin mail cargado: no se puede pedir el acceso.</p>
      ) : null}
      {solicitadoEn ? (
        <p className="text-[11px] text-slate-500">Acceso pedido el {formatDateTimeAR(solicitadoEn)}</p>
      ) : null}
    </>
  );
}
