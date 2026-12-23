import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { DarkConnectedSection } from "@/components/landing/DarkConnectedSection";
import { FaqAndFooter } from "@/components/landing/FaqAndFooter";
import { FeatureGridSection } from "@/components/landing/FeatureGridSection";
import { HeroSection } from "@/components/landing/HeroSection";
import {
  LazyInteractiveDemo,
  LazyScrollytellingCanvas,
  LazyTimeCalculator,
} from "@/components/landing/LazyBelowFold";
import { Navbar } from "@/components/landing/Navbar";
import { SmoothScrollProvider } from "@/components/landing/SmoothScrollProvider";
import { StructuredData } from "@/components/seo/StructuredData";
import { pickMessages, type AppMessages } from "@/i18n/messages";
import { routing, type AppLocale } from "@/i18n/routing";
import { buildSharedOpenGraph, buildSharedTwitter } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "Metadata" });
  const canonicalPath = locale === "es" ? "/" : "/en";
  const imageAlt = t("ogImageAlt");

  return {
    title: {
      absolute: t("defaultTitle"),
    },
    description: t("description"),
    alternates: {
      canonical: canonicalPath,
      languages: {
        es: "/",
        en: "/en",
        "x-default": "/",
      },
    },
    openGraph: buildSharedOpenGraph({
      locale,
      ogLocale: t("ogLocale"),
      url: canonicalPath,
      title: t("ogTitle"),
      description: t("ogDescription"),
      imageAlt,
    }),
    twitter: buildSharedTwitter({
      locale,
      title: t("twitterTitle"),
      description: t("twitterDescription"),
      imageAlt,
    }),
  };
}

export default async function HomePage() {
  const [locale, rawMessages] = await Promise.all([getLocale(), getMessages()]);
  const appLocale = locale as AppLocale;
  const messages = rawMessages as AppMessages;

  const navMessages = pickMessages(messages, ["Common", "Nav"]);
  const belowFoldMessages = pickMessages(messages, [
    "Common",
    "Scrollytelling",
    "Calculator",
    "Demo",
  ]);

  return (
    <SmoothScrollProvider>
      <div className="flex min-h-screen flex-col bg-surface-canvas text-midnight-ink">
        <StructuredData locale={appLocale} />
        <NextIntlClientProvider locale={locale} messages={navMessages}>
          <Navbar showScrollProgress />
        </NextIntlClientProvider>
        <main data-locale-content="" className="flex-1">
          <HeroSection />
          <NextIntlClientProvider locale={locale} messages={belowFoldMessages}>
            <LazyScrollytellingCanvas />
            <FeatureGridSection />
            <LazyTimeCalculator />
            <DarkConnectedSection />
            <LazyInteractiveDemo />
          </NextIntlClientProvider>
        </main>
        <FaqAndFooter />
      </div>
    </SmoothScrollProvider>
  );
}
