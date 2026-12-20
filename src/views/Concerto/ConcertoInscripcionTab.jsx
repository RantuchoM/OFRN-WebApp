import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import RepertoireWorkPickerModal, {
  RichTextPreview,
} from "../../components/repertoire/RepertoireWorkPickerModal";
import AudicionLabel from "../../components/repertoire/AudicionLabel";
import DurationTextInput from "../../components/ui/DurationTextInput";
import FimbaRichTextEditor from "../Fimba/FimbaRichTextEditor";
import {
  IconCheck,
  IconEdit,
  IconExternalLink,
  IconInfo,
  IconLoader,
  IconPlus,
  IconTrash,
  IconX,
} from "../../components/ui/Icons";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";
import {
  forgetParticipanteRow,
  formatDateTimeAR,
  formatObraCompositores,
  formatParticipanteInstrumentos,
  formatParticipanteNombres,
  inscripcionAbierta,
  linkParticipanteObra,
  queueConcertoMutation,
} from "../../utils/concertoCompeticion";
import {
  PROPUESTA_VACIA,
  altaInscripcion,
  asignarInstanciaParticipante,
  duracionTexto,
  editarInscripcion,
  eliminarInscripcion,
  enviarMailInscripcion,
  fechaCierreTexto,
  fetchInscripcionesListado,
  fetchMiInscripcion,
  fetchObraCatalogo,
  propuestaDesdeParticipante,
  propuestaIgual,
  validarBorrador,
  validarPropuesta,
  vincularObraParticipante,
  cambiarPartituraImslpParticipante,
} from "../../utils/concertoInscripcion";
import {
  ARCHIVO_DRIVE_EMAIL,
  clasificarEnlacePartitura,
  estadoVerificacionGuardada,
  fetchFichaImslp,
  mismaFichaImslp,
  partituraImslpDesdeSeleccion,
  resumenPartituraImslp,
  seleccionDesdePartituraImslp,
  verificarDrivePartitura,
} from "../../utils/concertoPartitura";
import { DriveLink, ObraBloque, organicoDe } from "./ConcertoParticipantesTable";
import { ConcertoModal } from "./ConcertoModals";
import {
  AccesoPartituraFila,
  EstadoEnlace,
  InstruccionesCompartir,
  verificarEnlacePartitura,
} from "./ConcertoEnlaceEstado";

const fieldClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500";

/** Botón extra del diálogo «Cambios sin guardar» cuando la propuesta todavía no se envió. */
export const BORRADOR_ACCION = { label: "Guardar borrador", value: "borrador" };

function errorText(error) {
  if (!error) return "";
  return typeof error === "string" ? error : error.message || "Ocurrió un error.";
}

function EnlaceExterno({ href, children }) {
  if (!href) return <span className="text-slate-400">—</span>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex max-w-full items-center gap-1 text-indigo-700 hover:underline"
    >
      <span className="truncate">{children}</span>
      <IconExternalLink size={12} className="shrink-0" />
    </a>
  );
}

async function avisarMail(supabase, tipo, participante) {
  const { error } = await enviarMailInscripcion(supabase, tipo, participante);
  if (error) {
    toast.warning(
      tipo === "alta"
        ? `La inscripción quedó guardada, pero no se pudo enviar el mail de aviso: ${error}`
        : `La baja quedó registrada, pero no se pudo enviar el mail de aviso: ${error}`,
    );
  }
}

const ayudaClass = "block text-[11px] font-normal normal-case text-slate-500";

/** Las ayudas quedan fuera del label para que el lector las lea una sola vez, como descripción. */
function AudicionCampo({ conOrquesta, duracion, value, onChange, disabled }) {
  const id = useId();
  return (
    <div className="block text-xs font-bold uppercase text-slate-500 sm:col-span-2">
      <label htmlFor={id} className="block">
        <AudicionLabel conOrquesta={conOrquesta} />
      </label>
      <span id={`${id}-duracion`} className={ayudaClass}>
        {duracion}
      </span>
      <span id={`${id}-compases`} className={ayudaClass}>
        Indicá claramente los números de compás o letras/números de ensayo
      </span>
      <textarea
        id={id}
        className={`${fieldClass} mt-1 min-h-[4.5rem] resize-y normal-case`}
        value={value}
        onChange={onChange}
        disabled={disabled}
        maxLength={2000}
        rows={3}
        aria-describedby={`${id}-duracion ${id}-compases`}
      />
    </div>
  );
}

function ListaVersiones({ nombre, versiones, valor, onChange, disabled }) {
  if (!versiones?.length) {
    return <p className="text-xs font-normal normal-case text-slate-500">No hay versiones en esta ficha.</p>;
  }
  return (
    <div className="mt-1 max-h-48 space-y-1 overflow-y-auto rounded-lg border border-slate-200 bg-white p-2">
      {versiones.map((version) => (
        <label key={version.id} className="flex cursor-pointer items-start gap-2 text-xs font-normal normal-case text-slate-700">
          <input
            type="radio"
            className="mt-0.5"
            name={nombre}
            checked={valor === version.id}
            disabled={disabled}
            onChange={() => onChange(version.id)}
          />
          <span>{version.label}</span>
        </label>
      ))}
    </div>
  );
}

/** Score y una versión por grupo de partes de la ficha IMSLP. */
function SelectorEdicionImslp({ ficha, seleccion, disabled, onElegirScore, onElegirPartes, nombre = "concerto-imslp" }) {
  return (
    <>
      <div>
        <p className="text-[11px] font-semibold uppercase text-slate-500">Score</p>
        <ListaVersiones
          nombre={`${nombre}-score`}
          versiones={ficha.scores}
          valor={seleccion?.scoreId}
          disabled={disabled}
          onChange={onElegirScore}
        />
      </div>
      {(ficha.gruposPartes || []).map((grupo) => (
        <div key={grupo.id}>
          <p className="text-[11px] font-semibold uppercase text-slate-500">Partes · {grupo.label}</p>
          <ListaVersiones
            nombre={`${nombre}-${grupo.id}`}
            versiones={grupo.versiones}
            valor={seleccion?.partes?.[grupo.id]}
            disabled={disabled}
            onChange={(id) => onElegirPartes(grupo.id, id)}
          />
        </div>
      ))}
    </>
  );
}

