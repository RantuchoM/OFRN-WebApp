import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { IconHistory, IconX, IconLoader, IconFilter, IconPrinter } from "../ui/Icons";
import SearchableSelect from "../ui/SearchableSelect";
import DateRangePicker from "../ui/DateRangePicker";
import {
  seatingApellidoInicial,
  seatingApellidoNombre,
} from "../../utils/integranteDisplayName";
import { formatDdMmYy } from "../../utils/dates";
import { stripHtml } from "../../utils/eventDisplayUtils";

/** Familias del seating. El id de la opción son los dos primeros dígitos: 05 incluye piccolo, 06 el corno inglés, 13 los timbales. */
const SEATING_ROTATION_INSTRUMENTS = [
  { id: "01", label: "Violín" },
  { id: "02", label: "Viola" },
  { id: "03", label: "Violoncello" },
  { id: "04", label: "Contrabajo" },
  { id: "05", label: "Flauta" },
  { id: "06", label: "Oboe" },
  { id: "07", label: "Clarinete" },
  { id: "08", label: "Fagot" },
  { id: "09", label: "Corno" },
  { id: "10", label: "Trompeta" },
  { id: "11", label: "Trombón" },
  { id: "12", label: "Tuba" },
  { id: "13", label: "Percusión" },
  { id: "14", label: "Arpa" },
  { id: "15", label: "Piano" },
  { id: "17", label: "Celesta" },
];

function instrumentFamilyId(idInstr) {
  return String(idInstr ?? "").trim().slice(0, 2);
}

function rowsWithGroupSeparators(workRows) {
  const out = [];
  let prevProgram = null;
  let prevBlock = null;
  for (const row of workRows) {
    if (row.programId !== prevProgram) {
      out.push({
        type: "program",
        id: `program-${row.programId}`,
        label: row.gira,
      });
      prevProgram = row.programId;
      prevBlock = null;
    }
    if (row.blockId !== prevBlock) {
      out.push({
        type: "block",
        id: `block-${row.programId}-${row.blockId}`,
        label: row.blockName,
      });
      prevBlock = row.blockId;
    }
    out.push({ type: "work", ...row });
  }
  return out;
}

function sortFamilyMusicians(musicians) {
  return [...musicians].sort(
    (a, b) =>
      String(a.id_instr || "").localeCompare(String(b.id_instr || ""), "es", {
        numeric: true,
      }) ||
      String(a.apellido || "").localeCompare(String(b.apellido || ""), "es"),
  );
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

function rotationYearBounds(program) {
  const raw = String(program?.fecha_desde || "").slice(0, 4);
  const year = /^\d{4}$/.test(raw) ? raw : String(new Date().getFullYear());
  return { start: `${year}-01-01`, end: `${year}-12-31` };
}

function programInRange(program, rangeStart, rangeEnd) {
  const desde = String(program?.fecha_desde || "").slice(0, 10);
  const hasta = String(program?.fecha_hasta || program?.fecha_desde || "").slice(0, 10);
  if (!desde) return false;
  if (rangeEnd && desde > rangeEnd) return false;
  if (rangeStart && hasta < rangeStart) return false;
  return true;
}

const ModalPortal = ({ children }) => {
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      {children}
    </div>,
    document.body
  );
};

