import React, { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import {
  IconAlertTriangle,
  IconEdit,
  IconExternalLink,
  IconFileExcel,
  IconFileText,
  IconLoader,
  IconPlus,
  IconRefresh,
  IconTrash,
  IconX,
} from "../../components/ui/Icons";
import ConfirmModal from "../../components/ui/ConfirmModal";
import DateInput from "../../components/ui/DateInput";
import SearchableSelect from "../../components/ui/SearchableSelect";
import { useAuth } from "../../context/AuthContext";
import {
  PEDIDO_PARTITURA_ESTADOS,
  pedidoPartituraEstadoLabel,
} from "../../constants/pedidosPartitura";
import {
  FONDO_CODIGOS,
  isFondoCaja,
  isFondoModalidadExterna,
} from "../../constants/gestionContrataciones";
import {
  listGestionFondos,
  listExpedientes,
  saldosCuentasReemplazo,
} from "../../services/gestionContratacionesService";
import {
  aprobarPedidoPartitura,
  createCompositorPedido,
  createObraSolicitudParaPedido,
  createPedidoPartitura,
  deletePedidoPartitura,
  downloadPedidosPartituraExcel,
  downloadPedidosPartituraPdf,
  listCompositoresPedido,
  listIntegrantesSolicitante,
  listObrasParaPedido,
  listPedidosPartitura,
  marcarPedidoPartituraComprado,
  obraArregladorLabel,
  obraCompositorLabel,
  obraTituloPlain,
  rechazarPedidoPartitura,
  updatePedidoPartitura,
} from "../../services/pedidosPartituraService";
import { seatingApellidoNombre } from "../../utils/integranteDisplayName";
import { matchesMultiTokenSearch } from "../../utils/sanitize";
import { supabase } from "../../services/supabase";

const WorkForm = lazy(() => import("../Repertoire/WorkForm"));

function money(n) {
  if (n == null || n === "") return "—";
  const v = Number(n);
  if (!Number.isFinite(v)) return "—";
  return v.toLocaleString("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function formatFechaCorta(iso) {
  if (!iso) return "—";
  const d = String(iso).slice(0, 10);
  const [y, m, day] = d.split("-");
  if (!y || !m || !day) return d;
  return `${day}/${m}/${y}`;
}

function todayISODate() {
  return new Date().toISOString().slice(0, 10);
}

function fondoOptionLabel(f) {
  if (!f) return "";
  if (isFondoModalidadExterna(f.codigo)) return `${f.nombre} (modalidad)`;
  if (isFondoCaja(f.codigo)) return `${f.nombre} (caja)`;
  return f.nombre;
}

function estadoChipClass(estado) {
  if (estado === "aprobado") return "border-emerald-200 bg-emerald-50 text-emerald-800";
  if (estado === "comprado") return "border-sky-200 bg-sky-50 text-sky-800";
  if (estado === "rechazado") return "border-rose-200 bg-rose-50 text-rose-800";
  return "border-amber-200 bg-amber-50 text-amber-900";
}

function expedienteLabel(ex) {
  if (!ex) return "";
  return (
    [ex.nombre, ex.numero_expediente ? `Nº ${ex.numero_expediente}` : null]
      .filter(Boolean)
      .join(" · ") || `#${ex.id}`
  );
}

function ModalShell({ title, onClose, children, wide = false }) {
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4">
      <div
        className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl sm:rounded-2xl ${
          wide ? "sm:max-w-2xl" : "sm:max-w-lg"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-bold text-slate-800">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-500 hover:bg-slate-100"
            aria-label="Cerrar"
          >
            <IconX size={16} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

const emptyDraft = {
  id_obra: "",
  crearObra: false,
  tituloNuevo: "",
  id_compositor: "",
  id_solicitante: "",
  fecha_maxima: "",
  link: "",
  presupuesto_usd: "",
  presupuesto_ars: "",
};

export default function PedidosPartituraHub() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);
  const [obras, setObras] = useState([]);
  const [integrantes, setIntegrantes] = useState([]);
  const [compositores, setCompositores] = useState([]);
  const [fondos, setFondos] = useState([]);
  const [cuentas, setCuentas] = useState([]);
  const [expedientes, setExpedientes] = useState([]);
  const [exporting, setExporting] = useState(null);

  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroSolicitante, setFiltroSolicitante] = useState("");
  const [filtroBusqueda, setFiltroBusqueda] = useState("");
  const [filtroFecha, setFiltroFecha] = useState("");
  const [filtroMoneda, setFiltroMoneda] = useState("");
  const [filtroFondo, setFiltroFondo] = useState("");

  const [altaOpen, setAltaOpen] = useState(false);
  const [editPedido, setEditPedido] = useState(null);
  const [draft, setDraft] = useState(emptyDraft);
  const [saving, setSaving] = useState(false);
  const [nuevoCompOpen, setNuevoCompOpen] = useState(false);
  const [nuevoComp, setNuevoComp] = useState({ apellido: "", nombre: "" });

  const [compraPedido, setCompraPedido] = useState(null);
  const [compra, setCompra] = useState({
    monto_compra_ars: "",
    monto_compra_usd: "",
    tasa_cambio: "",
    id_fondo: "",
    id_cuenta_reemplazo: "",
    id_expediente: "",
  });

  const [denyPedido, setDenyPedido] = useState(null);
  const [denyMotivo, setDenyMotivo] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [workFormObraId, setWorkFormObraId] = useState(null);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const [p, o, i, c, f, cu, ex] = await Promise.all([
        listPedidosPartitura(),
        listObrasParaPedido(),
        listIntegrantesSolicitante(),
        listCompositoresPedido(),
        listGestionFondos(),
        saldosCuentasReemplazo(),
        listExpedientes(),
      ]);
      setRows(p || []);
      setObras(o || []);
      setIntegrantes(i || []);
      setCompositores(c || []);
      setFondos(f || []);
      setCuentas(cu || []);
      setExpedientes(ex || []);
    } catch (err) {
      console.error("[PedidosPartituraHub]", err);
      toast.error(err?.message || "No se pudieron cargar los pedidos");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  const closeWorkForm = useCallback(async () => {
    setWorkFormObraId(null);
    await load({ silent: true });
  }, [load]);

  useEffect(() => {
    load();
  }, [load]);

  const pedidosPorObra = useMemo(() => {
    const map = new Map();
    for (const r of rows || []) map.set(String(r.id_obra), r);
    return map;
  }, [rows]);

  const obraOptions = useMemo(
    () =>
      (obras || []).map((o) => {
        const titulo = obraTituloPlain(o);
        const comp = obraCompositorLabel(o);
        const pedido = pedidosPorObra.get(String(o.id));
        return {
          id: String(o.id),
          label: titulo,
          subLabel: [comp, o.estado, pedido ? "ya tiene pedido" : null]
            .filter(Boolean)
            .join(" · "),
        };
      }),
    [obras, pedidosPorObra],
  );

  const integranteOptions = useMemo(
    () =>
      (integrantes || []).map((p) => ({
        id: String(p.id),
        label: seatingApellidoNombre(p) || `Integrante ${p.id}`,
      })),
    [integrantes],
  );

  const compositorOptions = useMemo(
    () =>
      (compositores || []).map((c) => ({
        id: String(c.id),
        label: [c.apellido, c.nombre].filter(Boolean).join(", "),
      })),
    [compositores],
  );

  const expedienteOptions = useMemo(
    () =>
      (expedientes || []).map((ex) => ({
        id: String(ex.id),
        label: expedienteLabel(ex),
      })),
    [expedientes],
  );

  const filtered = useMemo(() => {
    const hoy = todayISODate();
    return (rows || []).filter((r) => {
      if (filtroEstado && r.estado !== filtroEstado) return false;
      if (filtroSolicitante && String(r.id_solicitante) !== String(filtroSolicitante)) {
        return false;
      }
      if (filtroFondo && String(r.id_fondo || "") !== String(filtroFondo)) return false;
      if (filtroMoneda === "usd" && r.presupuesto_usd == null) return false;
      if (filtroMoneda === "ars" && r.presupuesto_ars == null) return false;
      if (filtroFecha === "con" && !r.fecha_maxima) return false;
      if (filtroFecha === "sin" && r.fecha_maxima) return false;
      if (filtroFecha === "vencidas") {
        if (!r.fecha_maxima) return false;
        if (String(r.fecha_maxima).slice(0, 10) >= hoy) return false;
        if (r.estado === "comprado") return false;
      }
      if (filtroBusqueda.trim()) {
        const ok = matchesMultiTokenSearch(
          [
            obraTituloPlain(r.obras),
            obraCompositorLabel(r.obras),
            obraArregladorLabel(r.obras),
            seatingApellidoNombre(r.solicitante),
            r.link,
          ],
          filtroBusqueda,
        );
        if (!ok) return false;
      }
      return true;
    });
  }, [
    rows,
    filtroEstado,
    filtroSolicitante,
    filtroBusqueda,
    filtroFecha,
    filtroMoneda,
    filtroFondo,
  ]);

  const openAlta = () => {
    setEditPedido(null);
    setDraft({
      ...emptyDraft,
      id_solicitante: user?.id ? String(user.id) : "",
    });
    setAltaOpen(true);
  };

  const openEdit = (pedido) => {
    setEditPedido(pedido);
    setDraft({
      ...emptyDraft,
      id_obra: String(pedido.id_obra),
      id_solicitante: String(pedido.id_solicitante),
      fecha_maxima: pedido.fecha_maxima ? String(pedido.fecha_maxima).slice(0, 10) : "",
      link: pedido.link || "",
      presupuesto_usd: pedido.presupuesto_usd ?? "",
      presupuesto_ars: pedido.presupuesto_ars ?? "",
    });
    setAltaOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editPedido) {
        await updatePedidoPartitura(editPedido.id, {
          id_solicitante: Number(draft.id_solicitante),
          fecha_maxima: draft.fecha_maxima || null,
          link: draft.link,
          presupuesto_usd: draft.presupuesto_usd,
          presupuesto_ars: draft.presupuesto_ars,
        });
        toast.success("Pedido actualizado");
      } else {
        let idObra = draft.id_obra ? Number(draft.id_obra) : null;
        if (draft.crearObra) {
          const comp = compositores.find(
            (c) => String(c.id) === String(draft.id_compositor),
          );
          const obra = await createObraSolicitudParaPedido({
            titulo: draft.tituloNuevo,
            idCompositor: draft.id_compositor,
            idSolicitante: Number(draft.id_solicitante),
            fechaMaxima: draft.fecha_maxima || null,
            user,
            compositorLabel: comp
              ? [comp.apellido, comp.nombre].filter(Boolean).join(", ")
              : null,
          });
          idObra = obra.id;
        }
        if (!idObra) throw new Error("Elegí una obra o creala en Solicitud.");
        if (!draft.id_solicitante) throw new Error("Elegí quién pide la partitura.");
        const existing = pedidosPorObra.get(String(idObra));
        if (existing) {
          toast.error("Esa obra ya tiene un pedido.");
          setAltaOpen(false);
          return;
        }
        await createPedidoPartitura({
          id_obra: idObra,
          id_solicitante: Number(draft.id_solicitante),
          fecha_maxima: draft.fecha_maxima || null,
          link: draft.link,
          presupuesto_usd: draft.presupuesto_usd,
          presupuesto_ars: draft.presupuesto_ars,
          created_by: user?.id || null,
        });
        toast.success("Pedido creado");
      }
      setAltaOpen(false);
      await load();
    } catch (err) {
      if (err?.existing) {
        toast.error("Esa obra ya tiene un pedido de compra.");
      } else {
        toast.error(err?.message || "No se pudo guardar el pedido");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAprobar = async (pedido) => {
    setBusyId(pedido.id);
    try {
      await aprobarPedidoPartitura(pedido.id);
      toast.success("Pedido aprobado");
      await load();
    } catch (err) {
      toast.error(err?.message || "No se pudo aprobar");
    } finally {
      setBusyId(null);
    }
  };

  const handleRechazar = async () => {
    if (!denyPedido) return;
    setBusyId(denyPedido.id);
    try {
      await rechazarPedidoPartitura(denyPedido.id, denyMotivo);
      toast.success("Pedido rechazado");
      setDenyPedido(null);
      setDenyMotivo("");
      await load();
    } catch (err) {
      toast.error(err?.message || "No se pudo rechazar");
    } finally {
      setBusyId(null);
    }
  };

  const openCompra = (pedido) => {
    const usd = pedido.presupuesto_usd;
    const ars = pedido.presupuesto_ars;
    setCompraPedido(pedido);
    setCompra({
      monto_compra_ars: ars ?? "",
      monto_compra_usd: usd ?? "",
      tasa_cambio:
        usd && ars && Number(usd) > 0
          ? String(Math.round((Number(ars) / Number(usd)) * 1e6) / 1e6)
          : "",
      id_fondo: "",
      id_cuenta_reemplazo: "",
      id_expediente: "",
    });
  };

  const fondoCompra = fondos.find((f) => String(f.id) === String(compra.id_fondo));
  const compraRequiereCuenta = fondoCompra?.codigo === FONDO_CODIGOS.REEMPLAZOS;

  const handleCompra = async () => {
    if (!compraPedido) return;
    setSaving(true);
    try {
      await marcarPedidoPartituraComprado(compraPedido, {
        ...compra,
        requiereCuenta: compraRequiereCuenta,
      });
      toast.success("Compra registrada y gasto creado");
      setCompraPedido(null);
      await load();
    } catch (err) {
      toast.error(err?.message || "No se pudo registrar la compra");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await deletePedidoPartitura(deleteTarget);
      toast.success("Pedido eliminado");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err?.message || "No se pudo eliminar");
    } finally {
      setBusyId(null);
    }
  };

  const handleExport = async (kind) => {
    setExporting(kind);
    try {
      if (kind === "excel") await downloadPedidosPartituraExcel(filtered);
      else downloadPedidosPartituraPdf(filtered);
    } catch (err) {
      toast.error(err?.message || "No se pudo exportar");
    } finally {
      setExporting(null);
    }
  };

  const handleCreateCompositor = async () => {
    try {
      const created = await createCompositorPedido(nuevoComp);
      setCompositores((prev) => [...prev, created]);
      setDraft((s) => ({ ...s, id_compositor: String(created.id) }));
      setNuevoCompOpen(false);
      setNuevoComp({ apellido: "", nombre: "" });
      toast.success("Compositor creado");
    } catch (err) {
      toast.error(err?.message || "No se pudo crear el compositor");
    }
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-3 py-2">
        <h1 className="mr-auto text-sm font-bold text-slate-800">
          Pedidos de compra de partituras
        </h1>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:border-slate-300 disabled:opacity-50"
        >
          <IconRefresh size={14} className={loading ? "animate-spin" : ""} />
          Actualizar
        </button>
        <button
          type="button"
          onClick={() => handleExport("pdf")}
          disabled={Boolean(exporting) || loading || filtered.length === 0}
          className="inline-flex items-center gap-1 rounded border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100 disabled:opacity-50"
        >
          {exporting === "pdf" ? <IconLoader size={14} className="animate-spin" /> : <IconFileText size={14} />}
          PDF
        </button>
        <button
          type="button"
          onClick={() => handleExport("excel")}
          disabled={Boolean(exporting) || loading || filtered.length === 0}
          className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
        >
          {exporting === "excel" ? <IconLoader size={14} className="animate-spin" /> : <IconFileExcel size={14} />}
          Excel
        </button>
        <button
          type="button"
          onClick={openAlta}
          className="inline-flex items-center gap-1 rounded bg-indigo-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
        >
          <IconPlus size={14} />
          Nuevo pedido
        </button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-100 bg-slate-50/70 px-3 py-2">
        <input
          value={filtroBusqueda}
          onChange={(e) => setFiltroBusqueda(e.target.value)}
          placeholder="Buscar obra, compositor, solicitante…"
          className="min-w-[12rem] flex-1 rounded border border-slate-200 bg-white px-2 py-1.5 text-xs"
        />
        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          className="rounded border border-slate-200 bg-white px-2 py-1.5 text-xs"
        >
          <option value="">Todos los estados</option>
          {PEDIDO_PARTITURA_ESTADOS.map((e) => (
            <option key={e.id} value={e.id}>
              {e.label}
            </option>
          ))}
        </select>
        <select
          value={filtroSolicitante}
          onChange={(e) => setFiltroSolicitante(e.target.value)}
          className="rounded border border-slate-200 bg-white px-2 py-1.5 text-xs"
        >
          <option value="">Todos los solicitantes</option>
          {integranteOptions.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
        <select
          value={filtroFecha}
          onChange={(e) => setFiltroFecha(e.target.value)}
          className="rounded border border-slate-200 bg-white px-2 py-1.5 text-xs"
        >
          <option value="">Fecha máxima: todas</option>
          <option value="con">Con fecha</option>
          <option value="sin">Sin fecha</option>
          <option value="vencidas">Vencidas</option>
        </select>
        <select
          value={filtroMoneda}
          onChange={(e) => setFiltroMoneda(e.target.value)}
          className="rounded border border-slate-200 bg-white px-2 py-1.5 text-xs"
        >
          <option value="">USD y ARS</option>
          <option value="usd">Con USD</option>
          <option value="ars">Con ARS</option>
        </select>
        <select
          value={filtroFondo}
          onChange={(e) => setFiltroFondo(e.target.value)}
          className="rounded border border-slate-200 bg-white px-2 py-1.5 text-xs"
        >
          <option value="">Todos los fondos</option>
          {fondos.map((f) => (
            <option key={f.id} value={f.id}>
              {fondoOptionLabel(f)}
            </option>
          ))}
        </select>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-10 text-sm text-slate-500">
            <IconLoader size={16} className="animate-spin" />
            Cargando pedidos…
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No hay pedidos con estos filtros.
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[76rem] text-left text-xs">
                <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Obra</th>
                    <th className="px-3 py-2">Link de compra</th>
                    <th className="px-3 py-2">Solicitante</th>
                    <th className="px-3 py-2">Fecha</th>
                    <th className="px-3 py-2 text-right">USD</th>
                    <th className="px-3 py-2 text-right">ARS</th>
                    <th className="px-3 py-2">Estado</th>
                    <th className="px-3 py-2">Compra</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => (
                    <PedidoRow
                      key={r.id}
                      pedido={r}
                      busy={busyId === r.id}
                      onEdit={() => openEdit(r)}
                      onEditObra={() => setWorkFormObraId(r.id_obra || r.obras?.id)}
                      onAprobar={() => handleAprobar(r)}
                      onRechazar={() => {
                        setDenyPedido(r);
                        setDenyMotivo("");
                      }}
                      onComprar={() => openCompra(r)}
                      onDelete={() => setDeleteTarget(r)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
            <div className="space-y-2 p-3 md:hidden">
              {filtered.map((r) => (
                <PedidoCard
                  key={r.id}
                  pedido={r}
                  busy={busyId === r.id}
                  onEdit={() => openEdit(r)}
                  onEditObra={() => setWorkFormObraId(r.id_obra || r.obras?.id)}
                  onAprobar={() => handleAprobar(r)}
                  onRechazar={() => {
                    setDenyPedido(r);
                    setDenyMotivo("");
                  }}
                  onComprar={() => openCompra(r)}
                  onDelete={() => setDeleteTarget(r)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {altaOpen && (
        <ModalShell
          title={editPedido ? "Editar pedido" : "Nuevo pedido"}
          onClose={() => setAltaOpen(false)}
          wide
        >
          <div className="space-y-3">
            {!editPedido && (
              <>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={draft.crearObra}
                    onChange={(e) =>
                      setDraft((s) => ({
                        ...s,
                        crearObra: e.target.checked,
                        id_obra: e.target.checked ? "" : s.id_obra,
                      }))
                    }
                  />
                  La obra no está en el catálogo: crearla en Solicitud
                </label>
                {draft.crearObra ? (
                  <div className="space-y-2">
                    <input
                      value={draft.tituloNuevo}
                      onChange={(e) =>
                        setDraft((s) => ({ ...s, tituloNuevo: e.target.value }))
                      }
                      placeholder="Título de la obra"
                      className="w-full rounded border border-slate-200 px-2 py-1.5 text-sm"
                    />
                    <SearchableSelect
                      options={compositorOptions}
                      value={draft.id_compositor}
                      onChange={(id) =>
                        setDraft((s) => ({ ...s, id_compositor: id || "" }))
                      }
                      placeholder="Compositor…"
                    />
                    <button
                      type="button"
                      className="text-xs font-bold text-indigo-700"
                      onClick={() => setNuevoCompOpen(true)}
                    >
                      Crear compositor
                    </button>
                  </div>
                ) : (
                  <SearchableSelect
                    options={obraOptions}
                    value={draft.id_obra}
                    onChange={(id) => setDraft((s) => ({ ...s, id_obra: id || "" }))}
                    placeholder="Buscar obra…"
                  />
                )}
              </>
            )}
            {editPedido && (
              <p className="text-sm font-bold text-slate-800">
                {obraTituloPlain(editPedido.obras)}
              </p>
            )}
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                Quién lo pide
              </label>
              <SearchableSelect
                options={integranteOptions}
                value={draft.id_solicitante}
                onChange={(id) =>
                  setDraft((s) => ({ ...s, id_solicitante: id || "" }))
                }
                placeholder="Solicitante…"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                Fecha máxima (opcional)
              </label>
              <DateInput
                value={draft.fecha_maxima}
                onChange={(v) => setDraft((s) => ({ ...s, fecha_maxima: v || "" }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                Link
              </label>
              <input
                value={draft.link}
                onChange={(e) => setDraft((s) => ({ ...s, link: e.target.value }))}
                placeholder="https://…"
                className="w-full rounded border border-slate-200 px-2 py-1.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                  Presupuesto USD
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={draft.presupuesto_usd}
                  onChange={(e) =>
                    setDraft((s) => ({ ...s, presupuesto_usd: e.target.value }))
                  }
                  className="w-full rounded border border-slate-200 px-2 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                  Presupuesto ARS
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={draft.presupuesto_ars}
                  onChange={(e) =>
                    setDraft((s) => ({ ...s, presupuesto_ars: e.target.value }))
                  }
                  className="w-full rounded border border-slate-200 px-2 py-1.5 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAltaOpen(false)}
                className="rounded border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="rounded bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50"
              >
                {saving ? "Guardando…" : "Guardar"}
              </button>
            </div>
          </div>
        </ModalShell>
      )}

      {compraPedido && (
        <ModalShell
          title="Marcar comprado"
          onClose={() => setCompraPedido(null)}
        >
          <div className="space-y-3">
            <p className="text-sm font-bold text-slate-800">
              {obraTituloPlain(compraPedido.obras)}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                  USD real
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={compra.monto_compra_usd}
                  onChange={(e) => {
                    const usd = e.target.value;
                    setCompra((s) => {
                      const tasa = Number(s.tasa_cambio);
                      const next = { ...s, monto_compra_usd: usd };
                      if (usd !== "" && Number.isFinite(tasa) && tasa > 0) {
                        next.monto_compra_ars = String(
                          Math.round(Number(usd) * tasa * 100) / 100,
                        );
                      }
                      return next;
                    });
                  }}
                  className="w-full rounded border border-slate-200 px-2 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                  Tasa
                </label>
                <input
                  type="number"
                  step="0.000001"
                  value={compra.tasa_cambio}
                  onChange={(e) => {
                    const tasa = e.target.value;
                    setCompra((s) => {
                      const next = { ...s, tasa_cambio: tasa };
                      const usd = Number(s.monto_compra_usd);
                      if (s.monto_compra_usd !== "" && Number(tasa) > 0) {
                        next.monto_compra_ars = String(
                          Math.round(usd * Number(tasa) * 100) / 100,
                        );
                      }
                      return next;
                    });
                  }}
                  className="w-full rounded border border-slate-200 px-2 py-1.5 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                Monto real ARS
              </label>
              <input
                type="number"
                step="0.01"
                value={compra.monto_compra_ars}
                onChange={(e) =>
                  setCompra((s) => ({ ...s, monto_compra_ars: e.target.value }))
                }
                className="w-full rounded border border-slate-200 px-2 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                Fondo
              </label>
              <select
                value={compra.id_fondo}
                onChange={(e) =>
                  setCompra((s) => ({
                    ...s,
                    id_fondo: e.target.value,
                    id_cuenta_reemplazo: "",
                  }))
                }
                className="w-full rounded border border-slate-200 px-2 py-1.5 text-sm"
              >
                <option value="">Elegir fondo…</option>
                {fondos.map((f) => (
                  <option key={f.id} value={f.id}>
                    {fondoOptionLabel(f)}
                  </option>
                ))}
              </select>
            </div>
            {compraRequiereCuenta && (
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                  Cuenta de reemplazos
                </label>
                <select
                  value={compra.id_cuenta_reemplazo}
                  onChange={(e) =>
                    setCompra((s) => ({
                      ...s,
                      id_cuenta_reemplazo: e.target.value,
                    }))
                  }
                  className="w-full rounded border border-slate-200 px-2 py-1.5 text-sm"
                >
                  <option value="">Cuenta (saldo)…</option>
                  {cuentas.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                      {c.saldo != null ? ` · saldo $${money(c.saldo)}` : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                Expediente (opcional)
              </label>
              <SearchableSelect
                options={expedienteOptions}
                value={compra.id_expediente}
                onChange={(id) =>
                  setCompra((s) => ({ ...s, id_expediente: id || "" }))
                }
                placeholder="Sin expediente"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCompraPedido(null)}
                className="rounded border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleCompra}
                className="rounded bg-sky-700 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50"
              >
                {saving ? "Registrando…" : "Confirmar compra"}
              </button>
            </div>
          </div>
        </ModalShell>
      )}

      {nuevoCompOpen && (
        <ModalShell title="Nuevo compositor" onClose={() => setNuevoCompOpen(false)}>
          <div className="space-y-2">
            <input
              value={nuevoComp.apellido}
              onChange={(e) =>
                setNuevoComp((s) => ({ ...s, apellido: e.target.value }))
              }
              placeholder="Apellido"
              className="w-full rounded border border-slate-200 px-2 py-1.5 text-sm"
            />
            <input
              value={nuevoComp.nombre}
              onChange={(e) =>
                setNuevoComp((s) => ({ ...s, nombre: e.target.value }))
              }
              placeholder="Nombre"
              className="w-full rounded border border-slate-200 px-2 py-1.5 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNuevoCompOpen(false)}
                className="rounded border border-slate-200 px-3 py-1.5 text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleCreateCompositor}
                className="rounded bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white"
              >
                Crear
              </button>
            </div>
          </div>
        </ModalShell>
      )}

      <ConfirmModal
        isOpen={Boolean(denyPedido)}
        onClose={() => setDenyPedido(null)}
        onConfirm={handleRechazar}
        title="Rechazar pedido"
        message="El pedido queda rechazado. Esta obra no podrá tener otro pedido salvo que se borre este."
        confirmText="Rechazar"
        confirmClassName="px-4 py-2.5 sm:py-2 text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
        confirmLoading={busyId === denyPedido?.id}
      >
        <textarea
          value={denyMotivo}
          onChange={(e) => setDenyMotivo(e.target.value)}
          placeholder="Motivo (opcional)"
          className="mt-2 w-full rounded border border-slate-200 px-2 py-1.5 text-sm"
          rows={3}
        />
      </ConfirmModal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Eliminar pedido"
        message={
          deleteTarget?.estado === "comprado"
            ? "Se elimina el pedido y también el gasto vinculado. El saldo de caja vuelve."
            : "Se elimina el pedido. La obra podrá volver a pedirse."
        }
        confirmText="Eliminar"
        confirmClassName="px-4 py-2.5 sm:py-2 text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
        confirmLoading={busyId === deleteTarget?.id}
      />

      {workFormObraId != null &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto overflow-x-hidden rounded-xl bg-white p-2 shadow-2xl sm:p-3">
              <Suspense
                fallback={
                  <div className="flex items-center justify-center gap-2 px-6 py-10 text-sm font-medium text-slate-500">
                    <IconLoader size={18} className="text-indigo-500" />
                    Cargando ficha…
                  </div>
                }
              >
                <WorkForm
                  key={`pedido-obra-${workFormObraId}`}
                  supabase={supabase}
                  formData={{ id: workFormObraId }}
                  onCancel={closeWorkForm}
                  onSave={(_savedId, shouldClose) => {
                    if (shouldClose !== false) closeWorkForm();
                  }}
                  catalogoInstrumentos={[]}
                  context="archive"
                />
              </Suspense>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

function displayPedidoLink(href) {
  return String(href || "")
    .trim()
    .replace(/^https?:\/\//i, "");
}

function LinkCell({ href }) {
  const url = String(href || "").trim();
  if (!url) return <span className="text-slate-400">—</span>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      title={url}
      className="inline-flex max-w-[18rem] items-start gap-1 break-all text-indigo-700 hover:underline"
      onClick={(e) => e.stopPropagation()}
    >
      <IconExternalLink size={12} className="mt-0.5 shrink-0" />
      <span>{displayPedidoLink(url)}</span>
    </a>
  );
}

function PedidoActions({ pedido, busy, onEdit, onAprobar, onRechazar, onComprar, onDelete }) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-1">
      {pedido.estado === "pendiente" && (
        <>
          <button
            type="button"
            disabled={busy}
            onClick={onAprobar}
            className="rounded border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-800"
          >
            Aprobar
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onRechazar}
            className="rounded border border-rose-200 bg-rose-50 px-2 py-1 text-[10px] font-bold text-rose-800"
          >
            Rechazar
          </button>
          <button
            type="button"
            onClick={onEdit}
            className="rounded border border-slate-200 px-2 py-1 text-[10px] font-bold text-slate-600"
          >
            Editar
          </button>
        </>
      )}
      {pedido.estado === "aprobado" && (
        <button
          type="button"
          disabled={busy}
          onClick={onComprar}
          className="rounded border border-sky-200 bg-sky-50 px-2 py-1 text-[10px] font-bold text-sky-800"
        >
          Marcar comprado
        </button>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={onDelete}
        className="rounded p-1 text-rose-600 hover:bg-rose-50"
        title="Eliminar"
      >
        <IconTrash size={13} />
      </button>
    </div>
  );
}

function ObraEditButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-0.5 shrink-0 rounded p-1 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
      title="Editar obra"
      aria-label="Editar obra"
    >
      <IconEdit size={13} />
    </button>
  );
}

function PedidoRow({ pedido, busy, onEdit, onEditObra, onAprobar, onRechazar, onComprar, onDelete }) {
  const faltaGasto = pedido.estado === "comprado" && !pedido.id_pago_gasto;
  return (
    <tr className="border-t border-slate-100 align-top">
      <td className="px-3 py-2">
        <div className="flex items-start gap-1">
          <div className="font-bold text-slate-800">{obraTituloPlain(pedido.obras)}</div>
          <ObraEditButton onClick={onEditObra} />
        </div>
        <div className="text-[11px] text-slate-500">
          {[obraCompositorLabel(pedido.obras), obraArregladorLabel(pedido.obras), pedido.obras?.estado]
            .filter(Boolean)
            .join(" · ")}
        </div>
        {faltaGasto && (
          <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-amber-700">
            <IconAlertTriangle size={11} />
            Gasto faltante
          </div>
        )}
      </td>
      <td className="px-3 py-2">
        <LinkCell href={pedido.link} />
      </td>
      <td className="px-3 py-2">{seatingApellidoNombre(pedido.solicitante) || "—"}</td>
      <td className="px-3 py-2 tabular-nums">{formatFechaCorta(pedido.fecha_maxima)}</td>
      <td className="px-3 py-2 text-right tabular-nums">{money(pedido.presupuesto_usd)}</td>
      <td className="px-3 py-2 text-right tabular-nums">{money(pedido.presupuesto_ars)}</td>
      <td className="px-3 py-2">
        <span className={`inline-flex rounded border px-1.5 py-0.5 text-[10px] font-bold ${estadoChipClass(pedido.estado)}`}>
          {pedidoPartituraEstadoLabel(pedido.estado)}
        </span>
        {pedido.estado === "rechazado" && pedido.motivo_rechazo && (
          <div className="mt-1 text-[10px] text-slate-500">{pedido.motivo_rechazo}</div>
        )}
      </td>
      <td className="px-3 py-2">
        {pedido.estado === "comprado" ? (
          <div>
            <div className="tabular-nums font-bold">${money(pedido.monto_compra_ars)}</div>
            <div className="text-[10px] text-slate-500">
              {[pedido.fondo?.nombre, pedido.cuenta?.nombre, expedienteLabel(pedido.expediente)]
                .filter(Boolean)
                .join(" · ")}
            </div>
          </div>
        ) : (
          "—"
        )}
      </td>
      <td className="px-3 py-2">
        <PedidoActions
          pedido={pedido}
          busy={busy}
          onEdit={onEdit}
          onAprobar={onAprobar}
          onRechazar={onRechazar}
          onComprar={onComprar}
          onDelete={onDelete}
        />
      </td>
    </tr>
  );
}

function PedidoCard({ pedido, busy, onEdit, onEditObra, onAprobar, onRechazar, onComprar, onDelete }) {
  const faltaGasto = pedido.estado === "comprado" && !pedido.id_pago_gasto;
  return (
    <div className="rounded-xl border border-slate-200 p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-start gap-1">
            <div className="text-sm font-bold text-slate-800">{obraTituloPlain(pedido.obras)}</div>
            <ObraEditButton onClick={onEditObra} />
          </div>
          <div className="text-[11px] text-slate-500">
            {[obraCompositorLabel(pedido.obras), seatingApellidoNombre(pedido.solicitante)]
              .filter(Boolean)
              .join(" · ")}
          </div>
        </div>
        <span className={`inline-flex rounded border px-1.5 py-0.5 text-[10px] font-bold ${estadoChipClass(pedido.estado)}`}>
          {pedidoPartituraEstadoLabel(pedido.estado)}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-slate-600">
        <span>USD {money(pedido.presupuesto_usd)}</span>
        <span>ARS {money(pedido.presupuesto_ars)}</span>
        <span>Fecha {formatFechaCorta(pedido.fecha_maxima)}</span>
      </div>
      <div className="mt-1 text-[11px]">
        <LinkCell href={pedido.link} />
      </div>
      {pedido.estado === "comprado" && (
        <div className="mt-1 text-[11px] text-slate-600">
          Compra ${money(pedido.monto_compra_ars)}
          {pedido.fondo?.nombre ? ` · ${pedido.fondo.nombre}` : ""}
        </div>
      )}
      {faltaGasto && (
        <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-amber-700">
          <IconAlertTriangle size={11} />
          Gasto faltante
        </div>
      )}
      <div className="mt-2">
        <PedidoActions
          pedido={pedido}
          busy={busy}
          onEdit={onEdit}
          onAprobar={onAprobar}
          onRechazar={onRechazar}
          onComprar={onComprar}
          onDelete={onDelete}
        />
      </div>
    </div>
  );
}
