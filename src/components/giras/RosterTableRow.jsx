import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  IconPhone,
  IconMail,
  IconPencil,
  IconTrash,
  IconExchange,
  IconUserMinus,
  IconLink,
  IconX,
  IconAlertTriangle,
  IconClipboardCheck,
  IconAlertCircle,
} from "../ui/Icons";
import WhatsAppLink from "../ui/WhatsAppLink";
import { seatingApellidoNombre } from "../../utils/integranteDisplayName";
import { formatRolGiraLabel } from "../../utils/giraUtils";
import {
  funcionGiraTagClass,
  isRolMusico,
  rosterFuncionTag,
} from "../../utils/funcionGira";
import {
  getMissingDocLabels,
  ROSTER_DOC_FIELDS,
} from "../DataIntegrityIndicator";
import { isNotifiableMail } from "../../utils/integranteMail";

/** Triángulo + tooltip en portal (arriba del icono, z-[110]) para no quedar bajo el cursor. */
function MissingDocWarnIcon({ labels }) {
  const triggerRef = useRef(null);
  const [pos, setPos] = useState(null);

  const updatePos = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setPos({
      top: rect.top - 8,
      left: rect.left + rect.width / 2,
    });
  };

  const show = () => updatePos();
  const hide = () => setPos(null);

  useEffect(() => {
    if (!pos) return;
    const onScrollResize = () => updatePos();
    window.addEventListener("scroll", onScrollResize, true);
    window.addEventListener("resize", onScrollResize);
    return () => {
      window.removeEventListener("scroll", onScrollResize, true);
      window.removeEventListener("resize", onScrollResize);
    };
  }, [pos]);

  const text = `Falta: ${labels.join(", ")}`;

  const tooltip =
    pos &&
    typeof document !== "undefined" &&
    createPortal(
      <div
        className="fixed z-[110] -translate-x-1/2 -translate-y-full pointer-events-none max-w-[16rem] px-2.5 py-1.5 rounded-lg bg-slate-800 text-white text-[11px] font-medium leading-snug shadow-lg border border-slate-700"
        style={{ top: pos.top, left: pos.left }}
        role="tooltip"
      >
        {text}
        <div
          className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-[6px] border-r-[6px] border-t-[6px] border-l-transparent border-r-transparent border-t-slate-800"
          aria-hidden
        />
      </div>,
      document.body,
    );

  return (
    <>
      <span
        ref={triggerRef}
        className="inline-flex items-center text-amber-500 shrink-0 cursor-help"
        aria-label={text}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        tabIndex={0}
      >
        <IconAlertTriangle size={14} />
      </span>
      {tooltip}
    </>
  );
}

/**
 * Una fila de la tabla del roster de gira.
 * Baja (ausente/desconvocar) abre modal de motivo; no reordena hasta confirmar.
 */