/** Edición IMSLP guardada: editor (y año si IMSLP lo informa) de score y partes, con link a la ficha. */
function EdicionImslpResumen({ value, compacta = false }) {
  if (!value) return null;
  const versiones = [
    value.score ? { clave: "score", titulo: "Score", version: value.score } : null,
    ...(value.partes || []).map((parte, index) => ({
      clave: `partes-${index}`,
      titulo: parte.grupo && parte.grupo !== "Partes" ? `Partes · ${parte.grupo}` : "Partes",
      version: parte,
    })),
  ].filter(Boolean);
  if (compacta) {
    return (
      <span className="block text-xs text-slate-600">
        {resumenPartituraImslp(value)}
        {value.ficha_url ? (
          <>
            {" "}
            <EnlaceExterno href={value.ficha_url}>IMSLP</EnlaceExterno>
          </>
        ) : null}
      </span>
    );
  }
  return (
    <div className="space-y-1 text-xs font-normal normal-case text-slate-700">
      {versiones.map(({ clave, titulo, version }) => (
        <p key={clave}>
          <span className="font-semibold text-slate-600">{titulo}:</span>{" "}
          {[version.editor, version.anio].filter(Boolean).join(", ") || version.label}
          {version.label && version.label !== version.editor ? (
            <span className="block text-[11px] text-slate-500">{version.label}</span>
          ) : null}
        </p>
      ))}
      {value.ficha_url ? (
        <EnlaceExterno href={value.ficha_url}>{value.titulo || "Ver la ficha en IMSLP"}</EnlaceExterno>
      ) : null}
    </div>
  );
}

function PropuestaCampos({
  form,
  setForm,
  disabled,
  partitura,
  onRevisarPartitura,
  onCambiarPartitura,
  onElegirScore,
  onElegirPartes,
  onCambiarEdicion,
  estadoEnlace,
  onVerificarPartitura,
}) {
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block text-xs font-bold uppercase text-slate-500">
        Compositor
        <input
          className={`${fieldClass} mt-1 normal-case`}
          value={form.compositor}
          onChange={set("compositor")}
          disabled={disabled}
          maxLength={200}
        />
      </label>
      <label className="block text-xs font-bold uppercase text-slate-500">
        Obra
        <input
          className={`${fieldClass} mt-1 normal-case`}
          value={form.obra}
          onChange={set("obra")}
          disabled={disabled}
          maxLength={300}
        />
      </label>
      <label className="block text-xs font-bold uppercase text-slate-500">
        Duración
        <DurationTextInput
          className={`${fieldClass} mt-1 normal-case`}
          value={form.duracion}
          onChange={(duracion) => setForm((current) => ({ ...current, duracion }))}
          disabled={disabled}
          placeholder="25 o 25:30"
          inputMode="numeric"
        />
        <span className="mt-1 block text-[11px] font-normal normal-case text-slate-500">
          Un número solo son minutos.
        </span>
      </label>
      <label className="block text-xs font-bold uppercase text-slate-500">
        Enlace de audio
        <input
          type="url"
          className={`${fieldClass} mt-1 normal-case`}
          value={form.enlaceAudio}
          onChange={set("enlaceAudio")}
          disabled={disabled}
          placeholder="https://…"
        />
      </label>
      <div className="block text-xs font-bold uppercase text-slate-500 sm:col-span-2">
        <label htmlFor="concerto-enlace-partitura" className="block">
          Enlace de Google Drive o IMSLP (partitura)
        </label>
        <input
          id="concerto-enlace-partitura"
          type="url"
          className={`${fieldClass} mt-1 normal-case`}
          value={form.enlacePartitura}
          onChange={(event) => {
            set("enlacePartitura")(event);
            onCambiarPartitura?.(event.target.value);
          }}
          onBlur={onRevisarPartitura}
          disabled={disabled}
          placeholder="https://drive.google.com/… o https://imslp.org/wiki/…"
        />
        <span className={`${ayudaClass} mt-1`}>
          Si es Drive, {ARCHIVO_DRIVE_EMAIL} tiene que poder abrirlo: compartilo con esa cuenta o dejalo como lector para cualquiera con el enlace.
        </span>
        <EstadoEnlace
          estado={estadoEnlace?.estado}
          error={estadoEnlace?.error}
          verificadaEn={estadoEnlace?.verificadaEn}
          detalle={
            partitura?.driveOk
              ? `Archivo puede abrir ${partitura.driveNombre ? `«${partitura.driveNombre}»` : "este enlace"}${
                  partitura.publico ? " (cualquiera con el enlace)" : ` (compartido con ${ARCHIVO_DRIVE_EMAIL})`
                }`
              : ""
          }
          onVerificar={onVerificarPartitura}
          disabled={disabled}
        />
        {estadoEnlace?.estado === "error" && clasificarEnlacePartitura(form.enlacePartitura).tipo === "drive" ? (
          <InstruccionesCompartir />
        ) : null}
        {partitura?.ficha?.ok ? (
          <div className="mt-2 space-y-2 font-normal normal-case">
            <p className="text-xs text-slate-600">
              Elegí la versión de score y de partes de «{partitura.ficha.titulo}». Queda guardada con tu propuesta.
            </p>
            <SelectorEdicionImslp
              ficha={partitura.ficha}
              seleccion={partitura.seleccion}
              disabled={disabled}
              onElegirScore={onElegirScore}
              onElegirPartes={onElegirPartes}
            />
          </div>
        ) : form.partituraImslp && clasificarEnlacePartitura(form.enlacePartitura).tipo === "imslp" ? (
          <div className="mt-2 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-2 font-normal normal-case">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase text-slate-500">Edición elegida</p>
              <button
                type="button"
                disabled={disabled || partitura?.estado === "revisando"}
                onClick={onCambiarEdicion}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
              >
                Cambiar edición
              </button>
            </div>
            <EdicionImslpResumen value={form.partituraImslp} />
            {!form.partituraImslp.completa ? (
              <p className="text-xs text-amber-700">Falta elegir alguna versión de score o de partes.</p>
            ) : null}
          </div>
        ) : null}
      </div>
      <AudicionCampo
        conOrquesta={false}
        duracion="Primera parte, interpretación individual · entre 4 y 6 minutos"
        value={form.fragmentoSolista}
        onChange={set("fragmentoSolista")}
        disabled={disabled}
      />
      <AudicionCampo
        conOrquesta
        duracion="Segunda parte, junto a la orquesta · entre 5 y 7 minutos"
        value={form.fragmentoOrquesta}
        onChange={set("fragmentoOrquesta")}
        disabled={disabled}
      />
      <div className="block text-xs font-bold uppercase text-slate-500 sm:col-span-2">
        Otras observaciones
        <div className="mt-1 font-normal normal-case">
          <FimbaRichTextEditor
            value={form.observaciones}
            onChange={(html) => setForm((current) => ({ ...current, observaciones: html }))}
            readOnly={disabled}
            toolbar="compact"
            placeholder="Otras observaciones…"
            helperText=""
            emptyLabel="—"
          />
        </div>
      </div>
    </div>
  );
}

