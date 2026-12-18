import React, { useCallback, useEffect, useRef, useState } from "react";
import ReactCrop from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import MusicianTourManager from "./MusicianTourManager";
import { useMusicianForm } from "../../hooks/useMusicianForm";
import { MusicianFormContext } from "./MusicianFormContext";
import MusicianPersonalSection from "./MusicianPersonalSection";
import MusicianDocsUploadSection from "./MusicianDocsUploadSection";
import MusicianDocsSection from "./MusicianDocsSection";
import MusicianAccesoSection from "./MusicianAccesoSection";
import {
  IconSave,
  IconX,
  IconLoader,
  IconUser,
  IconId,
  IconPlus,
  IconUpload,
  IconCheck,
  IconInfo,
  IconScissor,
  IconCalendar,
  IconBriefcase,
} from "../../components/ui/Icons";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

const condicionColors = {
  Estable: "bg-green-600 text-white",
  Contratado: "bg-orange-500 text-white",
  Invitado: "bg-amber-800 text-white",
  Refuerzo: "bg-gray-500 text-white",
  Becario: "bg-blue-600 text-white",
};

export default function MusicianForm({
  supabase,
  musician,
  onSave,
  onCancel,
  beforeHeader = null,
}) {
  const ctx = useMusicianForm(musician, supabase, onSave);
  const {
    formData,
    updateField,
    musicianForGiras,
    loading,
    activeTab,
    setActiveTab,
    handleSubmit,
    handleCreateInitial,
    cropModal,
    setCropModal,
    crop,
    setCrop,
    setCompletedCrop,
    completedCrop,
    imgRef,
    handleConfirmCrop,
  } = ctx;

  /** Habilitar "Crear Ficha" solo con nombre y apellido (mín. 2 caracteres cada uno) */
  const canCreate =
    (formData.nombre?.trim() || "").length >= 2 &&
    (formData.apellido?.trim() || "").length >= 2;

  const tourLeaveGuardRef = useRef(null);
  const [girasTabMounted, setGirasTabMounted] = useState(false);
  const registerTourLeaveGuard = useCallback((fn) => {
    tourLeaveGuardRef.current = fn;
  }, []);

  useEffect(() => {
    if (activeTab === "giras" && formData.id) setGirasTabMounted(true);
  }, [activeTab, formData.id]);

  const requestClose = () => {
    const close = () => onCancel(formData);
    const guard = tourLeaveGuardRef.current;
    if (typeof guard === "function") {
      guard(close);
      return;
    }
    close();
  };

  const condicionClass =
    condicionColors[formData.condicion] || "bg-slate-100 text-slate-800";

  const pendingTrash = ctx.pendingMembershipTrashRow;
  const pendingTrashEnsLabel =
    pendingTrash &&
    ((ctx.ensemblesOptions || []).find(
      (o) => Number(o.value) === Number(pendingTrash.id_ensamble),
    )?.label ||
      `Ensamble #${pendingTrash.id_ensamble}`);

  return (
    <MusicianFormContext.Provider value={{ ...ctx, onCancel }}>
    <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-[60] p-4 backdrop-blur-md">
      <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-6xl max-h-[95vh] flex flex-col animate-in zoom-in-95 duration-300 overflow-hidden border border-white/20">
        {beforeHeader}
        {/* Header */}
        <div className={`px-4 py-4 border-b ${condicionClass}`}>
          <div className="max-w-4xl mx-auto flex justify-between items-center gap-4">
            <div className="flex flex-col md:flex-row md:items-end gap-3 md:gap-6">
              <h3 className="font-black flex items-center gap-3 text-xl uppercase tracking-tighter">
                {formData.id ? (
                  <IconUser className="text-indigo-200" />
                ) : (
                  <IconPlus className="text-indigo-200" />
                )}
                {formData.id
                  ? `${(formData.apellido || "").trim()}, ${(formData.nombre || "").trim()}`
                  : "Nuevo Integrante"}
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">
                  Condición
                </span>
                <select
                  value={formData.condicion || "Estable"}
                  onChange={(e) => updateField("condicion", e.target.value)}
                  className="bg-white text-slate-900 border border-white/80 rounded-xl px-3 py-1 text-lg md:text-xl font-semibold tracking-tight outline-none focus:ring-2 focus:ring-white/60"
                >
                  <option value="Estable">Estable</option>
                  <option value="Contratado">Contratado</option>
                  <option value="Refuerzo">Refuerzo</option>
                  <option value="Invitado">Invitado</option>
                  <option value="Becario">Becario</option>
                </select>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {formData.id && (
                <div className="flex items-center gap-2 text-[10px] font-black text-white/90 uppercase tracking-widest whitespace-nowrap">
                  <div className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></div>
                  Sincronizado
                </div>
              )}
              <button
                onClick={requestClose}
                className="bg-white/90 p-2 rounded-full text-slate-500 hover:text-red-500 shadow-sm transition-all focus:outline-none"
                aria-label="Cerrar"
              >
                <IconX size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b text-[13px] font-black uppercase tracking-[0.2em] bg-white overflow-x-auto shrink-0">
          {[
            { id: "personal", label: "Personal", icon: <IconId size={16} /> },
            {
              id: "docs_upload",
              label: "Documentación",
              icon: <IconUpload size={16} />,
            },
            { id: "docs", label: "Legajo", icon: <IconBriefcase size={16} /> },

            { id: "giras", label: "Convocatorias", icon: <IconCalendar size={16} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 p-5 flex items-center justify-center gap-2 border-b-4 transition-all ${activeTab === tab.id ? "border-indigo-600 text-indigo-600 bg-indigo-50/30" : "border-transparent text-slate-300 hover:bg-slate-50"}`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-8 bg-white custom-scrollbar">
          <form onSubmit={(e) => e.preventDefault()} className="space-y-8">
            {activeTab === "personal" && <MusicianPersonalSection />}

            {activeTab === "docs_upload" && <MusicianDocsUploadSection />}

            {activeTab === "docs" && <MusicianDocsSection />}

            {activeTab === "acceso" && <MusicianAccesoSection />}
            {girasTabMounted && formData.id && (
              <div
                className={
                  activeTab === "giras"
                    ? "h-full overflow-hidden flex flex-col"
                    : undefined
                }
              >
                <MusicianTourManager
                  supabase={supabase}
                  musician={musicianForGiras}
                  listHidden={activeTab !== "giras"}
                  registerLeaveGuard={registerTourLeaveGuard}
                />
              </div>
            )}
            {activeTab === "giras" && !formData.id && (
              <div className="text-center p-10 text-slate-400">
                Debes guardar la ficha del músico antes de gestionar sus convocatorias.
              </div>
            )}

          </form>
        </div>

        {!formData.id && (
          <div className="shrink-0 border-t bg-white px-8 py-4 flex justify-end">
            <button
              type="button"
              onClick={handleSubmit(handleCreateInitial)}
              disabled={loading || !canCreate}
              className={`bg-indigo-600 text-white px-12 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] flex items-center gap-3 transition-all
                ${loading ? "opacity-80 cursor-wait" : ""}
                ${!canCreate && !loading ? "opacity-50 grayscale-[0.3] cursor-not-allowed" : "disabled:opacity-50 disabled:cursor-not-allowed"}
              `}
            >
              {loading ? (
                <IconLoader className="animate-spin" size={18} />
              ) : (
                <IconSave size={18} />
              )}{" "}
              {loading ? "Creando..." : "CREAR FICHA"}
            </button>
          </div>
        )}

        <ConfirmDialog
          isOpen={!!pendingTrash}
          onClose={ctx.cancelMembershipTrashConfirm}
          onConfirm={ctx.confirmMembershipTrash}
          title="Eliminar membresía"
          message={
            pendingTrash
              ? `¿Eliminar el registro de membresía en «${pendingTrashEnsLabel}»? Se borrará este tramo (alta/baja) del ensamble.`
              : ""
          }
          confirmText="Eliminar"
          confirmClassName="px-4 py-2.5 sm:py-2 text-sm font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
        />

        {/* --- MODAL DE RECORTE (DIBUJADO LIBRE) --- */}
        {cropModal.isOpen && (
          <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col animate-in fade-in duration-300">
            <div className="p-4 flex justify-between items-center bg-slate-900 text-white shadow-xl">
              <h4 className="font-black text-xs uppercase tracking-widest flex items-center gap-2 text-orange-400">
                <IconScissor size={16} /> Recorte Manual: Dibuja el cuadro
              </h4>
              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setCropModal({
                      isOpen: false,
                      field: null,
                      image: null,
                      isPng: false,
                    });
                    setCompletedCrop(null);
                  }}
                  className="text-xs font-bold uppercase opacity-50 hover:opacity-100 transition-opacity"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleConfirmCrop}
                  disabled={loading || !completedCrop}
                  className="bg-indigo-600 px-8 py-2.5 rounded-full text-xs font-black uppercase tracking-widest hover:bg-indigo-500 disabled:bg-slate-700 flex items-center gap-2"
                >
                  {loading ? (
                    <IconLoader className="animate-spin" size={14} />
                  ) : (
                    <IconCheck size={16} />
                  )}{" "}
                  Guardar Recorte
                </button>
              </div>
            </div>
            <div className="flex-1 relative bg-black overflow-auto flex items-center justify-center p-10">
              <ReactCrop
                crop={crop}
                onChange={(c) => setCrop(c)}
                onComplete={(c) => setCompletedCrop(c)}
              >
                <img
                  ref={imgRef}
                  src={cropModal.image}
                  alt="Recortar"
                  crossOrigin="anonymous"
                  style={{ maxHeight: "70vh" }}
                />
              </ReactCrop>
            </div>
            <div className="p-8 bg-slate-900 border-t border-slate-800 text-center">
              <p className="text-[10px] text-slate-400 italic">
                <IconInfo size={12} className="inline mr-1 text-indigo-400" />{" "}
                Haz clic y arrastra sobre la imagen para{" "}
                <strong>dibujar</strong> el área de recorte. Puedes ajustar los
                bordes después.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
    </MusicianFormContext.Provider>
  );
}
