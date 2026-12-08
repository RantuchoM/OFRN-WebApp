import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { IconLoader } from "../../components/ui/Icons";
import SearchableSelect from "../../components/ui/SearchableSelect";
import {
  MAPA_LOGISTICA_CATEGORIAS,
  mapaCategoriasGira,
  mapaResponsableEfectivo,
} from "../../constants/gestionContrataciones";
import {
  listCuestionarioPreguntas,
  listCuestionarioCategorias,
  listGirasElegiblesGestion,
  ensureCuestionarioInstanciaGira,
  listRespuestasCuestionario,
  upsertCuestionarioRespuesta,
  updateCuestionarioInstanciaResponsable,
  listIntegrantesPicker,
  cuestionarioFechaLimite,
} from "../../services/gestionContratacionesService";

function giraLabel(g) {
  if (!g) return "—";
  return (
    g.nomenclador ||
    g.nombre_gira ||
    [g.mes_letra, g.zona].filter(Boolean).join(" · ") ||
    `Gira #${g.id}`
  );
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function MapaLogisticaGiraPanel() {
  const [loading, setLoading] = useState(true);
  const [giras, setGiras] = useState([]);
  const [preguntas, setPreguntas] = useState([]);
  const [categorias, setCategorias] = useState(MAPA_LOGISTICA_CATEGORIAS);
  const [personas, setPersonas] = useState([]);
  const [idGira, setIdGira] = useState("");
  const [byCat, setByCat] = useState({});
  const [savingKey, setSavingKey] = useState("");

  const gira = useMemo(
    () => (giras || []).find((g) => String(g.id) === String(idGira)),
    [giras, idGira],
  );

  const catsGira = useMemo(
    () => mapaCategoriasGira(categorias?.length ? categorias : MAPA_LOGISTICA_CATEGORIAS),
    [categorias],
  );

  const preguntasPorCat = useMemo(() => {
    const map = {};
    for (const cat of catsGira) {
      map[cat.id] = (preguntas || [])
        .filter((p) => p.categoria === cat.id && p.activa)
        .sort(
          (a, b) =>
            (a.orden || 0) - (b.orden || 0) || Number(a.id) - Number(b.id),
        );
    }
    return map;
  }, [preguntas, catsGira]);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const [gs, qs, cats, people] = await Promise.all([
          listGirasElegiblesGestion(),
          listCuestionarioPreguntas({ includeInactivas: false }),
          listCuestionarioCategorias({ includeInactivas: false }),
          listIntegrantesPicker({ limit: 800 }),
        ]);
        if (!alive) return;
        setGiras(gs || []);
        setPreguntas(qs || []);
        setCategorias(cats?.length ? cats : MAPA_LOGISTICA_CATEGORIAS);
        setPersonas(people || []);
        if (!idGira && gs?.[0]?.id) setIdGira(String(gs[0].id));
      } catch (err) {
        toast.error(err?.message || "No se pudo cargar el mapa de logística");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!gira?.id) {
      setByCat({});
      return;
    }
    let alive = true;
    (async () => {
      try {
        const fechaRef = String(gira.fecha_desde || "").slice(0, 10);
        const next = {};
        for (const cat of catsGira) {
          const inst = await ensureCuestionarioInstanciaGira({
            idGira: gira.id,
            categoria: cat.id,
            fechaReferencia: fechaRef,
          });
          const resps = await listRespuestasCuestionario(inst.id);
          const byPregunta = {};
          for (const r of resps || []) {
            byPregunta[r.id_pregunta] = r;
          }
          next[cat.id] = { instancia: inst, respuestas: byPregunta };
        }
        if (alive) setByCat(next);
      } catch (err) {
        toast.error(err?.message || "No se pudo abrir el seguimiento de gira");
      }
    })();
    return () => {
      alive = false;
    };
  }, [gira?.id, gira?.fecha_desde, catsGira]);

  const saveResponsableGira = async (catId, idResponsable) => {
    const block = byCat[catId];
    if (!block?.instancia?.id) return;
    const key = `${catId}:responsable`;
    setSavingKey(key);
    try {
      const saved = await updateCuestionarioInstanciaResponsable(
        block.instancia.id,
        idResponsable,
      );
      const persona = (personas || []).find(
        (p) => String(p.id) === String(saved.id_responsable),
      );
      setByCat((prev) => ({
        ...prev,
        [catId]: {
          ...prev[catId],
          instancia: {
            ...prev[catId].instancia,
            id_responsable: saved.id_responsable,
            responsable_label: persona?.label || null,
          },
        },
      }));
      toast.success(
        idResponsable == null
          ? "Usando responsable de plantilla"
          : "Responsable de gira guardado",
      );
    } catch (err) {
      toast.error(err?.message || "No se pudo guardar el responsable");
    } finally {
      setSavingKey("");
    }
  };

  const saveRespuesta = async (catId, pregunta, patch) => {
    const block = byCat[catId];
    if (!block?.instancia?.id) return;
    const key = `${catId}:${pregunta.id}`;
    setSavingKey(key);
    try {
      const saved = await upsertCuestionarioRespuesta({
        idInstancia: block.instancia.id,
        idPregunta: pregunta.id,
        patch,
      });
      setByCat((prev) => ({
        ...prev,
        [catId]: {
          ...prev[catId],
          respuestas: {
            ...(prev[catId]?.respuestas || {}),
            [pregunta.id]: saved,
          },
        },
      }));
      toast.success("Guardado");
    } catch (err) {
      toast.error(err?.message || "No se pudo guardar");
    } finally {
      setSavingKey("");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-8 text-slate-500">
        <IconLoader size={16} className="animate-spin" />
        Cargando logística de gira…
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs text-slate-600">
        Las preguntas son las de la{" "}
        <span className="font-bold">plantilla global</span> (iguales para todas
        las giras). Acá marcás el estado operativo de{" "}
        <span className="font-bold">esta gira</span>: pedido enviado, recibido,
        confirmado (fecha, check, nota) y proveedor. El{" "}
        <span className="font-bold">responsable</span> se puede fijar por gira;
        si no, vale el default de la plantilla.
      </div>

      <label className="block text-xs font-bold text-slate-600">
        Gira
        <select
          value={idGira}
          onChange={(e) => setIdGira(e.target.value)}
          className="mt-1 block w-full max-w-md rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm font-semibold text-slate-800"
        >
          {(giras || []).map((g) => (
            <option key={g.id} value={g.id}>
              {giraLabel(g)}
              {g.fecha_desde ? ` · ${String(g.fecha_desde).slice(0, 10)}` : ""}
            </option>
          ))}
        </select>
      </label>

      {!gira ? (
        <p className="py-6 text-center text-sm text-slate-400">
          No hay giras elegibles para el piloto.
        </p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-3">
          {catsGira.map((cat) => {
            const qs = preguntasPorCat[cat.id] || [];
            const block = byCat[cat.id];
            const fechaRef = block?.instancia?.fecha_referencia;
            const efectivo = mapaResponsableEfectivo(cat, block?.instancia);
            const overrideId =
              block?.instancia?.id_responsable != null
                ? Number(block.instancia.id_responsable)
                : null;
            const busyResp = savingKey === `${cat.id}:responsable`;
            const placeholderResp = cat.id_responsable
              ? `Plantilla: ${cat.responsable_label || "asignado"}`
              : "Sin responsable (opcional)";
            return (
              <section
                key={cat.id}
                className="rounded-xl border border-slate-200 bg-white p-3"
              >
                <h3 className="text-sm font-bold text-slate-800">{cat.label}</h3>
                <p className="mb-2 text-[11px] text-slate-500">{cat.hint}</p>
                <div className="mb-3 rounded-lg border border-slate-100 bg-slate-50/70 p-2">
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    Responsable de esta gira
                  </p>
                  <SearchableSelect
                    options={personas}
                    value={overrideId}
                    onChange={(v) => {
                      if (busyResp || !block?.instancia?.id) return;
                      saveResponsableGira(
                        cat.id,
                        v == null || v === "" ? null : v,
                      );
                    }}
                    placeholder={placeholderResp}
                    className="w-full"
                  />
                  <p className="mt-1 text-[10px] text-slate-500">
                    {efectivo.fuente === "gira"
                      ? "Override de esta gira"
                      : efectivo.fuente === "plantilla"
                        ? `Usando plantilla: ${efectivo.label || "—"}`
                        : "Sin responsable"}
                    {overrideId != null ? (
                      <>
                        {" · "}
                        <button
                          type="button"
                          className="font-bold text-teal-800 underline"
                          disabled={busyResp}
                          onClick={() => saveResponsableGira(cat.id, null)}
                        >
                          Volver a plantilla
                        </button>
                      </>
                    ) : null}
                  </p>
                </div>
                <div className="space-y-3">
                  {qs.map((p) => {
                    const r = block?.respuestas?.[p.id];
                    const lim = cuestionarioFechaLimite(fechaRef, p.dias_antes);
                    const busy = savingKey === `${cat.id}:${p.id}`;
                    if (p.tipo === "proveedor") {
                      return (
                        <div
                          key={p.id}
                          className="rounded-lg border border-slate-100 bg-slate-50/60 p-2.5"
                        >
                          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                            {p.titulo}
                          </p>
                          <input
                            type="text"
                            defaultValue={r?.texto || ""}
                            key={`prov-${p.id}-${r?.respondido_at || "x"}`}
                            placeholder="Nombre del proveedor"
                            disabled={busy || !block}
                            onBlur={(e) => {
                              const v = e.target.value.trim();
                              if (v === String(r?.texto || "").trim()) return;
                              saveRespuesta(cat.id, p, {
                                texto: v || null,
                                hecho: Boolean(v),
                                fecha: v ? r?.fecha || todayISO() : null,
                                nota: r?.nota || null,
                              });
                            }}
                            className="mt-1 w-full rounded border border-slate-200 bg-white px-2 py-1.5 text-sm"
                          />
                          {lim ? (
                            <p className="mt-1 text-[10px] text-slate-400">
                              Plazo {lim} ({p.dias_antes}d)
                            </p>
                          ) : (
                            <p className="mt-1 inline-flex rounded border border-orange-300 bg-orange-50 px-1.5 py-0.5 text-[10px] font-bold text-orange-800">
                              Plazo incompleto
                            </p>
                          )}
                        </div>
                      );
                    }
                    return (
                      <div
                        key={p.id}
                        className="rounded-lg border border-slate-100 bg-slate-50/60 p-2.5"
                      >
                        <label className="flex items-start gap-2 text-sm font-semibold text-slate-800">
                          <input
                            type="checkbox"
                            className="mt-0.5"
                            checked={Boolean(r?.hecho)}
                            disabled={busy || !block}
                            onChange={(e) => {
                              const hecho = e.target.checked;
                              saveRespuesta(cat.id, p, {
                                hecho,
                                fecha: hecho
                                  ? r?.fecha || todayISO()
                                  : r?.fecha || null,
                                nota: r?.nota || null,
                                texto: r?.texto || null,
                              });
                            }}
                          />
                          <span>{p.titulo}</span>
                        </label>
                        <p className="mt-0.5 pl-6 text-[11px] text-slate-500">
                          {p.enunciado}
                        </p>
                        <div className="mt-2 grid gap-2 pl-6">
                          <label className="text-[10px] font-bold uppercase text-slate-500">
                            Fecha
                            <input
                              type="date"
                              value={
                                r?.fecha
                                  ? String(r.fecha).slice(0, 10)
                                  : ""
                              }
                              disabled={busy || !block}
                              onChange={(e) => {
                                const fecha = e.target.value || null;
                                saveRespuesta(cat.id, p, {
                                  hecho: Boolean(r?.hecho || fecha),
                                  fecha,
                                  nota: r?.nota || null,
                                  texto: r?.texto || null,
                                });
                              }}
                              className="mt-0.5 block w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                            />
                          </label>
                          <label className="text-[10px] font-bold uppercase text-slate-500">
                            Nota (opcional)
                            <input
                              type="text"
                              defaultValue={r?.nota || ""}
                              key={`nota-${p.id}-${r?.respondido_at || "x"}`}
                              disabled={busy || !block}
                              placeholder="Detalle breve…"
                              onBlur={(e) => {
                                const nota = e.target.value.trim() || null;
                                if (nota === (r?.nota || null)) return;
                                saveRespuesta(cat.id, p, {
                                  hecho: Boolean(r?.hecho),
                                  fecha: r?.fecha || null,
                                  nota,
                                  texto: r?.texto || null,
                                });
                              }}
                              className="mt-0.5 block w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                            />
                          </label>
                          {lim ? (
                            <p className="text-[10px] text-slate-400">
                              Plazo {lim} ({p.dias_antes}d)
                            </p>
                          ) : (
                            <p className="inline-flex rounded border border-orange-300 bg-orange-50 px-1.5 py-0.5 text-[10px] font-bold text-orange-800">
                              Plazo incompleto
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {!qs.length && (
                    <p className="text-xs text-slate-400">
                      Sin ítems en el catálogo para esta categoría.
                    </p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
