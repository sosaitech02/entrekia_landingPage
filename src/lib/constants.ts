export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://entrekia.com"
).replace(/\/+$/, "");

export const WHATSAPP_NUMBER = "50584272759";
export const CONTACT_NAME = "Cruzmar Sosa";
export const CONTACT_PHONE_DISPLAY = "+505 8427-2759";
export const CONTACT_EMAIL = "sosaitech02@gmail.com";

export const CONTACT_INFO = {
  name: CONTACT_NAME,
  phoneDisplay: CONTACT_PHONE_DISPLAY,
  phoneHref: `tel:+${WHATSAPP_NUMBER}`,
  email: CONTACT_EMAIL,
  emailHref: `mailto:${CONTACT_EMAIL}`,
} as const;