function PropuestaDetalle({ participante }) {
  return (
    <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
      <div>
        <dt className="text-xs font-bold uppercase text-slate-500">Compositor</dt>
        <dd className="text-slate-800">{participante.propuesta_compositor || "—"}</dd>
      </div>
      <div>
        <dt className="text-xs font-bold uppercase text-slate-500">Obra</dt>
        <dd className="text-slate-800">{participante.propuesta_obra || "—"}</dd>
      </div>
      <div>
        <dt className="text-xs font-bold uppercase text-slate-500">Duración</dt>
        <dd className="text-slate-800">{duracionTexto(participante.propuesta_duracion)}</dd>
      </div>
      <div className="min-w-0">
        <dt className="text-xs font-bold uppercase text-slate-500">Audio</dt>
        <dd className="min-w-0">
          <EnlaceExterno href={participante.propuesta_enlace_audio}>
            {participante.propuesta_enlace_audio}
          </EnlaceExterno>
        </dd>
      </div>
      <div className="min-w-0 sm:col-span-2">
        <dt className="text-xs font-bold uppercase text-slate-500">Drive / IMSLP</dt>
        <dd className="min-w-0">
          <EnlaceExterno href={participante.propuesta_enlace_partitura}>
            {participante.propuesta_enlace_partitura}
          </EnlaceExterno>
        </dd>
      </div>
      {participante.partitura_imslp ? (
        <div className="sm:col-span-2">
          <dt className="text-xs font-bold uppercase text-slate-500">Edición IMSLP</dt>
          <dd>
            <EdicionImslpResumen value={participante.partitura_imslp} />
          </dd>
        </div>
      ) : null}
      <div className="sm:col-span-2">
        <dt className="text-xs font-bold uppercase text-slate-500">
          <AudicionLabel conOrquesta />
        </dt>
        <dd className="whitespace-pre-wrap text-slate-800">{participante.fragmento_orquesta || "—"}</dd>      </div>
      <div className="sm:col-span-2">
        <dt className="text-xs font-bold uppercase text-slate-500">
          <AudicionLabel conOrquesta={false} />
        </dt>
        <dd className="whitespace-pre-wrap text-slate-800">{participante.fragmento_solista || "—"}</dd>      </div>
      <div className="sm:col-span-2">
        <dt className="text-xs font-bold uppercase text-slate-500">Otras observaciones</dt>
        <dd className="text-slate-800">
          {participante.propuesta_observaciones ? (
            <RichTextPreview content={participante.propuesta_observaciones} />
          ) : (
            "—"
          )}
        </dd>
      </div>
    </dl>
  );
}

