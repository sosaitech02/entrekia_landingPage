import Link from "next/link";
import { EntrekiaLogo } from "@/components/brand/EntrekiaLogo";
import { buttonVariants } from "@/components/ui/Button";
import { CONTACT_INFO, WHATSAPP_DEMO_URL } from "@/lib/constants";
import { FaqAccordion, type FaqItem } from "./FaqAccordion";

const FOOTER_LINKS = [
  { label: "Cómo funciona", href: "/#como-funciona" },
  { label: "Funcionalidades", href: "/#funcionalidades" },
  { label: "Calculadora", href: "/#calculadora" },
  { label: "Demo", href: "/#demo" },
  { label: "Rastreo", href: "/track/ETK-4082" },
  { label: "Acceso", href: "/dashboard" },
] as const;

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "equipo-pequeno",
    question: "¿Sirve si somos un equipo pequeño de una sola oficina?",
    answer:
      "Sí. ENTREKIA está diseñado para que equipos reducidos automaticen manifiestos, entregas y avisos de WhatsApp desde el primer día, liberando horas diarias de trabajo manual. Cuando abras nuevas sucursales, el sistema escala contigo sin cambiar de plataforma.",
  },
  {
    id: "migracion-excel",
    question: "¿Qué pasa con los datos que hoy tengo en Excel o Google Sheets?",
    answer:
      "Nuestro equipo realiza la migración guiada de tu directorio de clientes, casilleros y tarifas actuales sin frenar tus despachos de la semana.",
  },
  {
    id: "curva-aprendizaje",
    question:
      "¿Es difícil de aprender para el personal de bodega y atención al cliente?",
    answer:
      "No. La interfaz está pensada para flujos diarios reales en PC o celular, con escaneo rápido y botones claros en español para que el equipo la domine en pocos días.",
  },
  {
    id: "empresas-fundadoras",
    question: "¿Cómo funciona el Programa de Empresas Fundadoras (Piloto)?",
    answer:
      "Acompañamos de cerca a las agencias piloto en la configuración de su portal, reglas de notificación y manifiestos para adaptar la operación a su corredor específico.",
  },
  {
    id: "cotizacion",
    question: "¿Cómo se cotiza la plataforma para mi agencia?",
    answer:
      "La cotización se ajusta según tu volumen mensual de paquetes y cantidad de sucursales. En la demostración de 15 minutos revisamos tu operación y te entregamos una propuesta clara.",
  },
];

export function FaqAndFooter() {
  return (
    <>
      {/* SECCIÓN B — PREGUNTAS FRECUENTES */}
      <section
        id="preguntas"
        className="w-full scroll-mt-20 bg-surface py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[780px] px-5 sm:px-6">
          <h2 className="mb-10 text-center font-display text-[28px] font-extrabold leading-[1.15] tracking-[-0.02em] text-midnight-ink lg:text-[36px]">
            Preguntas Frecuentes
          </h2>

          <FaqAccordion items={FAQ_ITEMS} />
        </div>
      </section>

      {/* SECCIÓN C — CTA FINAL + FOOTER (Degradado #08294B -> #033B6C) */}
      <footer className="w-full bg-gradient-to-r from-brand-navy to-brand-navy-deep pb-10 pt-16 text-white lg:pt-20">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          {/* Bloque CTA Centrado */}
          <div className="flex flex-col items-center gap-4 pb-14 text-center">
            <h2 className="max-w-[700px] font-display text-[28px] font-extrabold leading-[1.15] tracking-[-0.02em] text-white text-balance lg:text-[36px]">
              Controla cada paquete hasta la entrega desde mañana.
            </h2>
            <p className="max-w-[580px] font-sans text-[16px] leading-[1.6] text-outline-strong">
              Agenda una demostración personalizada de 15 minutos con datos similares
              a tu agencia.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <a
                href={WHATSAPP_DEMO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({
                  variant: "primary",
                  size: "lg",
                  className: "px-7 shadow-cta-lg",
                })}
              >
                Solicitar Demostración por WhatsApp →
              </a>

              <Link
                href="/demo"
                className={buttonVariants({
                  variant: "dark-outline",
                  size: "lg",
                  className: "bg-white/10 px-7 border-white/35 hover:bg-white/15",
                })}
              >
                Probar Demo Interactiva
              </Link>
            </div>
          </div>

          {/* Footer Minimalista */}
          <div className="flex flex-col items-center justify-between gap-6 border-t border-white/15 pt-8 lg:flex-row">
            <Link
              href="/"
              aria-label="ENTREKIA Inicio"
              className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-amber"
            >
              <EntrekiaLogo variant="dark" size="sm" showWordmark />
            </Link>

            <nav
              aria-label="Navegación de pie de página"
              className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 lg:flex-nowrap"
            >
              {FOOTER_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="whitespace-nowrap font-sans text-[13px] font-semibold text-dark-slate-text transition-colors duration-150 hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="whitespace-nowrap text-center font-mono text-[12px] text-dark-slate-text lg:text-right">
              <span>{CONTACT_INFO.name}</span>
              {" · "}
              <a
                href={CONTACT_INFO.phoneHref}
                className="transition-colors hover:text-white"
              >
                {CONTACT_INFO.phoneDisplay}
              </a>
              {" · "}
              <a
                href={CONTACT_INFO.emailHref}
                className="transition-colors hover:text-white"
              >
                {CONTACT_INFO.email}
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
