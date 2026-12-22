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
