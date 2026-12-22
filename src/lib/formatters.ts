import type { AppLocale } from "@/i18n/routing";

export const COURIER_TIME_ZONE = "America/Managua";

export function toIntlLocale(locale: AppLocale): "es-NI" | "en-US" {
  return locale === "en" ? "en-US" : "es-NI";
}

export function formatNumber(
  value: number,
  locale: AppLocale,
  options?: Intl.NumberFormatOptions
): string {
  return new Intl.NumberFormat(toIntlLocale(locale), options).format(value);
}

/**
 * Formatea pesos operativos manteniendo siempre la unidad canónica `lb`
 * (nunca convierte automáticamente a kilogramos).
 */
export function formatWeightLbs(lbs: number, locale: AppLocale): string {
  const formatted = new Intl.NumberFormat(toIntlLocale(locale), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(lbs);
  return `${formatted} lb`;
}

/**
 * Formatea montos en dólares estadounidenses (`USD`) sin conversión cambiaria.
 */
export function formatUsd(amount: number, locale: AppLocale): string {
  const formatted = new Intl.NumberFormat(toIntlLocale(locale), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `$${formatted}`;
}

/**
 * Formatea fechas y horas de eventos del corredor usando zona horaria fija
 * (`America/Managua`) para evitar discrepancias de hidratación entre SSR y cliente.
 */
export function formatCourierTimestamp(
  iso: string,
  locale: AppLocale,
  style: "datetime" | "time" = "datetime"
): string {
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
      return iso;
    }

    const options: Intl.DateTimeFormatOptions =
      style === "time"
        ? {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: COURIER_TIME_ZONE,
          }
        : {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            timeZone: COURIER_TIME_ZONE,
          };

    return new Intl.DateTimeFormat(toIntlLocale(locale), options).format(date);
  } catch {
    return iso;
  }
}
