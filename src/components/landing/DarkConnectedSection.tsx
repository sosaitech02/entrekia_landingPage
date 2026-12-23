import { getTranslations } from "next-intl/server";
import {
  FileText,
  Globe,
  LayoutGrid,
  Link2,
  ScanLine,
  ShieldCheck,
  Upload,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { EntrekiaLogo } from "@/components/brand/EntrekiaLogo";

type PillarKey =
  | "migracion"
  | "eventos"
  | "manifiestos"
  | "bodegaUsa"
  | "puestaMarcha"
  | "acompanamiento";

const CONNECTED_PILLARS: readonly {
  id: string;
  key: PillarKey;
  icon: LucideIcon;
}[] = [
  { id: "card-ops-1", key: "migracion", icon: Upload },
  { id: "card-ops-2", key: "eventos", icon: ScanLine },
  { id: "card-ops-3", key: "manifiestos", icon: FileText },
  { id: "card-ops-4", key: "bodegaUsa", icon: Globe },
  { id: "card-ops-5", key: "puestaMarcha", icon: Zap },
  { id: "card-ops-6", key: "acompanamiento", icon: ShieldCheck },
] as const;

const COMPATIBILITY_CHIP_KEYS = [
  "whatsappApi",
  "pdfExcel",
  "qrScanner",
  "rolesAudit",
  "cloudBackup",
] as const;

export async function DarkConnectedSection() {
  const t = await getTranslations("DarkConnected");

  return (
    <section
      id="empresas-piloto"
      className="w-full scroll-mt-20 bg-gradient-entrekia-navy py-16 text-white dark:border-y dark:border-white/10 lg:py-20"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-16">
        {/* Encabezado Centrado */}
        <header className="mb-10 flex flex-col items-center gap-4 text-center">
          <span
            role="status"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 font-mono text-[12px] font-medium text-white"
          >
            <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t("badge")}</span>
          </span>

          <h2 className="font-display text-[30px] font-extrabold leading-[1.16] tracking-[-0.02em] text-white text-balance lg:text-[38px]">
            {t("titlePrefix")}{" "}
            <span className="text-brand-amber">{t("titleAccent")}</span>
          </h2>

          <p className="max-w-[640px] font-sans text-[15px] leading-[1.55] text-[#CBD5E1] text-pretty">
            {t("subtitle")}
          </p>
        </header>

        {/* Diagrama Central de Conexión */}
        <div
          aria-label={t("diagramAriaLabel")}
          className="mx-auto mb-12 flex max-w-[420px] flex-col gap-2.5"
        >
          <div className="flex items-center justify-between">
            {/* Caja Izquierda: Tu Operación Actual */}
            <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-xl bg-white text-[#0065CA] shadow-dark-card">
              <LayoutGrid className="h-7 w-7 stroke-[1.75]" aria-hidden="true" />
            </div>

            {/* Línea horizontal translúcida con punto central luminoso #F36A13 */}
            <div className="relative flex flex-1 items-center justify-center px-2">
              <div className="h-[1.5px] w-full bg-white/20" />
              <div
                aria-hidden="true"
                className="absolute h-3.5 w-3.5 rounded-full bg-brand-orange shadow-[0_0_18px_rgba(243,106,19,0.85)] ring-4 ring-brand-orange/25"
              />
            </div>

            {/* Caja Derecha: Isotipo ENTREKIA */}
            <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-xl bg-white shadow-dark-card">
              <EntrekiaLogo variant="light" showWordmark={false} size="md" />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-mono text-[12px] font-medium text-dark-slate-text">
              {t("diagramCurrentOps")}
            </span>
            <span className="font-mono text-[12px] font-medium text-white">
              {t("diagramEntrekia")}
            </span>
          </div>
        </div>

        {/* Grilla de 6 Tarjetas Glassmorphism #153C63 */}
        <div className="mx-auto mb-10 grid max-w-[1080px] grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CONNECTED_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.id}
                className="flex h-full flex-col gap-4 rounded-xl border border-white/15 bg-navy-glass/85 p-6 backdrop-blur-sm"
              >
                <div
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-brand-amber"
                >
                  <Icon className="h-[18px] w-[18px] stroke-[1.75]" />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-display text-[16px] font-bold leading-[1.3] tracking-[-0.01em] text-white">
                    {t(`pillars.${pillar.key}.title`)}
                  </h3>
                  <p className="font-sans text-[13.5px] leading-[1.55] text-dark-slate-text">
                    {t(`pillars.${pillar.key}.description`)}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Cierre Sutil */}
        <p className="text-center font-sans text-[15px] font-semibold text-white">
          {t("closingLine")}
        </p>

        {/* Compatibilidad Técnica Real */}
        <div
          aria-label={t("compatibilityAriaLabel")}
          className="mt-7 flex flex-wrap items-center justify-center gap-2.5"
        >
          {COMPATIBILITY_CHIP_KEYS.map((chipKey) => (
            <span
              key={chipKey}
              className="inline-flex items-center rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 font-mono text-[11.5px] font-medium text-[#CBD5E1] backdrop-blur-xs"
            >
              {t(`chips.${chipKey}`)}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
