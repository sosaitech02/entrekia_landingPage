import type { Metadata } from "next";
import type { AppLocale } from "@/i18n/routing";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const;

export function getOgImageUrl(locale: AppLocale): string {
  return `/og/${locale}`;
}

export function buildOgImageDescriptor(locale: AppLocale, alt: string) {
  return {
    url: getOgImageUrl(locale),
    width: OG_IMAGE_SIZE.width,
    height: OG_IMAGE_SIZE.height,
    alt,
    type: "image/png",
  };
}

export function buildSharedOpenGraph({
  locale,
  ogLocale,
  title,
  description,
  imageAlt,
  url,
}: {
  locale: AppLocale;
  ogLocale: string;
  title: string;
  description: string;
  imageAlt: string;
  url?: string;
}): NonNullable<Metadata["openGraph"]> {
  return {
    type: "website",
    siteName: "ENTREKIA",
    locale: ogLocale,
    alternateLocale: locale === "es" ? ["en_US"] : ["es_NI"],
    ...(url ? { url } : {}),
    title,
    description,
    images: [buildOgImageDescriptor(locale, imageAlt)],
  };
}

export function buildSharedTwitter({
  locale,
  title,
  description,
  imageAlt,
}: {
  locale: AppLocale;
  title: string;
  description: string;
  imageAlt: string;
}): NonNullable<Metadata["twitter"]> {
  return {
    card: "summary_large_image",
    title,
    description,
    images: [buildOgImageDescriptor(locale, imageAlt)],
  };
}
