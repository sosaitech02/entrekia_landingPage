export type PlatformCategoryId = "operacion" | "clientes" | "control";

export type PlatformIconName =
  | "package"
  | "clipboard"
  | "shield-alert"
  | "shield-check"
  | "qr-code"
  | "message-circle"
  | "map-pin"
  | "truck"
  | "wallet"
  | "bar-chart"
  | "upload"
  | "sparkles";

export interface PlatformModuleItem {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: PlatformIconName;
  badge?: string;
  highlightFeature?: string;
}

export interface PlatformCategory {
  id: PlatformCategoryId;
  label: string;
  subtitle: string;
  items: PlatformModuleItem[];
}

export const PLATFORM_CATEGORIES: readonly PlatformCategory[] = [
  {
    id: "operacion",
    label: "Operación y Bodega",
    subtitle: "Control desde recepción en EE. UU. hasta despacho",
    items: [
      {
        id: "paqueteria-prealertas",
        title: "Paquetería y Pre-alertas",
        description: "Registro ágil con peso, casillero e historial completo.",
        href: "/demo?tab=recepcion",
        icon: "package",
      },
      {
        id: "manifiestos-automaticos",
        title: "Manifiestos Automáticos",
        description: "Consolida lotes aéreos o marítimos y exporta en 1 clic.",
        href: "/demo?tab=manifiesto",
        icon: "clipboard",
      },
      {
        id: "control-incidencias",
        title: "Control de Incidencias",
        description: "Aísla reclamos y cierres trazables sin frenar tu lote.",
        href: "/demo?tab=incidencias",
        icon: "shield-alert",
      },
      {
        id: "escaneo-qr-roles",
        title: "Escaneo QR y Roles",
        description: "Recepción en PC o móvil con permisos por sucursal.",
        href: "/#funcionalidades",
        icon: "qr-code",
        highlightFeature: "escaneo",
      },
    ],
  },
  {
    id: "clientes",
    label: "Clientes y WhatsApp",
    subtitle: "Comunicación proactiva y autoservicio 24/7",
    items: [
      {
        id: "alertas-whatsapp",
        title: "Alertas por WhatsApp",
        description: "Avisos automáticos en cada cambio clave de estado.",
        href: "/demo?tab=whatsapp",
        icon: "message-circle",
      },
      {
        id: "portal-rastreo",
        title: "Portal de Rastreo Propio",
        description: "Consulta pública 24/7 sin saturar tu chat operativo.",
        href: "/track/ETK-4082",
        icon: "map-pin",
      },
      {
        id: "retiro-delivery",
        title: "Retiro y Delivery",
        description: "Coordina entregas en oficina y rutas a domicilio.",
        href: "/#funcionalidades",
        icon: "truck",
        highlightFeature: "retiro",
      },
      {
        id: "compras-saldos",
        title: "Compras por Encargo y Saldos",
        description: "Cotizaciones, anticipos y control de cobros por libra.",
        href: "/#funcionalidades",
        icon: "wallet",
        highlightFeature: "compras",
      },
    ],
  },
  {
    id: "control",
    label: "Control y Evolución",
    subtitle: "Visibilidad ejecutiva y transición acompañada",
    items: [
      {
        id: "reportes-tiempo-real",
        title: "Reportes en Tiempo Real",
        description: "Paquetes por estado, entregas e ingresos sin Excel.",
        href: "/#funcionalidades",
        icon: "bar-chart",
        highlightFeature: "reportes",
      },
      {
        id: "migracion-excel",
        title: "Migración desde Excel",
        description: "Importación guiada de clientes, casilleros y tarifas.",
        href: "/#empresas-piloto",
        icon: "upload",
      },
      {
        id: "asistente-ia-ocr",
        title: "Asistente IA y OCR",
        description: "Lectura inteligente de etiquetas y soporte 24/7.",
        href: "/#funcionalidades",
        icon: "sparkles",
        badge: "Hoja de ruta",
        highlightFeature: "ia-ocr",
      },
      {
        id: "programa-piloto",
        title: "Programa Empresas Piloto",
        description: "Acompañamiento directo en la puesta en marcha de tu agencia.",
        href: "/#empresas-piloto",
        icon: "shield-check",
      },
    ],
  },
] as const;
