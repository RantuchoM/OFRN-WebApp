import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDFDefault, { jsPDF as jsPDFNamed } from "jspdf";
import autoTable from "jspdf-autotable";
import { supabase } from "./supabase";
import {
  createPago,
  deletePago,
} from "./gestionContratacionesService";
import { stripHtml } from "../utils/eventDisplayUtils";
import { seatingApellidoNombre } from "../utils/integranteDisplayName";
import { pedidoPartituraEstadoLabel } from "../constants/pedidosPartitura";

const JsPDF =
  typeof jsPDFNamed === "function"
    ? jsPDFNamed
    : jsPDFDefault?.jsPDF || jsPDFDefault;

const PEDIDO_SELECT = `
  *,
  obras (
    id, titulo, estado, duracion_segundos,
    obras_compositores ( rol, compositores ( id, apellido, nombre ) )
  ),
  solicitante:integrantes!gestion_pedidos_partitura_id_solicitante_fkey (
    id, nombre, apellido, nombre_preferencia, apellido_preferencia, es_simulacion
  ),
  fondo:gestion_fondos!gestion_pedidos_partitura_id_fondo_fkey ( id, codigo, nombre ),
  cuenta:gestion_cuentas_reemplazo!gestion_pedidos_partitura_id_cuenta_reemplazo_fkey ( id, nombre ),
  expediente:gestion_expedientes!gestion_pedidos_partitura_id_expediente_fkey ( id, nombre, numero_expediente, titular_nombre ),
  pago:gestion_pagos!gestion_pedidos_partitura_id_pago_gasto_fkey ( id, concepto, monto, clase )
`;

async function throwIfError(result, label) {
  if (result.error) {
    console.error(label, result.error);
    throw result.error;
  }
  return result.data;
}

export function obraTituloPlain(obra) {
  return stripHtml(obra?.titulo || "").replace(/\s+/g, " ").trim() || "Sin título";
}

export function obraCompositorLabel(obra) {
  const rows = obra?.obras_compositores || [];
  const names = rows
    .filter((r) => (r.rol || "compositor") === "compositor")
    .map((r) => {
      const c = r.compositores;
      if (!c) return "";
      return [c.apellido, c.nombre].filter(Boolean).join(", ");
    })
    .filter(Boolean);
  return names.join(" · ");
}

export function obraArregladorLabel(obra) {
  const rows = obra?.obras_compositores || [];
  const names = rows
    .filter((r) => r.rol === "arreglador")
    .map((r) => {
      const c = r.compositores;
      if (!c) return "";
      return [c.apellido, c.nombre].filter(Boolean).join(", ");
    })
    .filter(Boolean);
  return names.join(" · ");
}

export function pedidoObraLabel(pedido) {
  const titulo = obraTituloPlain(pedido?.obras);
  const comp = obraCompositorLabel(pedido?.obras);
  return comp ? `${comp} · ${titulo}` : titulo;
}

