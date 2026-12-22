import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

const LAST_MODIFIED = "2026-12-22";

const HOME_ALTERNATES = {
  languages: {
    es: SITE_URL,
    en: `${SITE_URL}/en`,
    "x-default": SITE_URL,
  },
};

const DEMO_ALTERNATES = {
  languages: {
    es: `${SITE_URL}/demo`,
    en: `${SITE_URL}/en/demo`,
    "x-default": `${SITE_URL}/demo`,
  },
};

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 1.0,
      alternates: HOME_ALTERNATES,
    },
    {
      url: `${SITE_URL}/en`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: HOME_ALTERNATES,
    },
    {
      url: `${SITE_URL}/demo`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: DEMO_ALTERNATES,
    },
    {
      url: `${SITE_URL}/en/demo`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: DEMO_ALTERNATES,
    },
  ];
}
