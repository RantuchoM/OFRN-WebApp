import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { IconHistory, IconLoader, IconX } from "../ui/Icons";
import DateRangePicker from "../ui/DateRangePicker";
import {
  seatingItemMatrixPosition,
  sortSeatingItems,
} from "../../services/giraService";
import { getJefeItem } from "../../utils/seatingJefeDeFila";
import { dedupeSeatingStringItems } from "../../utils/seatingStringItemsDedupe";
import {
  SEATING_INTEGRANTES_EMBED,
  seatingApellidoNombre,
} from "../../utils/integranteDisplayName";
import {
  isViolin1ContainerName,
  isViolin2ContainerName,
} from "../../utils/seatingStringsComposition";
import {
  endOfCurrentYearLocal,
  toLocalDateString,
} from "../../utils/giraDateRange";
import { PROGRAM_TYPES } from "../../utils/giraUtils";

const SINF_CF_TYPES = ["Sinfónico", "Camerata Filarmónica"];

const GUIDE_COLUMNS = [
  { key: "vn1", label: "Violín 1" },
  { key: "vn2", label: "Violín 2" },
  { key: "va", label: "Vla" },
  { key: "vc", label: "Cello" },
  { key: "cb", label: "Cbj" },
];

function yearStartIso(today = toLocalDateString()) {
  return `${today.slice(0, 4)}-01-01`;
}

function programInRange(program, rangeStart, rangeEnd) {
  const desde = String(program?.fecha_desde || "").slice(0, 10);
  const hasta = String(program?.fecha_hasta || program?.fecha_desde || "").slice(0, 10);
  if (!desde) return false;
  if (rangeEnd && desde > rangeEnd) return false;
  if (rangeStart && hasta < rangeStart) return false;
  return true;
}