function moneyOrDash(n) {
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

export async function listPedidosPartitura() {
  return throwIfError(
    await supabase
      .from("gestion_pedidos_partitura")
      .select(PEDIDO_SELECT)
      .order("created_at", { ascending: false }),
    "listPedidosPartitura",
  );
}

export async function getPedidoPartituraByObra(idObra) {
  const { data, error } = await supabase
    .from("gestion_pedidos_partitura")
    .select(PEDIDO_SELECT)
    .eq("id_obra", idObra)
    .maybeSingle();
  if (error) {
    console.error("getPedidoPartituraByObra", error);
    throw error;
  }
  return data;
}

export async function listObrasParaPedido() {
  return throwIfError(
    await supabase
      .from("obras")
      .select(
        "id, titulo, estado, obras_compositores ( rol, compositores ( id, apellido, nombre ) )",
      )
      .order("id", { ascending: false }),
    "listObrasParaPedido",
  );
}

export async function listIntegrantesSolicitante() {
  const rows = await throwIfError(
    await supabase
      .from("integrantes")
      .select(
        "id, nombre, apellido, nombre_preferencia, apellido_preferencia, es_simulacion, fecha_baja",
      )
      .order("apellido", { ascending: true }),
    "listIntegrantesSolicitante",
  );
  return (rows || []).filter((r) => !r.es_simulacion);
}

export async function listCompositoresPedido() {
  return throwIfError(
    await supabase
      .from("compositores")
      .select("id, apellido, nombre")
      .order("apellido", { ascending: true }),
    "listCompositoresPedido",
  );
}

export async function createCompositorPedido({ apellido, nombre }) {
  const ap = String(apellido || "").trim();
  if (!ap) throw new Error("El apellido del compositor es obligatorio.");
  return throwIfError(
    await supabase
      .from("compositores")
      .insert([{ apellido: ap, nombre: String(nombre || "").trim() || null }])
      .select("id, apellido, nombre")
      .single(),
    "createCompositorPedido",
  );
}

async function sendNuevaObraMail({ user, titulo, compositorLabel }) {
  if (!user?.id) return;
  try {
    const { error } = await supabase.functions.invoke("mails_produccion", {
      body: {
        action: "enviar_mail",
        templateId: "nueva_obra",
        email: "ofrn.archivo@gmail.com",
        nombre: `${user.nombre || ""} ${user.apellido || ""}`.trim() || "Usuario",
        gira: null,
        detalle: {
          titulo,
          compositores: compositorLabel || null,
          arregladores: null,
          duracion: null,
          anio: null,
        },
      },
    });
    if (error) console.error("mails_produccion nueva_obra (pedido partitura):", error);
  } catch (e) {
    console.error("mails_produccion nueva_obra (pedido partitura):", e);
  }
}

export async function createObraSolicitudParaPedido({
  titulo,
  idCompositor,
  idSolicitante,
  fechaMaxima,
  user,
  compositorLabel,
}) {
  const t = String(titulo || "").trim();
  if (!t) throw new Error("El título de la obra es obligatorio.");
  if (!idCompositor) throw new Error("Elegí el compositor.");
  const obra = await throwIfError(
    await supabase
      .from("obras")
      .insert([
        {
          titulo: t,
          estado: "Solicitud",
          fecha_esperada: fechaMaxima || null,
          id_usuario_carga: idSolicitante || user?.id || null,
        },
      ])
      .select("id, titulo, estado")
      .single(),
    "createObraSolicitudParaPedido",
  );
  const { error: relErr } = await supabase.from("obras_compositores").insert([
    { id_obra: obra.id, id_compositor: Number(idCompositor), rol: "compositor" },
  ]);
  if (relErr) throw relErr;
  await sendNuevaObraMail({
    user,
    titulo: t,
    compositorLabel,
  });
  return obra;
}

function parseMoneyOrNull(value) {
  if (value == null || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) {
    throw new Error("El presupuesto tiene que ser un número mayor o igual a 0.");
  }
  return Math.round(n * 100) / 100;
}

export async function createPedidoPartitura(row) {
  const usd = parseMoneyOrNull(row.presupuesto_usd);
  const ars = parseMoneyOrNull(row.presupuesto_ars);
  if (usd == null && ars == null) {
    throw new Error("Cargá presupuesto en dólares y/o en pesos.");
  }
  const existing = await getPedidoPartituraByObra(row.id_obra);
  if (existing) {
    const err = new Error("Esa obra ya tiene un pedido de compra.");
    err.existing = existing;
    throw err;
  }
  return throwIfError(
    await supabase
      .from("gestion_pedidos_partitura")
      .insert([
        {
          id_obra: Number(row.id_obra),
          id_solicitante: Number(row.id_solicitante),
          fecha_maxima: row.fecha_maxima || null,
          link: String(row.link || "").trim() || null,
          presupuesto_usd: usd,
          presupuesto_ars: ars,
          estado: "pendiente",
          created_by: row.created_by || null,
        },
      ])
      .select(PEDIDO_SELECT)
      .single(),
    "createPedidoPartitura",
  );
}

export async function updatePedidoPartitura(id, patch) {
  const next = { ...patch, updated_at: new Date().toISOString() };
  if ("presupuesto_usd" in next) next.presupuesto_usd = parseMoneyOrNull(next.presupuesto_usd);
  if ("presupuesto_ars" in next) next.presupuesto_ars = parseMoneyOrNull(next.presupuesto_ars);
  if ("link" in next) next.link = String(next.link || "").trim() || null;
  if ("fecha_maxima" in next) next.fecha_maxima = next.fecha_maxima || null;
  return throwIfError(
    await supabase
      .from("gestion_pedidos_partitura")
      .update(next)
      .eq("id", id)
      .select(PEDIDO_SELECT)
      .single(),
    "updatePedidoPartitura",
  );
}

export async function aprobarPedidoPartitura(id) {
  const current = await throwIfError(
    await supabase
      .from("gestion_pedidos_partitura")
      .select("id, estado")
      .eq("id", id)
      .single(),
    "aprobarPedidoPartitura.read",
  );
  if (current.estado !== "pendiente") {
    throw new Error("Solo se puede aprobar un pedido pendiente.");
  }
  return updatePedidoPartitura(id, { estado: "aprobado", motivo_rechazo: null });
}

export async function rechazarPedidoPartitura(id, motivo) {
  const current = await throwIfError(
    await supabase
      .from("gestion_pedidos_partitura")
      .select("id, estado")
      .eq("id", id)
      .single(),
    "rechazarPedidoPartitura.read",
  );
  if (current.estado !== "pendiente") {
    throw new Error("Solo se puede rechazar un pedido pendiente.");
  }
  return updatePedidoPartitura(id, {
    estado: "rechazado",
    motivo_rechazo: String(motivo || "").trim() || null,
  });
}

export async function marcarPedidoPartituraComprado(pedido, compra) {
  if (!pedido?.id) throw new Error("Pedido inválido.");
  if (pedido.estado !== "aprobado") {
    throw new Error("Solo se puede marcar comprado un pedido aprobado.");
  }
  const montoArs = Number(compra.monto_compra_ars);
  if (!Number.isFinite(montoArs) || montoArs < 0) {
    throw new Error("Cargá el monto real en pesos.");
  }
  const idFondo = compra.id_fondo ? Number(compra.id_fondo) : null;
  if (!idFondo) throw new Error("Elegí el fondo.");
  const idCuenta = compra.id_cuenta_reemplazo
    ? Number(compra.id_cuenta_reemplazo)
    : null;
  if (compra.requiereCuenta && !idCuenta) {
    throw new Error("Elegí la cuenta de reemplazos.");
  }
  const idExpediente = compra.id_expediente ? Number(compra.id_expediente) : null;
  const usd =
    compra.monto_compra_usd === "" || compra.monto_compra_usd == null
      ? null
      : Number(compra.monto_compra_usd);
  const tasa =
    compra.tasa_cambio === "" || compra.tasa_cambio == null
      ? null
      : Number(compra.tasa_cambio);

  const concepto = `Partitura · ${pedidoObraLabel(pedido)}`;
  const gasto = await createPago({
    clase: "gasto",
    concepto,
    monto: Math.round(montoArs * 100) / 100,
    id_fondo: idFondo,
    id_cuenta_reemplazo: compra.requiereCuenta ? idCuenta : null,
    id_expediente: idExpediente,
    notas: compra.notas || pedido.link || null,
  });

  try {
    return await updatePedidoPartitura(pedido.id, {
      estado: "comprado",
      monto_compra_ars: Math.round(montoArs * 100) / 100,
      monto_compra_usd: Number.isFinite(usd) ? usd : null,
      tasa_cambio: Number.isFinite(tasa) ? tasa : null,
      id_fondo: idFondo,
      id_cuenta_reemplazo: compra.requiereCuenta ? idCuenta : null,
      id_expediente: idExpediente,
      id_pago_gasto: gasto.id,
    });
  } catch (err) {
    try {
      await deletePago(gasto.id);
    } catch (cleanupErr) {
      console.error("No se pudo revertir el gasto del pedido", cleanupErr);
    }
    throw err;
  }
}

export async function deletePedidoPartitura(pedido) {
  if (!pedido?.id) throw new Error("Pedido inválido.");
  if (pedido.estado === "comprado" && pedido.id_pago_gasto) {
    await deletePago(pedido.id_pago_gasto);
  }
  return throwIfError(
    await supabase.from("gestion_pedidos_partitura").delete().eq("id", pedido.id),
    "deletePedidoPartitura",
  );
}

function tienePresupuestoUsd(row) {
  return row?.presupuesto_usd != null && row.presupuesto_usd !== "";
}

function sumPresupuestoTotales(data) {
  let totUsd = 0;
  let totArs = 0;
  let totCompra = 0;
  for (const r of data || []) {
    totUsd += Number(r.presupuesto_usd) || 0;
    if (!tienePresupuestoUsd(r)) {
      totArs += Number(r.presupuesto_ars) || 0;
    }
    totCompra += Number(r.monto_compra_ars) || 0;
  }
  return { totUsd, totArs, totCompra };
}

function exportRows(rows) {
  return (rows || []).map((p) => ({
    obra: obraTituloPlain(p.obras),
    compositor: obraCompositorLabel(p.obras),
    arreglador: obraArregladorLabel(p.obras),
    solicitante: seatingApellidoNombre(p.solicitante) || "—",
    fecha_maxima: formatFechaCorta(p.fecha_maxima),
    link: p.link || "",
    presupuesto_usd: p.presupuesto_usd,
    presupuesto_ars: p.presupuesto_ars,
    estado: pedidoPartituraEstadoLabel(p.estado),
    estado_obra: p.obras?.estado || "—",
    monto_compra_ars: p.monto_compra_ars,
    fondo: p.fondo?.nombre || "",
    expediente: p.expediente
      ? p.expediente.nombre || p.expediente.numero_expediente || `#${p.expediente.id}`
      : "",
  }));
}

export async function downloadPedidosPartituraExcel(rows, fileName) {
  const data = exportRows(rows);
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Pedidos");
  ws.columns = [
    { header: "Obra", key: "obra", width: 42 },
    { header: "Compositor", key: "compositor", width: 24 },
    { header: "Arreglador", key: "arreglador", width: 20 },
    { header: "Solicitante", key: "solicitante", width: 22 },
    { header: "Fecha", key: "fecha_maxima", width: 14 },
    { header: "Link", key: "link", width: 36 },
    { header: "USD", key: "presupuesto_usd", width: 12 },
    { header: "ARS", key: "presupuesto_ars", width: 14 },
    { header: "Estado", key: "estado", width: 12 },
    { header: "Estado obra", key: "estado_obra", width: 14 },
    { header: "Compra ARS", key: "monto_compra_ars", width: 14 },
    { header: "Fondo", key: "fondo", width: 16 },
    { header: "Expediente", key: "expediente", width: 22 },
  ];
  data.forEach((r) => ws.addRow(r));
  const { totUsd, totArs, totCompra } = sumPresupuestoTotales(data);
  ws.addRow({
    obra: "Totales",
    presupuesto_usd: totUsd,
    presupuesto_ars: totArs,
    monto_compra_ars: totCompra,
  });
  const buf = await wb.xlsx.writeBuffer();
  saveAs(
    new Blob([buf], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
    `${fileName || "pedidos_partituras"}.xlsx`,
  );
}

function drawPdfExternalLinkIcon(doc, cx, cy, size = 4.2) {
  const x = cx - size / 2;
  const y = cy - size / 2;
  doc.setDrawColor(37, 99, 235);
  doc.setLineWidth(0.38);
  doc.setLineCap("round");
  doc.setLineJoin("round");
  doc.line(x, y + size * 0.38, x, y + size);
  doc.line(x, y + size, x + size * 0.62, y + size);
  doc.line(x + size * 0.62, y + size, x + size * 0.62, y + size * 0.48);
  doc.line(x, y + size * 0.38, x + size * 0.34, y + size * 0.38);
  doc.line(x + size * 0.38, y + size * 0.62, x + size, y);
  doc.line(x + size * 0.58, y, x + size, y);
  doc.line(x + size, y, x + size, y + size * 0.42);
}

export function downloadPedidosPartituraPdf(rows, fileName) {
  const data = exportRows(rows);
  const doc = new JsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const marginX = 12;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text("Pedidos de compra de partituras", marginX, 14);
  autoTable(doc, {
    startY: 20,
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 10,
      cellPadding: { top: 2.4, right: 2, bottom: 2.4, left: 2 },
      valign: "middle",
      overflow: "linebreak",
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: 255,
      fontStyle: "bold",
      fontSize: 9,
      valign: "middle",
    },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: marginX, right: marginX },
    head: [[
      "Obra",
      "Compositor",
      "Solicitante",
      "Link",
      "Fecha",
      "USD",
      "ARS",
      "Estado",
      "Compra ARS",
      "Fondo",
    ]],
    body: data.map((r) => [
      r.obra,
      [r.compositor, r.arreglador].filter(Boolean).join("\n") || "—",
      r.solicitante,
      r.link ? "" : "—",
      r.fecha_maxima,
      moneyOrDash(r.presupuesto_usd),
      moneyOrDash(r.presupuesto_ars),
      r.estado,
      moneyOrDash(r.monto_compra_ars),
      r.fondo || "—",
    ]),
    columnStyles: {
      0: { cellWidth: 64 },
      1: { cellWidth: 36 },
      2: { cellWidth: 30 },
      3: { cellWidth: 14, halign: "center" },
      4: { cellWidth: 18, halign: "center" },
      5: { cellWidth: 18, halign: "right" },
      6: { cellWidth: 22, halign: "right" },
      7: { cellWidth: 22, halign: "center" },
      8: { cellWidth: 24, halign: "right" },
      9: { cellWidth: 20 },
    },
    didDrawCell: (cell) => {
      if (cell.section !== "body" || cell.column.index !== 3) return;
      const url = String(data[cell.row.index]?.link || "").trim();
      if (!url) return;
      const cx = cell.cell.x + cell.cell.width / 2;
      const cy = cell.cell.y + cell.cell.height / 2;
      drawPdfExternalLinkIcon(doc, cx, cy);
      doc.link(cell.cell.x, cell.cell.y, cell.cell.width, cell.cell.height, {
        url,
      });
    },
  });
  const { totUsd, totArs, totCompra } = sumPresupuestoTotales(data);
  const y = (doc.lastAutoTable?.finalY || 20) + 10;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `Totales: USD ${moneyOrDash(totUsd)} · ARS ${moneyOrDash(totArs)} · Compra ARS ${moneyOrDash(totCompra)}`,
    marginX,
    y,
  );
  doc.save(`${fileName || "pedidos_partituras"}.pdf`);
}
