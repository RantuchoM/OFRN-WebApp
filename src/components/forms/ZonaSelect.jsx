import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import SearchableSelect from "../ui/SearchableSelect";
import { IconLoader, IconPlus } from "../ui/Icons";
import { useZonas } from "../../hooks/useZonas";
import { zonasMatch } from "../../utils/giraZonas";

/**
 * Selector de zona del catálogo (`zonas`) con alta rápida («+»), igual que
 * `LocalitySelectWithCreate`. El valor es el nombre de la zona (texto) porque
 * `programas.zona` y las plantillas de recorridos lo guardan así.
 *
 * `onChange(nombre)` al elegir / crear / limpiar ("" = sin zona).
 * `onCommit(nombre)` en las mismas ocasiones, para el autoguardado.
 */
export default function ZonaSelect({
  value = "",
  onChange,
  onCommit,
  className = "",
  /** Clases del contenedor del selector (altura, borde de estado de guardado). */
  selectClassName = "",
  placeholder = "Seleccionar zona...",
  clearable = true,
}) {
  const { zonas, createZona } = useZonas();
  const [open, setOpen] = useState(false);
  const [nuevaZona, setNuevaZona] = useState("");
  const [saving, setSaving] = useState(false);

  const raw = String(value || "").trim();

  const options = useMemo(() => {
    const list = zonas.map((z) => ({ id: z.nombre, label: z.nombre }));
    // Valor viejo que no está en el catálogo: se muestra igual hasta que lo cambien.
    if (raw && !zonas.some((z) => zonasMatch(z.nombre, raw))) {
      list.push({ id: raw, label: raw });
    }
    return list;
  }, [zonas, raw]);

  const selectedValue = useMemo(() => {
    if (!raw) return "";
    return zonas.find((z) => zonasMatch(z.nombre, raw))?.nombre ?? raw;
  }, [zonas, raw]);

  const emit = (nombre) => {
    const next = nombre || "";
    onChange?.(next);
    onCommit?.(next);
  };

  const closeModal = () => {
    if (saving) return;
    setOpen(false);
    setNuevaZona("");
  };

  const handleCreate = async (event) => {
    event?.preventDefault();
    const nombre = nuevaZona.trim();
    if (!nombre) {
      toast.error("Escribí el nombre de la zona.");
      return;
    }
    setSaving(true);
    try {
      const { zona, created } = await createZona(nombre);
      emit(zona.nombre);
      toast.success(
        created
          ? "Zona creada."
          : `Ya existía «${zona.nombre}»; quedó seleccionada.`,
      );
      setOpen(false);
      setNuevaZona("");
    } catch (err) {
      toast.error("No se pudo crear la zona: " + (err?.message || "Error"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={className}>
      <div
        className={`flex overflow-hidden rounded-lg border border-slate-300 bg-white ${selectClassName}`}
      >
        <div className="min-w-0 flex-1 border-r border-slate-200">
          <SearchableSelect
            options={options}
            value={selectedValue}
            onChange={(id) => emit(id == null ? "" : String(id))}
            placeholder={placeholder}
            clearable={clearable}
            dropdownMinWidth={200}
            className="h-full border-0 rounded-none [&>div]:h-full [&>div]:border-0 [&>div]:rounded-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex w-10 shrink-0 items-center justify-center border-l border-slate-300 bg-slate-100 text-slate-500 transition-colors hover:bg-indigo-600 hover:text-white"
          title="Crear zona"
          aria-label="Crear zona"
        >
          <IconPlus size={18} />
        </button>
      </div>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100001] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={closeModal}
          >
            <div
              className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="border-b border-slate-100 p-5">
                <h4 className="text-sm font-black uppercase tracking-tight text-slate-800">
                  Nueva zona
                </h4>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  Se agregará al catálogo y quedará seleccionada.
                </p>
              </div>
              <form onSubmit={handleCreate} className="space-y-4 p-5">
                <div>
                  <label className="mb-1.5 block text-[10px] font-bold uppercase text-slate-500">
                    Nombre
                  </label>
                  <input
                    type="text"
                    value={nuevaZona}
                    onChange={(e) => setNuevaZona(e.target.value)}
                    placeholder="Ej: Patagonia Norte"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                    autoFocus
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving}
                    className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold uppercase text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={saving || !nuevaZona.trim()}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold uppercase text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {saving ? (
                      <IconLoader size={16} className="animate-spin" />
                    ) : null}
                    {saving ? "Guardando..." : "Crear"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
