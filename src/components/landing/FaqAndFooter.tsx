import { getTranslations } from "next-intl/server";
import { EntrekiaLogo } from "@/components/brand/EntrekiaLogo";
import { buttonVariants } from "@/components/ui/Button";
import { SmoothAnchorLink } from "@/components/ui/SmoothAnchorLink";
import { FAQ_IDS, type FaqItem } from "@/data/faq";
import { Link } from "@/i18n/navigation";
import { CONTACT_INFO } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { FaqAccordion } from "./FaqAccordion";

interface FooterLinkSpec {
  key: "howItWorks" | "features" | "calculator" | "demo" | "tracking" | "access";
  href: string;
  prefetch?: boolean;
}

const FOOTER_LINK_SPECS: readonly FooterLinkSpec[] = [
  { key: "howItWorks", href: "/#como-funciona" },
  { key: "features", href: "/#funcionalidades" },
  { key: "calculator", href: "/#calculadora" },
  { key: "demo", href: "/#demo" },
  { key: "tracking", href: "/track/ETK-4082", prefetch: false },
  { key: "access", href: "/dashboard", prefetch: false },
];

export async function FaqAndFooter() {
  const [tFaq, tFooter, tCommon] = await Promise.all([
    getTranslations("Faq"),
    getTranslations("Footer"),
    getTranslations("Common"),
  ]);

  const faqItems: FaqItem[] = FAQ_IDS.map((id) => ({
    id,
    question: tFaq(`items.${id}.question`),
    answer: tFaq(`items.${id}.answer`),
  }));

  const whatsappDemoUrl = buildWhatsAppUrl(tCommon("whatsapp.demoMessage"));

  return (
    <>
      {/* SECCIÓN B — PREGUNTAS FRECUENTES */}
      <section
        id="preguntas"
        className="w-full scroll-mt-20 bg-surface-canvas py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[780px] px-5 sm:px-6">
          <h2 className="mb-10 text-center font-display text-[28px] font-extrabold leading-[1.15] tracking-[-0.02em] text-midnight-ink lg:text-[36px]">
            {tFaq("title")}
          </h2>

          <FaqAccordion items={faqItems} />
        </div>
      </section>

      {/* SECCIÓN C — CTA FINAL + FOOTER (Degradado #08294B -> #033B6C) */}
      <footer className="w-full bg-gradient-to-r from-brand-navy to-brand-navy-deep pb-10 pt-16 text-white dark:border-t dark:border-white/10 lg:pt-20">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          {/* Bloque CTA Centrado */}
          <div className="flex flex-col items-center gap-4 pb-14 text-center">
            <h2 className="max-w-[700px] font-display text-[28px] font-extrabold leading-[1.15] tracking-[-0.02em] text-white text-balance lg:text-[36px]">
              {tFooter("ctaTitle")}
            </h2>
            <p className="max-w-[580px] font-sans text-[16px] leading-[1.6] text-[#CBD5E1]">
              {tFooter("ctaSubtitle")}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <a
                href={whatsappDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({
                  variant: "primary",
                  size: "lg",
                  className: "px-7 shadow-cta-lg",
                })}
              >
                {tFooter("ctaWhatsapp")}
              </a>

              <Link
                href="/demo"
                className={buttonVariants({
                  variant: "dark-outline",
                  size: "lg",
                  className: "bg-white/10 px-7 border-white/35 hover:bg-white/15",
                })}
              >
                {tFooter("ctaDemo")}
              </Link>
            </div>
          </div>

          {/* Footer Minimalista */}
          <div className="flex flex-col items-center justify-between gap-6 border-t border-white/15 pt-8 xl:flex-row">
            <SmoothAnchorLink
              href="/"
              ariaLabel={tFooter("logoAriaLabel")}
              className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-amber"
            >
              <EntrekiaLogo variant="dark" size="sm" showWordmark />
            </SmoothAnchorLink>

            <nav
              aria-label={tFooter("navAriaLabel")}
              className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 xl:flex-nowrap"
            >
              {FOOTER_LINK_SPECS.map((link) => (
                <SmoothAnchorLink
                  key={link.href}
                  href={link.href}
                  prefetch={link.prefetch}
                  className="whitespace-nowrap font-sans text-[13px] font-semibold text-dark-slate-text transition-colors duration-150 hover:text-white"
                >
                  {tFooter(`links.${link.key}`)}
                </SmoothAnchorLink>
              ))}
            </nav>

            <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-center font-mono text-[12px] text-dark-slate-text xl:flex-nowrap xl:justify-end xl:whitespace-nowrap xl:text-right">
              <span>{CONTACT_INFO.name}</span>
              <span aria-hidden="true">·</span>
              <a
                href={CONTACT_INFO.phoneHref}
                className="whitespace-nowrap transition-colors hover:text-white"
              >
                {CONTACT_INFO.phoneDisplay}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={CONTACT_INFO.emailHref}
                className="whitespace-nowrap transition-colors hover:text-white"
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
