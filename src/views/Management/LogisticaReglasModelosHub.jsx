import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import {
  IconPlus,
  IconTrash,
  IconSave,
  IconRefresh,
  IconHotel,
  IconX,
  IconCheck,
  IconChevronDown,
  IconChevronRight,
} from "../../components/ui/Icons";
import TimeInput from "../../components/ui/TimeInput";
import { useConfirmDialog } from "../../hooks/useConfirmDialog";
import {
  deleteLogisticaReglaModeloFila,
  insertLogisticaReglaModeloFila,
  listLogisticaReglasModelos,
  updateLogisticaReglaModeloFila,
} from "../../services/logisticaReglasModelosService";
import { getMealServiceStyle } from "../../utils/mealLogistics";
import {
  MODELO_ADD_KINDS,
  MODELO_CATEGORIA_OPTIONS,
  MODELO_MEAL_SERVICES,
  MODELO_ZONA_OPTIONS,
  HORA_ULTIMO_CONCIERTO_OPTIONS,
  emptyModeloFila,
  formatModeloHora,
  modeloDiaOptions,
} from "../../utils/logisticaReglasModelos";

function ActiveChip({ label, color = "purple", onRemove }) {
  const cls =
    color === "cyan"
      ? "bg-cyan-600 border-cyan-700"
      : color === "teal"
        ? "bg-teal-600 border-teal-700"
        : "bg-purple-600 border-purple-700";
  return (
    <button
      type="button"
      onClick={onRemove}
      title="Quitar"
      className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-white ${cls}`}
    >
      {label}
      <IconX size={10} />
    </button>
  );
}

function DiaOffsetSelect({
  value,
  onChange,
  anchor,
  allowNull = true,
  className = "",
}) {
  const options = modeloDiaOptions(anchor);
  return (
    <select
      className={`w-full rounded-lg border-2 border-slate-200 bg-white px-1.5 py-1 text-center text-[10px] font-black uppercase text-slate-800 outline-none focus:border-indigo-400 ${className}`}
      value={value == null || value === "" ? "" : String(value)}
      onChange={(e) => {
        const v = e.target.value;
        onChange(v === "" ? null : Number(v));
      }}
    >
      {allowNull && <option value="">— Sin —</option>}
      {options.map((d) => (
        <option key={d.offset} value={d.offset}>
          {d.label}
        </option>
      ))}
    </select>
  );
}

function MealServiceSelect({ value, onChange }) {
  const style = getMealServiceStyle(value);
  return (
    <select
      className={`w-full rounded-lg border-2 px-1.5 py-1 text-center text-[10px] font-black uppercase outline-none ${style.tag} ${style.card.replace("bg-white ", "")}`}
      value={value || ""}
      onChange={(e) => onChange(e.target.value || null)}
    >
      <option value="">—</option>
      {MODELO_MEAL_SERVICES.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}

function StayEditor({
  side,
  diaOffset,
  extra,
  hora,
  onChangeDia,
  onChangeExtra,
  onChangeHora,
}) {
  const anchor = side === "checkout" ? "hasta" : "desde";
  const extraLabel = side === "checkin" ? "Early" : "Late";
  const empty = diaOffset == null;
  return (
    <div
      className={`space-y-1.5 min-w-[9.5rem] rounded-lg border-2 bg-white px-2 py-2 ${
        empty
          ? "border-dashed border-slate-200"
          : "border-teal-400 shadow-sm"
      }`}
    >
      <div className="flex items-center gap-1.5">
        <DiaOffsetSelect
          value={diaOffset}
          onChange={onChangeDia}
          anchor={anchor}
        />
        <button
          type="button"
          title={extraLabel}
          disabled={empty}
          onClick={() => onChangeExtra(!extra)}
          className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-md border px-1.5 text-[9px] font-black uppercase disabled:opacity-40 ${
            extra
              ? side === "checkin"
                ? "border-sky-600 bg-sky-600 text-white"
                : "border-orange-600 bg-orange-600 text-white"
              : "border-slate-200 bg-slate-50 text-slate-400"
          }`}
        >
          <IconCheck size={12} />
          {extraLabel}
        </button>
      </div>
      <div className={empty ? "pointer-events-none opacity-40" : ""}>
        <TimeInput
          value={formatModeloHora(hora) || ""}
          onChange={(v) => onChangeHora(v || null)}
          allowEmpty
          className="w-full rounded-lg border-2 border-slate-200 px-1.5 py-1 text-[10px] font-black"
        />
      </div>
    </div>
  );
}

