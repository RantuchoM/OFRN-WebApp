import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { IconLoader, IconCheck } from "../../components/ui/Icons";
import {
  getCuestionarioPublicoByToken,
  saveCuestionarioPublicoByToken,
} from "../../services/gestionContratacionesService";

function formatFecha(iso) {
  if (!iso) return "—";
  const d = String(iso).slice(0, 10);
  const [y, m, day] = d.split("-");
  if (!y || !m || !day) return d;
  return `${day}/${m}/${y}`;
}

function daysUntil(iso) {
  if (!iso) return null;
  const target = new Date(`${String(iso).slice(0, 10)}T12:00:00`);
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  return Math.round((target - today) / 86400000);
}

export default function ContratacionCuestionarioPage() {
  const { token } = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [payload, setPayload] = useState(null);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getCuestionarioPublicoByToken(token);
      if (!data?.ok) {
        setError(
          data?.error === "not_found"
            ? "Este enlace no es válido o ya no existe."
            : "No se pudo abrir el cuestionario.",
        );
        setPayload(null);
        return;
      }
      setPayload(data);
      const next = {};
      for (const p of data.preguntas || []) {
        next[p.id] = {
          id_opcion: p.respuesta?.id_opcion ?? null,
          texto: p.respuesta?.texto || "",
        };
      }
      setAnswers(next);
    } catch (err) {
      setError(err?.message || "Error al cargar");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) load();
  }, [token]);

  const instancia = payload?.instancia;
  const cerrado = instancia?.estado === "cerrado";

  const pendientes = useMemo(() => {
    return (payload?.preguntas || []).filter((p) => {
      const a = answers[p.id];
      const hasOpt = (p.opciones || []).length > 0;
      if (hasOpt) return !a?.id_opcion;
      return !(a?.texto || "").trim();
    });
  }, [payload, answers]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-2 bg-slate-50 text-slate-500">
        <IconLoader size={18} className="animate-spin" />
        Cargando cuestionario…
      </div>
    );
  }

  if (error || !payload) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <p className="text-sm font-bold text-slate-800">
            {error || "No disponible"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-50 px-3 py-6 sm:px-4">
      <div className="mx-auto max-w-2xl space-y-4">
        <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
            Contratación · decisiones
          </p>
          <h1 className="mt-1 text-xl font-black text-slate-900">
            {instancia?.artista || "Artista invitado"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {instancia?.gira || "Gira"}
            {instancia?.fecha_referencia
              ? ` · inicio ${formatFecha(instancia.fecha_referencia)}`
              : ""}
          </p>
          {instancia?.estado === "respondido" && (
            <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
              <IconCheck size={12} />
              Ya hay respuestas guardadas
              {instancia.respondido_at
                ? ` · ${formatFecha(instancia.respondido_at)}`
                : ""}
            </p>
          )}
          {cerrado && (
            <p className="mt-2 text-xs font-bold text-rose-700">
              Este cuestionario está cerrado; no se pueden editar respuestas.
            </p>
          )}
        </header>

        <div className="space-y-3">
          {(payload.preguntas || []).map((p) => {
            const a = answers[p.id] || { id_opcion: null, texto: "" };
            const dias = daysUntil(p.fecha_limite);
            const vencida = dias != null && dias < 0;
            const urgente = dias != null && dias >= 0 && dias <= 7;
            return (
              <section
                key={p.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-black text-slate-900">
                      {p.titulo}
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-600">{p.enunciado}</p>
                  </div>
                  <div
                    className={`rounded-lg px-2 py-1 text-[10px] font-bold ${
                      vencida
                        ? "bg-rose-50 text-rose-800"
                        : urgente
                          ? "bg-amber-50 text-amber-900"
                          : "bg-slate-50 text-slate-600"
                    }`}
                  >
                    Plazo: {formatFecha(p.fecha_limite)}
                    {dias == null
                      ? ""
                      : vencida
                        ? ` · vencido hace ${Math.abs(dias)} d`
                        : ` · faltan ${dias} d`}
                  </div>
                </div>

                {(p.opciones || []).length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    {p.opciones.map((o) => {
                      const selected = String(a.id_opcion) === String(o.id);
                      return (
                        <label
                          key={o.id}
                          className={`flex cursor-pointer items-start gap-2 rounded-xl border px-3 py-2.5 text-sm ${
                            selected
                              ? "border-indigo-400 bg-indigo-50/60 font-semibold text-indigo-950"
                              : "border-slate-200 hover:bg-slate-50"
                          } ${cerrado ? "pointer-events-none opacity-70" : ""}`}
                        >
                          <input
                            type="radio"
                            className="mt-1"
                            name={`q-${p.id}`}
                            checked={selected}
                            disabled={cerrado}
                            onChange={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                [p.id]: { ...prev[p.id], id_opcion: o.id },
                              }))
                            }
                          />
                          <span>{o.etiqueta}</span>
                        </label>
                      );
                    })}
                  </div>
                )}

                {(p.permite_texto || !(p.opciones || []).length) && (
                  <div className="mt-2">
                    <label className="text-[10px] font-bold uppercase text-slate-500">
                      {p.opciones?.length ? "Detalle / nota" : "Respuesta"}
                    </label>
                    <textarea
                      rows={2}
                      disabled={cerrado}
                      value={a.texto || ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [p.id]: { ...prev[p.id], texto: e.target.value },
                        }))
                      }
                      className="mt-0.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      placeholder={
                        p.codigo === "monto"
                          ? "Ej. US$ 1.300 / € 2.000 / $ 1.200.000"
                          : "Opcional"
                      }
                    />
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {!cerrado && (
          <div className="sticky bottom-3 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-500">
                {pendientes.length
                  ? `Faltan ${pendientes.length} respuesta(s)`
                  : "Todas las preguntas tienen respuesta"}
              </p>
              <button
                type="button"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                onClick={async () => {
                  const respuestas = Object.entries(answers).map(
                    ([id_pregunta, v]) => ({
                      id_pregunta: Number(id_pregunta),
                      id_opcion: v.id_opcion || null,
                      texto: v.texto || null,
                    }),
                  );
                  setSaving(true);
                  try {
                    const data = await saveCuestionarioPublicoByToken(
                      token,
                      respuestas,
                    );
                    if (!data?.ok) {
                      toast.error(
                        data?.error === "cerrado"
                          ? "El cuestionario está cerrado"
                          : "No se pudo guardar",
                      );
                      return;
                    }
                    setPayload(data);
                    toast.success("Respuestas guardadas");
                  } catch (err) {
                    toast.error(err?.message || "Error al guardar");
                  } finally {
                    setSaving(false);
                  }
                }}
              >
                {saving ? (
                  <IconLoader size={14} className="animate-spin" />
                ) : (
                  <IconCheck size={14} />
                )}
                Guardar respuestas
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