function sectionKeyFromContainerName(name) {
  if (isViolin1ContainerName(name)) return "vn1";
  if (isViolin2ContainerName(name)) return "vn2";
  const n = String(name || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim();
  if (!n) return null;
  if (/viola/.test(n)) return "va";
  if (/violoncell|cello|\bvc\b/.test(n)) return "vc";
  if (/contrab|cbj|\bcb\b/.test(n)) return "cb";
  return null;
}

function guideRowBg(tipo) {
  if (tipo === "Camerata Filarmónica") return "bg-fuchsia-50";
  return "bg-fixed-indigo-50";
}

function seatSideLabel(lado) {
  if (Number(lado) === 0) return "Afuera";
  if (Number(lado) === 1) return "Adentro";
  return "";
}

function emptySectionLists() {
  return { vn1: [], vn2: [], va: [], vc: [], cb: [] };
}

function sectionListsForProgram(programContainers, itemsByContainer) {
  const lists = emptySectionLists();
  const sortedContainers = [...programContainers].sort(
    (a, b) => (a.orden ?? 0) - (b.orden ?? 0) || Number(a.id) - Number(b.id),
  );
  for (const container of sortedContainers) {
    const key = sectionKeyFromContainerName(container.nombre);
    if (!key) continue;
    const sortedItems = sortSeatingItems(
      itemsByContainer.get(Number(container.id)) || [],
    );
    const seen = new Set();
    sortedItems.forEach((item, index) => {
      if (item?.id_musico == null) return;
      const musicianKey = String(item.id_musico);
      if (seen.has(musicianKey)) return;
      seen.add(musicianKey);
      const pos = seatingItemMatrixPosition(item, index);
      lists[key].push({
        name: item.integrantes ? seatingApellidoNombre(item.integrantes) : "",
        atril: pos.atril_num ?? null,
        lado: pos.lado,
      });
    });
  }
  return { lists, sortedContainers };
}

function comparePrograms(a, b) {
  const da = String(a?.fecha_desde || "");
  const db = String(b?.fecha_desde || "");
  if (da !== db) return da < db ? -1 : 1;
  return Number(a?.id) - Number(b?.id);
}

async function selectInChunks(ids, size, run) {
  const out = [];
  for (let i = 0; i < ids.length; i += size) {
    const slice = ids.slice(i, i + size);
    const { data, error } = await run(slice);
    if (error) throw error;
    if (data?.length) out.push(...data);
  }
  return out;
}

function primaryConfigIdByProgram(configs) {
  const best = new Map();
  for (const cfg of configs || []) {
    const pid = String(cfg.id_programa);
    const prev = best.get(pid);
    if (!prev) {
      best.set(pid, cfg);
      continue;
    }
    const orderDiff = (cfg.sort_order ?? 0) - (prev.sort_order ?? 0);
    if (orderDiff < 0 || (orderDiff === 0 && String(cfg.created_at || "") < String(prev.created_at || ""))) {
      best.set(pid, cfg);
    }
  }
  return new Map([...best.entries()].map(([pid, cfg]) => [pid, cfg.id]));
}

function containersOfPrimaryConfig(containers, primaryByProgram) {
  const withConfig = new Set();
  for (const container of containers || []) {
    if (container?.id_config != null) withConfig.add(String(container.id_programa));
  }
  return (containers || []).filter((container) => {
    const pid = String(container.id_programa);
    const primary = primaryByProgram.get(pid);
    if (container.id_config == null) return !withConfig.has(pid);
    if (primary == null) return true;
    return String(container.id_config) === String(primary);
  });
}

export default function SeatingHistoryModal({ isOpen, onClose, roster, supabase }) {
  const [historyData, setHistoryData] = useState({});
  const [programs, setPrograms] = useState([]);
  const [guideByProgram, setGuideByProgram] = useState({});
  const [sectionByProgram, setSectionByProgram] = useState({});
  const [programIdsWithSeating, setProgramIdsWithSeating] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState("contenedor");
  const [dateStart, setDateStart] = useState(yearStartIso);
  const [dateEnd, setDateEnd] = useState(() => endOfCurrentYearLocal());

  const stringMusicians = useMemo(() => {
    return (roster || []).filter((m) =>
      ["01", "02", "03", "04"].includes(String(m.id_instr || "")),
    );
  }, [roster]);

  useEffect(() => {
    if (!isOpen) {
      setViewMode("contenedor");
      return undefined;
    }
    if (!supabase || !dateStart || !dateEnd) {
      setPrograms([]);
      setHistoryData({});
      setGuideByProgram({});
      setSectionByProgram({});
      setProgramIdsWithSeating([]);
      return undefined;
    }

    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        const { data: progs, error: progErr } = await supabase
          .from("programas")
          .select(
            "id, mes_letra, nomenclador, nombre_gira, fecha_desde, fecha_hasta, tipo",
          )
          .in("tipo", SINF_CF_TYPES)
          .lte("fecha_desde", dateEnd)
          .or(`fecha_hasta.gte.${dateStart},fecha_hasta.is.null`)
          .order("fecha_desde", { ascending: true });
        if (progErr) throw progErr;

        const inRange = (progs || [])
          .filter((program) => programInRange(program, dateStart, dateEnd))
          .sort(comparePrograms);
        if (cancelled) return;
        if (!inRange.length) {
          setPrograms([]);
          setHistoryData({});
          setGuideByProgram({});
          setSectionByProgram({});
          setProgramIdsWithSeating([]);
          return;
        }

        const progIds = inRange.map((program) => program.id);
        const [containers, configs] = await Promise.all([
          selectInChunks(progIds, 80, (slice) =>
            supabase
              .from("seating_contenedores")
              .select("id, id_programa, id_config, nombre, orden")
              .in("id_programa", slice)
              .order("orden"),
          ),
          selectInChunks(progIds, 80, (slice) =>
            supabase
              .from("seating_cuerdas_configs")
              .select("id, id_programa, sort_order, created_at")
              .in("id_programa", slice),
          ),
        ]);
        if (cancelled) return;

        const primaryByProgram = primaryConfigIdByProgram(configs);
        const activeContainers = containersOfPrimaryConfig(
          containers,
          primaryByProgram,
        );
        const containerIds = activeContainers.map((container) => container.id);
          const items = containerIds.length
            ? await selectInChunks(containerIds, 20, (slice) =>
                supabase
                  .from("seating_contenedores_items")
                  .select(
                    `id, id_contenedor, atril_num, lado, orden, id_musico, integrantes(${SEATING_INTEGRANTES_EMBED})`,
                  )
                  .in("id_contenedor", slice),
              )
            : [];
        if (cancelled) return;

        const containerById = new Map(
          activeContainers.map((container) => [Number(container.id), container]),
        );
        const itemsByContainer = new Map();
        for (const item of items) {
          const cid = Number(item.id_contenedor);
          if (!itemsByContainer.has(cid)) itemsByContainer.set(cid, []);
          itemsByContainer.get(cid).push(item);
        }

        const containersByProgram = new Map();
        for (const container of activeContainers) {
          const pid = container.id_programa;
          if (!containersByProgram.has(pid)) containersByProgram.set(pid, []);
          containersByProgram.get(pid).push(container);
        }

        const nextGuides = {};
        const nextSections = {};
        const nextHistory = {};
        for (const program of inRange) {
          const programContainers = containersByProgram.get(program.id) || [];
          const { lists, sortedContainers } = sectionListsForProgram(
            programContainers,
            itemsByContainer,
          );
          nextSections[program.id] = lists;
          const guides = { vn1: null, vn2: null, va: null, vc: null, cb: null };
          for (const container of sortedContainers) {
            const key = sectionKeyFromContainerName(container.nombre);
            if (!key || guides[key]) continue;
            const jefe = getJefeItem(
              sortSeatingItems(itemsByContainer.get(Number(container.id)) || []),
            );
            guides[key] = jefe?.integrantes
              ? seatingApellidoNombre(jefe.integrantes)
              : null;
          }
          nextGuides[program.id] = guides;

          const programItems = programContainers.flatMap(
            (container) => itemsByContainer.get(Number(container.id)) || [],
          );
          const deduped = dedupeSeatingStringItems(
            programItems.map((item) => ({
              ...item,
              id_contenedor: item.id_contenedor,
            })),
            programContainers,
          );
          for (const item of deduped) {
            const container = containerById.get(Number(item.id_contenedor));
            if (!container) continue;
            const pos = seatingItemMatrixPosition(item, 0);
            const atril = pos.atril_num ?? null;
            const lado =
              pos.lado === 0 ? "Afuera" : pos.lado === 1 ? "Adentro" : "?";
            const label = atril
              ? `${container.nombre} (Atril ${atril} · ${lado})`
              : container.nombre;
            const musicianId = item.id_musico;
            if (!nextHistory[musicianId]) nextHistory[musicianId] = {};
            nextHistory[musicianId][program.id] = label;
          }
        }

        setPrograms(inRange);
        setGuideByProgram(nextGuides);
        setSectionByProgram(nextSections);
        setHistoryData(nextHistory);
        setProgramIdsWithSeating(
          inRange
            .filter((program) => (containersByProgram.get(program.id) || []).length > 0)
            .map((program) => program.id),
        );
      } catch (error) {
        console.error(error);
        if (!cancelled) {
          setPrograms([]);
          setHistoryData({});
          setGuideByProgram({});
          setSectionByProgram({});
          setProgramIdsWithSeating([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [isOpen, supabase, dateStart, dateEnd]);

  const historyPrograms = useMemo(() => {
    const withSeating = new Set(programIdsWithSeating.map((id) => String(id)));
    return programs.filter((program) => withSeating.has(String(program.id)));
  }, [programs, programIdsWithSeating]);

  if (!isOpen) return null;

  const modal = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-lg shadow-xl w-[min(96vw,90rem)] h-[85vh] flex flex-col border border-slate-200">
        <div className="px-4 py-3 md:px-6 md:py-4 border-b border-slate-200 flex flex-wrap justify-between items-center gap-3 bg-slate-50 rounded-t-lg">
          <h3 className="font-bold text-slate-800 flex items-center gap-2 text-lg">
            <IconHistory className="text-indigo-600" /> Historial de Seating (Cuerdas)
          </h3>
          <div className="flex flex-wrap gap-2 items-center">
            <DateRangePicker
              start={dateStart}
              end={dateEnd}
              onChange={({ start, end }) => {
                setDateStart(start || "");
                setDateEnd(end || "");
              }}
            />
            <div className="inline-flex rounded-md border border-slate-200 bg-white p-0.5" role="tablist">
              {[
                ["contenedor", "Por contenedor"],
                ["musico", "Por músico"],
                ["guias", "Ver guías"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={viewMode === id}
                  onClick={() => setViewMode(id)}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors ${
                    viewMode === id
                      ? "bg-indigo-600 text-white"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1 hover:bg-slate-200 rounded text-slate-500"
              aria-label="Cerrar"
            >
              <IconX size={20} />
            </button>
          </div>
        </div>

        <p className="px-4 md:px-6 py-1.5 text-[11px] text-slate-500 border-b border-slate-100">
          Sinfónico y Camerata Filarmónica
          {viewMode === "guias"
            ? " · jefe de fila (asiento 1a) · antiguo → reciente"
            : viewMode === "contenedor"
              ? " · cada fila es un contenedor, en el orden del atril · antiguo → reciente"
              : " · antiguo → reciente"}
        </p>

        <div className="flex-1 overflow-auto p-0 relative">
          {viewMode === "contenedor" ? (
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-white sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="p-3 w-28 bg-slate-100 border-b border-r border-slate-200 font-bold text-slate-600 sticky left-0 z-20">
                    Contenedor
                  </th>
                  {historyPrograms.map((program) => {
                    const headerBg = guideRowBg(program.tipo);
                    const typeLabel = PROGRAM_TYPES[program.tipo]?.label || program.tipo;
                    return (
                      <th
                        key={program.id}
                        className={`p-2 min-w-[168px] border-b border-r border-slate-200 text-center align-bottom ${headerBg}`}
                      >
                        <div className="text-[10px] uppercase tracking-wider text-slate-500">
                          {typeLabel}
                          {program.mes_letra ? ` · ${program.mes_letra}` : ""}
                        </div>
                        <div className="font-bold text-slate-800">
                          {program.nomenclador || program.nombre_gira || "Gira"}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {GUIDE_COLUMNS.map((column) => (
                  <tr key={column.key} className="align-top">
                    <td className="p-2 border-r border-b border-slate-200 font-bold text-slate-700 sticky left-0 bg-white z-[1]">
                      {column.label}
                    </td>
                    {historyPrograms.map((program) => {
                      const seats = sectionByProgram[program.id]?.[column.key] || [];
                      const chip =
                        program.tipo === "Camerata Filarmónica"
                          ? "border-fuchsia-100 bg-fuchsia-50 text-fuchsia-900"
                          : "border-indigo-100 bg-indigo-50 text-indigo-900";
                      return (
                        <td
                          key={program.id}
                          className="p-1.5 border-r border-b border-slate-100 align-top"
                        >
                          {seats.length === 0 ? (
                            <span className="block px-1 py-2 text-center text-slate-300">—</span>
                          ) : (
                            <ol className="flex flex-col gap-1">
                              {seats.map((seat, index) => {
                                const side = seatSideLabel(seat.lado);
                                const place = seat.atril
                                  ? `Atril ${seat.atril}${side ? ` · ${side}` : ""}`
                                  : side;
                                return (
                                  <li
                                    key={`${seat.name}-${index}`}
                                    className={`rounded border px-2 py-1 ${chip}`}
                                  >
                                    {place ? (
                                      <div className="text-[9px] font-bold uppercase tracking-wide opacity-70">
                                        {place}
                                      </div>
                                    ) : null}
                                    <div className="font-medium leading-tight">
                                      {seat.name || "—"}
                                    </div>
                                  </li>
                                );
                              })}
                            </ol>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                {!loading && historyPrograms.length === 0 && (
                  <tr>
                    <td
                      colSpan={Math.max(historyPrograms.length + 1, 2)}
                      className="p-6 text-center text-slate-400 italic"
                    >
                      No hay seating de cuerdas en giras sinfónicas ni de Camerata Filarmónica en este rango.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : viewMode === "guias" ? (
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-white sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="p-3 w-44 bg-slate-100 border-b border-r border-slate-200 font-bold text-slate-600 sticky left-0 z-20">
                    Gira
                  </th>
                  {GUIDE_COLUMNS.map((column) => (
                    <th
                      key={column.key}
                      className="p-2 min-w-[140px] bg-slate-50 border-b border-r border-slate-200 text-slate-600 font-bold text-center"
                    >
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {programs.map((program) => {
                  const rowBg = guideRowBg(program.tipo);
                  const guides = guideByProgram[program.id] || {};
                  const typeLabel = PROGRAM_TYPES[program.tipo]?.label || program.tipo;
                  return (
                    <tr key={program.id} className={rowBg}>
                      <td
                        className={`p-2 border-r border-slate-200 sticky left-0 z-[1] ${rowBg}`}
                        title={program.nombre_gira || typeLabel}
                      >
                        <div className="text-[10px] uppercase tracking-wide text-slate-500">
                          {typeLabel}
                          {program.mes_letra ? ` · ${program.mes_letra}` : ""}
                        </div>
                        <div className="font-bold text-slate-800">
                          {program.nomenclador || program.nombre_gira || "Gira"}
                        </div>
                      </td>
                      {GUIDE_COLUMNS.map((column) => (
                        <td
                          key={column.key}
                          className={`p-2 border-r border-slate-200/70 text-center font-medium text-slate-700 ${rowBg}`}
                        >
                          {guides[column.key] || (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  );
                })}
                {!loading && programs.length === 0 && (
                  <tr>
                    <td
                      colSpan={GUIDE_COLUMNS.length + 1}
                      className="p-6 text-center text-slate-400 italic"
                    >
                      No hay giras sinfónicas ni de Camerata Filarmónica en este rango.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-white sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="p-3 w-48 bg-slate-100 border-b border-r border-slate-200 font-bold text-slate-600 sticky left-0 z-20">
                    Músico
                  </th>
                  {historyPrograms.map((program) => (
                    <th
                      key={program.id}
                      className="p-2 min-w-[120px] bg-slate-50 border-b border-r border-slate-200 text-slate-600 font-bold text-center"
                    >
                      <div className="text-[10px] uppercase tracking-wider text-slate-400">
                        {program.mes_letra}
                      </div>
                      <div className="text-indigo-900">{program.nomenclador}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stringMusicians.map((musician, idx) => (
                  <tr
                    key={musician.id}
                    className={
                      idx % 2 === 0
                        ? "bg-white hover:bg-indigo-50/30"
                        : "bg-slate-50/30 hover:bg-indigo-50/30"
                    }
                  >
                    <td className="p-2 border-r border-slate-200 font-medium text-slate-700 sticky left-0 bg-inherit truncate">
                      {seatingApellidoNombre(musician)}
                    </td>
                    {historyPrograms.map((program) => {
                      const cellData = historyData[musician.id]?.[program.id];
                      return (
                        <td
                          key={program.id}
                          className="p-2 border-r border-slate-100 text-center text-slate-600"
                        >
                          {cellData ? (
                            <span className="inline-block px-2 py-1 rounded bg-indigo-50 text-indigo-700 border border-indigo-100 font-medium text-[10px]">
                              {cellData}
                            </span>
                          ) : (
                            <span className="text-slate-300">-</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {loading && (
            <div className="absolute inset-0 bg-white/50 flex items-center justify-center z-30">
              <IconLoader className="animate-spin text-indigo-600" size={30} />
            </div>
          )}
        </div>

        <div className="p-3 border-t border-slate-200 bg-slate-50 text-right rounded-b-lg">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded font-bold text-xs hover:bg-slate-50 shadow-sm"
          >
            Cerrar Reporte
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
