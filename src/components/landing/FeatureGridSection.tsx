import {
  BarChart3,
  Building2,
  ClipboardList,
  CreditCard,
  MessageCircle,
  Package,
  QrCode,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { FeatureHighlightListener } from "./FeatureHighlightListener";

interface FeatureItem {
  id: string;
  slug?: string;
  title: string;
  description: string;
  icon: LucideIcon;
  featured?: boolean;
  badge?: string;
}

const FEATURES: FeatureItem[] = [
  {
    id: "card-feature-1",
    title: "Gestión de Paquetes y Pre-alertas",
    description:
      "Registra cada envío con tracking, casillero, peso, foto y línea de tiempo completa desde origen hasta la entrega.",
    icon: Package,
  },
  {
    id: "card-feature-2",
    title: "Portales de Cliente y Admin",
    description:
      "Portal de autoservicio con tu marca para que tus clientes rastreen sus envíos sin escribirte, sincronizado con tu panel operativo.",
    icon: Users,
    featured: true,
  },
  {
    id: "card-feature-3",
    title: "Notificaciones por WhatsApp",
    description:
      "Avisos automáticos ante cada cambio de estado clave (recibido en bodega, en tránsito, disponible para retiro, en ruta y entregado).",
    icon: MessageCircle,
  },
  {
    id: "card-feature-4",
    title: "Manifiestos Automáticos",
    description:
      "Agrupa paquetes por lote o embarque aéreo/marítimo, valida duplicados, suma pesos y exporta el manifiesto en PDF o Excel en un clic.",
    icon: ClipboardList,
  },
  {
    id: "card-feature-5",
    title: "Control de Incidencias",
    description:
      "Espacio dedicado para paquetes sin identificar, retrasos, direcciones incorrectas o entregas equivocadas, con evidencia fotográfica y cierre trazable.",
    icon: ShieldAlert,
  },
  {
    id: "card-feature-6",
    slug: "escaneo",
    title: "Escaneo y Códigos QR/Barras",
    description:
      "Recepción ágil desde computadora o celular escaneando etiquetas y vinculando automáticamente el casillero del cliente.",
    icon: QrCode,
  },
  {
    id: "card-feature-7",
    title: "Multisucursal, Bodegas y Roles",
    description:
      "Opera desde una sola oficina hasta varias bodegas en EE. UU. y sucursales con permisos por rol y auditoría por usuario.",
    icon: Building2,
  },
  {
    id: "card-feature-8",
    slug: "retiro",
    title: "Retiro en Oficina y Delivery",
    description:
      "Gestiona retiros en sucursal o coordina entregas a domicilio con asignación de repartidor, intentos y prueba fotográfica.",
    icon: Truck,
  },
  {
    id: "card-feature-9",
    slug: "compras",
    title: "Compras por Encargo",
    description:
      "Control ordenado de cotizaciones, anticipos, compras realizadas y enlace directo con el paquete al llegar a bodega.",
    icon: ShoppingBag,
  },
  {
    id: "card-feature-10",
    title: "Tarifas, Pagos y Saldos",
    description:
      "Calcula cobros por libra o modalidad, registra transferencias, Zelle o efectivo y consulta el estado de cuenta de cada cliente.",
    icon: CreditCard,
  },
  {
    id: "card-feature-11",
    slug: "reportes",
    title: "Reportes y Métricas en Tiempo Real",
    description:
      "Visualiza paquetes recibidos, en tránsito, listos para entrega, incidencias abiertas e ingresos vs. gastos sin armar hojas manuales.",
    icon: BarChart3,
  },
  {
    id: "card-feature-12",
    slug: "ia-ocr",
    title: "Asistente IA y Escaneo OCR",
    description:
      "Próxima evolución: respuestas conversacionales 24/7 para tarifas y horarios, más lectura inteligente de etiquetas con cámara.",
    icon: Sparkles,
    badge: "Hoja de ruta",
  },
];

export function FeatureGridSection() {
  return (
    <section
      id="funcionalidades"
      className="w-full scroll-mt-20 bg-surface py-16 lg:py-20"
    >
      <FeatureHighlightListener />
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-16">
        <SectionHeader
          eyebrow="CATÁLOGO DE FUNCIONALIDADES"
          title="Todo lo que Necesitas de la Bodega a la Entrega"
          subtitle="Desde la recepción del paquete hasta la confirmación con el cliente. Una plataforma fácil de aprender para tu equipo, sin módulos escondidos ni procesos complicados."
          className="mb-12"
        />

        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.id}
                data-feature-slug={feature.slug}
                className={cn(
                  "flex h-full flex-col gap-4 rounded-xl bg-surface p-6 transition-all duration-300 ease-out",
                  feature.featured
                    ? "border border-outline-strong shadow-card"
                    : "border border-outline hover:border-outline-strong hover:shadow-card"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    aria-hidden="true"
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                      feature.featured
                        ? "bg-brand-blue-hover text-white"
                        : "bg-ice-surface text-brand-blue"
                    )}
                  >
                    <Icon className="h-5 w-5 stroke-[1.75]" />
                  </div>

                  {feature.badge && (
                    <span className="inline-flex items-center rounded-full bg-surface-muted px-2.5 py-1 font-sans text-[12.5px] font-semibold leading-none text-slate-muted">
                      {feature.badge}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <h3 className="font-display text-[16px] font-bold leading-[1.3] tracking-[-0.01em] text-midnight-ink">
                    {feature.title}
                  </h3>
                  <p className="font-sans text-[13.5px] leading-[1.55] text-slate-muted">
                    {feature.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
