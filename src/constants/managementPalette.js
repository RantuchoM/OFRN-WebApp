/**
 * Entradas de navegación del módulo Gestión para Ctrl+K y documentación.
 *
 * Al agregar un informe nuevo:
 * 1. Añadir un objeto aquí (slug, label, section).
 * 2. Registrar la sección en ManagementView (SECTION_CONFIG + DEFAULT_SECTIONS).
 * 3. El Command Palette la incluirá automáticamente vía buildManagementPaletteCommands().
 */
export const MANAGEMENT_PALETTE_ENTRIES = [
  {
    slug: null,
    id: "mgmt-home",
    label: "Gestión: Menú de informes",
    section: "Informes de Gestión",
  },
  {
    slug: "venues",
    id: "mgmt-venues",
    label: "Gestión: Espacios",
    section: "Informes de Gestión",
  },
  {
    slug: "seating",
    id: "mgmt-seating",
    label: "Gestión: Informes Seating",
    section: "Informes de Gestión",
  },
  {
    slug: "instrumentation",
    id: "mgmt-instrumentation",
    label: "Gestión: Instrumentación",
    section: "Informes de Gestión",
  },
  {
    slug: "convocatorias",
    id: "mgmt-convocatorias",
    label: "Gestión: Convocatorias: Informe",
    section: "Informes de Gestión",
  },
  {
    slug: "convocatorias_grupos",
    id: "mgmt-convocatorias-grupos",
    label: "Gestión: Convocatorias: Grupos",
    section: "Informes de Gestión",
  },
  {
    slug: "servicios",
    id: "mgmt-servicios",
    label: "Gestión: Prestaciones",
    section: "Informes de Gestión",
  },
  {
    slug: "ensayos",
    id: "mgmt-ensayos",
    label: "Gestión: Ensayos por programa",
    section: "Informes de Gestión",
  },
  {
    slug: "asistencia_ensayos",
    id: "mgmt-asistencia-ensayos",
    label: "Gestión: Asistencia a ensayos",
    section: "Informes de Gestión",
  },
  {
    slug: "conciertos",
    id: "mgmt-conciertos",
    label: "Gestión: Conciertos",
    section: "Informes de Gestión",
  },
  {
    slug: "audiencia",
    id: "mgmt-audiencia",
    label: "Gestión: Audiencia",
    section: "Informes de Gestión",
  },
  {
    slug: "viaticos_seguimiento",
    id: "mgmt-viaticos-seguimiento",
    label: "Gestión: Seguimiento viáticos",
    section: "Informes de Gestión",
  },
  {
    slug: "contrataciones",
    id: "mgmt-contrataciones",
    label: "Gestión: Contrataciones y expedientes",
    section: "Informes de Gestión",
    aliases: [
      "expedientes",
      "fondos",
      "pagos",
      "productores",
      "reemplazos",
    ],
  },
  {
    slug: "pedidos_partituras",
    id: "mgmt-pedidos-partituras",
    label: "Gestión: Pedidos de partituras",
    section: "Informes de Gestión",
    aliases: [
      "partituras",
      "compra de partituras",
      "pedidos de compra",
      "presupuesto partituras",
    ],
  },
  {
    slug: "constancias",
    id: "mgmt-constancias",
    label: "Gestión: Constancias",
    section: "Informes de Gestión",
    aliases: [
      "constancia",
      "solicitudes de constancia",
      "certificados de gira",
    ],
  },
  {
    slug: "plantillas_mails",
    id: "mgmt-plantillas-mails",
    label: "Gestión: Plantillas de mails",
    section: "Informes de Gestión",
    aliases: [
      "mails",
      "plantillas de correo",
      "textos de mails",
      "convocatoria mail",
    ],
  },
  {
    slug: "modelos_logistica",
    id: "mgmt-modelos-logistica",
    label: "Gestión: Modelos logística",
    section: "Informes de Gestión",
    aliases: [
      "modelos de reglas",
      "reglas base",
      "normas logística",
      "check-in modelo",
      "comidas modelo",
    ],
  },
  {
    slug: "combustible",
    id: "mgmt-combustible",
    label: "Gestión: Combustible de ruta",
    section: "Informes de Gestión",
    aliases: [
      "nafta",
      "gasoil",
      "gnc",
      "kilometros",
      "ruta0",
      "consumo",
    ],
  },
  {
    id: "mgmt-horas",
    label: "Horas",
    section: "Informes de Gestión",
    href: "/?tab=musicos&vista=horas",
    aliases: [
      "gestión de horas",
      "administración de horas",
      "nómina de horas",
    ],
  },
];

export function managementPalettePath(slug) {
  return slug ? `/management/${slug}` : "/management";
}

/** Destino de un comando. `href` abre otra pantalla; si no, la ruta del informe. */
export function managementPaletteDestination(entry) {
  return entry?.href || managementPalettePath(entry?.slug);
}