function MealEditor({
  servicio,
  diaOffset,
  anchor,
  onChangeServicio,
  onChangeDia,
}) {
  const style = getMealServiceStyle(servicio);
  return (
    <div
      className={`flex min-w-[8.5rem] flex-col items-stretch gap-1.5 rounded-lg border-2 px-2 py-2 text-center shadow-sm ${style.card}`}
    >
      <MealServiceSelect value={servicio} onChange={onChangeServicio} />
      <DiaOffsetSelect
        value={diaOffset}
        onChange={onChangeDia}
        anchor={anchor}
        allowNull={false}
        className={style.date}
      />
    </div>
  );
}

function CatalogPickerModal({
  open,
  title,
  options,
  selectedIds,
  idKey = "val",
  labelKey = "label",
  onClose,
  onSave,
}) {
  const [draft, setDraft] = useState(selectedIds || []);
  useEffect(() => {
    if (open) setDraft(selectedIds || []);
  }, [open, selectedIds]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <h4 className="text-xs font-black uppercase tracking-wide text-slate-700">
            {title}
          </h4>
          <button type="button" onClick={onClose}>
            <IconX size={16} />
          </button>
        </div>
        <div className="max-h-72 space-y-1 overflow-y-auto p-3">
          {(options || []).map((opt) => {
            const id = opt[idKey];
            const on = draft.map(String).includes(String(id));
            return (
              <button
                key={String(id)}
                type="button"
                onClick={() =>
                  setDraft((prev) =>
                    on
                      ? prev.filter((x) => String(x) !== String(id))
                      : [...prev, id],
                  )
                }
                className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-bold ${
                  on
                    ? "border-indigo-300 bg-indigo-50 text-indigo-900"
                    : "border-slate-100 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {opt[labelKey]}
                {on && <IconCheck size={14} className="text-indigo-600" />}
              </button>
            );
          })}
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-100 px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(draft);
              onClose();
            }}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-black uppercase text-white"
          >
            Aplicar
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function AddTargetMenu({ onPick }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-6 w-6 items-center justify-center rounded-md border-2 border-slate-300 bg-white text-indigo-700 hover:border-indigo-600 hover:bg-indigo-50"
        title="Agregar aplicación"
      >
        <IconPlus size={12} />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-20 mt-1 min-w-[9rem] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
          {MODELO_ADD_KINDS.map((k) => (
            <button
              key={k.kind}
              type="button"
              className="block w-full px-3 py-2 text-left text-[11px] font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-800"
              onClick={() => {
                setOpen(false);
                onPick(k.kind);
              }}
            >
              {k.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function FilaRow({
  fila,
  dirty,
  localities,
  ensambles,
  onPatch,
  onSave,
  onDelete,
  saving,
}) {
  const [picker, setPicker] = useState(null);
  const catMap = useMemo(() => {
    const m = new Map();
    MODELO_CATEGORIA_OPTIONS.forEach((c) => m.set(c.val, c.label));
    return m;
  }, []);
  const locMap = useMemo(() => {
    const m = new Map();
    (localities || []).forEach((l) => m.set(Number(l.id), l.label));
    return m;
  }, [localities]);
  const ensMap = useMemo(() => {
    const m = new Map();
    (ensambles || []).forEach((e) => m.set(Number(e.id), e.label));
    return m;
  }, [ensambles]);

  return (
    <tr className="odd:bg-white even:bg-slate-50/80 align-top">
      <td className="p-2 min-w-[14rem] border-r border-slate-200">
        <div className="flex flex-wrap items-center gap-1">
          {(fila.target_categories || []).map((c) => (
            <ActiveChip
              key={`c-${c}`}
              label={catMap.get(c) || c}
              color="purple"
              onRemove={() =>
                onPatch({
                  target_categories: (fila.target_categories || []).filter(
                    (x) => x !== c,
                  ),
                })
              }
            />
          ))}
          {(fila.target_localities || []).map((id) => (
            <ActiveChip
              key={`l-${id}`}
              label={locMap.get(Number(id)) || `#${id}`}
              color="cyan"
              onRemove={() =>
                onPatch({
                  target_localities: (fila.target_localities || []).filter(
                    (x) => Number(x) !== Number(id),
                  ),
                })
              }
            />
          ))}
          {(fila.target_ensambles || []).map((id) => (
            <ActiveChip
              key={`e-${id}`}
              label={ensMap.get(Number(id)) || `Ens. ${id}`}
              color="teal"
              onRemove={() =>
                onPatch({
                  target_ensambles: (fila.target_ensambles || []).filter(
                    (x) => Number(x) !== Number(id),
                  ),
                })
              }
            />
          ))}
          <AddTargetMenu onPick={setPicker} />
        </div>
        <CatalogPickerModal
          open={picker === "categoria"}
          title="Categorías"
          options={MODELO_CATEGORIA_OPTIONS}
          selectedIds={fila.target_categories || []}
          idKey="val"
          labelKey="label"
          onClose={() => setPicker(null)}
          onSave={(ids) => onPatch({ target_categories: ids })}
        />
        <CatalogPickerModal
          open={picker === "localidad"}
          title="Localidades"
          options={localities}
          selectedIds={fila.target_localities || []}
          idKey="id"
          labelKey="label"
          onClose={() => setPicker(null)}
          onSave={(ids) => onPatch({ target_localities: ids })}
        />
        <CatalogPickerModal
          open={picker === "ensamble"}
          title="Ensambles"
          options={ensambles}
          selectedIds={fila.target_ensambles || []}
          idKey="id"
          labelKey="label"
          onClose={() => setPicker(null)}
          onSave={(ids) => onPatch({ target_ensambles: ids })}
        />
      </td>
      <td className="p-2 border-r border-slate-200 bg-orange-50/40">
        <StayEditor
          side="checkin"
          diaOffset={fila.checkin_dia_offset}
          extra={fila.checkin_early}
          hora={fila.checkin_hora}
          onChangeDia={(v) =>
            onPatch({
              checkin_dia_offset: v,
              ...(v == null
                ? { checkin_early: false, checkin_hora: null }
                : {}),
            })
          }
          onChangeExtra={(v) => onPatch({ checkin_early: v })}
          onChangeHora={(v) => onPatch({ checkin_hora: v })}
        />
      </td>
      <td className="p-2 border-r border-slate-200 bg-orange-50/40">
        <StayEditor
          side="checkout"
          diaOffset={fila.checkout_dia_offset}
          extra={fila.checkout_late}
          hora={fila.checkout_hora}
          onChangeDia={(v) =>
            onPatch({
              checkout_dia_offset: v,
              ...(v == null
                ? { checkout_late: false, checkout_hora: null }
                : {}),
            })
          }
          onChangeExtra={(v) => onPatch({ checkout_late: v })}
          onChangeHora={(v) => onPatch({ checkout_hora: v })}
        />
      </td>
      <td className="p-2 border-r border-slate-200 bg-emerald-50/40">
        <MealEditor
          servicio={fila.comida_inicio_servicio}
          diaOffset={fila.comida_inicio_dia_offset}
          anchor="desde"
          onChangeServicio={(v) => onPatch({ comida_inicio_servicio: v })}
          onChangeDia={(v) => onPatch({ comida_inicio_dia_offset: v })}
        />
      </td>
      <td className="p-2 border-r border-slate-200 bg-emerald-50/40">
        <MealEditor
          servicio={fila.comida_fin_servicio}
          diaOffset={fila.comida_fin_dia_offset}
          anchor="hasta"
          onChangeServicio={(v) => onPatch({ comida_fin_servicio: v })}
          onChangeDia={(v) => onPatch({ comida_fin_dia_offset: v })}
        />
      </td>
      <td className="p-2 text-center">
        <div className="flex flex-col items-center gap-1">
          <button
            type="button"
            disabled={!dirty || saving}
            onClick={onSave}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-indigo-600 hover:bg-indigo-50 disabled:opacity-30"
            title="Guardar fila"
          >
            <IconSave size={14} />
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={onDelete}
            className="mx-auto w-7 h-7 flex items-center justify-center rounded-full text-slate-300 hover:text-red-600 hover:bg-red-50 transition-all border border-transparent hover:border-red-100"
            title="Eliminar fila"
          >
            <IconTrash size={12} />
          </button>
        </div>
      </td>
    </tr>
  );
}

function PackRules({
  pack,
  localities,
  ensambles,
  filaBaseline,
  onPatchFila,
  onSaveFila,
  onDeleteFila,
  onAddFila,
  savingKey,
}) {
  return (
    <div className="border-t border-slate-300 bg-white">
      <table className="w-full min-w-[960px] border-collapse text-left text-sm">
        <thead className="bg-slate-800 text-white uppercase font-black text-[9px]">
          <tr>
            <th className="px-3 py-3 border-r border-white/10 bg-slate-800">
              Aplicación
            </th>
            <th className="px-2 py-3 border-r border-white/10 bg-orange-900/40 text-center">
              Check-In
            </th>
            <th className="px-2 py-3 border-r border-white/10 bg-orange-900/40 text-center">
              Check-Out
            </th>
            <th className="px-2 py-3 border-r border-white/10 bg-emerald-900/40 text-center text-emerald-200">
              Inicio
            </th>
            <th className="px-2 py-3 border-r border-white/10 bg-emerald-900/40 text-center text-emerald-200">
              Fin
            </th>
            <th className="px-2 py-3 w-10 text-center bg-slate-800" />
          </tr>
        </thead>
        <tbody className="divide-y-4 divide-slate-100">
          {(pack.filas || []).map((fila, idx) => {
            const key = fila.id || `draft-${pack.id}-${idx}`;
            const dirty =
              !fila.id || filaBaseline[fila.id] !== JSON.stringify(fila);
            return (
              <FilaRow
                key={key}
                fila={fila}
                dirty={dirty}
                localities={localities}
                ensambles={ensambles}
                onPatch={(patch) => onPatchFila(idx, patch)}
                onSave={() => onSaveFila(fila, idx)}
                onDelete={() => onDeleteFila(fila, idx)}
                saving={savingKey === key}
              />
            );
          })}
        </tbody>
      </table>
      <button
        type="button"
        onClick={onAddFila}
        className="w-full py-3 bg-slate-50 hover:bg-indigo-700 hover:text-white text-indigo-700 text-xs font-black uppercase transition-all tracking-widest border-t border-slate-200"
      >
        <IconPlus size={16} className="inline mr-2" /> Nuevo Bloque
      </button>
    </div>
  );
}

export default function LogisticaReglasModelosHub({ supabase }) {
  const { confirm } = useConfirmDialog();
  const [packs, setPacks] = useState([]);
  const [filaBaseline, setFilaBaseline] = useState({});
  const [localities, setLocalities] = useState([]);
  const [ensambles, setEnsambles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState(null);
  /** Zonas abiertas; arranca todo colapsado. */
  const [openZonas, setOpenZonas] = useState(() => new Set());
  /** Clave `${zona}::${hora}` para packs de reglas abiertos. */
  const [openHoras, setOpenHoras] = useState(() => new Set());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [modelos, locs, ens] = await Promise.all([
        listLogisticaReglasModelos(supabase),
        supabase.from("localidades").select("id, localidad").order("localidad"),
        supabase.from("ensambles").select("id, ensamble").order("ensamble"),
      ]);
      setPacks(modelos);
      const fBase = {};
      modelos.forEach((p) => {
        (p.filas || []).forEach((f) => {
          fBase[f.id] = JSON.stringify(f);
        });
      });
      setFilaBaseline(fBase);
      setLocalities(
        (locs.data || []).map((x) => ({ id: x.id, label: x.localidad })),
      );
      setEnsambles(
        (ens.data || []).map((x) => ({ id: x.id, label: x.ensamble })),
      );
    } catch (err) {
      console.error(err);
      toast.error(err?.message || "No se pudieron cargar los modelos");
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  const packsByZona = useMemo(() => {
    const map = new Map();
    MODELO_ZONA_OPTIONS.forEach((z) => map.set(z, []));
    packs.forEach((p) => {
      if (!map.has(p.zona)) map.set(p.zona, []);
      map.get(p.zona).push(p);
    });
    return map;
  }, [packs]);

  const toggleZona = (zona) => {
    setOpenZonas((prev) => {
      const next = new Set(prev);
      if (next.has(zona)) next.delete(zona);
      else next.add(zona);
      return next;
    });
  };

  const toggleHora = (zona, hora) => {
    const key = `${zona}::${hora}`;
    setOpenHoras((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const patchFila = (packId, filaIdx, patch) => {
    setPacks((prev) =>
      prev.map((p) => {
        if (p.id !== packId) return p;
        const filas = (p.filas || []).map((f, i) =>
          i === filaIdx ? { ...f, ...patch } : f,
        );
        return { ...p, filas };
      }),
    );
  };

  const handleSaveFila = async (packId, fila, idx) => {
    const key = fila.id || `draft-${packId}-${idx}`;
    setSavingKey(key);
    try {
      if (fila.id) {
        const updated = await updateLogisticaReglaModeloFila(
          supabase,
          fila.id,
          { ...fila, id_modelo: packId },
        );
        setPacks((prev) =>
          prev.map((p) => {
            if (p.id !== packId) return p;
            return {
              ...p,
              filas: (p.filas || []).map((f) =>
                f.id === updated.id ? updated : f,
              ),
            };
          }),
        );
        setFilaBaseline((prev) => ({
          ...prev,
          [updated.id]: JSON.stringify(updated),
        }));
      } else {
        const created = await insertLogisticaReglaModeloFila(supabase, {
          ...fila,
          id_modelo: packId,
        });
        setPacks((prev) =>
          prev.map((p) => {
            if (p.id !== packId) return p;
            return {
              ...p,
              filas: (p.filas || []).map((f, i) =>
                i === idx ? created : f,
              ),
            };
          }),
        );
        setFilaBaseline((prev) => ({
          ...prev,
          [created.id]: JSON.stringify(created),
        }));
      }
      toast.success("Fila guardada");
    } catch (err) {
      toast.error(err?.message || "No se pudo guardar la fila");
    } finally {
      setSavingKey(null);
    }
  };

  const handleDeleteFila = async (packId, fila, idx) => {
    const chipHint = (fila.target_categories || []).join(", ") || "esta fila";
    if (
      !(await confirm({
        title: "Eliminar fila",
        message: `¿Eliminar ${chipHint}?`,
        destructive: true,
        confirmText: "Eliminar",
      }))
    )
      return;
    try {
      if (fila.id) await deleteLogisticaReglaModeloFila(supabase, fila.id);
      setPacks((prev) =>
        prev.map((p) => {
          if (p.id !== packId) return p;
          return {
            ...p,
            filas: (p.filas || []).filter((_, i) => i !== idx),
          };
        }),
      );
      if (fila.id) {
        setFilaBaseline((prev) => {
          const next = { ...prev };
          delete next[fila.id];
          return next;
        });
      }
      toast.success("Fila eliminada");
    } catch (err) {
      toast.error(err?.message || "No se pudo eliminar");
    }
  };

  const handleAddFila = (pack) => {
    const draft = emptyModeloFila(pack.id);
    draft.orden =
      Math.max(0, ...(pack.filas || []).map((f) => Number(f.orden) || 0)) + 10;
    setPacks((prev) =>
      prev.map((p) =>
        p.id === pack.id ? { ...p, filas: [...(p.filas || []), draft] } : p,
      ),
    );
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-slate-300 bg-slate-50">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 bg-white p-1.5 md:p-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <h3 className="text-sm font-black text-slate-800 uppercase flex items-center gap-2">
            <IconHotel className="text-indigo-500" size={18} /> Logística
            <span className="hidden sm:inline font-black text-slate-400 normal-case tracking-normal text-[11px]">
              · modelos base
            </span>
          </h3>
          <span className="px-2 py-0.5 rounded-md text-[8px] md:text-[9px] font-black uppercase border-2 bg-indigo-600 text-white border-indigo-800 shadow-sm">
            Chips
          </span>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[8px] md:text-[9px] font-black uppercase border-2 border-slate-300 bg-white text-slate-500 hover:border-slate-400"
        >
          <IconRefresh size={12} />
          Recargar
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">
            Cargando modelos…
          </div>
        ) : (
          MODELO_ZONA_OPTIONS.map((zona) => {
            const zonaOpen = openZonas.has(zona);
            const zonaPacks = packsByZona.get(zona) || [];
            return (
              <div key={zona} className="border-b border-slate-300">
                <button
                  type="button"
                  onClick={() => toggleZona(zona)}
                  className={`flex w-full items-center gap-2 px-3 py-3 text-left transition-colors ${
                    zonaOpen
                      ? "bg-slate-800 text-white"
                      : "bg-white text-slate-800 hover:bg-slate-100"
                  }`}
                >
                  {zonaOpen ? (
                    <IconChevronDown
                      size={16}
                      className={zonaOpen ? "text-indigo-300" : "text-slate-500"}
                    />
                  ) : (
                    <IconChevronRight size={16} className="text-slate-400" />
                  )}
                  <span className="text-sm font-black uppercase tracking-wide">
                    {zona}
                  </span>
                  <span
                    className={`text-[10px] font-bold ${
                      zonaOpen ? "text-slate-400" : "text-slate-400"
                    }`}
                  >
                    {zonaPacks.length} modelo
                    {zonaPacks.length === 1 ? "" : "s"}
                  </span>
                </button>

                {zonaOpen && (
                  <div className="bg-white">
                    {HORA_ULTIMO_CONCIERTO_OPTIONS.map((horaOpt) => {
                      const pack = zonaPacks.find(
                        (p) => p.hora_ultimo_concierto === horaOpt.val,
                      );
                      if (!pack) return null;
                      const horaKey = `${zona}::${horaOpt.val}`;
                      const horaOpen = openHoras.has(horaKey);
                      const nFilas = (pack.filas || []).length;
                      return (
                        <div
                          key={horaKey}
                          className="border-t border-slate-200"
                        >
                          <button
                            type="button"
                            onClick={() => toggleHora(zona, horaOpt.val)}
                            className={`flex w-full items-center gap-2 px-3 py-2.5 pl-8 text-left transition-colors ${
                              horaOpen
                                ? "bg-indigo-50 text-indigo-900"
                                : "bg-slate-50 hover:bg-indigo-50/60 text-slate-700"
                            }`}
                          >
                            {horaOpen ? (
                              <IconChevronDown
                                size={14}
                                className="text-indigo-500"
                              />
                            ) : (
                              <IconChevronRight
                                size={14}
                                className="text-slate-400"
                              />
                            )}
                            <span className="text-[10px] md:text-xs font-black uppercase tracking-widest">
                              {horaOpt.label}
                            </span>
                            <span className="rounded-md bg-white border border-slate-200 px-1.5 py-0.5 text-[9px] font-black text-slate-500">
                              {nFilas} regla{nFilas === 1 ? "" : "s"}
                            </span>
                          </button>
                          {horaOpen && (
                            <PackRules
                              pack={pack}
                              localities={localities}
                              ensambles={ensambles}
                              filaBaseline={filaBaseline}
                              savingKey={savingKey}
                              onPatchFila={(idx, patch) =>
                                patchFila(pack.id, idx, patch)
                              }
                              onSaveFila={(fila, idx) =>
                                handleSaveFila(pack.id, fila, idx)
                              }
                              onDeleteFila={(fila, idx) =>
                                handleDeleteFila(pack.id, fila, idx)
                              }
                              onAddFila={() => handleAddFila(pack)}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
