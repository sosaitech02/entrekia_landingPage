import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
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

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  const [locale, rawMessages] = await Promise.all([getLocale(), getMessages()]);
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
      <div className="flex min-h-screen flex-col bg-surface text-midnight-ink">
        <StructuredData />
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
