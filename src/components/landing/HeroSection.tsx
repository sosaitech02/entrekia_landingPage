import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Check, CheckCheck, MessageCircle, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";
import { SmoothAnchorLink } from "@/components/ui/SmoothAnchorLink";
import type { AppLocale } from "@/i18n/routing";
import { formatUsd, formatWeightLbs } from "@/lib/formatters";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const BENEFIT_KEYS = ["b1", "b2", "b3", "b4"] as const;

export async function HeroSection() {
  const [locale, tHero, tCommon] = await Promise.all([
    getLocale(),
    getTranslations("Hero"),
    getTranslations("Common"),
  ]);
  const appLocale = locale as AppLocale;
  const whatsappDiagnosisUrl = buildWhatsAppUrl(
    tCommon("whatsapp.diagnosisMessage")
  );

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
                {tHero("badgeCorridor")}
              </span>

              <span
                role="status"
                className="inline-flex items-center gap-1.5 rounded-full bg-cream-surface px-3.5 py-1.5 font-sans text-[12.5px] font-semibold leading-tight text-brand-orange"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{tHero("badgeFounders")}</span>
              </span>
            </div>

            {/* Titular H1 */}
            <h1 className="font-display text-[34px] font-extrabold leading-[1.08] tracking-[-0.02em] text-midnight-ink text-balance sm:text-[40px] lg:text-[46px] xl:text-[52px]">
              {tHero("titlePrefix")}{" "}
              <span className="text-gradient-entrekia">
                {tHero("titleHighlight")}
              </span>
            </h1>

            {/* Subtítulo */}
            <p className="max-w-[58ch] font-sans text-[15px] leading-[1.55] text-slate-muted text-pretty sm:text-[15.5px]">
              {tHero("subtitle")}
            </p>

            {/* Lista de 4 Beneficios */}
            <ul
              className="flex w-full flex-col gap-2.5"
              aria-label={tHero("benefitsAriaLabel")}
            >
              {BENEFIT_KEYS.map((key) => (
                <li key={key} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white"
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                  </span>
                  <span className="font-sans text-[14.5px] leading-[1.45] text-slate-body">
                    {tHero(`benefits.${key}`)}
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
                {tHero("ctaPrimary")}
              </SmoothAnchorLink>

              <a
                href={whatsappDiagnosisUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({
                  variant: "secondary",
                  size: "lg",
                  className: "px-7",
                })}
              >
                {tHero("ctaSecondary")}
              </a>
            </div>
          </div>

          {/* Columna Derecha (48%) */}
          <div className="relative py-4 sm:py-6 lg:py-4">
            {/* Tarjeta Visual Principal */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-outline bg-surface-subtle shadow-hero-media">
              <Image
                src="/images/hero-warehouse.webp"
                alt={tHero("imageAlt")}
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
                  ETK-4082 · {formatWeightLbs(3.2, appLocale)}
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
                {tHero("cardStatus.badge")}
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
                    {tHero("cardWhatsapp.title")}
                  </span>
                </div>
                <span className="font-mono text-[12px] font-medium text-slate-subtle">
                  {tHero("cardWhatsapp.now")}
                </span>
              </div>
              <p className="mb-1.5 font-sans text-[14px] leading-[1.45] text-slate-body">
                {tHero("cardWhatsapp.greeting")}{" "}
                <strong className="font-mono text-[12.5px] font-semibold text-midnight-ink">
                  #ETK-4082
                </strong>{" "}
                {tHero("cardWhatsapp.bodyReady")}{" "}
                <strong className="font-semibold text-midnight-ink tabular-nums">
                  {formatUsd(14.4, appLocale)}
                </strong>
              </p>
              <div className="flex items-center justify-end gap-1">
                <span className="font-mono text-[11.5px] text-slate-subtle">
                  {tHero("cardWhatsapp.time")}
                </span>
                <CheckCheck
                  className="h-4 w-4 text-brand-cyan"
                  aria-label={tHero("cardWhatsapp.readAriaLabel")}
                />
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
