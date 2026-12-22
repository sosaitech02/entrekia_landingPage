export const ENTREKIA_WHATSAPP_NUMBER = "50584272759";

/**
 * Construye el enlace oficial de WhatsApp con el mensaje prellenado en el idioma activo.
 */
export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${ENTREKIA_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    message
  )}`;
}
