import Image from "next/image";
import { Check, CheckCheck, MessageCircle, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";
import { SmoothAnchorLink } from "@/components/ui/SmoothAnchorLink";
import { WHATSAPP_DIAGNOSIS_URL } from "@/lib/constants";

const HERO_BENEFITS = [
  "Notificaciones automáticas por WhatsApp en cada cambio de estado",
  "Portal de rastreo propio para que tus clientes consulten sin saturar tu chat",
  "Manifiestos automáticos, control de bodegas, retiros y entregas a domicilio",
  "Migración guiada desde tus hojas actuales de Excel sin frenar tu operación",
] as const;

export function HeroSection() {
  return (
    <section className="w-full bg-surface">
      <div className="mx-auto max-w-[1360px] px-5 pb-10 pt-6 sm:px-8 lg:px-16 lg:pb-12 lg:pt-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[52fr_48fr] xl:gap-14">
          {/* Columna Izquierda (52%) */}
          <div className="flex flex-col items-start gap-4 lg:gap-4">
            {/* Pill Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span
                role="status"
                className="inline-flex items-center rounded-full bg-ice-surface px-3.5 py-1.5 font-sans text-[12.5px] font-semibold leading-tight text-brand-blue"
              >
                Diseñado para couriers EE. UU. ↔ LATAM
              </span>

              <span
                role="status"
                className="inline-flex items-center gap-1.5 rounded-full bg-cream-surface px-3.5 py-1.5 font-sans text-[12.5px] font-semibold leading-tight text-brand-orange"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Programa de Empresas Fundadoras</span>
              </span>
            </div>

            {/* Titular H1 */}
            <h1 className="font-display text-[34px] font-extrabold leading-[1.08] tracking-[-0.02em] text-midnight-ink text-balance sm:text-[40px] lg:text-[46px] xl:text-[52px]">
              La Plataforma Todo en Uno para{" "}
              <span className="text-gradient-entrekia">
                Empresas de Paquetería y Entregas
              </span>
            </h1>

            {/* Subtítulo */}
            <p className="max-w-[58ch] font-sans text-[15px] leading-[1.55] text-slate-muted text-pretty sm:text-[15.5px]">
              Deja atrás las hojas de Excel y las respuestas manuales en WhatsApp.
              Con ENTREKIA registras paquetes en segundos, generas manifiestos en un
              clic, controlas incidencias y mantienes a cada cliente informado 24/7
              hasta la entrega final.
            </p>

            {/* Lista de 4 Beneficios */}
            <ul
              className="flex w-full flex-col gap-2.5"
              aria-label="Beneficios clave de ENTREKIA"
            >
              {HERO_BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white"
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                  </span>
                  <span className="font-sans text-[14.5px] leading-[1.45] text-slate-body">
                    {benefit}
                  </span>
                </li>
              ))}
            </ul>

            {/* Fila de 2 Botones CTA */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <SmoothAnchorLink
                href="/#demo"
                className={buttonVariants({
                  variant: "primary",
                  size: "lg",
                  className: "px-7 shadow-cta-lg",
                })}
              >
                Ver Demo Interactiva →
              </SmoothAnchorLink>

              <a
                href={WHATSAPP_DIAGNOSIS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({
                  variant: "secondary",
                  size: "lg",
                  className: "px-7",
                })}
              >
                Solicitar Diagnóstico
              </a>
            </div>
          </div>

          {/* Columna Derecha (48%) */}
          <div className="relative py-4 sm:py-6 lg:py-4">
            {/* Tarjeta Visual Principal */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-outline bg-surface-subtle shadow-hero-media">
              <Image
                src="/images/hero-warehouse.webp"
                alt="Operación moderna y ordenada en sucursal de paquetería ENTREKIA"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-midnight-ink/10 via-transparent to-transparent"
              />
            </div>

            {/* Micro-tarjeta 1 (Arriba-Izquierda): Estado de Paquete */}
            <article className="relative z-10 mt-4 rounded-xl border border-outline bg-surface p-4 shadow-[0_18px_40px_-12px_rgba(17,26,43,0.16)] sm:absolute sm:-left-4 sm:-top-1 sm:mt-0 sm:max-w-[300px] lg:-left-6">
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="font-mono text-[13px] font-semibold text-midnight-ink tabular-nums">
                  ETK-4082 · 3.2 lb
                </span>
                <span
                  aria-hidden="true"
                  className="inline-block h-2 w-2 rounded-full bg-brand-cyan"
                />
              </div>
              <span
                role="status"
                className="inline-flex items-center gap-1.5 rounded-full bg-mint-surface px-3 py-1 font-sans text-[12.5px] font-semibold text-mint-ink"
              >
                Listo para entrega · Sucursal Managua
              </span>
            </article>

            {/* Micro-tarjeta 2 (Abajo-Derecha): Burbuja WhatsApp Automático */}
            <article className="relative z-10 mt-3 rounded-xl border border-outline bg-surface p-4 shadow-[0_20px_44px_-12px_rgba(17,26,43,0.2)] sm:absolute sm:-bottom-3 sm:-right-3 sm:mt-0 sm:max-w-[340px] lg:-right-5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-mint-surface text-mint-ink"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                  </span>
                  <span className="font-sans text-[13px] font-semibold text-midnight-ink">
                    WhatsApp Automático
                  </span>
                </div>
                <span className="font-mono text-[12px] font-medium text-slate-subtle">
                  Ahora
                </span>
              </div>
              <p className="mb-1.5 font-sans text-[14px] leading-[1.45] text-slate-body">
                Hola Carlos, tu paquete{" "}
                <strong className="font-mono text-[12.5px] font-semibold text-midnight-ink">
                  #ETK-4082
                </strong>{" "}
                ya está listo para retiro o entrega. Total:{" "}
                <strong className="font-semibold text-midnight-ink tabular-nums">
                  $14.40
                </strong>
              </p>
              <div className="flex items-center justify-end gap-1">
                <span className="font-mono text-[11.5px] text-slate-subtle">
                  10:42 a. m.
                </span>
                <CheckCheck
                  className="h-4 w-4 text-brand-cyan"
                  aria-label="Leído"
                />
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
