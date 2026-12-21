import {
  FileText,
  Globe,
  LayoutGrid,
  Link2,
  ScanLine,
  ShieldCheck,
  Upload,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { EntrekiaLogo } from "@/components/brand/EntrekiaLogo";

interface ConnectedPillar {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

const CONNECTED_PILLARS: ConnectedPillar[] = [
  {
    id: "card-ops-1",
    title: "Migración Guiada desde Excel",
    description:
      "Importamos tu directorio de clientes, casilleros y tarifas actuales sin pérdida de historial ni interrupciones.",
    icon: Upload,
  },
  {
    id: "card-ops-2",
    title: "Eventos en Tiempo Real",
    description:
      "Cada escaneo o cambio de estado registra quién lo hizo, dónde y cuándo, disparando avisos automáticos sin depender de chats.",
    icon: ScanLine,
  },
  {
    id: "card-ops-3",
    title: "Manifiestos con Cierre Histórico",
    description:
      "Consolida paquetes en embarques aéreos o marítimos con totales exactos y exportación PDF/Excel protegida contra cambios accidentales.",
    icon: FileText,
  },
  {
    id: "card-ops-4",
    title: "Compatible con tu Bodega en EE. UU.",
    description:
      "Funciona con tu bodega propia o tu consolidador actual en Miami; da acceso controlado por rol sin costos ocultos.",
    icon: Globe,
  },
  {
    id: "card-ops-5",
    title: "Puesta en Marcha Rápida",
    description:
      "Interfaz intuitiva para que tu personal de bodega y atención al cliente la domine desde los primeros días en PC o celular.",
    icon: Zap,
  },
  {
    id: "card-ops-6",
    title: "Acompañamiento Local Real",
    description:
      "Soporte humano directo en español que entiende la operación EE. UU.–Nicaragua, sin tickets eternos ni contratos forzosos.",
    icon: ShieldCheck,
  },
];

const COMPATIBILITY_CHIPS = [
  "WhatsApp Business API (Meta)",
  "Exportación PDF y Excel",
  "Lectores QR / Cámara móvil",
  "Roles y Auditoría",
  "Respaldo en la Nube",
] as const;

export function DarkConnectedSection() {
  return (
    <section
      id="empresas-piloto"
      className="w-full scroll-mt-20 bg-gradient-entrekia-navy py-16 text-white lg:py-20"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-16">
        {/* Encabezado Centrado */}
        <header className="mb-10 flex flex-col items-center gap-4 text-center">
          <span
            role="status"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 font-mono text-[12px] font-medium text-white"
          >
            <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Implementación Acompañada · Sin Fricción</span>
          </span>

          <h2 className="font-display text-[30px] font-extrabold leading-[1.16] tracking-[-0.02em] text-white text-balance lg:text-[38px]">
            De tu Bodega al{" "}
            <span className="text-brand-amber">WhatsApp de tu Cliente</span>
          </h2>

          <p className="max-w-[640px] font-sans text-[15px] leading-[1.55] text-outline-strong text-pretty">
            No necesitas cambiar tu bodega en Estados Unidos ni frenar tus despachos
            de la semana. ENTREKIA conecta tus procesos actuales en una sola
            arquitectura preparada para crecer.
          </p>
        </header>

        {/* Diagrama Central de Conexión */}
        <div
          aria-label="Conexión de tu operación actual con ENTREKIA"
          className="mx-auto mb-12 flex max-w-[420px] flex-col gap-2.5"
        >
          <div className="flex items-center justify-between">
            {/* Caja Izquierda: Tu Operación Actual */}
            <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-xl bg-surface text-brand-blue shadow-dark-card">
              <LayoutGrid className="h-7 w-7 stroke-[1.75]" aria-hidden="true" />
            </div>

            {/* Línea horizontal translúcida con punto central luminoso #F36A13 */}
            <div className="relative flex flex-1 items-center justify-center px-2">
              <div className="h-[1.5px] w-full bg-white/20" />
              <div
                aria-hidden="true"
                className="absolute h-3.5 w-3.5 rounded-full bg-brand-orange shadow-[0_0_18px_rgba(243,106,19,0.85)] ring-4 ring-brand-orange/25"
              />
            </div>

            {/* Caja Derecha: Isotipo ENTREKIA */}
            <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-xl bg-surface shadow-dark-card">
              <EntrekiaLogo variant="light" showWordmark={false} size="md" />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-mono text-[12px] font-medium text-dark-slate-text">
              Tu Operación Actual
            </span>
            <span className="font-mono text-[12px] font-medium text-white">
              ENTREKIA
            </span>
          </div>
        </div>

        {/* Grilla de 6 Tarjetas Glassmorphism #153C63 */}
        <div className="mx-auto mb-10 grid max-w-[1080px] grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CONNECTED_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.id}
                className="flex h-full flex-col gap-4 rounded-xl border border-white/15 bg-navy-glass/85 p-6 backdrop-blur-sm"
              >
                <div
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-brand-amber"
                >
                  <Icon className="h-[18px] w-[18px] stroke-[1.75]" />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-display text-[16px] font-bold leading-[1.3] tracking-[-0.01em] text-white">
                    {pillar.title}
                  </h3>
                  <p className="font-sans text-[13.5px] leading-[1.55] text-dark-slate-text">
                    {pillar.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Cierre Sutil */}
        <p className="text-center font-sans text-[15px] font-semibold text-white">
          Escala desde 1 oficina hasta múltiples sucursales sin cambiar de sistema.
        </p>

        {/* Compatibilidad Técnica Real */}
        <div
          aria-label="Compatibilidad técnica real de ENTREKIA"
          className="mt-7 flex flex-wrap items-center justify-center gap-2.5"
        >
          {COMPATIBILITY_CHIPS.map((chip) => (
            <span
              key={chip}
              className="inline-flex items-center rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 font-mono text-[11.5px] font-medium text-outline-strong backdrop-blur-xs"
            >
              {chip}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