export default function RosterTableRow({
  musician: m,
  index: idx,
  isSelected,
  rowClassName,
  rowStyle,
  ausenteMuted = false,
  isReemplazoFlashing = false,
  isLicenciaFlashing = false,
  visibleColumns,
  isEditor,
  instrumentsList = [],
  defaultRolId,
  onToggleSelection,
  onOpenRol,
  onChangeInstrument,
  onEdit,
  onSwap,
  onDeleteVacancy,
  onRequestOpcionAusencia,
  onRequestBaja,
  pendingBajaForRow,
  onCopyLink,
  onOpenMotivoModal,
  onOpenContratacion,
  showContratacionButton = false,
  contratacionMissing = false,
  contratacionAereoPending = false,
  grupoTags = [],
  onRemoveFromGrupo,
  hotelLines = null,
  stringLeadTag = null,
}) {
  const showMotivoStick =
    Boolean(m.en_giras_integrantes) && !pendingBajaForRow;

  const motivoStick = showMotivoStick ? (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onOpenMotivoModal?.(m);
      }}
      className={`absolute -bottom-1 -right-1 z-[5] w-3 h-3 md:w-3.5 md:h-3.5 rounded-[2px] shadow-md border rotate-[-8deg] hover:rotate-0 transition-transform pointer-events-auto ${
        m.motivo_estado?.trim()
          ? "bg-amber-300 border-amber-500/90 hover:bg-amber-200"
          : "bg-amber-50 border border-dashed border-amber-400/80 hover:bg-amber-100"
      }`}
      title={
        m.motivo_estado?.trim()
          ? `Motivo: ${m.motivo_estado}`
          : "Motivo e historial en roster"
      }
      aria-label="Ver motivo e historial en roster"
    />
  ) : null;

  const mutedCell = ausenteMuted
    ? "opacity-60 grayscale-[50%] transition-opacity"
    : "";

  const missingDocLabels = getMissingDocLabels(m, ROSTER_DOC_FIELDS);
  const funcionTag = rosterFuncionTag(m);
  const contactMail = isNotifiableMail(m.mail) ? String(m.mail).trim() : null;
  const roleOpensModal =
    isEditor && !m.es_simulacion && (!isRolMusico(m.rol_gira || defaultRolId) || !funcionTag);

  return (
    <tr
      id={`row-integrante-${m.id}`}
      className={`${rowClassName || ""} border-b border-slate-100 ${
        isReemplazoFlashing || isLicenciaFlashing
          ? "animate-roster-reemplazo-flash"
          : ""
      }`}
      style={rowStyle}
    >
      {/* CHECKBOX - 10% móvil */}
      <td
        className={`py-1.5 px-0.5 md:px-3 w-[10%] md:w-10 text-center border-r border-slate-100/50 ${mutedCell}`}
      >
        <div className="flex flex-col items-center gap-0 md:block">
          <span className="hidden md:inline text-[10px] text-slate-400 font-mono w-5 text-right">
            {idx + 1}
          </span>{" "}
          <input
            type="checkbox"
            className="rounded border-slate-300 text-fixed-indigo-600 focus:ring-fixed-indigo-500 cursor-pointer shrink-0"
            checked={isSelected}
            onMouseDown={(e) => {
              if (e.shiftKey) e.preventDefault();
            }}
            onChange={(e) => {
              onToggleSelection(
                m.id,
                idx,
                Boolean(e.nativeEvent?.shiftKey),
                e.target.checked,
              );
            }}
          />
        </div>
      </td>

      {/* ROL / INSTR - 25% móvil */}
      <td
        className={`py-1.5 px-1 md:px-2 md:pl-3 border-r border-slate-100/50 w-[25%] md:w-28 md:max-w-[7rem] ${mutedCell}`}
      >
        {roleOpensModal ? (
          <button
            type="button"
            onClick={() => onOpenRol?.(m)}
            className="text-left text-[10px] md:text-[11px] font-bold uppercase border-none bg-transparent outline-none cursor-pointer w-full max-w-full text-slate-700 truncate hover:text-fixed-indigo-700"
            title="Cambiar rol"
          >
            {formatRolGiraLabel(m.rol_gira || defaultRolId)}
          </button>
        ) : (
          <span className="text-[10px] md:text-[11px] font-bold uppercase text-slate-600 block truncate">
            {formatRolGiraLabel(m.rol_gira || defaultRolId)}
          </span>
        )}
        {isEditor && !m.es_simulacion && instrumentsList.length > 0 ? (
          <select
            className={`text-[9px] md:text-[10px] border-none bg-transparent outline-none cursor-pointer w-full max-w-full -ml-1 font-medium mt-0.5 truncate ${
              m.id_instr_gira_override
                ? "text-indigo-600"
                : "text-slate-400"
            }`}
            value={m.id_instr || ""}
            title={
              m.id_instr_gira_override
                ? `Instrumento en gira (ficha: ${
                    instrumentsList.find(
                      (i) => String(i.id) === String(m.id_instr_perfil),
                    )?.instrumento || m.id_instr_perfil || "-"
                  })`
                : "Instrumento de ficha"
            }
            onChange={(e) => onChangeInstrument?.(m, e.target.value)}
          >
            {!m.id_instr && (
              <option value="">—</option>
            )}
            {instrumentsList.map((inst) => (
              <option key={inst.id} value={inst.id}>
                {inst.instrumento}
              </option>
            ))}
          </select>
        ) : (
          <span className="text-[9px] md:text-[10px] text-slate-400 block font-medium mt-0.5 truncate">
            {m.instrumentos?.instrumento || "-"}
          </span>
        )}
        {funcionTag &&
          (isEditor ? (
            <button
              type="button"
              onClick={() => onOpenRol?.(m)}
              className={`mt-0.5 inline-flex max-w-full truncate px-1 py-px rounded border text-[8px] font-bold uppercase tracking-tight cursor-pointer hover:brightness-95 ${funcionGiraTagClass(funcionTag.id)}`}
              title="Cambiar rol"
            >
              {funcionTag.label}
            </button>
          ) : (
            <span
              className={`mt-0.5 inline-flex max-w-full truncate px-1 py-px rounded border text-[8px] font-bold uppercase tracking-tight ${funcionGiraTagClass(funcionTag.id)}`}
            >
              {funcionTag.label}
            </span>
          ))}
        {stringLeadTag ? (
          <span
            className={`mt-0.5 inline-flex max-w-full truncate px-1 py-px rounded border text-[8px] font-bold uppercase tracking-tight ${
              stringLeadTag === "Concertino"
                ? "bg-amber-50 text-amber-900 border-amber-300"
                : "bg-indigo-50 text-indigo-800 border-indigo-200"
            }`}
            title={
              stringLeadTag === "Concertino"
                ? "Jefe de fila de Violín 1"
                : "Jefe de fila"
            }
          >
            {stringLeadTag}
          </span>
        ) : null}
        {m.es_cobertura && (
          <span
            className="mt-0.5 inline-flex max-w-full truncate px-1 py-px rounded border text-[8px] font-bold uppercase tracking-tight bg-emerald-50 text-emerald-800 border-emerald-200"
            title={
              m.cobertura_cubre_a_label
                ? `Cubre a ${m.cobertura_cubre_a_label}`
                : "Cobertura (no cuenta servicio)"
            }
          >
            {m.cobertura_cubre_a_label
              ? `Cubre a ${m.cobertura_cubre_a_label}`
              : "Cobertura"}
          </span>
        )}
        {m.estado_gira === "ausente" &&
          (m.cobertura_label ||
            m.cobertura_id_integrante != null ||
            String(m.cobertura_nombre || "").trim()) && (
            <span
              className="mt-0.5 inline-flex max-w-full truncate px-1 py-px rounded border text-[8px] font-bold uppercase tracking-tight bg-red-50 text-red-700 border-red-200"
              title={`Cobertura: ${m.cobertura_label || m.cobertura_nombre || ""}`}
            >
              Cubre: {m.cobertura_label || m.cobertura_nombre}
            </span>
          )}
      </td>

      {/* APELLIDO, NOMBRE + NOTA INTERNA - 30% móvil */}
      <td
        className={`py-1.5 px-1 md:px-3 border-r border-slate-100/50 font-bold text-slate-700 w-[30%] md:w-56 md:max-w-[16rem] min-w-0 ${mutedCell}`}
      >
        <div className="flex flex-col gap-0.5 md:gap-1.5 min-w-0 truncate">
          <div className="flex items-center gap-1 md:gap-2 truncate text-[10px] md:text-sm flex-wrap">
            <span className="truncate">
              {seatingApellidoNombre(m)}
            </span>
            {showContratacionButton && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onOpenContratacion?.(m);
                }}
                className={`inline-flex h-5 shrink-0 items-center gap-0.5 rounded border px-0.5 md:h-6 md:px-1 transition-colors ${
                  contratacionMissing
                    ? "border-slate-300 bg-slate-100 text-slate-500 hover:bg-slate-200"
                    : contratacionAereoPending
                      ? "border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100"
                      : "border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100"
                }`}
                title={
                  contratacionMissing
                    ? "Sin fila de contratación — crear / abrir"
                    : contratacionAereoPending
                      ? "Contratación / expediente (falta modo aéreo)"
                      : "Contratación / expediente"
                }
                aria-label="Contratación o expediente"
              >
                <IconClipboardCheck size={12} />
                {contratacionMissing && (
                  <IconAlertCircle size={11} className="text-slate-500" />
                )}
              </button>
            )}
            {missingDocLabels.length > 0 && (
              <MissingDocWarnIcon labels={missingDocLabels} />
            )}
            {m.es_simulacion && (
              <span className="bg-amber-100 text-amber-700 text-[8px] md:text-[9px] px-0.5 md:px-1 rounded border border-amber-200 font-black tracking-wider shrink-0">
                VACANTE
              </span>
            )}
            {!ausenteMuted &&
              (grupoTags || []).map((g) => (
                <span
                  key={g.id}
                  className="inline-flex items-center gap-0.5 pl-1 pr-0.5 py-0 rounded text-[8px] md:text-[9px] font-black uppercase tracking-tight shrink-0 border"
                  style={{
                    backgroundColor: `${g.color || "#6366f1"}18`,
                    color: g.color || "#4338ca",
                    borderColor: `${g.color || "#6366f1"}44`,
                  }}
                  title={g.nombre}
                >
                  {g.nombre}
                  {isEditor && onRemoveFromGrupo && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onRemoveFromGrupo(m, g);
                      }}
                      className="inline-flex items-center justify-center w-3 h-3 rounded-sm hover:bg-black/10 opacity-70 hover:opacity-100"
                      title={`Quitar de ${g.nombre}`}
                      aria-label={`Quitar de ${g.nombre}`}
                    >
                      <IconX size={8} />
                    </button>
                  )}
                </span>
              ))}
          </div>
          {m.nota_interna && (
            <div className="hidden md:block group relative w-fit">
              <div className="bg-yellow-100 border border-yellow-200 text-yellow-800 text-[10px] px-2 py-0.5 rounded-sm shadow-sm flex items-center gap-1 cursor-help transform -rotate-1 hover:rotate-0 transition-transform origin-left max-w-[160px]">
                <span className="text-[9px]">📝</span>
                <span className="truncate font-normal">{m.nota_interna}</span>
              </div>
              <div className="absolute left-0 top-full mt-1 hidden group-hover:block w-56 bg-yellow-50 border border-yellow-200 shadow-xl p-2 rounded text-xs font-normal text-slate-700 z-[60] whitespace-normal animate-in fade-in zoom-in-95">
                {m.nota_interna}
              </div>
            </div>
          )}
        </div>
      </td>

      {/* GÉNERO - oculto en móvil para que entren las 5 columnas */}
      {visibleColumns.genero && (
        <td
          className={`hidden md:table-cell py-1.5 px-3 text-xs text-slate-600 text-center border-r border-slate-100/50 ${mutedCell}`}
        >
          {m.genero || "-"}
        </td>
      )}

      {/* ENSAMBLES */}
      {visibleColumns.ensambles && (
        <td
          className={`hidden md:table-cell py-1.5 px-3 border-r border-slate-100/50 max-w-[180px] ${mutedCell}`}
        >
          <div className="flex flex-wrap gap-1">
            {m.integrantes_ensambles && m.integrantes_ensambles.length > 0 ? (
              m.integrantes_ensambles.map((ie) => (
                <span
                  key={ie.ensambles?.id || Math.random()}
                  className="text-[9px] bg-white/50 border border-slate-300 px-1 rounded text-slate-500 truncate max-w-[80px]"
                >
                  {ie.ensambles?.ensamble}
                </span>
              ))
            ) : (
              <span className="text-slate-300 text-[10px]">-</span>
            )}
          </div>
        </td>
      )}

      {/* UBICACIÓN: residencia + viáticos (si aplica) */}
      {visibleColumns.localidad && (
        <td
          className={`hidden md:table-cell py-1.5 px-3 text-xs text-slate-600 border-r border-slate-100/50 ${mutedCell}`}
        >
          {m._loc_residencia || m.localidades ? (
            <div className="space-y-0.5">
              {/* Residencia */}
              <div>
                <span className="font-semibold block">
                  {m._loc_residencia?.localidad || m.localidades?.localidad}{" "}
                  {m._loc_viaticos && (
                    <span className="text-[10px] font-normal text-slate-500">
                      (Residencia)
                    </span>
                  )}
                </span>
                <span className="text-[9px] text-slate-400 block">
                  {m._loc_residencia?.regiones?.region ||
                    m.localidades?.regiones?.region}
                </span>
              </div>
              {/* Viáticos (solo si tiene distinta localidad de viáticos) */}
              {m._loc_viaticos && (
                <div>
                  <span className="font-semibold block">
                    {m._loc_viaticos.localidad}{" "}
                    <span className="text-[10px] font-normal text-slate-500">
                      (Viáticos)
                    </span>
                  </span>
                  <span className="text-[9px] text-slate-400 block">
                    {m._loc_viaticos.regiones?.region}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <span className="text-slate-300">-</span>
          )}
        </td>
      )}

      {/* HOTELES (por tramo) */}
      {visibleColumns.hoteles && (
        <td
          className={`hidden md:table-cell py-1.5 px-3 text-xs text-slate-600 border-r border-slate-100/50 ${mutedCell}`}
          title={hotelLines?.title || undefined}
        >
          {hotelLines?.lines?.length ? (
            <div className="space-y-0.5 leading-snug">
              {hotelLines.lines.map((line, i) => {
                const isLocal = /\bLocal$/.test(line) || line === "Local";
                const isNoAloj =
                  /\bNo alojado$/.test(line) || line === "No alojado";
                const isSin =
                  /\bSin asignar$/.test(line) || line === "Sin asignar";
                return (
                  <div
                    key={`${m.id}-hotel-${i}`}
                    className={
                      isLocal
                        ? "text-slate-400"
                        : isNoAloj
                          ? "text-amber-700 font-semibold"
                          : isSin
                            ? "text-slate-300 italic"
                            : "font-semibold text-slate-700"
                    }
                  >
                    {line}
                  </div>
                );
              })}
            </div>
          ) : (
            <span className="text-slate-300">—</span>
          )}
        </td>
      )}

      {/* CONTACTO (sólo escritorio) */}
      {visibleColumns.contacto !== false && (
        <td
          className={`hidden md:table-cell py-1.5 px-3 border-r border-slate-100/50 text-xs ${mutedCell}`}
        >
          <div className="flex flex-col gap-1">
            {m.telefono && (
              <div className="flex items-center gap-1 text-slate-600">
                <IconPhone size={10} className="text-slate-400" />
                <span>{m.telefono}</span>
                <WhatsAppLink phone={m.telefono} iconSize={14} />
              </div>
            )}
            {contactMail && (
              <div
                className="flex items-center gap-1 max-w-[180px] truncate"
                title={contactMail}
              >
                <IconMail size={10} className="text-slate-400 shrink-0" />
                <span className="text-slate-500 truncate">{contactMail}</span>
              </div>
            )}
          </div>
        </td>
      )}

      {/* ALIMENTACIÓN */}
      {visibleColumns.alimentacion && (
        <td
          className={`hidden md:table-cell py-1.5 px-3 text-xs text-slate-600 truncate max-w-[100px] border-r border-slate-100/50 ${mutedCell}`}
        >
          {m.alimentacion || "-"}
        </td>
      )}

      {/* ESTADO - 15% móvil (sin atenuar: A, chip R/L/C y motivo) */}
      <td className="py-1.5 px-1 md:px-3 w-[15%] md:w-16 text-center border-r border-slate-100/50 relative z-10">
        <div className="flex items-center justify-center opacity-100 grayscale-0">
          {m.es_simulacion ? (
            <span className="text-[9px] text-slate-400">—</span>
          ) : pendingBajaForRow ? (
            <div
              className={`relative w-7 h-7 md:w-10 md:h-10 rounded flex items-center justify-center bg-white border-2 mx-auto animate-pulse ${
                pendingBajaForRow.action === "presente" ||
                pendingBajaForRow.action === "resolucion_cobertura"
                  ? "border-emerald-300 text-emerald-600"
                  : "border-red-300 text-red-600"
              }`}
              title={
                pendingBajaForRow.action === "resolucion_cobertura"
                  ? "Resolución de cobertura pendiente"
                  : pendingBajaForRow.action === "presente"
                    ? "Alta pendiente de confirmación"
                    : "Baja pendiente de confirmación"
              }
            >
              <span className="text-[11px] font-bold">
                {pendingBajaForRow.action === "presente" ||
                pendingBajaForRow.action === "resolucion_cobertura"
                  ? "P"
                  : pendingBajaForRow.action === "desconvocar"
                    ? "—"
                    : "A"}
              </span>
            </div>
          ) : m.estado_gira === "ausente" ? (
            <div className="relative w-6 h-6 md:w-7 md:h-7 mx-auto">
              <button
                type="button"
                onClick={() => isEditor && onRequestBaja?.(m, "presente")}
                disabled={!isEditor}
                className="w-full h-full rounded flex items-center justify-center text-[9px] md:text-[10px] font-bold bg-white text-red-600 border border-red-200 hover:bg-red-50 shadow-sm transition-all opacity-100"
                title={
                  m.cobertura_id_integrante != null ||
                  String(m.cobertura_nombre || "").trim()
                    ? "Resolver cobertura (restituir o baja a ambos)"
                    : "Marcar presente"
                }
              >
                A
              </button>
              {isEditor &&
                (() => {
                  const hasCobertura =
                    m.cobertura_id_integrante != null ||
                    String(m.cobertura_nombre || "").trim();
                  const chip = m.abona_reemplazo
                    ? {
                        letter: "R",
                        className:
                          "bg-sky-500 text-white border-sky-600 hover:bg-sky-600",
                        title: "Abona reemplazo · cambiar opción",
                      }
                    : m.abona_licencia
                      ? {
                          letter: "L",
                          className:
                            "bg-amber-500 text-white border-amber-600 hover:bg-amber-600",
                          title: "Licencia · cambiar opción",
                        }
                      : hasCobertura
                        ? {
                            letter: "C",
                            className:
                              "bg-red-500 text-white border-red-600 hover:bg-red-600",
                            title: m.cobertura_label || m.cobertura_nombre
                              ? `Cobertura: ${m.cobertura_label || m.cobertura_nombre} · cambiar`
                              : "Cobertura · cambiar opción",
                          }
                        : {
                            letter: "·",
                            className:
                              "bg-white text-slate-400 border-slate-300 hover:bg-slate-50 hover:text-slate-600",
                            title: "Opción de ausencia (R / L / C)",
                          };
                  return (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onRequestOpcionAusencia?.(m);
                      }}
                      className={`absolute -top-0.5 -right-0.5 w-3.5 h-3.5 md:w-4 md:h-4 rounded-full border shadow flex items-center justify-center text-[7px] md:text-[8px] font-bold z-[6] transition-colors ${chip.className}`}
                      title={chip.title}
                      aria-label="Editar opción de ausencia"
                    >
                      {chip.letter}
                    </button>
                  );
                })()}
              {motivoStick}
            </div>
          ) : (
            <div className="relative w-6 h-6 md:w-8 md:h-8 mx-auto">
              <div
                className="w-full h-full rounded flex items-center justify-center text-[9px] md:text-[10px] font-bold bg-emerald-500 text-white border border-emerald-600 shadow-sm"
                title="Presente"
              >
                P
              </div>
              {isEditor && (
                <button
                  type="button"
                  onClick={() => onRequestBaja(m, m.es_adicional ? "desconvocar" : "ausente")}
                  className="absolute -top-0.5 -right-0.5 w-3 h-3 md:w-4 md:h-4 rounded-full bg-white border border-slate-300 shadow flex items-center justify-center text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors z-[6]"
                  title={m.es_adicional ? "Desconvocar" : "Marcar ausente"}
                >
                  {m.es_adicional ? (
                    <IconTrash size={8} />
                  ) : (
                    <IconX size={8} />
                  )}
                </button>
              )}
              {motivoStick}
            </div>
          )}
        </div>
      </td>

      {/* ACCIONES - 20% móvil: Mail, WhatsApp, Editar, Link (grid 2x2). Vacante: ASIGNAR + papelera en fila aparte */}
      <td
        className={`py-1.5 px-0.5 md:px-1 md:pr-2 w-[20%] md:w-auto text-right min-w-0 overflow-visible ${mutedCell}`}
      >
        <div className="flex flex-col items-center w-full">
          <div className="mx-auto inline-grid grid-cols-2 gap-0.5 md:gap-1 justify-items-center max-w-full">
            {/* Mail */}
            <button
              type="button"
              disabled={!contactMail}
              onClick={() => {
                if (contactMail) window.location.href = `mailto:${contactMail}`;
              }}
              className={`w-6 h-6 md:w-7 md:h-7 flex items-center justify-center rounded ${
                contactMail
                  ? "text-slate-500 hover:text-fixed-indigo-600 hover:bg-white"
                  : "text-slate-300 cursor-default"
              } transition-colors`}
              title={contactMail || "Sin mail"}
            >
              <IconMail size={12} />
            </button>

            {/* WhatsApp */}
            <div className="w-6 h-6 md:w-7 md:h-7 flex items-center justify-center rounded hover:bg-white transition-colors">
              {m.telefono ? (
                <WhatsAppLink phone={m.telefono} iconSize={12} />
              ) : (
                <IconPhone size={12} className="text-slate-300" />
              )}
            </div>

            {/* Editar */}
            <button
              type="button"
              onClick={() => onEdit(m)}
              className="w-6 h-6 md:w-7 md:h-7 flex items-center justify-center rounded text-slate-400 hover:text-fixed-indigo-600 hover:bg-white transition-colors"
              title="Editar"
            >
              <IconPencil size={12} />
            </button>

            {/* Link de acceso / mail de bienvenida */}
            <button
              type="button"
              onClick={() => onCopyLink(m)}
              className="w-6 h-6 md:w-7 md:h-7 flex items-center justify-center rounded text-slate-400 hover:text-fixed-indigo-600 hover:bg-white transition-colors"
              title="Enlace de acceso o mail de bienvenida"
              aria-label="Enlace de acceso o mail de bienvenida"
            >
              <IconLink size={12} />
            </button>
          </div>

          {m.es_simulacion && isEditor && (
            <div className="flex items-center justify-end gap-0.5 mt-0.5 shrink-0 self-end relative z-10">
              {onDeleteVacancy && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onDeleteVacancy(m);
                  }}
                  className="w-6 h-6 md:w-7 md:h-7 flex items-center justify-center rounded text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors shrink-0"
                  title="Eliminar plaza vacante"
                  aria-label="Eliminar plaza vacante"
                >
                  <IconTrash size={14} />
                </button>
              )}
              <button
                type="button"
                onClick={() => onSwap(m)}
                className="bg-amber-500 hover:bg-amber-600 text-white text-[9px] font-bold px-2 py-1 rounded shadow-sm flex items-center gap-1 shrink-0"
                title="Asignar titular"
              >
                <IconExchange size={10} /> ASIGNAR
              </button>
            </div>
          )}
        </div>
      </td>
    </tr>
  );
}
