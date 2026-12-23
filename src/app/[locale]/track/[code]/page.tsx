import { Suspense } from "react";
import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Package as PackageIcon,
  Plane,
  Scale,
  Ship,
} from "lucide-react";
import { EntrekiaLogo } from "@/components/brand/EntrekiaLogo";
import { TrackingSearchForm } from "@/components/app/TrackingSearchForm";
import { buttonVariants } from "@/components/ui/Button";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { SmoothAnchorLink } from "@/components/ui/SmoothAnchorLink";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { TrackingCode } from "@/components/ui/TrackingCode";
import {
  MOCK_PACKAGES,
  getIncidentByPackageCode,
  getMockPackages,
  getNotificationsByPackageCode,
  getPackageByCode,
} from "@/data/mock-courier";
import { pickMessages, type AppMessages } from "@/i18n/messages";
import { Link } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import {
  formatCourierTimestamp,
  formatUsd,
  formatWeightLbs,
} from "@/lib/formatters";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const TRACKING_CODE_PATTERN = /^[A-Z0-9-]{3,24}$/i;

function sanitizeTrackingCode(rawCode: string): string | null {
  let decoded = rawCode;
  try {
    decoded = decodeURIComponent(rawCode);
  } catch {
    return null;
  }
  const normalized = decoded.trim().toUpperCase();
  if (!TRACKING_CODE_PATTERN.test(normalized)) {
    return null;
  }
  return normalized;
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/track/[code]">): Promise<Metadata> {
  const { locale, code } = await params;

  if (!hasLocale(routing.locales, locale)) {
    return {
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const t = await getTranslations({ locale, namespace: "Metadata" });
  const validCode = sanitizeTrackingCode(code);
  const baseTitle = t("routes.track.title");

  return {
    title: validCode ? `${validCode} · ${baseTitle}` : baseTitle,
    description: t("routes.track.description"),
    robots: {
      index: false,
      follow: false,
    },
  };
}

export function generateStaticParams() {
  return MOCK_PACKAGES.map((pkg) => ({
    code: pkg.trackingCode,
  }));
}

async function TrackingDetails({
  params,
  locale,
  trackingMessages,
}: {
  params: Promise<{ code: string }>;
  locale: AppLocale;
  trackingMessages: Pick<AppMessages, "Common" | "Tracking">;
}) {
  const [{ code }, t, tCommon] = await Promise.all([
    params,
    getTranslations("Tracking"),
    getTranslations("Common"),
  ]);

  const validCode = sanitizeTrackingCode(code);
  const samplePackages = getMockPackages(locale);
  const pkg = validCode ? getPackageByCode(validCode, locale) : undefined;
  const incident = validCode
    ? getIncidentByPackageCode(validCode, locale)
    : undefined;
  const notifications = validCode
    ? getNotificationsByPackageCode(validCode, locale)
    : [];

  if (!validCode || !pkg) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-outline bg-surface p-8 text-center shadow-card">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-slate-muted">
          <PackageIcon className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-[24px] font-extrabold text-midnight-ink">
          {validCode ? (
            <>
              {t("notFound.titleCodePrefix")}{" "}
              <span className="font-mono text-accent-blue">{validCode}</span>
            </>
          ) : (
            t("notFound.titleInvalid")
          )}
        </h1>
        <p className="mt-2 font-sans text-[14.5px] leading-relaxed text-slate-muted">
          {validCode ? t("notFound.descNotFound") : t("notFound.descInvalid")}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {samplePackages.map((sample) => (
            <Link
              key={sample.id}
              href={`/track/${sample.trackingCode}`}
              prefetch={false}
              className="rounded-lg border border-outline bg-surface-subtle px-3.5 py-2 font-mono text-[13px] font-semibold text-accent-blue transition-colors hover:border-accent-blue hover:bg-ice-surface"
            >
              {sample.trackingCode}
            </Link>
          ))}
        </div>

        <div className="mt-6 flex justify-center">
          <NextIntlClientProvider locale={locale} messages={trackingMessages}>
            <TrackingSearchForm initialCode={validCode ?? ""} />
          </NextIntlClientProvider>
        </div>
      </div>
    );
  }

  const orderedEvents = [...pkg.events].reverse();

  return (
    <div className="space-y-6">
      {/* Encabezado y barra de búsqueda */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="font-sans text-[12px] font-bold uppercase tracking-[0.08em] text-accent-blue">
            {t("hero.eyebrow")}
          </span>
          <h1 className="mt-1 font-display text-[26px] font-extrabold tracking-[-0.02em] text-midnight-ink sm:text-[32px]">
            {t("hero.title")}
          </h1>
        </div>
        <NextIntlClientProvider locale={locale} messages={trackingMessages}>
          <TrackingSearchForm initialCode={pkg.trackingCode} />
        </NextIntlClientProvider>
      </div>

      {/* Tarjeta Resumen del Paquete */}
      <section className="rounded-2xl border border-outline bg-surface p-6 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-outline pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <TrackingCode code={pkg.trackingCode} copyable size="lg" />
              <StatusBadge
                status={pkg.status}
                label={tCommon(`status.${pkg.status}`)}
              />
            </div>
            <p className="mt-2 font-sans text-[14.5px] text-slate-muted">
              {t("summary.customerLabel")}{" "}
              <strong className="font-semibold text-midnight-ink">
                {pkg.customerName}
              </strong>{" "}
              · {t("summary.lockerLabel")}{" "}
              <span className="font-mono font-semibold text-midnight-ink">
                {pkg.lockerCode}
              </span>
            </p>
            <p className="mt-1 font-sans text-[13.5px] text-slate-subtle">
              {pkg.description}
            </p>
          </div>

          <div className="rounded-xl border border-outline bg-surface-subtle px-4 py-3 text-right">
            <span className="block font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-subtle">
              {t("summary.totalLabel")}
            </span>
            <span className="font-mono text-[24px] font-semibold text-midnight-ink tabular-nums">
              {formatUsd(pkg.amountUsd, locale)}
            </span>
            <span className="block font-mono text-[11.5px] text-slate-subtle">
              {pkg.modality === "air"
                ? t("summary.rateAir")
                : t("summary.rateSea")}
            </span>
          </div>
        </div>

        {/* Métricas operativas */}
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-xl bg-surface-subtle p-3.5">
            <span className="flex items-center gap-1.5 font-sans text-[11.5px] font-semibold text-slate-subtle">
              <Scale className="h-3.5 w-3.5 text-accent-blue" aria-hidden="true" />
              {t("summary.billableWeight")}
            </span>
            <p className="mt-1 font-mono text-[15px] font-semibold text-midnight-ink tabular-nums">
              {formatWeightLbs(pkg.weightLbs, locale)}
            </p>
          </div>

          <div className="rounded-xl bg-surface-subtle p-3.5">
            <span className="flex items-center gap-1.5 font-sans text-[11.5px] font-semibold text-slate-subtle">
              {pkg.modality === "air" ? (
                <Plane className="h-3.5 w-3.5 text-accent-blue" aria-hidden="true" />
              ) : (
                <Ship className="h-3.5 w-3.5 text-accent-blue" aria-hidden="true" />
              )}
              {t("summary.modalityBatch")}
            </span>
            <p className="mt-1 font-mono text-[14px] font-semibold text-midnight-ink">
              {tCommon(`modality.${pkg.modality}`)}{" "}
              {pkg.manifestCode
                ? `· ${pkg.manifestCode}`
                : `· ${t("summary.awaitingBatch")}`}
            </p>
          </div>

          <div className="rounded-xl bg-surface-subtle p-3.5">
            <span className="flex items-center gap-1.5 font-sans text-[11.5px] font-semibold text-slate-subtle">
              <MapPin className="h-3.5 w-3.5 text-accent-blue" aria-hidden="true" />
              {t("summary.origin")}
            </span>
            <p className="mt-1 font-sans text-[13.5px] font-semibold text-midnight-ink">
              {pkg.originHub}
            </p>
          </div>

          <div className="rounded-xl bg-surface-subtle p-3.5">
            <span className="flex items-center gap-1.5 font-sans text-[11.5px] font-semibold text-slate-subtle">
              <CheckCircle2
                className="h-3.5 w-3.5 text-mint-ink"
                aria-hidden="true"
              />
              {t("summary.destination")}
            </span>
            <p className="mt-1 font-sans text-[13.5px] font-semibold text-midnight-ink">
              {pkg.destinationBranch}
            </p>
          </div>
        </div>
      </section>

      {/* Aviso de Incidencia si aplica */}
      {incident && (
        <section className="rounded-2xl border border-coral-danger/40 bg-coral-danger/10 p-5 dark:border-[#7F2D3F] dark:bg-[#3B1821]/60">
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-coral-danger"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-[16px] font-bold text-midnight-ink">
                {t("incident.heading", {
                  code: incident.code,
                  title: incident.title,
                })}
              </h2>
              <p className="mt-1 font-sans text-[14px] text-slate-body">
                {incident.description}
              </p>
              <p className="mt-2 font-mono text-[12px] text-slate-muted">
                {t("incident.assignedTo", { actor: incident.assignedTo })}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Línea de tiempo de PackageEvent + Avisos WhatsApp */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <section className="rounded-2xl border border-outline bg-surface p-6 shadow-card">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-[18px] font-bold text-midnight-ink">
              {t("timeline.heading", { count: pkg.events.length })}
            </h2>
            <span className="font-sans text-xs font-medium text-slate-subtle">
              {t("timelineOrderHint")}
            </span>
          </div>
          <ol className="ml-3 mt-5 space-y-6 border-l-2 border-outline-strong pl-7">
            {orderedEvents.map((evt, index) => {
              const total = orderedEvents.length;
              const stepNumber = total - index;
              const isLatest = index === 0;
              const isOrigin = index === total - 1 && total > 1;
              return (
                <li key={evt.id} className="relative">
                  <span
                    aria-label={t("timelineStepAriaLabel", {
                      step: stepNumber,
                      total,
                    })}
                    title={t("timelineStepAriaLabel", {
                      step: stepNumber,
                      total,
                    })}
                    className={
                      isLatest
                        ? "absolute -left-[41px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-brand-orange font-mono text-[11px] font-bold text-white ring-4 ring-brand-orange/20 tabular-nums"
                        : "absolute -left-[41px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-accent-blue/35 bg-ice-surface font-mono text-[11px] font-bold text-accent-blue tabular-nums"
                    }
                  >
                    {stepNumber}
                  </span>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-[15px] font-bold text-midnight-ink">
                        {evt.title}
                      </h3>
                      {isLatest && (
                        <span className="inline-flex items-center rounded-full border border-brand-orange/30 bg-cream-surface px-2 py-0.5 font-sans text-[11px] font-semibold text-[#C2410C] dark:text-[#FDBA74]">
                          {t("timelineLatestBadge")}
                        </span>
                      )}
                      {isOrigin && (
                        <span className="inline-flex items-center rounded-full border border-outline bg-surface-muted px-2 py-0.5 font-sans text-[11px] font-semibold text-slate-muted">
                          {t("timelineOriginBadge")}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[12px] text-slate-subtle tabular-nums">
                      {formatCourierTimestamp(evt.timestamp, locale)}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[13.5px] leading-relaxed text-slate-muted">
                    {evt.description}
                  </p>
                  <p className="mt-1 font-mono text-[11.5px] text-slate-subtle">
                    {evt.location} · {evt.actor}
                  </p>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Columna Lateral: WhatsApp + Otros códigos de ejemplo */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-outline bg-surface p-5 shadow-card">
            <div className="flex items-center gap-2">
              <MessageCircle
                className="h-4 w-4 text-mint-ink"
                aria-hidden="true"
              />
              <h2 className="font-display text-[15px] font-bold text-midnight-ink">
                {t("whatsapp.heading")}
              </h2>
            </div>
            <div className="mt-3 space-y-3">
              {notifications.length > 0 ? (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className="rounded-xl border border-mint-border bg-mint-surface/60 p-3 text-[13px] text-slate-body"
                  >
                    <p>{notif.messagePreview}</p>
                    <p className="mt-1.5 font-mono text-[11px] text-emerald-ink">
                      {formatCourierTimestamp(notif.sentAt, locale)} ·{" "}
                      {notif.recipientPhone}
                    </p>
                  </div>
                ))
              ) : (
                <p className="font-sans text-[13px] text-slate-muted">
                  {t("whatsapp.empty")}
                </p>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-outline bg-surface p-5">
            <h2 className="font-display text-[14px] font-bold text-midnight-ink">
              {t("samples.heading")}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {samplePackages.map((sample) => (
                <Link
                  key={sample.id}
                  href={`/track/${sample.trackingCode}`}
                  prefetch={false}
                  className={
                    sample.trackingCode === pkg.trackingCode
                      ? "rounded-lg border border-brand-blue bg-brand-blue px-3 py-1.5 font-mono text-[12px] font-semibold text-white"
                      : "rounded-lg border border-outline bg-surface-subtle px-3 py-1.5 font-mono text-[12px] font-semibold text-slate-muted hover:border-accent-blue hover:text-accent-blue"
                  }
                >
                  {sample.trackingCode}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default async function TrackCodePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const [locale, rawMessages, t, tCommon] = await Promise.all([
    getLocale(),
    getMessages(),
    getTranslations("Tracking"),
    getTranslations("Common"),
  ]);
  const appLocale = locale as AppLocale;
  const trackingMessages = pickMessages(rawMessages as AppMessages, [
    "Common",
    "Tracking",
  ]);
  const whatsappPortalUrl = buildWhatsAppUrl(
    tCommon("whatsapp.trackingPortal")
  );

  return (
    <div className="flex min-h-screen flex-col bg-surface-canvas text-midnight-ink">
      <header className="sticky top-0 z-50 w-full border-b border-outline bg-surface-canvas/92 backdrop-blur-md">
        <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <SmoothAnchorLink
            href="/"
            ariaLabel={tCommon("homeAriaLabel")}
            className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue focus-visible:ring-offset-2"
          >
            <EntrekiaLogo variant="auto" size="md" showWordmark />
          </SmoothAnchorLink>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <Link
              href="/"
              className={buttonVariants({
                variant: "ghost",
                size: "sm",
                className: "hidden md:inline-flex",
              })}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {t("header.backHome")}
            </Link>
            <Link
              href="/demo"
              className={buttonVariants({
                variant: "secondary",
                size: "sm",
                className: "hidden sm:inline-flex",
              })}
            >
              {t("header.tryDemo")}
            </Link>
            <div className="flex items-center gap-2">
              <LocaleSwitcher size="sm" />
              <ThemeToggle size="sm" />
            </div>
            <a
              href={whatsappPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({
                variant: "primary",
                size: "sm",
                className: "hidden whitespace-nowrap sm:inline-flex",
              })}
            >
              {t("header.cta")}
            </a>
          </div>
        </div>
      </header>

      <main
        data-locale-content=""
        className="mx-auto w-full max-w-[1120px] flex-1 px-5 py-10 sm:px-8"
      >
        <Suspense
          fallback={
            <div className="h-[460px] w-full animate-pulse rounded-2xl border border-outline bg-surface" />
          }
        >
          <TrackingDetails
            params={params}
            locale={appLocale}
            trackingMessages={trackingMessages}
          />
        </Suspense>
      </main>
    </div>
  );
}
