import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Database,
  Lock,
  Package as PackageIcon,
  ShieldCheck,
} from "lucide-react";
import { EntrekiaLogo } from "@/components/brand/EntrekiaLogo";
import { buttonVariants } from "@/components/ui/Button";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { SmoothAnchorLink } from "@/components/ui/SmoothAnchorLink";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { TrackingCode } from "@/components/ui/TrackingCode";
import { getMockCourierData } from "@/data/mock-courier";
import { Link } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { formatWeightLbs } from "@/lib/formatters";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/dashboard">): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    return {
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const t = await getTranslations({ locale, namespace: "Metadata" });

  return {
    title: t("routes.dashboard.title"),
    description: t("routes.dashboard.description"),
    robots: {
      index: false,
      follow: false,
    },
  };
}

const READINESS_KEYS = [
  "multiAgency",
  "roleAuth",
  "publicTracking",
  "whatsappApi",
] as const;

export default async function DashboardPage() {
  const [locale, t, tCommon] = await Promise.all([
    getLocale(),
    getTranslations("Dashboard"),
    getTranslations("Common"),
  ]);
  const appLocale = locale as AppLocale;
  const { packages, manifests, incidents } = getMockCourierData(appLocale);
  const whatsappDemoUrl = buildWhatsAppUrl(tCommon("whatsapp.generalDemo"));

  const readyCount = packages.filter((p) => p.status === "ready_pickup").length;
  const openIncidents = incidents.filter((i) => i.status !== "resolved").length;
  const activeManifest = manifests[0];

  return (
    <div className="flex min-h-screen flex-col bg-surface-canvas text-midnight-ink">
      {/* Barra superior unificada */}
      <header className="sticky top-0 z-50 w-full border-b border-outline bg-surface-canvas/92 backdrop-blur-md">
        <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <SmoothAnchorLink
              href="/"
              ariaLabel={tCommon("homeAriaLabel")}
              className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue focus-visible:ring-offset-2"
            >
              <EntrekiaLogo variant="auto" size="md" showWordmark />
            </SmoothAnchorLink>
            <span className="hidden rounded-full bg-cream-surface px-3 py-1 font-mono text-[11px] font-semibold text-brand-orange dark:text-brand-amber sm:inline-flex">
              {t("headerBadge")}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className={buttonVariants({
                variant: "ghost",
                size: "sm",
                className: "hidden sm:inline-flex",
              })}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {t("headerBackLanding")}
            </Link>
            <div className="flex items-center gap-2">
              <LocaleSwitcher size="sm" />
              <ThemeToggle size="sm" />
            </div>
            <Link
              href="/demo"
              className={buttonVariants({
                variant: "primary",
                size: "sm",
                className: "hidden whitespace-nowrap sm:inline-flex",
              })}
            >
              {t("headerGoDemo")}
            </Link>
          </div>
        </div>
      </header>

      <main
        data-locale-content=""
        className="mx-auto w-full max-w-[1280px] flex-1 px-5 py-10 sm:px-8"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-sans text-[12px] font-bold uppercase tracking-[0.08em] text-accent-blue">
              {t("eyebrow")}
            </span>
            <h1 className="mt-1 font-display text-[28px] font-extrabold tracking-[-0.02em] text-midnight-ink sm:text-[34px]">
              {t("title")}
            </h1>
            <p className="mt-1 max-w-2xl font-sans text-[14.5px] text-slate-muted">
              {t("subtitle")}
            </p>
          </div>
        </div>

        {/* KPIs Operativos */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article className="rounded-xl border border-outline bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between text-slate-subtle">
              <span className="font-sans text-[12.5px] font-semibold">
                {t("kpis.packagesInCorridor")}
              </span>
              <PackageIcon className="h-4 w-4 text-accent-blue" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-[28px] font-semibold text-midnight-ink tabular-nums">
              {packages.length}
            </p>
            <p className="mt-1 font-sans text-[12px] text-slate-subtle">
              {t("kpis.packagesSub")}
            </p>
          </article>

          <article className="rounded-xl border border-outline bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between text-slate-subtle">
              <span className="font-sans text-[12.5px] font-semibold">
                {t("kpis.activeManifest")}
              </span>
              <ClipboardList
                className="h-4 w-4 text-accent-blue"
                aria-hidden="true"
              />
            </div>
            <p className="mt-2 font-mono text-[22px] font-semibold text-midnight-ink tabular-nums">
              {activeManifest.code}
            </p>
            <p className="mt-1 font-mono text-[12px] text-slate-subtle tabular-nums">
              {t("kpis.manifestSummary", {
                count: activeManifest.packageCount,
                weight: formatWeightLbs(
                  activeManifest.totalWeightLbs,
                  appLocale
                ),
              })}
            </p>
          </article>

          <article className="rounded-xl border border-outline bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between text-slate-subtle">
              <span className="font-sans text-[12.5px] font-semibold">
                {t("kpis.readyForPickup")}
              </span>
              <CheckCircle2 className="h-4 w-4 text-mint-ink" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-[28px] font-semibold text-emerald-ink tabular-nums">
              {readyCount}
            </p>
            <p className="mt-1 font-sans text-[12px] text-slate-subtle">
              {t("kpis.readySub")}
            </p>
          </article>

          <article className="rounded-xl border border-outline bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between text-slate-subtle">
              <span className="font-sans text-[12.5px] font-semibold">
                {t("kpis.openIncidents")}
              </span>
              <AlertTriangle
                className="h-4 w-4 text-coral-danger"
                aria-hidden="true"
              />
            </div>
            <p className="mt-2 font-mono text-[28px] font-semibold text-coral-danger tabular-nums">
              {openIncidents}
            </p>
            <p className="mt-1 font-mono text-[12px] text-slate-subtle">
              {t("kpis.openIncidentsSub")}
            </p>
          </article>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          {/* Tabla Resumen Operativo */}
          <section className="rounded-2xl border border-outline bg-surface p-6 shadow-card">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-[18px] font-bold text-midnight-ink">
                {t("table.title")}
              </h2>
              <Link
                href="/demo"
                className="font-sans text-[13px] font-semibold text-accent-blue hover:underline"
              >
                {t("table.openDemoLink")}
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-outline bg-surface-subtle text-[12px] font-semibold text-slate-subtle">
                    <th className="py-2.5 pl-3 pr-4">{t("table.colCode")}</th>
                    <th className="py-2.5 pr-4">{t("table.colCustomer")}</th>
                    <th className="py-2.5 pr-4">{t("table.colWeight")}</th>
                    <th className="py-2.5 pr-4">{t("table.colStatus")}</th>
                    <th className="py-2.5 pr-3">{t("table.colPortal")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline text-[13.5px]">
                  {packages.map((pkg) => (
                    <tr key={pkg.id} className="hover:bg-surface-subtle/60">
                      <td className="py-3 pl-3 pr-4">
                        <TrackingCode
                          code={pkg.trackingCode}
                          copyable
                          size="sm"
                        />
                      </td>
                      <td className="py-3 pr-4">
                        <span className="font-medium text-midnight-ink">
                          {pkg.customerName}
                        </span>{" "}
                        <span className="font-mono text-[12px] text-slate-subtle">
                          · {pkg.lockerCode}
                        </span>
                      </td>
                      <td className="py-3 pr-4 font-mono text-[12.5px] tabular-nums">
                        {formatWeightLbs(pkg.weightLbs, appLocale)}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge
                          status={pkg.status}
                          label={tCommon(`status.${pkg.status}`)}
                          size="sm"
                        />
                      </td>
                      <td className="py-3 pr-3">
                        <Link
                          href={`/track/${pkg.trackingCode}`}
                          prefetch={false}
                          className="font-sans text-[12.5px] font-semibold text-accent-blue hover:underline"
                        >
                          {t("table.trackLink")}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Tarjeta de Acceso Operadores / Estado Fase Piloto */}
          <div className="space-y-6">
            <section className="rounded-2xl border border-outline bg-surface p-6 shadow-card">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ice-surface text-accent-blue">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-[16px] font-bold text-midnight-ink">
                    {t("access.title")}
                  </h2>
                  <p className="font-sans text-[12.5px] text-slate-subtle">
                    {t("access.subtitle")}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-outline bg-surface-subtle p-4 text-[13px] leading-relaxed text-slate-muted">
                {t("access.bodyBefore")}{" "}
                <strong className="text-midnight-ink">
                  {t("access.bodyStrong")}
                </strong>
                {t("access.bodyAfter")}
              </div>

              <div className="mt-4 flex flex-col gap-2.5">
                <a
                  href={whatsappDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({
                    variant: "primary",
                    size: "md",
                    className: "w-full",
                  })}
                >
                  {t("access.ctaWhatsapp")}
                </a>
                <Link
                  href="/demo"
                  className={buttonVariants({
                    variant: "secondary",
                    size: "md",
                    className: "w-full",
                  })}
                >
                  {t("access.ctaDemo")}
                </Link>
              </div>
            </section>

            <section className="rounded-2xl border border-outline bg-surface p-5">
              <div className="flex items-center gap-2">
                <Database
                  className="h-4 w-4 text-accent-blue"
                  aria-hidden="true"
                />
                <h2 className="font-display text-[14.5px] font-bold text-midnight-ink">
                  {t("readiness.title")}
                </h2>
              </div>
              <ul className="mt-3 space-y-2.5">
                {READINESS_KEYS.map((key) => (
                  <li key={key} className="flex items-start gap-2.5">
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-mint-ink"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-sans text-[13px] font-semibold text-midnight-ink">
                        {t(`readiness.items.${key}.title`)}
                      </p>
                      <p className="font-sans text-[12px] text-slate-subtle">
                        {t(`readiness.items.${key}.status`)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