export default function AnnualRotationModal({ isOpen, onClose, currentProgram, roster, supabase }) {
  const [loading, setLoading] = useState(false);
  const [selectedInstrId, setSelectedInstrId] = useState("01");
  const [dateStart, setDateStart] = useState(
    () => rotationYearBounds(currentProgram).start,
  );
  const [dateEnd, setDateEnd] = useState(
    () => rotationYearBounds(currentProgram).end,
  );

  // Datos procesados
  const [rows, setRows] = useState([]); // Filas de la tabla (Obras)
  const [musicianColumns, setMusicianColumns] = useState([]); // Columnas dinámicas (Músicos)

  // Generar reporte
  useEffect(() => {
    if (isOpen && selectedInstrId && currentProgram && dateStart && dateEnd) {
      fetchAnnualData();
    }
  }, [isOpen, selectedInstrId, currentProgram, dateStart, dateEnd]);

  const fetchAnnualData = async () => {
    setLoading(true);
    try {
      // A. Definir columnas de músicos (Músicos estables del instrumento)
      const familyId = instrumentFamilyId(selectedInstrId);
      const fromRoster = (roster || []).filter(
        (m) => instrumentFamilyId(m.id_instr) === familyId,
      );

      // B. Giras que pisan el rango (fecha_hasta vacía cuenta como el día de inicio)
      const { data: programsRaw, error: progError } = await supabase
        .from("programas")
        .select("id, nomenclador, mes_letra, fecha_desde, fecha_hasta")
        .lte("fecha_desde", dateEnd)
        .or(`fecha_hasta.gte.${dateStart},fecha_hasta.is.null`)
        .order("fecha_desde", { ascending: true });

      const programs = (programsRaw || []).filter((program) =>
        programInRange(program, dateStart, dateEnd),
      );

      if (progError || programs.length === 0) {
        setRows([]);
        setLoading(false);
        return;
      }

      const programIds = programs.map(p => p.id);

      // D. Obras (A través de bloques)
      const { data: repObras, error: repError } = await supabase
        .from("repertorio_obras")
        .select(`
          id, orden, 
          programas_repertorios!inner ( id, id_programa, nombre, orden ), 
          obras (
            id, 
            titulo, 
            obras_compositores (
              compositores (apellido)
            )
          )
        `)
        .in("programas_repertorios.id_programa", programIds)
        .order("orden");

      if (repError) throw repError;

      // E. Asignaciones (Seating)
      const assignments = await selectInChunks(programIds, 15, (slice) =>
        supabase
          .from("seating_asignaciones")
          .select(`
          id_programa, id_obra, id_particella, id_musicos_asignados,
          obras_particellas (nombre_archivo)
        `)
          .in("id_programa", slice),
      );

      const assignedIds = new Set();
      for (const row of assignments || []) {
        for (const id of row.id_musicos_asignados || []) {
          if (id != null && id !== "") assignedIds.add(String(id));
        }
      }
      const rosterIds = new Set(fromRoster.map((m) => String(m.id)));
      const missingIds = [...assignedIds].filter((id) => !rosterIds.has(id));
      const extras = missingIds.length
        ? await selectInChunks(missingIds, 80, (slice) =>
            supabase
              .from("integrantes")
              .select("id, nombre, apellido, nombre_preferencia, apellido_preferencia, id_instr, instrumentos(instrumento)")
              .in("id", slice)
              .like("id_instr", `${familyId}%`),
          )
        : [];
      const targetMusicians = sortFamilyMusicians([...fromRoster, ...extras]);
      setMusicianColumns(targetMusicians);

      if (targetMusicians.length === 0) {
        setRows([]);
        setLoading(false);
        return;
      }

      // F. Construir filas (Una fila por Obra en cada Gira)
      const reportRows = [];

      programs.forEach(prog => {
        // Obras de este programa
        const worksInProg = repObras?.filter(ro => ro.programas_repertorios?.id_programa === prog.id) || [];

        worksInProg.sort((a, b) => {
          const blockOrder =
            (a.programas_repertorios?.orden ?? 0) - (b.programas_repertorios?.orden ?? 0);
          if (blockOrder !== 0) return blockOrder;
          return (a.orden || 0) - (b.orden || 0);
        });

        worksInProg.forEach(ro => {
          // Extraer nombre compositor
          let composerName = "Anónimo";
          if (ro.obras?.obras_compositores && ro.obras.obras_compositores.length > 0) {
             composerName = ro.obras.obras_compositores
                .map(oc => oc.compositores?.apellido)
                .filter(Boolean)
                .join(" / ");
          }

          const block = ro.programas_repertorios || {};
          const row = {
            id: `${prog.id}-${ro.id}`,
            programId: prog.id,
            blockId: block.id ?? "sin-bloque",
            blockName: stripHtml(block.nombre).trim() || "Repertorio",
            gira: `${prog.mes_letra} - ${prog.nomenclador}`,
            compositor: composerName,
            obra: stripHtml(ro.obras?.titulo).trim() || "Sin título",
            assignments: {},
          };

          let hasAnyAssignment = false; // Flag para filtrar

          // Llenar asignaciones para esta fila
          targetMusicians.forEach(mus => {
            const assign = assignments?.find((a) => {
              if (a.id_programa !== prog.id || a.id_obra !== ro.obras?.id) return false;
              return (a.id_musicos_asignados || [])
                .map(String)
                .includes(String(mus.id));
            });

            if (assign) {
              row.assignments[mus.id] = assign.obras_particellas?.nombre_archivo || "Asignado";
              hasAnyAssignment = true; // ¡Encontramos al menos uno!
            } else {
              row.assignments[mus.id] = "-";
            }
          });

          // Solo agregamos la fila si al menos un músico tocó algo
          if (hasAnyAssignment) {
              reportRows.push(row);
          }
        });
      });

      setRows(rowsWithGroupSeparators(reportRows));

    } catch (error) {
      console.error("Error generando reporte anual:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!isOpen) return null;

  return (
    <ModalPortal>
      <div className="bg-white w-full max-w-7xl h-[85vh] rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 border border-slate-200">
        
        {/* HEADER */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-4">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <IconHistory className="text-indigo-600" /> Rotación Anual
            </h3>
            
            <DateRangePicker
              start={dateStart}
              end={dateEnd}
              onChange={({ start, end }) => {
                setDateStart(start || "");
                setDateEnd(end || "");
              }}
            />
            <div className="relative min-w-[220px]">
              <IconFilter
                className="absolute left-2 top-2.5 text-slate-400 z-10"
                size={14}
              />
              <div className="pl-6">
                <SearchableSelect
                  options={SEATING_ROTATION_INSTRUMENTS}
                  value={selectedInstrId}
                  onChange={setSelectedInstrId}
                  placeholder="Elegí un instrumento..."
                  className="text-xs"
                  clearable={false}
                />
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-2 hover:bg-slate-200 rounded-full text-slate-500 transition-colors"
              title="Imprimir reporte"
            >
              <IconPrinter size={18} />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-200 rounded-full text-slate-500 transition-colors"
            >
              <IconX size={22} />
            </button>
          </div>
        </div>

        {/* CONTENIDO (TABLA) */}
        <div className="flex-1 overflow-auto bg-white relative">
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center flex-col gap-2 bg-white/80 z-10">
              <IconLoader className="animate-spin text-indigo-600" size={32} />
              <span className="text-sm text-slate-500 font-medium">Analizando programación anual...</span>
            </div>
          ) : rows.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <p>No se encontraron datos para este instrumento en el año actual.</p>
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 sticky top-0 z-20 shadow-sm text-slate-700">
                <tr>
                  {/* COLUMNAS FIJAS */}
                  <th className="p-3 w-40 bg-slate-100 border-b border-r border-slate-200 font-bold sticky left-0 z-30">Gira</th>
                  <th className="p-3 w-40 bg-slate-100 border-b border-r border-slate-200 font-bold">Compositor</th>
                  <th className="p-3 w-64 bg-slate-100 border-b border-r border-slate-200 font-bold">Obra</th>
                  
                  {/* COLUMNAS DINÁMICAS (MÚSICOS) */}
                  {musicianColumns.map(m => {
                    const variant = String(m.instrumentos?.instrumento || "").trim();
                    const familyLabel =
                      SEATING_ROTATION_INSTRUMENTS.find(
                        (item) => item.id === instrumentFamilyId(selectedInstrId),
                      )?.label || "";
                    const showVariant = variant && variant !== familyLabel;
                    return (
                    <th key={m.id} className="p-2 min-w-[100px] bg-slate-50 border-b border-r border-slate-200 font-bold text-center">
                      <div className="truncate" title={seatingApellidoNombre(m)}>
                        {seatingApellidoInicial(m)}
                      </div>
                      {showVariant ? (
                        <div className="truncate text-[9px] font-semibold normal-case text-slate-400" title={variant}>
                          {variant}
                        </div>
                      ) : null}
                    </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const colSpan = 3 + musicianColumns.length;
                  if (row.type === "program" || row.type === "block") {
                    const isProgram = row.type === "program";
                    return (
                      <tr key={row.id}>
                        <td
                          colSpan={colSpan}
                          className={
                            isProgram
                              ? "sticky left-0 px-3 py-2 bg-slate-800 text-white text-[11px] font-bold uppercase tracking-wide"
                              : "sticky left-0 px-3 py-1.5 pl-6 bg-indigo-50 text-indigo-800 text-[11px] font-semibold border-y border-indigo-100"
                          }
                        >
                          {row.label}
                        </td>
                      </tr>
                    );
                  }
                  return (
                  <tr key={row.id} className="hover:bg-indigo-50/30 transition-colors group">
                    
                    {/* GIRA (STICKY) */}
                    <td className="p-2 border-r border-slate-200 bg-white group-hover:bg-indigo-50/10 sticky left-0 z-10 font-bold text-indigo-900 truncate">
                        {row.gira}
                    </td>

                    {/* COMPOSITOR */}
                    <td className="p-2 border-r border-slate-100 text-slate-600 truncate max-w-[150px]" title={row.compositor}>
                        {row.compositor}
                    </td>

                    {/* OBRA */}
                    <td className="p-2 border-r border-slate-100 text-slate-800 font-medium truncate max-w-[250px]" title={row.obra}>
                        {row.obra}
                    </td>

                    {/* CELDAS DE MÚSICOS */}
                    {musicianColumns.map(m => {
                      const partName = row.assignments[m.id];
                      const isAssigned = partName !== "-";
                      
                      return (
                        <td key={m.id} className="p-2 border-r border-slate-100 text-center relative">
                          {isAssigned ? (
                            <span className="inline-block px-2 py-1 rounded bg-indigo-50 text-indigo-700 border border-indigo-100 font-medium text-[10px] truncate max-w-full" title={partName}>
                              {partName}
                            </span>
                          ) : (
                            <span className="text-slate-200 text-[10px]">-</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-3 border-t border-slate-200 bg-slate-50 flex justify-between items-center shrink-0">
            <span className="text-xs text-slate-400 italic">
                * Matriz de asignaciones del {formatDdMmYy(dateStart) || "—"} al {formatDdMmYy(dateEnd) || "—"}. (Solo obras con participación)
            </span>
            <button onClick={onClose} className="px-5 py-2 bg-white border border-slate-300 text-slate-700 font-bold rounded hover:bg-slate-50 text-xs shadow-sm">
                Cerrar Reporte
            </button>
        </div>
      </div>
    </ModalPortal>
  );
}