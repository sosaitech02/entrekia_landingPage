import esMessages from "../../messages/es.json";

export const FAQ_IDS = [
  "equipoPequeno",
  "migracionExcel",
  "curvaAprendizaje",
  "empresasFundadoras",
  "cotizacion",
] as const;

export type FaqItemId = (typeof FAQ_IDS)[number];

export interface FaqItem {
  id: FaqItemId;
  question: string;
  answer: string;
}

// Compatibilidad temporal para StructuredData.tsx hasta Fase 4 (sin duplicar textos)
export const FAQ_ITEMS: readonly FaqItem[] = FAQ_IDS.map((id) => ({
  id,
  question: esMessages.Faq.items[id].question,
  answer: esMessages.Faq.items[id].answer,
}));
