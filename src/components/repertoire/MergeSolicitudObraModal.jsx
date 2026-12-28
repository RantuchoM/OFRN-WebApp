import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "../ui/ConfirmDialog";
import RepertoireWorkPickerModal from "./RepertoireWorkPickerModal";
import {
  fetchSolicitudRepertorioPreview,
  mergeSolicitudObra,
  obraPlainTitle,
} from "../../services/mergeSolicitudObra";
import { removeObraFromCache } from "../../utils/repertoireDailyCache";

/**
 * Elige una obra del archivo y fusiona la solicitud en ella.
 * Tras el RPC, el padre sincroniza Drive (mismo flujo que pasar a Oficial).
 */
export default function MergeSolicitudObraModal({
  isOpen,
  onClose,
  supabase,
  sourceWork,
  onMerged,
}) {
  const sourceId = Number(sourceWork?.id);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [targetWork, setTargetWork] = useState(null);
  const [previewRows, setPreviewRows] = useState([]);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [merging, setMerging] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    if (!isOpen) {
      setPickerOpen(false);
      setTargetWork(null);
      setPreviewRows([]);
      setConfirmOpen(false);
      setMerging(false);
      setErrorMessage(null);
      return;
    }
    setPickerOpen(true);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !Number.isFinite(sourceId) || !supabase) return undefined;
    let cancelled = false;
    setPreviewLoading(true);
    fetchSolicitudRepertorioPreview(supabase, sourceId)
      .then((rows) => {
        if (!cancelled) setPreviewRows(rows);
      })
      .catch((err) => {
        console.warn("MergeSolicitudObraModal preview:", err);
        if (!cancelled) setPreviewRows([]);
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, sourceId, supabase]);

  const sourceTitle = obraPlainTitle(sourceWork);
  const targetTitle = obraPlainTitle(targetWork);

  const confirmMessage = useMemo(() => {
    const lines = [
      `La solicitud «${sourceTitle}» (#${sourceId}) se eliminará.`,
      `La obra del archivo «${targetTitle}» (#${targetWork?.id}) ocupará su lugar en los bloques de repertorio.`,
    ];
    if (previewLoading) {
      lines.push("", "Buscando programas donde aparece la solicitud…");
    } else if (previewRows.length === 0) {
      lines.push("", "Esta solicitud no está en ningún bloque de repertorio.");
    } else {
      lines.push("", "Bloques que se actualizarán:");
      previewRows.forEach((row) => lines.push(`• ${row.label}`));
    }
    if ((sourceWork?.link_drive || "").trim() || Number(sourceWork?.particellasCount) > 0) {
      lines.push(
        "",
        "Si la solicitud tiene carpeta o particellas y el archivo no, se conservan en la obra destino. La carpeta de Drive de la solicitud no se borra.",
      );
    }
    lines.push("", "Al terminar se sincronizan las carpetas de Drive de los programas, igual que al pasar una obra a Oficial.");
    lines.push("", "Esta acción no se puede deshacer.");
    return lines.join("\n");
  }, [
    sourceTitle,
    sourceId,
    targetTitle,
    targetWork?.id,
    previewLoading,
    previewRows,
    sourceWork?.link_drive,
    sourceWork?.particellasCount,
  ]);

  const handlePickerClose = () => {
    if (merging) return;
    setPickerOpen(false);
    if (!confirmOpen) onClose?.();
  };

  const handleSelectWork = (workId, work) => {
    const id = Number(workId);
    if (!Number.isFinite(id) || id === sourceId) {
      toast.error("Elegí otra obra del archivo.");
      return;
    }
    if ((work?.estado || "") === "Solicitud") {
      toast.error("Elegí una obra que ya esté en el archivo, no otra solicitud.");
      return;
    }
    setTargetWork({ ...(work || {}), id });
    setPickerOpen(false);
    setErrorMessage(null);
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    if (!targetWork?.id || merging) return;
    setMerging(true);
    setErrorMessage(null);
    try {
      const result = await mergeSolicitudObra(supabase, sourceId, targetWork.id);
      if (!result.ok) {
        setErrorMessage(result.error);
        throw new Error(result.error);
      }
      await removeObraFromCache(sourceId);
      toast.success(result.summary);
      try {
        await onMerged?.({
          sourceId,
          targetId: Number(targetWork.id),
          summary: result.summary,
        });
      } catch (afterErr) {
        console.error("MergeSolicitudObraModal after merge:", afterErr);
        toast.error(
          afterErr?.message ||
            "La fusión se hizo, pero no se pudo sincronizar Drive o refrescar la vista.",
        );
      }
      setConfirmOpen(false);
      onClose?.();
    } catch (err) {
      setErrorMessage((prev) => prev || err?.message || "No se pudo fusionar.");
      throw err;
    } finally {
      setMerging(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {pickerOpen && (
        <RepertoireWorkPickerModal
          supabase={supabase}
          onClose={handlePickerClose}
          applyGiraInstrumentationDefaults={false}
          mode="select"
          title="Elegir obra del archivo"
          showCreateRequest={false}
          showImslpExplorer={false}
          overlayClassName="z-[10050]"
          excludeWorkIds={[sourceId]}
          excludeEstados={["Solicitud"]}
          onSelectWork={handleSelectWork}
        />
      )}

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => {
          if (merging) return;
          setConfirmOpen(false);
          setTargetWork(null);
          onClose?.();
        }}
        onConfirm={handleConfirm}
        title="Fusionar con obra del archivo"
        message={confirmMessage}
        confirmText="Fusionar y sincronizar Drive"
        cancelText="Cancelar"
        confirmLoading={merging}
        loadingText="Fusionando y sincronizando Drive…"
        errorMessage={errorMessage}
        overlayClassName="z-[10060]"
        confirmClassName="px-4 py-2.5 sm:py-2 text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-md transition-all active:scale-[0.98] disabled:opacity-70"
      />
    </>
  );
}
