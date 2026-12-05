import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  IconExternalLink,
  IconFilter,
  IconLoader,
  IconSearch,
} from "../../components/ui/Icons";
import { useAuth } from "../../context/AuthContext";
import InstrumentationFilterModal from "../../components/repertoire/InstrumentationFilterModal";
import {
  workMatchesInstrumentationFilter,
} from "../../utils/instrumentation";
import { getInstrumentationFilterLabel } from "../../utils/instrumentationFilterPresets";
import { matchesMultiTokenSearch } from "../../utils/sanitize";
import {
  fetchImslpCatalog,
  solicitarImslpCatalogRow,
} from "../../services/imslpCatalogService";

const PAGE_SIZE = 50;

function formatDuration(sec) {
  if (sec == null || sec === "") return "—";
  const m = Math.round(Number(sec) / 60);
  if (!Number.isFinite(m) || m <= 0) return "—";
  return `${m}'`;
}

function displayTitle(row) {
  const main = row.work_title || "—";
  if (row.work_title_alt) return `${main} [${row.work_title_alt}]`;
  return main;
}

export default function ImslpCatalogView({ supabase, onBack }) {
  const { user, isEditor, isArchivista } = useAuth();
  const canSolicitar = Boolean(isEditor || isArchivista);

  const [rows, setRows] = useState([]);
  const [tagsById, setTagsById] = useState(() => new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [solicitingId, setSolicitingId] = useState(null);

  const [qTitle, setQTitle] = useState("");
  const [qComposer, setQComposer] = useState("");
  const [qPais, setQPais] = useState("");
  const [qBucket, setQBucket] = useState("");
  const [instrFilters, setInstrFilters] = useState([]);
  const [stringsFilter, setStringsFilter] = useState("all");
  const [strictMode, setStrictMode] = useState(false);
  const [showInstrFilter, setShowInstrFilter] = useState(false);
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [catalog, tagsRes] = await Promise.all([
        fetchImslpCatalog(supabase),
        supabase.from("palabras_clave").select("id, tag"),
      ]);
      if (tagsRes.error) throw tagsRes.error;
      setRows(catalog);
      setTagsById(new Map((tagsRes.data || []).map((t) => [t.id, t.tag])));
    } catch (e) {
      console.error(e);
      setError(e.message || "No se pudo cargar el catálogo IMSLP");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  const buckets = useMemo(() => {
    const set = new Set();
    rows.forEach((r) => {
      if (r.genre_bucket) set.add(r.genre_bucket);
    });
    return [...set].sort((a, b) => a.localeCompare(b, "es"));
  }, [rows]);

  const filtered = useMemo(() => {
    return rows.filter((row) => {
      if (
        qTitle &&
        !matchesMultiTokenSearch(
          [row.work_title, row.work_title_alt, row.titulo_programa],
          qTitle,
        )
      ) {
        return false;
      }
      if (
        qComposer &&
        !matchesMultiTokenSearch(
          [row.composer_label, row.composer_apellido, row.composer_nombre],
          qComposer,
        )
      ) {
        return false;
      }
      const paisNombre =
        row.paises?.nombre ||
        row.compositores?.paises?.nombre ||
        row.nationality_raw ||
        "";
      if (qPais && !matchesMultiTokenSearch([paisNombre], qPais)) return false;
      if (qBucket && row.genre_bucket !== qBucket) return false;

      if (instrFilters.length > 0 || stringsFilter !== "all") {
        const fakeWork = { instrumentacion: row.instrumentacion || "" };
        if (
          !workMatchesInstrumentationFilter(fakeWork, {
            instrFilters,
            stringsFilter,
            strictMode,
          })
        ) {
          return false;
        }
      }
      return true;
    });
  }, [
    rows,
    qTitle,
    qComposer,
    qPais,
    qBucket,
    instrFilters,
    stringsFilter,
    strictMode,
  ]);

  useEffect(() => {
    setPage(1);
  }, [qTitle, qComposer, qPais, qBucket, instrFilters, stringsFilter, strictMode]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSolicitar = async (row) => {
    if (!canSolicitar) {
      toast.error("Solo archivista o editor pueden solicitar.");
      return;
    }
    setSolicitingId(row.id);
    try {
      const result = await solicitarImslpCatalogRow(supabase, row, user);
      if (result.already) {
        toast.message(`Ya estaba solicitada (obra #${result.obraId})`);
      } else {
        toast.success(`Solicitud creada (#${result.obraId}). Mail al Archivo enviado.`);
      }
      setRows((prev) =>
        prev.map((r) =>
          r.id === row.id
            ? { ...r, id_obra_solicitada: result.obraId }
            : r,
        ),
      );
    } catch (e) {
      console.error(e);
      toast.error(e.message || "No se pudo crear la solicitud");
    } finally {
      setSolicitingId(null);
    }
  };

  return (
    <div className="space-y-3 md:space-y-4 h-full flex flex-col overflow-hidden animate-in fade-in">
      <div className="bg-white p-2.5 md:p-4 rounded-xl shadow-sm border border-slate-200 shrink-0 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="text-xs font-bold text-slate-500 hover:text-indigo-700 underline shrink-0"
          >
            ← Archivo
          </button>
          <h2 className="text-lg font-bold text-slate-700 truncate">
            IMSLP · orquesta + partes
          </h2>
          <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full shrink-0">
            {filtered.length} / {rows.length}
          </span>
        </div>
        <p className="text-[11px] text-slate-500 w-full md:w-auto md:max-w-md">
          Catálogo para estudiar orgánicos y pedir obras. NON-PD US también
          figuran; derechos se deciden caso a caso.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-3 shrink-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
        <label className="flex flex-col gap-1 text-[10px] font-bold uppercase text-slate-500">
          Título
          <span className="relative">
            <IconSearch
              size={14}
              className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={qTitle}
              onChange={(e) => setQTitle(e.target.value)}
              className="w-full text-xs font-normal normal-case pl-7 pr-2 py-1.5 border border-slate-300 rounded focus:border-indigo-500 outline-none"
              placeholder="Buscar…"
            />
          </span>
        </label>
        <label className="flex flex-col gap-1 text-[10px] font-bold uppercase text-slate-500">
          Compositor
          <input
            value={qComposer}
            onChange={(e) => setQComposer(e.target.value)}
            className="w-full text-xs font-normal normal-case px-2 py-1.5 border border-slate-300 rounded focus:border-indigo-500 outline-none"
            placeholder="Apellido…"
          />
        </label>
        <label className="flex flex-col gap-1 text-[10px] font-bold uppercase text-slate-500">
          Nacionalidad
          <input
            value={qPais}
            onChange={(e) => setQPais(e.target.value)}
            className="w-full text-xs font-normal normal-case px-2 py-1.5 border border-slate-300 rounded focus:border-indigo-500 outline-none"
            placeholder="País…"
          />
        </label>
        <label className="flex flex-col gap-1 text-[10px] font-bold uppercase text-slate-500">
          Lista
          <select
            value={qBucket}
            onChange={(e) => setQBucket(e.target.value)}
            className="w-full text-xs font-normal normal-case px-2 py-1.5 border border-slate-300 rounded focus:border-indigo-500 outline-none bg-white"
          >
            <option value="">Todas</option>
            {buckets.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-col gap-1 text-[10px] font-bold uppercase text-slate-500 relative">
          Orgánico
          <button
            type="button"
            onClick={() => setShowInstrFilter((v) => !v)}
            className={`w-full text-xs font-normal normal-case px-2 py-1.5 border rounded flex items-center justify-between ${
              instrFilters.length > 0 || stringsFilter !== "all"
                ? "bg-indigo-50 border-indigo-300 text-indigo-700 font-bold"
                : "bg-white border-slate-300 text-slate-600"
            }`}
          >
            <span className="truncate">
              {getInstrumentationFilterLabel(
                instrFilters,
                stringsFilter,
                strictMode,
              )}
            </span>
            <IconFilter size={12} />
          </button>
          {showInstrFilter && (
            <InstrumentationFilterModal
              onClose={() => setShowInstrFilter(false)}
              currentFilters={instrFilters}
              stringsFilter={stringsFilter}
              setStringsFilter={setStringsFilter}
              strictMode={strictMode}
              setStrictMode={setStrictMode}
              onApply={(rules) => {
                setInstrFilters(rules);
                setShowInstrFilter(false);
              }}
            />
          )}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-slate-500 text-sm">
            <IconLoader className="animate-spin" size={18} /> Cargando catálogo…
          </div>
        ) : error ? (
          <div className="p-6 text-center text-rose-600 text-sm">{error}</div>
        ) : rows.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm space-y-2">
            <p>El catálogo aún está vacío.</p>
            <p className="text-xs text-slate-400">
              Cuando corra la pasada A (`sync-imslp-orchestra-catalog.mjs`) van a
              aparecer ~5.000 obras con score+partes.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            Ninguna fila con estos filtros.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 text-[10px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-2 font-bold">Obra</th>
                <th className="px-3 py-2 font-bold hidden md:table-cell">
                  Compositor
                </th>
                <th className="px-3 py-2 font-bold hidden lg:table-cell">
                  País
                </th>
                <th className="px-3 py-2 font-bold hidden lg:table-cell">
                  Orgánico
                </th>
                <th className="px-3 py-2 font-bold hidden sm:table-cell">
                  Lista
                </th>
                <th className="px-3 py-2 font-bold">Estado</th>
                <th className="px-3 py-2 font-bold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((row) => {
                const pais =
                  row.paises?.nombre ||
                  row.compositores?.paises?.nombre ||
                  row.nationality_raw ||
                  "—";
                const tagLabels = (row.suggested_tag_ids || [])
                  .map((id) => tagsById.get(id))
                  .filter(Boolean);
                return (
                  <tr
                    key={row.id}
                    className="border-b border-slate-100 hover:bg-slate-50/80 align-top"
                  >
                    <td className="px-3 py-2">
                      <div className="font-medium text-slate-800">
                        {displayTitle(row)}
                      </div>
                      <div className="md:hidden text-xs text-slate-500 mt-0.5">
                        {row.composer_label}
                      </div>
                      <div
                        className="lg:hidden text-[10px] text-slate-600 font-mono mt-0.5 leading-snug break-words"
                        title={
                          row.instrumentacion ||
                          row.instrumentation_raw ||
                          ""
                        }
                      >
                        {row.instrumentacion || (
                          <span className="text-slate-300 font-sans">
                            (pendiente enrich)
                          </span>
                        )}
                      </div>
                      {tagLabels.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {tagLabels.map((t) => (
                            <span
                              key={t}
                              className="text-[9px] bg-indigo-50 text-indigo-600 px-1 rounded border border-indigo-100"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 text-slate-600 hidden md:table-cell">
                      {row.composer_label || "—"}
                    </td>
                    <td className="px-3 py-2 text-slate-500 hidden lg:table-cell">
                      {pais}
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-600 font-mono hidden lg:table-cell max-w-[14rem] truncate" title={row.instrumentacion || row.instrumentation_raw || ""}>
                      {row.instrumentacion || (
                        <span className="text-slate-300 font-sans">
                          (pendiente enrich)
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-500 hidden sm:table-cell">
                      {row.genre_bucket || "—"}
                      <div className="text-[10px] text-slate-400">
                        {formatDuration(row.duration_seconds)}
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex flex-col gap-1 items-start">
                        {row.id_obra_ofrn ? (
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Ya en OFRN #{row.id_obra_ofrn}
                          </span>
                        ) : null}
                        {row.id_obra_solicitada ? (
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                            Solicitada #{row.id_obra_solicitada}
                          </span>
                        ) : null}
                        {row.copyright_status ? (
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                            {row.copyright_status}
                          </span>
                        ) : null}
                        {!row.id_obra_ofrn &&
                          !row.id_obra_solicitada &&
                          !row.copyright_status && (
                            <span className="text-[10px] text-slate-400">—</span>
                          )}
                      </div>
                    </td>
                    <td className="px-3 py-2 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <a
                          href={row.imslp_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 px-2 py-1 rounded hover:bg-indigo-50"
                          title="Abrir en IMSLP"
                        >
                          <IconExternalLink size={14} />
                          IMSLP
                        </a>
                        {canSolicitar && (
                          <button
                            type="button"
                            disabled={
                              Boolean(row.id_obra_solicitada) ||
                              solicitingId === row.id
                            }
                            onClick={() => handleSolicitar(row)}
                            className="text-xs font-bold px-2.5 py-1 rounded border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            {solicitingId === row.id ? (
                              <IconLoader size={14} className="animate-spin" />
                            ) : row.id_obra_solicitada ? (
                              "Solicitada"
                            ) : (
                              "Solicitar"
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {filtered.length > PAGE_SIZE && (
        <div className="shrink-0 flex items-center justify-center gap-3 text-xs text-slate-600">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-2 py-1 border rounded disabled:opacity-40"
          >
            Anterior
          </button>
          <span>
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-2 py-1 border rounded disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}
