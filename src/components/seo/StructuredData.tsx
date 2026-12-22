import { getTranslations } from "next-intl/server";
import { FAQ_IDS } from "@/data/faq";
import type { AppLocale } from "@/i18n/routing";
import { CONTACT_INFO, SITE_URL } from "@/lib/constants";

const FEATURE_KEYS = [
  "f1",
  "f2",
  "f3",
  "f4",
  "f5",
  "f6",
  "f7",
  "f8",
  "f9",
] as const;

export interface StructuredDataProps {
  locale: AppLocale;
}

export async function StructuredData({ locale }: StructuredDataProps) {
  const [tSchema, tFaq] = await Promise.all([
    getTranslations({ locale, namespace: "StructuredData" }),
    getTranslations({ locale, namespace: "Faq" }),
  ]);

  const localizedUrl = locale === "es" ? SITE_URL : `${SITE_URL}/en`;
  const localizedIdBase = locale === "es" ? `${SITE_URL}/` : `${SITE_URL}/en/`;

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "ENTREKIA",
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/icon.svg`,
        },
        email: CONTACT_INFO.email,
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "sales",
            telephone: "+505-8427-2759",
            email: CONTACT_INFO.email,
            availableLanguage: ["es", "en"],
          },
        ],
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${localizedIdBase}#software`,
        name: "ENTREKIA",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        inLanguage: locale,
        url: localizedUrl,
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
        description: tSchema("description"),
        featureList: FEATURE_KEYS.map((key) => tSchema(`features.${key}`)),
      },
      {
        "@type": "FAQPage",
        "@id": `${localizedIdBase}#faq`,
        inLanguage: locale,
        mainEntity: FAQ_IDS.map((id) => ({
          "@type": "Question",
          name: tFaq(`items.${id}.question`),
          acceptedAnswer: {
            "@type": "Answer",
            text: tFaq(`items.${id}.answer`),
          },
        })),
      },
    ],
  };

  const jsonLd = JSON.stringify(graph).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLd }}
    />
  );
}
