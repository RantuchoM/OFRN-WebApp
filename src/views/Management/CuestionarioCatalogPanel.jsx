import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { IconLoader, IconPlus, IconTrash } from "../../components/ui/Icons";
import SearchableSelect from "../../components/ui/SearchableSelect";
import {
  MAPA_DECISIONES_CATEGORIAS,
  mapaCategoriaLabel,
} from "../../constants/gestionContrataciones";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";
import {
  listCuestionarioPreguntas,
  listCuestionarioCategorias,
  createCuestionarioPregunta,
  createCuestionarioCategoria,
  updateCuestionarioPregunta,
  updateCuestionarioCategoria,
  createCuestionarioOpcion,
  updateCuestionarioOpcion,
  deleteCuestionarioOpcion,
  deleteCuestionarioPregunta,
  deleteCuestionarioCategoria,
  listIntegrantesPicker,
} from "../../services/gestionContratacionesService";
import MapaLogisticaGiraPanel from "./MapaLogisticaGiraPanel";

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
  const { confirm, dialog } = useConfirmDialog();
  const [loading, setLoading] = useState(true);
  const [preguntas, setPreguntas] = useState([]);
  const [categorias, setCategorias] = useState(MAPA_DECISIONES_CATEGORIAS);
  const [vista, setVista] = useState("catalogo");
  const [filtroCat, setFiltroCat] = useState("artista");
  const [nuevaTitulo, setNuevaTitulo] = useState("");
  const [nuevaEnunciado, setNuevaEnunciado] = useState("");
  const [nuevaDias, setNuevaDias] = useState("");
  const [nuevaTipo, setNuevaTipo] = useState("decision");
  const [nuevaCatEtiqueta, setNuevaCatEtiqueta] = useState("");
  const [nuevaCatHint, setNuevaCatHint] = useState("");
  const [personas, setPersonas] = useState([]);

  const reload = async () => {
    setLoading(true);
    try {
      const [rows, cats, people] = await Promise.all([
        listCuestionarioPreguntas({ includeInactivas: true }),
        listCuestionarioCategorias({ includeInactivas: true }),
        listIntegrantesPicker({ limit: 800 }),
      ]);
      setPreguntas(rows || []);
      setCategorias(cats?.length ? cats : MAPA_DECISIONES_CATEGORIAS);
      setPersonas(people || []);
    } catch (err) {
      toast.error(err?.message || "No se pudo cargar el catálogo");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, []);

  const catsActivas = useMemo(
    () => (categorias || []).filter((c) => c.activa !== false),
    [categorias],
  );

  const visibles = useMemo(
    () => (preguntas || []).filter((p) => p.categoria === filtroCat),
    [preguntas, filtroCat],
  );

  if (loading && !preguntas.length && vista === "catalogo") {
    return (
      <div className="flex items-center gap-2 py-8 text-slate-500">
        <IconLoader size={16} className="animate-spin" />
        Cargando mapa de decisiones…
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
            vista === "catalogo"
              ? "bg-slate-800 text-white"
              : "border border-slate-200 bg-white text-slate-600"
          }`}
          onClick={() => setVista("catalogo")}
        >
          Catálogo / plantilla
        </button>
        <button
          type="button"
          className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
            vista === "logistica"
              ? "bg-slate-800 text-white"
              : "border border-slate-200 bg-white text-slate-600"
          }`}
          onClick={() => setVista("logistica")}
        >
          Seguimiento logística (gira)
        </button>
      </div>

      {vista === "logistica" ? (
        <MapaLogisticaGiraPanel />
      ) : (
        <>
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs text-slate-600">
            Plantilla <span className="font-bold">global para todas las giras</span>
            : las mismas preguntas/categorías aplican a todas.{" "}
            <span className="font-bold">Artista / expediente</span> se responde
            por contratación; el seguimiento operativo (checks) de logística se
            carga por gira en la otra pestaña. El{" "}
            <span className="font-bold">responsable</span> de cada categoría es
            opcional (default global; por gira se puede override).
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {catsActivas.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                  filtroCat === c.id
                    ? "bg-teal-700 text-white"
                    : "border border-slate-200 bg-white text-slate-600"
                }`}
                onClick={() => {
                  setFiltroCat(c.id);
                  setNuevaTipo(c.id === "artista" ? "decision" : "hito");
                }}
                title={c.hint}
              >
                {c.label}
              </button>
            ))}
            {filtroCat !== "artista" && (
              <button
                type="button"
                className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-[11px] font-bold text-rose-700"
                onClick={async () => {
                  const cat = catsActivas.find((c) => c.id === filtroCat);
                  const ok = await confirm({
                    title: "Eliminar categoría",
                    message: `¿Eliminar «${cat?.label || filtroCat}»? Se borran todas sus preguntas, respuestas e instancias de gira.`,
                    confirmText: "Eliminar",
                    destructive: true,
                  });
                  if (!ok) return;
                  try {
                    await deleteCuestionarioCategoria(filtroCat);
                    toast.success("Categoría eliminada");
                    setFiltroCat("artista");
                    setNuevaTipo("decision");
                    reload();
                  } catch (err) {
                    toast.error(err?.message || "No se pudo eliminar");
                  }
                }}
              >
                Eliminar categoría
              </button>
            )}
          </div>

          {(() => {
            const catActiva = catsActivas.find((c) => c.id === filtroCat);
            if (!catActiva) return null;
            return (
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                  Responsable default (plantilla · opcional)
                </p>
                <div className="max-w-md">
                  <SearchableSelect
                    options={personas}
                    value={catActiva.id_responsable ?? null}
                    onChange={async (v) => {
                      try {
                        const updated = await updateCuestionarioCategoria(
                          filtroCat,
                          {
                            id_responsable:
                              v == null || v === "" ? null : v,
                          },
                        );
                        setCategorias((prev) =>
                          (prev || []).map((c) =>
                            c.id === filtroCat ? { ...c, ...updated } : c,
                          ),
                        );
                        toast.success(
                          updated.id_responsable
                            ? "Responsable de plantilla guardado"
                            : "Responsable quitado",
                        );
                      } catch (err) {
                        toast.error(
                          err?.message || "No se pudo guardar el responsable",
                        );
                      }
                    }}
                    placeholder="Sin responsable"
                    className="w-full"
                  />
                </div>
                <p className="mt-1 text-[10px] text-slate-500">
                  En cada gira se puede override desde Seguimiento logística.
                </p>
              </div>
            );
          })()}

          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-3">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-slate-500">
              Nueva categoría (gira)
            </p>
            <div className="mb-3 grid gap-2 sm:grid-cols-3">
              <input
                value={nuevaCatEtiqueta}
                onChange={(e) => setNuevaCatEtiqueta(e.target.value)}
                placeholder="Nombre (ej. Seguros)"
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-sm"
              />
              <input
                value={nuevaCatHint}
                onChange={(e) => setNuevaCatHint(e.target.value)}
                placeholder="Descripción breve (opcional)"
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-sm"
              />
              <button
                type="button"
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-teal-700 px-3 py-2 text-xs font-bold text-white"
                onClick={async () => {
                  const etiqueta = nuevaCatEtiqueta.trim();
                  if (!etiqueta) {
                    toast.error("Falta el nombre");
                    return;
                  }
                  try {
                    const created = await createCuestionarioCategoria({
                      etiqueta,
                      hint: nuevaCatHint.trim(),
                    });
                    setNuevaCatEtiqueta("");
                    setNuevaCatHint("");
                    toast.success("Categoría creada");
                    await reload();
                    const code = created?.codigo || slugCodigo(etiqueta);
                    setFiltroCat(code);
                    setNuevaTipo("hito");
                  } catch (err) {
                    toast.error(err?.message || "No se pudo crear");
                  }
                }}
              >
                <IconPlus size={14} />
                Agregar categoría
              </button>
            </div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-slate-500">
              Nueva pregunta · {mapaCategoriaLabel(filtroCat, catsActivas)}
            </p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
              <input
                value={nuevaTitulo}
                onChange={(e) => setNuevaTitulo(e.target.value)}
                placeholder="Título"
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-sm"
              />
              <input
                value={nuevaEnunciado}
                onChange={(e) => setNuevaEnunciado(e.target.value)}
                placeholder="Enunciado / pregunta"
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-sm sm:col-span-2"
              />
              <select
                value={nuevaTipo}
                onChange={(e) => setNuevaTipo(e.target.value)}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-sm"
              >
                {filtroCat === "artista" ? (
                  <option value="decision">Decisión (opciones)</option>
                ) : (
                  <>
                    <option value="hito">Hito (check + fecha + nota)</option>
                    <option value="proveedor">Proveedor</option>
                  </>
                )}
              </select>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={0}
                  value={nuevaDias}
                  onChange={(e) => setNuevaDias(e.target.value)}
                  className="w-20 rounded-lg border border-slate-200 px-2.5 py-2 text-sm"
                  title="Días antes"
                  placeholder="—"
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
                    const codigo = `${filtroCat}_${slugCodigo(titulo) || "item"}_${Date.now()
                      .toString(36)
                      .slice(-4)}`;
                    const maxOrden = Math.max(
                      0,
                      ...(preguntas || []).map((p) => Number(p.orden) || 0),
                    );
                    const tipo =
                      filtroCat === "artista"
                        ? "decision"
                        : nuevaTipo === "proveedor"
                          ? "proveedor"
                          : "hito";
                    const diasNum = Number(nuevaDias);
                    try {
                      await createCuestionarioPregunta({
                        codigo,
                        titulo,
                        enunciado,
                        dias_antes:
                          nuevaDias === "" || !Number.isFinite(diasNum)
                            ? null
                            : diasNum,
                        orden: maxOrden + 10,
                        permite_texto: tipo !== "hito",
                        categoria: filtroCat,
                        tipo,
                      });
                      setNuevaTitulo("");
                      setNuevaEnunciado("");
                      setNuevaDias("");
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
            {visibles.map((p) => (
              <PreguntaCard
                key={p.id}
                pregunta={p}
                categorias={catsActivas}
                onChanged={reload}
                onConfirmDelete={confirm}
              />
            ))}
            {!visibles.length && (
              <p className="py-6 text-center text-sm text-slate-400">
                Sin ítems en {mapaCategoriaLabel(filtroCat, catsActivas)}.
              </p>
            )}
          </div>
        </>
      )}
      {dialog}
    </div>
  );
}

function PreguntaCard({ pregunta, categorias, onChanged, onConfirmDelete }) {
  const [titulo, setTitulo] = useState(pregunta.titulo || "");
  const [enunciado, setEnunciado] = useState(pregunta.enunciado || "");
  const [dias, setDias] = useState(
    pregunta.dias_antes == null ? "" : String(pregunta.dias_antes),
  );
  const [nuevaOpcion, setNuevaOpcion] = useState("");
  const esDecision = pregunta.tipo === "decision" || !pregunta.tipo;

  useEffect(() => {
    setTitulo(pregunta.titulo || "");
    setEnunciado(pregunta.enunciado || "");
    setDias(pregunta.dias_antes == null ? "" : String(pregunta.dias_antes));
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
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-teal-800">
              {mapaCategoriaLabel(pregunta.categoria, categorias)}
            </span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">
              {pregunta.tipo || "decision"}
            </span>
          </div>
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
        <div className="flex flex-wrap items-center gap-2">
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
          <button
            type="button"
            className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-[10px] font-bold text-rose-700"
            onClick={async () => {
              const ok = await onConfirmDelete({
                title: "Eliminar pregunta",
                message: `¿Eliminar «${pregunta.titulo}»? Se borran también sus opciones y respuestas.`,
                confirmText: "Eliminar",
                destructive: true,
              });
              if (!ok) return;
              try {
                await deleteCuestionarioPregunta(pregunta.id);
                toast.success("Pregunta eliminada");
                onChanged();
              } catch (err) {
                toast.error(err?.message || "No se pudo eliminar");
              }
            }}
          >
            Eliminar
          </button>
          {esDecision && (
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
          )}
        </div>
      </div>

      {esDecision ? (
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
      ) : (
        <p className="border-t border-slate-100 pt-2 text-[11px] text-slate-500">
          {pregunta.tipo === "proveedor"
            ? "Campo de texto para el proveedor (se completa en el seguimiento por gira)."
            : "Hito con check, fecha y nota opcional (seguimiento por gira)."}
        </p>
      )}

      <div
        className={`mt-3 border-t pt-2 ${
          pregunta.dias_antes == null
            ? "rounded-lg border border-orange-300 bg-orange-50 px-2.5 pb-2.5"
            : "border-slate-100"
        }`}
      >
        <label
          className={`text-[10px] font-bold uppercase ${
            pregunta.dias_antes == null ? "text-orange-800" : "text-slate-500"
          }`}
        >
          Días antes
          <span
            className={`ml-1 font-normal normal-case ${
              pregunta.dias_antes == null
                ? "text-orange-700"
                : "text-slate-400"
            }`}
          >
            {pregunta.dias_antes == null
              ? "(incompleto — definir plazo)"
              : "(plazo máximo previos al inicio de gira)"}
          </span>
          <input
            type="number"
            min={0}
            value={dias}
            placeholder="Obligatorio"
            onChange={(e) => setDias(e.target.value)}
            onBlur={() => {
              const next =
                dias === "" || !Number.isFinite(Number(dias))
                  ? null
                  : Number(dias);
              const prev =
                pregunta.dias_antes == null ? null : Number(pregunta.dias_antes);
              if (next !== prev) {
                persistPregunta({ dias_antes: next });
              }
            }}
            className={`mt-1 block w-28 rounded-lg border px-2 py-1.5 text-sm font-bold ${
              pregunta.dias_antes == null
                ? "border-orange-400 bg-orange-100 text-orange-900 ring-2 ring-orange-300/60"
                : "border-amber-200 bg-amber-50 text-amber-900"
            }`}
          />
        </label>
      </div>
    </div>
  );
}