function MiPropuesta({
  supabase,
  userId,
  edicion,
  now,
  version,
  onDirtyChange,
  onDraftSaverChange,
  discardNonce,
  onChanged,
}) {
  const { confirm, dialog } = useConfirmDialog();
  const [loading, setLoading] = useState(true);
  const [participante, setParticipante] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...PROPUESTA_VACIA });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const partituraVacia = { estado: "", error: "", driveOk: false, ficha: null, seleccion: { scoreId: "", partes: {} } };
  const [partitura, setPartitura] = useState(partituraVacia);
  const seenDiscard = useRef(discardNonce);
  const dirtyRef = useRef(false);
  const revisionPartitura = useRef(0);

  const abierta = inscripcionAbierta(edicion, now);
  const asignada = participante?.id_instancia != null;
  const puedeEditar = abierta && !asignada;
  const formVisible = !participante ? abierta : editing && puedeEditar;
  const base = participante ? propuestaDesdeParticipante(participante) : PROPUESTA_VACIA;
  const dirty = formVisible && !propuestaIgual(form, base);
  // Una propuesta ya enviada no se guarda como borrador al salir: la volvería a borrador.
  const puedeBorrador = formVisible && (!participante || !!participante.inscripcion_borrador);

  const cargar = useCallback(async () => {
    if (userId == null || !edicion?.id) return;
    setLoading(true);
    const result = await fetchMiInscripcion(supabase, userId, edicion.id);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setParticipante(result.participante);
    setEditing(false);
    setForm(propuestaDesdeParticipante(result.participante));
    setError("");
  }, [supabase, userId, edicion?.id]);

  useEffect(() => {
    if (dirtyRef.current) return;
    cargar();
  }, [cargar, version]);

  useEffect(() => {
    dirtyRef.current = dirty;
    onDirtyChange?.("inscripcion", dirty);
  }, [dirty, onDirtyChange]);

  useEffect(() => () => onDirtyChange?.("inscripcion", false), [onDirtyChange]);

  useEffect(() => {
    if (seenDiscard.current === discardNonce) return;
    seenDiscard.current = discardNonce;
    setEditing(false);
    setForm(propuestaDesdeParticipante(participante));
    setPartitura(partituraVacia);
    setError("");
  }, [discardNonce, participante]);

  const revisarPartitura = async (enlace, guardadaActual = null, seleccionActual = null) => {
    const url = String(enlace || "").trim();
    const turno = ++revisionPartitura.current;
    if (!url) {
      setPartitura({ estado: "", error: "", driveOk: false, ficha: null, seleccion: { scoreId: "", partes: {} } });
      return { ok: true };
    }
    const clase = clasificarEnlacePartitura(url);
    if (clase.error) {
      setPartitura({ estado: "error", error: clase.error, url, driveOk: false, ficha: null, seleccion: { scoreId: "", partes: {} } });
      return { ok: false, error: clase.error };
    }
    setError("");
    setPartitura((current) => ({ ...current, estado: "revisando", error: "", url }));
    if (clase.tipo === "drive") {
      const result = await verificarDrivePartitura(supabase, url, participante?.id);
      if (turno !== revisionPartitura.current) return { ok: false, error: "El enlace cambió." };
      if (!result?.ok || !result?.acceso) {
        const mensaje = result?.error || `Compartí el enlace con ${ARCHIVO_DRIVE_EMAIL} o hacé que cualquiera pueda verlo.`;
        setPartitura({
          estado: "error",
          error: mensaje,
          url,
          verificadaEn: result?.verificada_en,
          driveOk: false,
          ficha: null,
          seleccion: { scoreId: "", partes: {} },
        });
        return { ok: false, error: mensaje };
      }
      setPartitura({
        estado: "ok",
        error: "",
        url,
        verificadaEn: result.verificada_en,
        driveOk: true,
        driveNombre: result.nombre || "",
        publico: !!result.publico,
        ficha: null,
        seleccion: { scoreId: "", partes: {} },
      });
      return { ok: true };
    }
    const ficha = await fetchFichaImslp(supabase, url, participante?.id);
    if (turno !== revisionPartitura.current) return { ok: false, error: "El enlace cambió." };
    if (!ficha?.ok) {
      const mensaje = ficha?.error || "No se pudo leer la ficha de IMSLP.";
      setPartitura({
        estado: "error",
        error: mensaje,
        url,
        verificadaEn: ficha?.verificada_en,
        driveOk: false,
        ficha: null,
        seleccion: { scoreId: "", partes: {} },
      });
      return { ok: false, error: mensaje };
    }
    // Otra obra: la edición anterior no vale y hay que elegir de nuevo.
    const guardada =
      guardadaActual && (mismaFichaImslp(guardadaActual.ficha_url, ficha.url) || mismaFichaImslp(guardadaActual.ficha_url, url))
        ? guardadaActual
        : null;
    const restaurada = seleccionDesdePartituraImslp(ficha, guardada);
    const seleccion = {
      scoreId:
        seleccionActual?.scoreId ||
        restaurada.scoreId ||
        (ficha.scores?.length === 1 ? ficha.scores[0].id : ""),
      partes: { ...restaurada.partes, ...(seleccionActual?.partes || {}) },
    };
    for (const grupo of ficha.gruposPartes || []) {
      if (!seleccion.partes[grupo.id] && grupo.versiones?.length === 1) {
        seleccion.partes[grupo.id] = grupo.versiones[0].id;
      }
    }
    setPartitura({ estado: "ok", error: "", url, verificadaEn: ficha.verificada_en, driveOk: false, ficha, seleccion });
    const partituraImslp = partituraImslpDesdeSeleccion(ficha, seleccion);
    setForm((current) => ({ ...current, partituraImslp }));
    return { ok: true, ficha, seleccion, partituraImslp, imslp: true };
  };

  const enlaceActual = String(form.enlacePartitura || "").trim();
  const estadoEnlace = !enlaceActual
    ? { estado: "vacio" }
    : partitura.url === enlaceActual && partitura.estado === "revisando"
      ? { estado: "verificando" }
      : partitura.url === enlaceActual && (partitura.estado === "ok" || partitura.estado === "error")
        ? { estado: partitura.estado, error: partitura.error, verificadaEn: partitura.verificadaEn }
        : estadoVerificacionGuardada({ ...participante, propuesta_enlace_partitura: enlaceActual });

  const [verificandoGuardado, setVerificandoGuardado] = useState(false);
  /** Revisa el enlace ya guardado y deja el resultado en la inscripción. */
  const verificarGuardado = async (row = participante) => {
    const url = String(row?.propuesta_enlace_partitura || "").trim();
    if (!url || row?.id == null) return;
    setVerificandoGuardado(true);
    const result = await verificarEnlacePartitura(supabase, url, row.id);
    setVerificandoGuardado(false);
    setParticipante((current) =>
      current && String(current.id) === String(row.id)
        ? {
            ...current,
            partitura_verificada_url: url,
            partitura_verificada_en: result.verificada_en || new Date().toISOString(),
            partitura_verificacion_ok: !!result.ok,
            partitura_verificacion_error: result.ok ? null : result.error,
          }
        : current,
    );
  };

  const elegirEdicion = (seleccion) => {
    if (!partitura.ficha?.ok) return;
    setPartitura((current) => ({ ...current, seleccion }));
    setForm((current) => ({ ...current, partituraImslp: partituraImslpDesdeSeleccion(partitura.ficha, seleccion) }));
  };

  const persistir = async ({ borrador, sinConfirmar = false }) => {
    const check = borrador ? validarBorrador(form) : validarPropuesta(form);
    if (check.error) {
      setError(check.error);
      return false;
    }
    let valores = check.valores;
    if (valores.enlacePartitura) {
      if (clasificarEnlacePartitura(valores.enlacePartitura).tipo === "imslp") {
        // Con el selector abierto manda lo marcado; si no, la edición guardada de esa misma ficha.
        let imslp = partitura.ficha?.ok
          ? partituraImslpDesdeSeleccion(partitura.ficha, partitura.seleccion)
          : form.partituraImslp && mismaFichaImslp(form.partituraImslp.ficha_url, valores.enlacePartitura)
            ? form.partituraImslp
            : null;
        if (!imslp && !partitura.ficha?.ok) {
          const revision = await revisarPartitura(valores.enlacePartitura, form.partituraImslp, partitura.seleccion);
          if (!revision.ok) {
            setError("");
            return false;
          }
          imslp = revision.partituraImslp;
        }
        if (!borrador && !imslp?.completa) {
          if (!partitura.ficha?.ok) await revisarPartitura(valores.enlacePartitura, imslp || form.partituraImslp);
          setError("Elegí la versión de score y de partes en IMSLP.");
          return false;
        }
        valores = { ...valores, partituraImslp: imslp };
      } else {
        const revision = await revisarPartitura(valores.enlacePartitura);
        if (!revision.ok) {
          setError("");
          return false;
        }
        valores = { ...valores, partituraImslp: null };
      }
    }
    const esAlta = !participante;
    const eraBorrador = !participante || !!participante.inscripcion_borrador;
    const ok = sinConfirmar || await confirm({
      title: borrador
        ? "Guardar borrador"
        : esAlta || eraBorrador
          ? "Confirmar inscripción"
          : "Guardar cambios",
      message: borrador
        ? "Se guarda lo que cargaste hasta ahora. Podés seguir editando hasta el cierre; todavía no queda inscripto."
        : esAlta || eraBorrador
          ? `Vas a inscribirte en ${edicion.nombre}${
              check.valores.obra && check.valores.compositor
                ? ` con «${check.valores.obra}» de ${check.valores.compositor}`
                : ""
            }.`
          : "Se van a reemplazar los datos de tu propuesta.",
      confirmText: borrador
        ? "Guardar borrador"
        : esAlta || eraBorrador
          ? "Inscribirme"
          : "Guardar cambios",
      cancelText: "Volver",
    });
    if (!ok) return false;
    setSaving(true);
    setError("");
    const result = esAlta
      ? await altaInscripcion(supabase, userId, edicion.id, valores, borrador)
      : await editarInscripcion(supabase, userId, participante.id, valores, borrador);
    setSaving(false);
    if (result.error) {
      setError(result.error);
      return false;
    }
    setParticipante(result.participante);
    setForm(propuestaDesdeParticipante(result.participante));
    setPartitura(partituraVacia);
    setEditing(false);
    toast.success(
      borrador
        ? "Borrador guardado"
        : eraBorrador
          ? "Inscripción registrada"
          : "Propuesta actualizada",
    );
    onChanged?.();
    if (estadoVerificacionGuardada(result.participante).estado === "sin_verificar") {
      verificarGuardado(result.participante);
    }
    if (!borrador && eraBorrador) await avisarMail(supabase, "alta", result.participante);
    return true;
  };

  const guardarBorradorRef = useRef(null);
  guardarBorradorRef.current = () => persistir({ borrador: true, sinConfirmar: true });

  useEffect(() => {
    onDraftSaverChange?.(puedeBorrador ? () => guardarBorradorRef.current() : null);
  }, [puedeBorrador, onDraftSaverChange]);

  useEffect(() => () => onDraftSaverChange?.(null), [onDraftSaverChange]);

  const guardar = async (event) => {
    event.preventDefault();
    await persistir({ borrador: false });
  };

  const guardarBorrador = async () => {
    await persistir({ borrador: true });
  };

  const eliminar = async () => {
    const ok = await confirm({
      title: "Eliminar propuesta",
      message: abierta
        ? `Se va a borrar tu inscripción. Podés volver a inscribirte hasta el ${fechaCierreTexto(edicion.inscripcion_hasta)}.`
        : "Se va a borrar tu inscripción.",
      confirmText: "Eliminar",
      cancelText: "Volver",
      destructive: true,
    });
    if (!ok) return;
    setSaving(true);
    setError("");
    const snapshot = participante;
    const result = await eliminarInscripcion(supabase, userId, participante.id);
    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setParticipante(null);
    setForm({ ...PROPUESTA_VACIA });
    setPartitura(partituraVacia);
    setError("");
    setEditing(false);
    toast.success(snapshot?.inscripcion_borrador ? "Borrador eliminado" : "Inscripción eliminada");
    onChanged?.();
    if (!snapshot?.inscripcion_borrador) {
      await avisarMail(supabase, "baja", result.participante || snapshot);
    }
  };

  const cancelar = async () => {
    if (dirty) {
      const choice = await confirm({
        title: "Cambios sin guardar",
        message: "Hay cambios sin guardar.",
        confirmText: "Descartar",
        cancelText: "Seguir editando",
        destructive: true,
        ...(puedeBorrador ? { secondaryAction: BORRADOR_ACCION } : {}),
      });
      if (choice === BORRADOR_ACCION.value) {
        await guardarBorradorRef.current();
        return;
      }
      if (choice !== true && choice !== "confirm") return;
    }
    setForm(propuestaDesdeParticipante(participante));
    setPartitura(partituraVacia);
    setEditing(false);
    setError("");
  };

  if (loading) {
    return (
      <section className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500 shadow-sm">
        <IconLoader size={16} />
        Cargando tu inscripción…
      </section>
    );
  }

  if (!participante && !abierta) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500 shadow-sm">
        {edicion.inscripcion_hasta
          ? `La inscripción cerró el ${fechaCierreTexto(edicion.inscripcion_hasta)}.`
          : "Esta edición no tiene inscripción abierta."}
      </section>
    );
  }

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      {dialog}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-800">
            {participante ? "Tu propuesta" : "Inscribirme"}
            {participante?.inscripcion_borrador ? (
              <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                Borrador
              </span>
            ) : null}
          </h2>
          {puedeEditar ? (
            <p className="text-xs text-slate-500">
              {participante ? "Podés editar" : "Podés inscribirte"} hasta el{" "}
              {fechaCierreTexto(edicion.inscripcion_hasta)} (hora de Argentina). Si falta algún dato
              obligatorio, guardalo como borrador.
            </p>
          ) : null}
        </div>
        {participante && !formVisible && puedeEditar ? (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                setForm(propuestaDesdeParticipante(participante));
                setError("");
                setEditing(true);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <IconEdit size={14} />
              Editar
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={eliminar}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
            >
              <IconTrash size={14} />
              {saving ? "Eliminando…" : "Eliminar"}
            </button>
          </div>
        ) : null}
      </div>

      {participante && asignada ? (
        <p className="flex items-start gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-sm text-indigo-800">
          <IconInfo size={16} className="mt-0.5 shrink-0" />
          Tu propuesta ya está asignada a {participante.instancia_titulo || "una instancia"}; ya no se
          puede modificar.
        </p>
      ) : participante && !abierta ? (
        <p className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
          <IconInfo size={16} className="mt-0.5 shrink-0" />
          La inscripción cerró el {fechaCierreTexto(edicion.inscripcion_hasta)}; tu propuesta queda
          como está.
        </p>
      ) : null}

      {formVisible ? (
        <form onSubmit={guardar} noValidate className="space-y-3">
          <PropuestaCampos
            form={form}
            setForm={setForm}
            disabled={saving}
            partitura={partitura}
            onRevisarPartitura={() => {
              // La edición guardada de esta misma ficha se muestra como resumen; se reabre con «Cambiar edición».
              if (
                !partitura.ficha?.ok &&
                form.partituraImslp &&
                mismaFichaImslp(form.partituraImslp.ficha_url, form.enlacePartitura)
              ) {
                return;
              }
              revisarPartitura(form.enlacePartitura, form.partituraImslp, partitura.seleccion);
            }}
            onCambiarPartitura={(enlace) => {
              setError("");
              setPartitura(partituraVacia);
              if (form.partituraImslp && !mismaFichaImslp(form.partituraImslp.ficha_url, enlace)) {
                setForm((current) => ({ ...current, partituraImslp: null }));
              }
            }}
            onCambiarEdicion={() => revisarPartitura(form.enlacePartitura, form.partituraImslp)}
            estadoEnlace={estadoEnlace}
            onVerificarPartitura={() =>
              revisarPartitura(form.enlacePartitura, form.partituraImslp, partitura.seleccion)
            }
            onElegirScore={(scoreId) => elegirEdicion({ ...partitura.seleccion, scoreId })}
            onElegirPartes={(grupoId, versionId) =>
              elegirEdicion({
                ...partitura.seleccion,
                partes: { ...partitura.seleccion?.partes, [grupoId]: versionId },
              })
            }
          />
          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={
                saving ||
                (participante && !dirty && !participante.inscripcion_borrador)
              }
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {participante ? <IconCheck size={16} /> : <IconPlus size={16} />}
              {saving
                ? "Guardando…"
                : participante && !participante.inscripcion_borrador
                  ? "Guardar cambios"
                  : "Inscribirme"}
            </button>
            <button
              type="button"
              disabled={saving || (participante && !dirty && participante.inscripcion_borrador)}
              onClick={guardarBorrador}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Guardar borrador
            </button>
            {participante ? (
              <button
                type="button"
                disabled={saving}
                onClick={cancelar}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancelar
              </button>
            ) : null}
          </div>
        </form>
      ) : (
        <>
          <PropuestaDetalle participante={participante} />
          {(() => {
            const guardado = verificandoGuardado
              ? { estado: "verificando" }
              : estadoVerificacionGuardada(participante);
            return (
              <div className="text-xs">
                <EstadoEnlace
                  estado={guardado.estado}
                  error={guardado.error}
                  verificadaEn={guardado.verificadaEn}
                  onVerificar={() => verificarGuardado()}
                  disabled={saving}
                />
                {guardado.estado === "error" &&
                clasificarEnlacePartitura(participante.propuesta_enlace_partitura).tipo === "drive" ? (
                  <InstruccionesCompartir />
                ) : null}
              </div>
            );
          })()}
          {participante?.inscripto_en ? (
            <p className="text-xs text-slate-500">
              {participante.inscripcion_borrador ? "Borrador" : "Inscripción"}:{" "}
              {formatDateTimeAR(participante.inscripto_en)}
            </p>
          ) : null}
          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
        </>
      )}
    </section>
  );
}

