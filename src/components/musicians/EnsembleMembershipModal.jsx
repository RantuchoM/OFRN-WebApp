import React, { useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import EnsembleMembershipEditor from "./EnsembleMembershipEditor";
import ConfirmDialog from "../ui/ConfirmDialog";
import { IconLayers, IconX } from "../ui/Icons";
import {
  defaultEnsembleFechaDesde,
  partitionEnsembleMembershipRows,
} from "../../utils/ensembleMembership";
import {
  deleteEnsembleMembership,
  fetchEnsembleMembershipRows,
  insertEnsembleMembership,
  updateEnsembleMembership,
} from "../../services/ensembleMembershipService";

/**
 * Membresías de ensamble desde el listado de Personas.
 * Misma edición de tramos que la ficha (alta, baja con fecha, históricos).
 */
export default function EnsembleMembershipModal({
  musicianId,
  musicianName,
  musicianFechaAlta,
  initialRows,
  allEnsembles,
  supabase,
  onClose,
  onChanged,
}) {
  const [rows, setRows] = useState(initialRows || []);
  const [showHistoric, setShowHistoric] = useState(false);
  const [pendingTrash, setPendingTrash] = useState(null);
  const dirtyRef = useRef(false);

  const ensemblesOptions = useMemo(
    () =>
      (allEnsembles || []).map((e) => ({
        value: e.id,
        label: e.ensamble,
      })),
    [allEnsembles],
  );

  const defaultFechaDesde = useMemo(
    () => defaultEnsembleFechaDesde(musicianFechaAlta),
    [musicianFechaAlta],
  );

  const { active: ensembleRowsActive, historic: ensembleRowsHistoric } =
    useMemo(() => partitionEnsembleMembershipRows(rows), [rows]);

  const pendingTrashLabel =
    (pendingTrash &&
      ensemblesOptions.find(
        (o) => Number(o.value) === Number(pendingTrash.id_ensamble),
      )?.label) ||
    (pendingTrash ? `Ensamble #${pendingTrash.id_ensamble}` : "");

  const markDirty = () => {
    dirtyRef.current = true;
  };

  const reload = async () => {
    const result = await fetchEnsembleMembershipRows(supabase, musicianId);
    if (!result.ok) {
      toast.error(
        result.error?.message || "No se pudieron recargar los ensambles.",
      );
      return false;
    }
    setRows(result.data);
    return true;
  };

  const handleAddEnsemble = async (idEnsamble) => {
    const result = await insertEnsembleMembership(supabase, {
      idIntegrante: musicianId,
      idEnsamble,
      fechaDesde: defaultFechaDesde,
    });
    if (!result.ok) return;
    markDirty();
    await reload();
  };

  const handleUpdateRow = async (rowId, patch) => {
    const result = await updateEnsembleMembership(supabase, {
      idIntegrante: musicianId,
      rowId,
      patch,
      fallbackFechaDesde: defaultFechaDesde,
    });
    if (!result.ok) return false;
    markDirty();
    await reload();
    return true;
  };

  const confirmTrash = async () => {
    const row = pendingTrash;
    if (!row) return;
    const result = await deleteEnsembleMembership(supabase, {
      idIntegrante: musicianId,
      rowId: row.id,
    });
    if (!result.ok) throw new Error("membership_trash_failed");
    setPendingTrash(null);
    markDirty();
    await reload();
  };

  const requestClose = () => {
    if (dirtyRef.current) onChanged?.();
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={requestClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[min(90vh,40rem)] overflow-y-auto animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ensemble-membership-modal-title"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 p-4 bg-indigo-50 border-b border-indigo-100">
          <div className="min-w-0">
            <h3
              id="ensemble-membership-modal-title"
              className="text-indigo-800 font-bold flex items-center gap-2"
            >
              <IconLayers size={18} /> Ensambles
            </h3>
            <p className="text-xs text-indigo-600 mt-1 truncate">
              {musicianName || `Integrante #${musicianId}`}
            </p>
          </div>
          <button
            type="button"
            onClick={requestClose}
            className="p-1.5 rounded-lg text-indigo-700 hover:bg-indigo-100"
            aria-label="Cerrar"
          >
            <IconX size={18} />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <EnsembleMembershipEditor
            rows={ensembleRowsActive}
            ensemblesOptions={ensemblesOptions}
            defaultFechaDesde={defaultFechaDesde}
            onAddEnsemble={handleAddEnsemble}
            onUpdateRow={handleUpdateRow}
            onCloseRow={setPendingTrash}
          />
          <button
            type="button"
            onClick={() => setShowHistoric((v) => !v)}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 uppercase tracking-wide"
          >
            {showHistoric ? "Ocultar históricos" : "Ver históricos"}
            {ensembleRowsHistoric.length > 0
              ? ` (${ensembleRowsHistoric.length})`
              : ""}
          </button>
          {showHistoric && (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/80 p-3 space-y-2">
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Ensambles con baja anterior a hoy
              </div>
              {ensembleRowsHistoric.length === 0 ? (
                <p className="text-xs text-slate-400 py-2">
                  No hay períodos cerrados en el pasado.
                </p>
              ) : (
                <EnsembleMembershipEditor
                  rows={ensembleRowsHistoric}
                  ensemblesOptions={ensemblesOptions}
                  showHeading={false}
                  showAdd={false}
                  onUpdateRow={handleUpdateRow}
                  onCloseRow={setPendingTrash}
                />
              )}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={!!pendingTrash}
        onClose={() => setPendingTrash(null)}
        onConfirm={confirmTrash}
        title="Eliminar membresía"
        message={
          pendingTrash
            ? `¿Eliminar el registro de membresía en «${pendingTrashLabel}»? Se borrará este tramo (alta/baja) del ensamble.`
            : ""
        }
        confirmText="Eliminar"
        overlayClassName="z-[110]"
        confirmClassName="px-4 py-2.5 sm:py-2 text-sm font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
      />
    </div>,
    document.body,
  );
}
