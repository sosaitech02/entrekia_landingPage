import { getTranslations } from "next-intl/server";
import {
  BarChart3,
  Building2,
  ClipboardList,
  CreditCard,
  MessageCircle,
  Package,
  QrCode,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { FeatureHighlightListener } from "./FeatureHighlightListener";

type FeatureMessageSlug =
  | "paqueteria"
  | "portales"
  | "whatsapp"
  | "manifiestos"
  | "incidencias"
  | "escaneo"
  | "multisucursal"
  | "retiro"
  | "compras"
  | "tarifas"
  | "reportes"
  | "ia-ocr";

interface FeatureDefinition {
  id: string;
  key: FeatureMessageSlug;
  highlightSlug?: string;
  icon: LucideIcon;
  featured?: boolean;
  isRoadmap?: boolean;
}

const FEATURES: readonly FeatureDefinition[] = [
  { id: "card-feature-1", key: "paqueteria", icon: Package },
  { id: "card-feature-2", key: "portales", icon: Users, featured: true },
  { id: "card-feature-3", key: "whatsapp", icon: MessageCircle },
  { id: "card-feature-4", key: "manifiestos", icon: ClipboardList },
  { id: "card-feature-5", key: "incidencias", icon: ShieldAlert },
  {
    id: "card-feature-6",
    key: "escaneo",
    highlightSlug: "escaneo",
    icon: QrCode,
  },
  { id: "card-feature-7", key: "multisucursal", icon: Building2 },
  { id: "card-feature-8", key: "retiro", highlightSlug: "retiro", icon: Truck },
  {
    id: "card-feature-9",
    key: "compras",
    highlightSlug: "compras",
    icon: ShoppingBag,
  },
  { id: "card-feature-10", key: "tarifas", icon: CreditCard },
  {
    id: "card-feature-11",
    key: "reportes",
    highlightSlug: "reportes",
    icon: BarChart3,
  },
  {
    id: "card-feature-12",
    key: "ia-ocr",
    highlightSlug: "ia-ocr",
    icon: Sparkles,
    isRoadmap: true,
  },
] as const;

export async function FeatureGridSection() {
  const t = await getTranslations("Features");

  return (
    <section
      id="funcionalidades"
      className="w-full scroll-mt-20 bg-surface-canvas py-16 lg:py-20"
    >
      <FeatureHighlightListener />
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-16">
        <SectionHeader
          eyebrow={t("eyebrow")}
          title={t("title")}
          subtitle={t("subtitle")}
          className="mb-12"
        />

        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.id}
                data-feature-slug={feature.highlightSlug}
                className={cn(
                  "flex h-full flex-col gap-4 rounded-xl bg-surface p-6 transition-all duration-300 ease-out",
                  feature.featured
                    ? "border border-accent-blue/40 shadow-elevated"
                    : "border border-outline hover:border-outline-strong hover:shadow-card"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    aria-hidden="true"
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                      feature.featured
                        ? "bg-brand-blue-hover text-white"
                        : "bg-ice-surface text-accent-blue"
                    )}
                  >
                    <Icon className="h-5 w-5 stroke-[1.75]" />
                  </div>

                  {feature.isRoadmap && (
                    <span className="inline-flex items-center rounded-full bg-surface-muted px-2.5 py-1 font-sans text-[12.5px] font-semibold leading-none text-slate-muted">
                      {t("roadmapBadge")}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <h3 className="font-display text-[16px] font-bold leading-[1.3] tracking-[-0.01em] text-midnight-ink">
                    {t(`items.${feature.key}.title`)}
                  </h3>
                  <p className="font-sans text-[13.5px] leading-[1.55] text-slate-muted">
                    {t(`items.${feature.key}.description`)}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