function ObraCelda({ row, onPick, onUnlink, busy }) {
  const obra = row.obra_catalogo;
  if (row.id_instancia != null) {
    if (!obra) return <span className="text-xs text-slate-400">Sin obra (se vincula en la instancia)</span>;
    return (
      <div className="min-w-0 space-y-1">
        <ObraBloqueLectura obra={obra} />
        <p className="text-[11px] text-slate-400">Se gestiona en la instancia.</p>
      </div>
    );
  }
  return (
    <div className={`min-w-0 space-y-1 ${busy ? "pointer-events-none opacity-50" : ""}`}>
      <ObraBloque
        obra={obra}
        compositor={obra ? formatObraCompositores(obra) : ""}
        sinGira={false}
        onPick={onPick}
        onUnlink={onUnlink}
      />
      {obra ? <ObraExtras obra={obra} /> : null}
    </div>
  );
}

function ObraBloqueLectura({ obra }) {
  return (
    <div>
      <div className="[&_button]:hidden">
        <ObraBloque obra={obra} compositor={formatObraCompositores(obra)} sinGira={false} />
      </div>
      <ObraExtras obra={obra} />
    </div>
  );
}

function ObraExtras({ obra }) {
  const organico = organicoDe(obra);
  if (!organico && !obra.link_drive) return null;
  return (
    <div className="flex min-w-0 items-center gap-2 text-[11px] text-slate-500">
      <DriveLink href={obra.link_drive} />
      {organico ? <span className="truncate font-mono">{organico}</span> : null}
    </div>
  );
}

