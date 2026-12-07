import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { IconLoader, IconPlus, IconTrash } from "../../components/ui/Icons";
import {
  listCuestionarioPreguntas,
  createCuestionarioPregunta,
  updateCuestionarioPregunta,
  createCuestionarioOpcion,
  updateCuestionarioOpcion,
  deleteCuestionarioOpcion,
} from "../../services/gestionContratacionesService";

function slugCodigo(titulo) {
  return String(titulo || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 40);
}

export default function CuestionarioCatalogPanel() {
  const [loading, setLoading] = useState(true);
  const [preguntas, setPreguntas] = useState([]);
  const [nuevaTitulo, setNuevaTitulo] = useState("");
  const [nuevaEnunciado, setNuevaEnunciado] = useState("");
  const [nuevaDias, setNuevaDias] = useState(30);

  const reload = async () => {
    setLoading(true);
    try {
      const rows = await listCuestionarioPreguntas({ includeInactivas: true });
      setPreguntas(rows || []);
    } catch (err) {
      toast.error(err?.message || "No se pudo cargar el catálogo");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, []);

  if (loading && !preguntas.length) {
    return (
      <div className="flex items-center gap-2 py-8 text-slate-500">
        <IconLoader size={16} className="animate-spin" />
        Cargando catálogo…
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs text-slate-600">
        Editá las preguntas, opciones y el plazo máximo (
        <span className="font-bold">días antes</span> de la fecha de inicio de
        la gira). Desde cada contratación se genera un link único para que
        respondan el formulario.
      </div>

      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-3">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-slate-500">
          Nueva pregunta
        </p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <input
            value={nuevaTitulo}
            onChange={(e) => setNuevaTitulo(e.target.value)}
            placeholder="Título (ej. Aéreos)"
            className="rounded-lg border border-slate-200 px-2.5 py-2 text-sm"
          />
          <input
            value={nuevaEnunciado}
            onChange={(e) => setNuevaEnunciado(e.target.value)}
            placeholder="Enunciado / pregunta"
            className="rounded-lg border border-slate-200 px-2.5 py-2 text-sm sm:col-span-2"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              value={nuevaDias}
              onChange={(e) => setNuevaDias(Number(e.target.value))}
              className="w-24 rounded-lg border border-slate-200 px-2.5 py-2 text-sm"
              title="Días antes"
            />
            <button
              type="button"
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-slate-800 px-3 py-2 text-xs font-bold text-white"
              onClick={async () => {
                const titulo = nuevaTitulo.trim();
                const enunciado = nuevaEnunciado.trim() || titulo;
                if (!titulo) {
                  toast.error("Falta el título");
                  return;
                }
                const codigo = `${slugCodigo(titulo) || "pregunta"}_${Date.now()
                  .toString(36)
                  .slice(-4)}`;
                const maxOrden = Math.max(
                  0,
                  ...(preguntas || []).map((p) => Number(p.orden) || 0),
                );
                try {
                  await createCuestionarioPregunta({
                    codigo,
                    titulo,
                    enunciado,
                    dias_antes: Number.isFinite(nuevaDias) ? nuevaDias : 30,
                    orden: maxOrden + 10,
                    permite_texto: true,
                  });
                  setNuevaTitulo("");
                  setNuevaEnunciado("");
                  setNuevaDias(30);
                  toast.success("Pregunta creada");
                  reload();
                } catch (err) {
                  toast.error(err?.message || "No se pudo crear");
                }
              }}
            >
              <IconPlus size={14} />
              Agregar
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {(preguntas || []).map((p) => (
          <PreguntaCard
            key={p.id}
            pregunta={p}
            onChanged={reload}
          />
        ))}
        {!preguntas?.length && (
          <p className="py-6 text-center text-sm text-slate-400">
            Sin preguntas en el catálogo.
          </p>
        )}
      </div>
    </div>
  );
}

function PreguntaCard({ pregunta, onChanged }) {
  const [titulo, setTitulo] = useState(pregunta.titulo || "");
  const [enunciado, setEnunciado] = useState(pregunta.enunciado || "");
  const [dias, setDias] = useState(pregunta.dias_antes ?? 30);
  const [orden, setOrden] = useState(pregunta.orden ?? 0);
  const [nuevaOpcion, setNuevaOpcion] = useState("");

  useEffect(() => {
    setTitulo(pregunta.titulo || "");
    setEnunciado(pregunta.enunciado || "");
    setDias(pregunta.dias_antes ?? 30);
    setOrden(pregunta.orden ?? 0);
  }, [pregunta]);

  const persistPregunta = async (patch) => {
    try {
      await updateCuestionarioPregunta(pregunta.id, patch);
      toast.success("Pregunta actualizada");
      onChanged();
    } catch (err) {
      toast.error(err?.message || "Error al guardar");
    }
  };

  return (
    <div
      className={`rounded-xl border p-3 ${
        pregunta.activa
          ? "border-slate-200 bg-white"
          : "border-slate-100 bg-slate-50 opacity-70"
      }`}
    >
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <input
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            onBlur={() => {
              if (titulo.trim() && titulo.trim() !== pregunta.titulo) {
                persistPregunta({ titulo: titulo.trim() });
              }
            }}
            className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm font-bold text-slate-800"
          />
          <input
            value={enunciado}
            onChange={(e) => setEnunciado(e.target.value)}
            onBlur={() => {
              if (
                enunciado.trim() &&
                enunciado.trim() !== pregunta.enunciado
              ) {
                persistPregunta({ enunciado: enunciado.trim() });
              }
            }}
            className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-700"
          />
          <p className="text-[10px] text-slate-400">Código: {pregunta.codigo}</p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-[10px] font-bold uppercase text-slate-500">
            Días antes
            <input
              type="number"
              min={0}
              value={dias}
              onChange={(e) => setDias(Number(e.target.value))}
              onBlur={() => {
                if (Number(dias) !== Number(pregunta.dias_antes)) {
                  persistPregunta({
                    dias_antes: Number.isFinite(Number(dias))
                      ? Number(dias)
                      : 0,
                  });
                }
              }}
              className="mt-0.5 block w-20 rounded-lg border border-amber-200 bg-amber-50 px-2 py-1.5 text-sm font-bold text-amber-900"
            />
          </label>
          <label className="text-[10px] font-bold uppercase text-slate-500">
            Orden
            <input
              type="number"
              value={orden}
              onChange={(e) => setOrden(Number(e.target.value))}
              onBlur={() => {
                if (Number(orden) !== Number(pregunta.orden)) {
                  persistPregunta({ orden: Number(orden) || 0 });
                }
              }}
              className="mt-0.5 block w-16 rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
            />
          </label>
          <button
            type="button"
            className={`rounded-lg border px-2.5 py-1.5 text-[10px] font-bold ${
              pregunta.activa
                ? "border-slate-200 text-slate-600"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
            onClick={() => persistPregunta({ activa: !pregunta.activa })}
          >
            {pregunta.activa ? "Desactivar" : "Reactivar"}
          </button>
          <label className="flex items-center gap-1 text-[10px] font-bold text-slate-600">
            <input
              type="checkbox"
              checked={Boolean(pregunta.permite_texto)}
              onChange={(e) =>
                persistPregunta({ permite_texto: e.target.checked })
              }
            />
            Texto libre
          </label>
        </div>
      </div>

      <div className="space-y-1 border-t border-slate-100 pt-2">
        <p className="text-[10px] font-bold uppercase text-slate-500">
          Opciones
        </p>
        {(pregunta.opciones || []).map((o) => (
          <div key={o.id} className="flex items-center gap-2">
            <input
              defaultValue={o.etiqueta}
              onBlur={async (e) => {
                const v = e.target.value.trim();
                if (v && v !== o.etiqueta) {
                  try {
                    await updateCuestionarioOpcion(o.id, { etiqueta: v });
                    toast.success("Opción actualizada");
                    onChanged();
                  } catch (err) {
                    toast.error(err?.message || "Error");
                  }
                }
              }}
              className={`min-w-0 flex-1 rounded border px-2 py-1 text-xs ${
                o.activa
                  ? "border-slate-200"
                  : "border-slate-100 bg-slate-50 text-slate-400 line-through"
              }`}
            />
            <button
              type="button"
              className="text-[10px] font-bold text-slate-500"
              onClick={async () => {
                try {
                  await updateCuestionarioOpcion(o.id, { activa: !o.activa });
                  onChanged();
                } catch (err) {
                  toast.error(err?.message || "Error");
                }
              }}
            >
              {o.activa ? "Ocultar" : "Mostrar"}
            </button>
            <button
              type="button"
              className="text-rose-500"
              title="Eliminar"
              onClick={async () => {
                try {
                  await deleteCuestionarioOpcion(o.id);
                  toast.success("Opción eliminada");
                  onChanged();
                } catch (err) {
                  toast.error(err?.message || "Error");
                }
              }}
            >
              <IconTrash size={12} />
            </button>
          </div>
        ))}
        <div className="flex gap-2 pt-1">
          <input
            value={nuevaOpcion}
            onChange={(e) => setNuevaOpcion(e.target.value)}
            placeholder="Nueva opción…"
            className="min-w-0 flex-1 rounded border border-slate-200 px-2 py-1 text-xs"
          />
          <button
            type="button"
            className="rounded bg-slate-700 px-2 py-1 text-[10px] font-bold text-white"
            onClick={async () => {
              const etiqueta = nuevaOpcion.trim();
              if (!etiqueta) return;
              const maxOrden = Math.max(
                0,
                ...(pregunta.opciones || []).map((o) => Number(o.orden) || 0),
              );
              try {
                await createCuestionarioOpcion({
                  id_pregunta: pregunta.id,
                  etiqueta,
                  orden: maxOrden + 1,
                });
                setNuevaOpcion("");
                toast.success("Opción agregada");
                onChanged();
              } catch (err) {
                toast.error(err?.message || "Error");
              }
            }}
          >
            + Opción
          </button>
        </div>
      </div>
    </div>
  );
}
