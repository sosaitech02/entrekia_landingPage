export type PlatformCategoryId = "operacion" | "clientes" | "control";

export type PlatformModuleMessageKey =
  | "paqueteriaPrealertas"
  | "manifiestosAutomaticos"
  | "controlIncidencias"
  | "escaneoQrRoles"
  | "alertasWhatsapp"
  | "portalRastreo"
  | "retiroDelivery"
  | "comprasSaldos"
  | "reportesTiempoReal"
  | "migracionExcel"
  | "asistenteIaOcr"
  | "programaPiloto";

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
  messageKey: PlatformModuleMessageKey;
  href: string;
  icon: PlatformIconName;
  highlightFeature?: string;
  isRoadmap?: boolean;
}

export interface PlatformCategory {
  id: PlatformCategoryId;
  items: readonly PlatformModuleItem[];
}

export const PLATFORM_CATEGORIES: readonly PlatformCategory[] = [
  {
    id: "operacion",
    items: [
      {
        id: "paqueteria-prealertas",
        messageKey: "paqueteriaPrealertas",
        href: "/demo?tab=recepcion",
        icon: "package",
      },
      {
        id: "manifiestos-automaticos",
        messageKey: "manifiestosAutomaticos",
        href: "/demo?tab=manifiesto",
        icon: "clipboard",
      },
      {
        id: "control-incidencias",
        messageKey: "controlIncidencias",
        href: "/demo?tab=incidencias",
        icon: "shield-alert",
      },
      {
        id: "escaneo-qr-roles",
        messageKey: "escaneoQrRoles",
        href: "/#funcionalidades",
        icon: "qr-code",
        highlightFeature: "escaneo",
      },
    ],
  },
  {
    id: "clientes",
    items: [
      {
        id: "alertas-whatsapp",
        messageKey: "alertasWhatsapp",
        href: "/demo?tab=whatsapp",
        icon: "message-circle",
      },
      {
        id: "portal-rastreo",
        messageKey: "portalRastreo",
        href: "/track/ETK-4082",
        icon: "map-pin",
      },
      {
        id: "retiro-delivery",
        messageKey: "retiroDelivery",
        href: "/#funcionalidades",
        icon: "truck",
        highlightFeature: "retiro",
      },
      {
        id: "compras-saldos",
        messageKey: "comprasSaldos",
        href: "/#funcionalidades",
        icon: "wallet",
        highlightFeature: "compras",
      },
    ],
  },
  {
    id: "control",
    items: [
      {
        id: "reportes-tiempo-real",
        messageKey: "reportesTiempoReal",
        href: "/#funcionalidades",
        icon: "bar-chart",
        highlightFeature: "reportes",
      },
      {
        id: "migracion-excel",
        messageKey: "migracionExcel",
        href: "/#empresas-piloto",
        icon: "upload",
      },
      {
        id: "asistente-ia-ocr",
        messageKey: "asistenteIaOcr",
        href: "/#funcionalidades",
        icon: "sparkles",
        highlightFeature: "ia-ocr",
        isRoadmap: true,
      },
      {
        id: "programa-piloto",
        messageKey: "programaPiloto",
        href: "/#empresas-piloto",
        icon: "shield-check",
      },
    ],
  },
] as const;
