import { FAQ_ITEMS } from "@/data/faq";
import { CONTACT_INFO, SITE_URL } from "@/lib/constants";

export function StructuredData() {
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
            telephone: CONTACT_INFO.phoneDisplay,
            email: CONTACT_INFO.email,
            availableLanguage: ["es"],
          },
        ],
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE_URL}/#software`,
        name: "ENTREKIA",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        inLanguage: "es",
        url: SITE_URL,
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
        description:
          "Plataforma web operativa todo en uno para empresas de paquetería, casilleros y courier entre EE. UU. y Latinoamérica.",
        featureList: [
          "Gestión de paquetes, pre-alertas y línea de tiempo completa",
          "Manifiestos automáticos aéreos y marítimos con exportación PDF y Excel",
          "Notificaciones automáticas por WhatsApp en cada cambio de estado",
          "Portal público de rastreo 24/7 para clientes",
          "Control de incidencias con trazabilidad y cierre auditable",
          "Escaneo QR y códigos de barras desde PC o celular",
          "Operación multisucursal con bodegas, roles y auditoría",
          "Retiro en oficina, entregas a domicilio, compras por encargo y saldos",
          "Reportes y métricas operativas en tiempo real",
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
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
