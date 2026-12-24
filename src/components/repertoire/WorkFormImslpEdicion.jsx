import React, { useEffect, useImperativeHandle, useRef, useState, forwardRef } from "react";
import { createPortal } from "react-dom";
import { IconLoader, IconX } from "../ui/Icons";
import { EdicionImslpResumen, SelectorEdicionImslp } from "./ImslpEdicion";
import {
  completarSeleccionUnica,
  esFichaImslp,
  fetchFichaImslp,
  mismaFichaImslp,
  partituraImslpDesdeSeleccion,
  seleccionDesdePartituraImslp,
  seleccionImslpCompleta,
} from "../../utils/imslpFicha";

/**
 * Debajo del link IMSLP de WorkForm: lee la ficha, deja elegir score y partes
 * (mismo selector que la inscripción a Concerto) y avisa la selección para guardarla.
 */
const WorkFormImslpEdicion = forwardRef(function WorkFormImslpEdicion(
  { supabase, link, partitura, disabled = false, onChange },
  ref,
) {
  const url = String(link || "").trim();
  const esFicha = esFichaImslp(url);
  const [ficha, setFicha] = useState(null);
  const [seleccion, setSeleccion] = useState({ scoreId: "", partes: {} });
  const [estado, setEstado] = useState("idle");
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const turno = useRef(0);
  const urlLeida = useRef("");
  const partituraRef = useRef(partitura);
  const abiertoEn = useRef(0);
  const abrirTimer = useRef(0);
  partituraRef.current = partitura;

  const abrirModal = () => {
    abiertoEn.current = Date.now();
    window.clearTimeout(abrirTimer.current);
    // El clic que saca el foco del link puede caer sobre el fondo del modal y cerrarlo.
    abrirTimer.current = window.setTimeout(() => setModalOpen(true), 120);
  };

  const cerrarModal = () => setModalOpen(false);

  const cerrarDesdeFondo = () => {
    if (Date.now() - abiertoEn.current < 350) return;
    setModalOpen(false);
  };

  const persistirSeleccion = (fichaLeida, nextSeleccion) => {
    const valor = partituraImslpDesdeSeleccion(fichaLeida, nextSeleccion);
    onChange?.(valor);
    return valor;
  };

  const leerFicha = async ({ abrirSiFalta = false } = {}) => {
    if (!esFichaImslp(url)) return null;
    const actual = ++turno.current;
    setEstado("loading");
    setError("");
    const result = await fetchFichaImslp(supabase, url);
    if (actual !== turno.current) return null;
    if (!result?.ok) {
      setFicha(null);
      setEstado("error");
      setError(result?.error || "No se pudo leer la ficha de IMSLP.");
      if (abrirSiFalta) abrirModal();
      return null;
    }
    const guardada =
      partituraRef.current &&
      (mismaFichaImslp(partituraRef.current.ficha_url, result.url) ||
        mismaFichaImslp(partituraRef.current.ficha_url, url))
        ? partituraRef.current
        : null;
    const restaurada = completarSeleccionUnica(
      result,
      seleccionDesdePartituraImslp(result, guardada),
    );
    setFicha(result);
    setSeleccion(restaurada);
    setEstado("ok");
    urlLeida.current = url;
    const valor = partituraImslpDesdeSeleccion(result, restaurada);
    if (valor && seleccionImslpCompleta(result, restaurada)) {
      onChange?.(valor);
    }
    if (abrirSiFalta && !seleccionImslpCompleta(result, restaurada)) {
      abrirModal();
    }
    return result;
  };

  useImperativeHandle(ref, () => ({
    revisarYElegir: () => {
      if (ficha?.ok && urlLeida.current === url) {
        if (!seleccionImslpCompleta(ficha, seleccion) && !partituraRef.current?.completa) {
          abrirModal();
        }
        return;
      }
      return leerFicha({ abrirSiFalta: !partituraRef.current?.completa });
    },
  }));

  useEffect(() => {
    turno.current += 1;
    setFicha(null);
    setSeleccion({ scoreId: "", partes: {} });
    setError("");
    setEstado("idle");
    setModalOpen(false);
    window.clearTimeout(abrirTimer.current);
    urlLeida.current = "";
    if (!esFicha) return undefined;
    const timer = setTimeout(() => {
      leerFicha({ abrirSiFalta: false });
    }, 350);
    return () => {
      clearTimeout(timer);
      window.clearTimeout(abrirTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, supabase]);

  if (!url) return null;
  if (!esFicha) {
    return (
      <p className="mt-1 text-[10px] font-normal normal-case text-amber-700">
        Pegá la ficha de la obra en IMSLP (imslp.org/wiki/…) para elegir score y partes.
      </p>
    );
  }

  const abrirSelector = async () => {
    if (ficha?.ok && urlLeida.current === url) {
      abrirModal();
      return;
    }
    await leerFicha({ abrirSiFalta: true });
  };

  const elegirScore = (scoreId) => {
    const next = { ...seleccion, scoreId };
    setSeleccion(next);
    if (ficha?.ok) persistirSeleccion(ficha, next);
  };

  const elegirPartes = (grupoId, versionId) => {
    const next = { ...seleccion, partes: { ...seleccion.partes, [grupoId]: versionId } };
    setSeleccion(next);
    if (ficha?.ok) persistirSeleccion(ficha, next);
  };

  return (
    <div className="mt-1 space-y-1">
      {estado === "loading" ? (
        <p className="flex items-center gap-1 text-[10px] font-normal normal-case text-slate-500">
          <IconLoader size={10} className="animate-spin" />
          Leyendo la ficha de IMSLP…
        </p>
      ) : null}
      {estado === "error" ? (
        <p className="text-[10px] font-normal normal-case text-rose-600">{error}</p>
      ) : null}
      {partitura ? (
        <div className="rounded border border-slate-200 bg-white/80 p-1.5">
          <div className="mb-1 flex items-start justify-between gap-1">
            <p className="text-[10px] font-semibold uppercase text-slate-500">Edición elegida</p>
            <button
              type="button"
              disabled={disabled || estado === "loading"}
              onClick={abrirSelector}
              className="shrink-0 text-[10px] font-semibold text-indigo-700 hover:underline disabled:opacity-50"
            >
              Cambiar edición
            </button>
          </div>
          <EdicionImslpResumen value={partitura} mostrarArchivos />
          {!partitura.completa ? (
            <p className="mt-1 text-[10px] text-amber-700">Falta elegir alguna versión de score o de partes.</p>
          ) : null}
        </div>
      ) : estado !== "loading" ? (
        <button
          type="button"
          disabled={disabled}
          onClick={abrirSelector}
          className="text-[10px] font-semibold text-indigo-700 hover:underline disabled:opacity-50"
        >
          Elegir edición de score y partes
        </button>
      ) : null}

      {modalOpen
        ? createPortal(
            <div className="fixed inset-0 z-[10050] flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4">
              <button
                type="button"
                className="absolute inset-0 cursor-default"
                aria-label="Cerrar"
                onClick={cerrarDesdeFondo}
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="workform-imslp-edicion-title"
                className="relative flex max-h-[92vh] w-full max-w-2xl flex-col rounded-t-2xl border border-slate-200 bg-white shadow-2xl sm:rounded-xl"
              >
                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
                  <h3 id="workform-imslp-edicion-title" className="text-sm font-bold text-slate-800">
                    Edición IMSLP
                  </h3>
                  <button
                    type="button"
                    onClick={cerrarModal}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    aria-label="Cerrar"
                  >
                    <IconX size={16} />
                  </button>
                </div>
                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3">
                  {estado === "loading" ? (
                    <p className="flex items-center gap-2 text-sm text-slate-500">
                      <IconLoader size={16} className="animate-spin" />
                      Leyendo la ficha de IMSLP…
                    </p>
                  ) : null}
                  {error ? <p className="text-sm text-rose-600">{error}</p> : null}
                  {ficha?.ok ? (
                    <>
                      <p className="text-xs text-slate-600">
                        Elegí la versión de score y de partes de «{ficha.titulo}». Queda guardada en la obra.
                      </p>
                      <SelectorEdicionImslp
                        ficha={ficha}
                        seleccion={seleccion}
                        disabled={disabled}
                        nombre="workform-imslp"
                        mostrarArchivos
                        onElegirScore={elegirScore}
                        onElegirPartes={elegirPartes}
                      />
                    </>
                  ) : null}
                </div>
                <div className="flex shrink-0 justify-end border-t border-slate-200 px-4 py-3">
                  <button
                    type="button"
                    onClick={cerrarModal}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700"
                  >
                    Listo
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
});

export default WorkFormImslpEdicion;
