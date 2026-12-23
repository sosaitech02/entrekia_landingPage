import { Suspense } from "react";
import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { DemoTabsFromQuery } from "@/components/app/DemoTabsFromQuery";
import { EntrekiaLogo } from "@/components/brand/EntrekiaLogo";
import { InteractiveDemo } from "@/components/landing/InteractiveDemo";
import { buttonVariants } from "@/components/ui/Button";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { SmoothAnchorLink } from "@/components/ui/SmoothAnchorLink";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { pickMessages, type AppMessages } from "@/i18n/messages";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { CONTACT_INFO } from "@/lib/constants";
import { buildSharedOpenGraph, buildSharedTwitter } from "@/lib/seo";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/demo">): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "Metadata" });
  const canonicalPath = locale === "es" ? "/demo" : "/en/demo";
  const title = t("routes.demo.title");
  const description = t("routes.demo.description");
  const fullTitle = `${title} | ENTREKIA`;
  const imageAlt = t("ogImageAlt");

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
      languages: {
        es: "/demo",
        en: "/en/demo",
        "x-default": "/demo",
      },
    },
    openGraph: buildSharedOpenGraph({
      locale,
      ogLocale: t("ogLocale"),
      url: canonicalPath,
      title: fullTitle,
      description,
      imageAlt,
    }),
    twitter: buildSharedTwitter({
      locale,
      title: fullTitle,
      description,
      imageAlt,
    }),
  };
}

export default async function DemoPage() {
  const [locale, rawMessages, tDemo, tCommon] = await Promise.all([
    getLocale(),
    getMessages(),
    getTranslations("Demo"),
    getTranslations("Common"),
  ]);
  const demoMessages = pickMessages(rawMessages as AppMessages, [
    "Common",
    "Demo",
  ]);
  const whatsappDemoUrl = buildWhatsAppUrl(tCommon("whatsapp.demoMessage"));

  return (
    <div className="flex min-h-screen flex-col bg-surface-canvas text-midnight-ink">
      <header className="sticky top-0 z-50 w-full border-b border-outline bg-surface-canvas/92 backdrop-blur-md">
        <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <SmoothAnchorLink
              href="/"
              ariaLabel={tCommon("homeAriaLabel")}
              className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue focus-visible:ring-offset-2"
            >
              <EntrekiaLogo variant="auto" size="md" showWordmark />
            </SmoothAnchorLink>
            <span className="hidden rounded-full bg-ice-surface px-3 py-1 font-mono text-[11.5px] font-semibold text-accent-blue sm:inline-flex">
              {tDemo("page.headerBadge")}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className={buttonVariants({
                variant: "ghost",
                size: "sm",
                className: "hidden md:inline-flex",
              })}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {tDemo("page.backLanding")}
            </Link>
            <Link
              href="/track/ETK-4082"
              prefetch={false}
              className={buttonVariants({
                variant: "secondary",
                size: "sm",
                className: "hidden sm:inline-flex",
              })}
            >
              {tDemo("page.trackingPortal")}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <div className="flex items-center gap-2">
              <LocaleSwitcher size="sm" />
              <ThemeToggle size="sm" />
            </div>
            <a
              href={whatsappDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({
                variant: "primary",
                size: "sm",
                className: "hidden whitespace-nowrap sm:inline-flex",
              })}
            >
              {tDemo("page.scheduleDemo")}
            </a>
          </div>
        </div>
      </header>

      <main data-locale-content="" className="flex-1">
        <div className="mx-auto max-w-[1240px] px-5 pt-7 sm:px-8 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-sans text-[12px] font-bold uppercase tracking-[0.08em] text-accent-blue">
                {tDemo("page.eyebrow")}
              </span>
              <h1 className="mt-1 font-display text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-midnight-ink sm:text-[32px]">
                {tDemo("page.title")}
              </h1>
              <p className="mt-1 font-sans text-[14.5px] text-slate-muted">
                {tDemo("page.subtitle")}
              </p>
            </div>
          </div>
        </div>

        <NextIntlClientProvider locale={locale} messages={demoMessages}>
          <Suspense fallback={<InteractiveDemo standalone />}>
            <DemoTabsFromQuery />
          </Suspense>
        </NextIntlClientProvider>
      </main>

      <footer className="border-t border-outline bg-surface py-5">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 px-5 text-[12.5px] text-slate-subtle sm:px-8 lg:px-10">
          <span>{tDemo("page.footerNote")}</span>
          <span className="font-mono">
            {CONTACT_INFO.name} · {CONTACT_INFO.phoneDisplay} ·{" "}
            {CONTACT_INFO.email}
          </span>
        </div>
      </footer>
    </div>
  );
}