function InstanciaCelda({ row, instancias, busy, onAsignar, onQuitar }) {
  const [destino, setDestino] = useState("");
  if (row.id_instancia != null) {
    return (
      <div className="flex min-w-0 flex-wrap items-center gap-1">
        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
          {row.instancia_titulo || `Instancia ${row.id_instancia}`}
        </span>
        <button
          type="button"
          disabled={busy}
          onClick={() => onQuitar(row)}
          title="Quitar de la instancia"
          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-600 disabled:opacity-50"
        >
          <IconX size={14} />
        </button>
      </div>
    );
  }
  if (row.inscripcion_borrador) {
    return <span className="text-xs text-amber-700">Borrador: falta confirmar</span>;
  }
  if (!instancias.length) {
    return <span className="text-xs text-slate-400">Sin instancias en esta edición</span>;
  }
  return (
    <div className="flex min-w-0 items-center gap-1">
      <select
        className={`${fieldClass} min-w-0 py-1 text-xs`}
        value={destino}
        disabled={busy}
        onChange={(event) => setDestino(event.target.value)}
        aria-label="Instancia"
      >
        <option value="">Asignar a instancia…</option>
        {instancias.map((instancia) => (
          <option key={instancia.id} value={instancia.id}>
            {instancia.titulo || `Instancia ${instancia.id}`}
          </option>
        ))}
      </select>
      <button
        type="button"
        disabled={busy || !destino}
        onClick={() => onAsignar(row, instancias.find((item) => String(item.id) === destino))}
        className="shrink-0 rounded-lg bg-indigo-600 px-2 py-1 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-40"
      >
        {busy ? "…" : "Asignar"}
      </button>
    </div>
  );
}

