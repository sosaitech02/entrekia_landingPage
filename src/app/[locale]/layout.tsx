import { Suspense } from "react";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Manrope } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { RouteScrollReset } from "@/components/ui/RouteScrollReset";
import { RouteTransitionBar } from "@/components/ui/RouteTransitionBar";
import { pickMessages, type AppMessages } from "@/i18n/messages";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/constants";
import { buildSharedOpenGraph, buildSharedTwitter } from "@/lib/seo";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "../globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    return {
      metadataBase: new URL(SITE_URL),
    };
  }

  const t = await getTranslations({ locale, namespace: "Metadata" });
  const imageAlt = t("ogImageAlt");

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: t("defaultTitle"),
      template: t("titleTemplate"),
    },
    description: t("description"),
    keywords: [
      t("keywords.k1"),
      t("keywords.k2"),
      t("keywords.k3"),
      t("keywords.k4"),
      t("keywords.k5"),
      t("keywords.k6"),
      t("keywords.k7"),
    ],
    openGraph: buildSharedOpenGraph({
      locale,
      ogLocale: t("ogLocale"),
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
    robots: {
      index: true,
      follow: true,
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = (await getMessages()) as AppMessages;
  const clientMessages = pickMessages(messages, ["Common", "Error"]);

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${manrope.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-surface-canvas text-midnight-ink font-sans">
        <Suspense fallback={null}>
          <RouteTransitionBar />
        </Suspense>
        <NextIntlClientProvider locale={locale} messages={clientMessages}>
          <Suspense fallback={null}>
            <RouteScrollReset />
          </Suspense>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
