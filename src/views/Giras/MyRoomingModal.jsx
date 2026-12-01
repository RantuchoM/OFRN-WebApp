import React from "react";
import { createPortal } from "react-dom";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { IconClock, IconHotel, IconMapPin, IconX } from "../../components/ui/Icons";
import {
  formatHotelNights,
  stayNightMarks,
} from "../../utils/hotelStayEvents";

const sliceTime = (value, fallback) => {
  if (value == null || value === "") return fallback;
  const s = String(value);
  return s.length >= 5 ? s.slice(0, 5) : s;
};

const formatRoomingMoment = (fecha, hora, defaultTime) => {
  const timeStr = sliceTime(hora, defaultTime);
  if (!fecha) {
    return { dayLabel: null, timeLabel: `${timeStr} hs` };
  }
  const day = String(fecha).slice(0, 10);
  const parsed = new Date(`${day}T${timeStr}`);
  if (Number.isNaN(parsed.getTime())) {
    return { dayLabel: null, timeLabel: `${timeStr} hs` };
  }
  return {
    dayLabel: format(parsed, "EEEE dd/MM", { locale: es }),
    timeLabel: `${timeStr} hs`,
  };
};

function formatDireccion(assignment) {
  const parts = [
    assignment?.direccion,
    assignment?.localidad,
  ].filter((p) => String(p || "").trim());
  return parts.length ? parts.join(", ") : null;
}

/**
 * Modal self-service «Mi Alojamiento» (portal z-[100]).
 * No lista compañeros de habitación.
 */
export default function MyRoomingModal({
  open,
  onClose,
  loading = false,
  myRooming = null,
}) {
  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-fixed-indigo-600 p-4 text-white flex justify-between items-center shrink-0">
          <h3 className="font-bold flex items-center gap-2">
            <IconHotel size={18} /> Mi Alojamiento
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="hover:rotate-90 transition-transform"
          >
            <IconX size={20} />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {loading ? (
            <div className="py-10 text-center text-slate-400 animate-pulse">
              Consultando asignación...
            </div>
          ) : myRooming?.assignments?.length > 0 ? (
            <>
              {myRooming.assignments.length > 1 && (
                <p className="text-xs text-slate-500">
                  Tenés {myRooming.assignments.length} alojamientos en esta gira
                </p>
              )}
              {myRooming.assignments.map((assignment, idx) => {
                const checkIn = formatRoomingMoment(
                  assignment.fecha_checkin,
                  assignment.hora_checkin,
                  "14:00",
                );
                const checkOut = formatRoomingMoment(
                  assignment.fecha_checkout,
                  assignment.hora_checkout,
                  "10:00",
                );
                const nightMarks = stayNightMarks({
                  early: assignment.earlyCheckIn,
                  late: assignment.lateCheckOut,
                });
                const direccion = formatDireccion(assignment);

                return (
                  <div
                    key={`${assignment.room?.id ?? idx}-${assignment.hotel}`}
                    className={`space-y-4 ${
                      myRooming.assignments.length > 1
                        ? "rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                        : ""
                    }`}
                  >
                    {assignment.segmentLabel &&
                      myRooming.assignments.length > 1 && (
                        <div className="text-[10px] uppercase font-black text-indigo-600 tracking-wider">
                          {assignment.segmentLabel}
                        </div>
                      )}

                    <div>
                      <label className="text-[10px] uppercase font-black text-slate-400 tracking-wider">
                        Hotel
                      </label>
                      <div className="text-lg font-bold text-slate-800">
                        {assignment.hotel}
                      </div>
                      {direccion ? (
                        <div className="mt-1 flex items-start gap-1.5 text-sm text-slate-600">
                          <IconMapPin
                            size={14}
                            className="mt-0.5 shrink-0 text-slate-400"
                          />
                          <span>
                            {direccion}
                            {assignment.link_mapa ? (
                              <>
                                {" · "}
                                <a
                                  href={assignment.link_mapa}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-semibold text-indigo-600 hover:underline"
                                >
                                  Ver mapa
                                </a>
                              </>
                            ) : null}
                          </span>
                        </div>
                      ) : assignment.link_mapa ? (
                        <div className="mt-1">
                          <a
                            href={assignment.link_mapa}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-semibold text-indigo-600 hover:underline"
                          >
                            Ver mapa
                          </a>
                        </div>
                      ) : null}
                    </div>

                    <div className="grid grid-cols-2 gap-4 py-3 border-y border-slate-100">
                      <div>
                        <label className="text-[10px] uppercase font-black text-slate-400 tracking-wider flex items-center gap-1">
                          <IconClock size={10} /> Check-In
                        </label>
                        <div className="font-semibold text-slate-700 font-mono">
                          {checkIn.dayLabel ? (
                            <>
                              <div>{checkIn.dayLabel}</div>
                              <div>{checkIn.timeLabel}</div>
                            </>
                          ) : (
                            checkIn.timeLabel
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] uppercase font-black text-slate-400 tracking-wider flex items-center gap-1">
                          <IconClock size={10} /> Check-Out
                        </label>
                        <div className="font-semibold text-slate-700 font-mono">
                          {checkOut.dayLabel ? (
                            <>
                              <div>{checkOut.dayLabel}</div>
                              <div>{checkOut.timeLabel}</div>
                            </>
                          ) : (
                            checkOut.timeLabel
                          )}
                        </div>
                      </div>
                    </div>
                    {assignment.nights != null && assignment.nights > 0 && (
                      <div className="text-sm text-slate-600">
                        <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider mr-2">
                          Noches
                        </span>
                        <span className="font-bold text-slate-800">
                          {formatHotelNights(assignment.nights)}
                        </span>
                        {nightMarks.length > 0 && (
                          <span className="ml-2 text-[11px] font-semibold text-sky-700">
                            {nightMarks.join(" · ")}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          ) : (
            <div className="py-8 text-center px-4">
              <div className="text-slate-300 mb-2">
                <IconHotel size={40} className="mx-auto" />
              </div>
              <p className="text-slate-500 text-sm italic">
                No tienes una habitación asignada en este programa todavía.
              </p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-4 bg-slate-50 text-slate-500 font-bold text-sm hover:bg-slate-100 transition-colors border-t border-slate-100"
        >
          Entendido
        </button>
      </div>
    </div>,
    document.body,
  );
}
