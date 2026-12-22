import type esMessages from "../../messages/es.json";

export type AppMessages = typeof esMessages;
export type MessageNamespace = keyof AppMessages;

export const SERVER_ONLY_NAMESPACES = [
  "Metadata",
  "OpenGraph",
  "StructuredData",
  "Hero",
  "Features",
  "DarkConnected",
  "Faq",
  "Footer",
  "Dashboard",
  "NotFound",
] as const satisfies readonly MessageNamespace[];

export const CLIENT_NAMESPACES = [
  "Common",
  "Error",
  "Nav",
  "Scrollytelling",
  "Calculator",
  "Demo",
  "Tracking",
] as const satisfies readonly MessageNamespace[];

/**
 * Selecciona un subconjunto estrictamente tipado de namespaces para pasar a
 * `NextIntlClientProvider` por ruta, evitando serializar diccionarios SSR al cliente.
 */
export function pickMessages<K extends MessageNamespace>(
  messages: AppMessages,
  namespaces: readonly K[]
): Pick<AppMessages, K> {
  const picked = {} as Pick<AppMessages, K>;
  for (const ns of namespaces) {
    picked[ns] = messages[ns];
  }
  return picked;
}