function Listado({ supabase, viewerId, edicion, instancias, refreshKey, onChanged }) {
  const { confirm, dialog } = useConfirmDialog();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [picking, setPicking] = useState(null);
  const [editandoEdicion, setEditandoEdicion] = useState(null);

  const cargar = useCallback(async () => {
    if (viewerId == null || !edicion?.id) return;
    const result = await fetchInscripcionesListado(supabase, viewerId, edicion.id);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setError("");
    setRows(result.rows);
  }, [supabase, viewerId, edicion?.id]);

  useEffect(() => {
    setLoading(true);
    cargar();
  }, [cargar, refreshKey]);

  const actualizarFila = (cambiada) => {
    setRows((current) =>
      current.map((row) => (String(row.id) === String(cambiada.id) ? { ...row, ...cambiada } : row)),
    );
  };

  const reemplazar = (participante, obra) => {
    setRows((current) =>
      current.map((row) =>
        String(row.id) === String(participante.id) ? { ...participante, obra_catalogo: obra } : row,
      ),
    );
  };

  const vincular = async (row, workId) => {
    setPicking(null);
    setBusyId(row.id);
    const result = await vincularObraParticipante(supabase, viewerId, row.id, workId);
    if (result.error) {
      setBusyId(null);
      toast.error(result.error);
      return;
    }
    const obra = await fetchObraCatalogo(supabase, workId);
    setBusyId(null);
    reemplazar(result.participante, obra);
  };

  const desvincular = async (row) => {
    const ok = await confirm({
      title: "Desvincular obra",
      message: "La propuesta queda sin obra de repertorio.",
      confirmText: "Desvincular",
      cancelText: "Volver",
      destructive: true,
    });
    if (!ok) return;
    setBusyId(row.id);
    const result = await vincularObraParticipante(supabase, viewerId, row.id, null);
    setBusyId(null);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    reemplazar(result.participante, null);
  };

  const asignar = async (row, instancia) => {
    if (!instancia) return;
    const ok = await confirm({
      title: "Asignar a instancia",
      message: `${formatParticipanteNombres(row.integrantes) || "Esta propuesta"} pasa a «${
        instancia.titulo || "la instancia"
      }» y entra en la boleta y el repertorio de esa gira.`,
      confirmText: "Asignar",
      cancelText: "Volver",
    });
    if (!ok) return;
    setBusyId(row.id);
    const result = await asignarInstanciaParticipante(supabase, viewerId, row.id, instancia.id);
    setBusyId(null);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    const participante = result.participante;
    forgetParticipanteRow(row.id);
    if (instancia.id_gira != null && participante?.id_obra_efectiva != null) {
      queueConcertoMutation(supabase, [instancia.id_gira], () =>
        linkParticipanteObra(supabase, {
          participante: { ...participante, repertorio_obra: null },
          idGira: instancia.id_gira,
          idObra: participante.id_obra_efectiva,
          reportDrive: true,
        }),
      );
    }
    toast.success(`Asignada a ${instancia.titulo || "la instancia"}`);
    onChanged?.();
    cargar();
  };

  const quitar = async (row) => {
    const ok = await confirm({
      title: "Quitar de la instancia",
      message:
        "La propuesta vuelve al listado de inscripción y sale de la boleta y del repertorio de la gira. La obra queda vinculada a la inscripción.",
      confirmText: "Quitar",
      cancelText: "Volver",
      destructive: true,
    });
    if (!ok) return;
    setBusyId(row.id);
    const result = await asignarInstanciaParticipante(supabase, viewerId, row.id, null);
    setBusyId(null);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    const idGira = result.data?.id_gira_anterior;
    forgetParticipanteRow(row.id);
    if (idGira != null) {
      queueConcertoMutation(supabase, [idGira], async () => ({ error: null }));
    }
    toast.success("Quitada de la instancia");
    onChanged?.();
    cargar();
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
        <IconLoader size={16} />
        Cargando inscripciones…
      </div>
    );
  }

  const celdas = (row) => ({
    nombre: formatParticipanteNombres(row.integrantes) || "Sin nombre",
    instrumento: formatParticipanteInstrumentos(row.integrantes),
    obra: (
      <ObraCelda
        row={row}
        busy={String(busyId) === String(row.id)}
        onPick={() => setPicking(row)}
        onUnlink={() => desvincular(row)}
      />
    ),
    instancia: (
      <InstanciaCelda
        row={row}
        instancias={instancias}
        busy={String(busyId) === String(row.id)}
        onAsignar={asignar}
        onQuitar={quitar}
      />
    ),
  });

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      {dialog}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-800">Inscriptos</h2>
        <span className="text-xs text-slate-500">
          {rows.length} {rows.length === 1 ? "propuesta" : "propuestas"}
        </span>
      </div>
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      {!error && rows.length === 0 ? (
        <p className="text-sm text-slate-500">Todavía no hay inscripciones.</p>
      ) : null}

      {rows.length > 0 ? (
        <>
          <div className="space-y-3 md:hidden">
            {rows.map((row) => {
              const c = celdas(row);
              return (
                <article key={row.id} className="space-y-2 rounded-lg border border-slate-200 p-3">
                  <div>
                    <p className="font-semibold text-slate-800">
                      {c.nombre}
                      {row.inscripcion_borrador ? (
                        <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                          Borrador
                        </span>
                      ) : null}
                    </p>
                    {c.instrumento ? <p className="text-xs text-slate-500">{c.instrumento}</p> : null}
                  </div>
                  <PropuestaResumen row={row} onCambiarEdicion={setEditandoEdicion} />
                  <AccesoPartituraFila
                    supabase={supabase}
                    viewerId={viewerId}
                    row={row}
                    onRowChange={actualizarFila}
                  />
                  <div>
                    <p className="text-[11px] font-bold uppercase text-slate-500">Obra de repertorio</p>
                    {c.obra}
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase text-slate-500">Instancia</p>
                    {c.instancia}
                  </div>
                  <p className="text-[11px] text-slate-400">{formatDateTimeAR(row.inscripto_en)}</p>
                </article>
              );
            })}
          </div>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full table-fixed text-left text-sm">
              <thead className="text-[11px] uppercase text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="w-[16%] py-2 pr-3 font-bold">Integrante</th>
                  <th className="w-[28%] py-2 pr-3 font-bold">Propuesta</th>
                  <th className="w-[24%] py-2 pr-3 font-bold">Obra de repertorio</th>
                  <th className="w-[20%] py-2 pr-3 font-bold">Instancia</th>
                  <th className="w-[12%] py-2 font-bold">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const c = celdas(row);
                  return (
                    <tr key={row.id} className="border-b border-slate-100 align-top">
                      <td className="py-2 pr-3">
                        <p className="font-semibold text-slate-800">
                          {c.nombre}
                          {row.inscripcion_borrador ? (
                            <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                              Borrador
                            </span>
                          ) : null}
                        </p>
                        {c.instrumento ? (
                          <p className="text-xs text-slate-500">{c.instrumento}</p>
                        ) : null}
                      </td>
                      <td className="py-2 pr-3">
                        <PropuestaResumen row={row} onCambiarEdicion={setEditandoEdicion} />
                        <AccesoPartituraFila
                          supabase={supabase}
                          viewerId={viewerId}
                          row={row}
                          onRowChange={actualizarFila}
                        />
                      </td>
                      <td className="py-2 pr-3">{c.obra}</td>
                      <td className="py-2 pr-3">{c.instancia}</td>
                      <td className="py-2 text-xs text-slate-500">
                        {formatDateTimeAR(row.inscripto_en) || "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : null}

      {picking ? (
        <RepertoireWorkPickerModal
          supabase={supabase}
          programId={null}
          applyGiraInstrumentationDefaults={false}
          mode="select"
          title="Obra de repertorio"
          showCreateRequest={false}
          onClose={() => setPicking(null)}
          onSelectWork={(workId) => vincular(picking, workId)}
        />
      ) : null}
      {editandoEdicion ? (
        <EdicionImslpModal
          supabase={supabase}
          viewerId={viewerId}
          row={editandoEdicion}
          onClose={() => setEditandoEdicion(null)}
          onSaved={(participante) => {
            const fila = editandoEdicion;
            setEditandoEdicion(null);
            reemplazar(participante, fila.obra_catalogo || null);
            onChanged?.();
          }}
        />
      ) : null}
    </section>
  );
}

/** Editor o admin: misma elección de score y partes que el músico, sobre la ficha de la propuesta. */
function EdicionImslpModal({ supabase, viewerId, row, onClose, onSaved }) {
  const [ficha, setFicha] = useState(null);
  const [seleccion, setSeleccion] = useState({ scoreId: "", partes: {} });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let vivo = true;
    fetchFichaImslp(supabase, row.propuesta_enlace_partitura).then((result) => {
      if (!vivo) return;
      if (!result?.ok) {
        setError(result?.error || "No se pudo leer la ficha de IMSLP.");
        return;
      }
      setFicha(result);
      setSeleccion(seleccionDesdePartituraImslp(result, row.partitura_imslp));
    });
    return () => {
      vivo = false;
    };
  }, [supabase, row.propuesta_enlace_partitura, row.partitura_imslp]);

  const guardar = async (event) => {
    event.preventDefault();
    const valor = partituraImslpDesdeSeleccion(ficha, seleccion);
    if (!valor) {
      setError("Elegí al menos una versión.");
      return;
    }
    setSaving(true);
    const result = await cambiarPartituraImslpParticipante(supabase, viewerId, row.id, valor);
    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    toast.success("Edición actualizada");
    onSaved(result.participante);
  };

  return (
    <ConcertoModal title="Edición IMSLP" onClose={onClose}>
      <form onSubmit={guardar} className="space-y-3">
        <p className="text-xs text-slate-600">
          {formatParticipanteNombres(row.integrantes) || "Propuesta"}
          {ficha?.titulo ? ` · ${ficha.titulo}` : ""}
        </p>
        {!ficha && !error ? (
          <p className="flex items-center gap-2 text-sm text-slate-500">
            <IconLoader size={16} />
            Leyendo la ficha de IMSLP…
          </p>
        ) : null}
        {ficha ? (
          <SelectorEdicionImslp
            ficha={ficha}
            seleccion={seleccion}
            disabled={saving}
            nombre={`concerto-imslp-listado-${row.id}`}
            onElegirScore={(scoreId) => setSeleccion((current) => ({ ...current, scoreId }))}
            onElegirPartes={(grupoId, versionId) =>
              setSeleccion((current) => ({ ...current, partes: { ...current.partes, [grupoId]: versionId } }))
            }
          />
        ) : null}
        {error ? <p className="text-sm text-rose-600">{error}</p> : null}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving || !ficha}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? "Guardando…" : "Guardar edición"}
          </button>
        </div>
      </form>
    </ConcertoModal>
  );
}

