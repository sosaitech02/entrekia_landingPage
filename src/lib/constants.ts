export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://entrekia.com"
).replace(/\/+$/, "");

export const WHATSAPP_DEMO_URL =
  "https://wa.me/50584272759?text=Hola%20Cruzmar,%20me%20interesa%20ver%20una%20demo%20de%20ENTREKIA%20para%20mi%20agencia%20de%20paqueter%C3%ADa";

export const WHATSAPP_DIAGNOSIS_URL =
  "https://wa.me/50584272759?text=Hola%20Cruzmar,%20me%20interesa%20solicitar%20un%20diagn%C3%B3stico%20de%20mi%20operaci%C3%B3n%20courier%20con%20ENTREKIA";

export const CONTACT_INFO = {
  name: "Cruzmar Sosa",
  phoneDisplay: "+505 8427-2759",
  phoneHref: "tel:+50584272759",
  email: "sosaitech02@gmail.com",
  emailHref: "mailto:sosaitech02@gmail.com",
} as const;

export const NAV_LINKS = [
  { label: "Cómo funciona", href: "/#como-funciona" },
  { label: "Funcionalidades", href: "/#funcionalidades" },
  { label: "Calculadora", href: "/#calculadora" },
  { label: "Demo", href: "/#demo" },
  { label: "Preguntas", href: "/#preguntas" },
] as const;
