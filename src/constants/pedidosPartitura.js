export const PEDIDO_PARTITURA_ESTADOS = [
  { id: "pendiente", label: "Pendiente" },
  { id: "aprobado", label: "Aprobado" },
  { id: "comprado", label: "Comprado" },
  { id: "rechazado", label: "Rechazado" },
];

export const PEDIDO_PARTITURA_ESTADO_LABEL = Object.fromEntries(
  PEDIDO_PARTITURA_ESTADOS.map((e) => [e.id, e.label]),
);

export function pedidoPartituraEstadoLabel(estado) {
  return PEDIDO_PARTITURA_ESTADO_LABEL[estado] || estado || "—";
}