function PropuestaResumen({ row, onCambiarEdicion }) {
  const esImslp = clasificarEnlacePartitura(row.propuesta_enlace_partitura).tipo === "imslp";
  if (
    !row.propuesta_obra &&
    !row.propuesta_compositor &&
    !row.propuesta_enlace_audio &&
    !row.propuesta_enlace_partitura &&
    !row.fragmento_orquesta &&
    !row.fragmento_solista &&
    !row.propuesta_observaciones
  ) {
    return <span className="text-xs text-slate-400">Sin propuesta cargada</span>;
  }
  return (
    <div className="min-w-0 space-y-0.5">
      <p className="text-[11px] font-semibold text-slate-600">{row.propuesta_compositor || "—"}</p>
      <p className="text-slate-800">{row.propuesta_obra || "—"}</p>
      <p className="text-xs text-slate-500">{duracionTexto(row.propuesta_duracion)}</p>
      <div className="flex min-w-0 flex-col gap-0.5 text-xs">
        <EnlaceExterno href={row.propuesta_enlace_audio}>Audio</EnlaceExterno>
        <EnlaceExterno href={row.propuesta_enlace_partitura}>Drive / IMSLP</EnlaceExterno>
      </div>
      {esImslp ? (
        <div className="min-w-0">
          {row.partitura_imslp ? (
            <EdicionImslpResumen value={row.partitura_imslp} compacta />
          ) : (
            <span className="block text-xs text-amber-700">Sin edición IMSLP elegida</span>
          )}
          {onCambiarEdicion ? (
            <button
              type="button"
              onClick={() => onCambiarEdicion(row)}
              className="text-xs font-semibold text-indigo-700 hover:underline"
            >
              {row.partitura_imslp ? "Cambiar edición" : "Elegir edición"}
            </button>
          ) : null}
        </div>
      ) : null}
      {row.fragmento_orquesta ? (
        <p className="text-xs text-slate-600">
          <span className="font-semibold">
            <AudicionLabel conOrquesta corta />:
          </span>{" "}
          {row.fragmento_orquesta}        </p>
      ) : null}
      {row.fragmento_solista ? (
        <p className="text-xs text-slate-600">
          <span className="font-semibold">
            <AudicionLabel conOrquesta={false} corta />:
          </span>{" "}
          {row.fragmento_solista}        </p>
      ) : null}
      {row.propuesta_observaciones ? (
        <div className="text-xs text-slate-500">
          <RichTextPreview content={row.propuesta_observaciones} />
        </div>
      ) : null}
    </div>
  );
}

export default function ConcertoInscripcionTab({
  supabase,
  userId,
  isStaff,
  puedeInscribirse,
  edicion,
  instancias,
  now,
  onDirtyChange,
  onDraftSaverChange,
  discardNonce,
  onChanged,
}) {
  const [refreshKey, setRefreshKey] = useState(0);
  const firmaInstancias = (instancias || [])
    .map(
      (instancia) =>
        `${instancia.id}:${(instancia.participantes || []).map((item) => item.id).join(".")}`,
    )
    .join("|");
  const [propuestaKey, setPropuestaKey] = useState(0);
  const cambios = () => {
    setRefreshKey((value) => value + 1);
    onChanged?.();
  };
  // El editor puede cambiar su propia propuesta desde el listado (por ejemplo la edición IMSLP).
  const cambiosListado = () => {
    setPropuestaKey((value) => value + 1);
    onChanged?.();
  };

  return (
    <div className="flex flex-col gap-4">
      {isStaff && !edicion.inscripcion_hasta ? (
        <p className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          <IconInfo size={16} className="mt-0.5 shrink-0" />
          Esta edición no tiene fecha de inscripción, así que los músicos no ven esta pestaña. Cargala
          con Editar en la pestaña Instancias.
        </p>
      ) : null}
      {isStaff && edicion.inscripcion_hasta && !(puedeInscribirse && inscripcionAbierta(edicion, now)) ? (
        <p className="text-xs text-slate-500">
          Inscripción {inscripcionAbierta(edicion, now) ? "abierta" : "cerrada"} hasta el{" "}
          {fechaCierreTexto(edicion.inscripcion_hasta)} (hora de Argentina).
        </p>
      ) : null}
      {isStaff ? (
        <Listado
          supabase={supabase}
          viewerId={userId}
          edicion={edicion}
          instancias={instancias}
          refreshKey={`${refreshKey}-${firmaInstancias}`}
          onChanged={cambiosListado}
        />
      ) : null}
      {puedeInscribirse && edicion.inscripcion_hasta ? (
        <MiPropuesta
          supabase={supabase}
          userId={userId}
          edicion={edicion}
          now={now}
          version={`${firmaInstancias}-${propuestaKey}`}
          onDirtyChange={onDirtyChange}
          onDraftSaverChange={onDraftSaverChange}
          discardNonce={discardNonce}
          onChanged={cambios}
        />
      ) : null}
    </div>
  );
}
