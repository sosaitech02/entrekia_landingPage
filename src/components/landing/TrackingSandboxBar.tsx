"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, MapPin, Package as PackageIcon, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button, buttonVariants } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getPackageByCode } from "@/data/mock-courier";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { formatCourierTimestamp, formatWeightLbs } from "@/lib/formatters";

const QUICK_CODES = ["ETK-4082", "ETK-4083", "ETK-4084"] as const;

export function TrackingSandboxBar() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("Demo");
  const tCommon = useTranslations("Common");
  const [inputCode, setInputCode] = useState<string>("ETK-4082");
  const [queriedCode, setQueriedCode] = useState<string>("ETK-4082");

  const pkg = getPackageByCode(queriedCode, locale);
  const latestEvent = pkg ? pkg.events[pkg.events.length - 1] : undefined;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleaned = inputCode.trim().toUpperCase();
    if (!cleaned) return;
    setQueriedCode(cleaned);
  }

  function handleQuickSelect(code: string) {
    setInputCode(code);
    setQueriedCode(code);
  }

  return (
    <div className="mb-8 rounded-2xl border border-outline bg-surface p-4 shadow-card sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-1">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-accent-blue">
            <PackageIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {t("sandbox.eyebrow")}
          </span>
          <p className="font-sans text-[13.5px] text-slate-muted">
            {t("sandbox.subtitle")}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          role="search"
          aria-label={t("sandbox.formAriaLabel")}
          className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center lg:w-auto"
        >
          <div className="relative flex-1 sm:w-56">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-subtle"
              aria-hidden="true"
            />
            <input
              type="text"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              placeholder={t("sandbox.inputPlaceholder")}
              aria-label={t("sandbox.inputAriaLabel")}
              className="h-10 w-full rounded-lg border border-outline-strong bg-surface-subtle pl-9 pr-3 font-mono text-[13px] font-semibold uppercase text-midnight-ink placeholder:text-slate-subtle focus:border-accent-blue focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent-blue/25"
            />
          </div>

          <Button type="submit" variant="primary" size="sm" className="h-10 px-4">
            {t("sandbox.submitBtn")}
          </Button>

          <div
            className="flex flex-wrap items-center gap-1.5"
            aria-label={t("sandbox.quickCodesAriaLabel")}
          >
            {QUICK_CODES.map((code) => {
              const active = queriedCode === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleQuickSelect(code)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 font-mono text-[11.5px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue",
                    active
                      ? "border-accent-blue bg-ice-surface text-accent-blue"
                      : "border-outline bg-surface text-slate-muted hover:border-outline-strong hover:text-midnight-ink"
                  )}
                >
                  {code}
                </button>
              );
            })}
          </div>
        </form>
      </div>

      {/* Resultado inline en 1 tarjeta limpia */}
      <div
        role="region"
        aria-live="polite"
        aria-label={t("sandbox.resultAriaLabel")}
        className="mt-4 rounded-xl border border-outline bg-surface-subtle p-4"
      >
        {pkg && latestEvent ? (
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-[14px] font-semibold text-midnight-ink tabular-nums">
                  {pkg.trackingCode}
                </span>
                <StatusBadge
                  status={pkg.status}
                  label={tCommon(`status.${pkg.status}`)}
                  size="sm"
                />
                <span className="rounded-md border border-outline bg-surface px-2 py-0.5 font-mono text-[12px] font-semibold text-midnight-ink tabular-nums">
                  {formatWeightLbs(pkg.weightLbs, locale)}
                </span>
                <span className="font-sans text-[12.5px] text-slate-muted">
                  {pkg.customerName} ·{" "}
                  <span className="font-mono font-medium text-midnight-ink">
                    {pkg.lockerCode}
                  </span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-slate-body">
                <span className="inline-flex items-center gap-1.5 font-semibold text-midnight-ink">
                  <MapPin
                    className="h-3.5 w-3.5 shrink-0 text-accent-blue"
                    aria-hidden="true"
                  />
                  {latestEvent.title}
                </span>
                <span className="text-slate-muted">· {latestEvent.location}</span>
                <span className="font-mono text-[11.5px] text-slate-subtle tabular-nums">
                  ({formatCourierTimestamp(latestEvent.timestamp, locale)})
                </span>
              </div>
            </div>

            <Link
              href={`/track/${pkg.trackingCode}`}
              prefetch={false}
              className={buttonVariants({
                variant: "secondary",
                size: "sm",
                className: "shrink-0",
              })}
            >
              {t("sandbox.openFullPortal")}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-slate-muted">
            <span>
              {t("sandbox.notFoundPrefix")}{" "}
              <button
                type="button"
                onClick={() => handleQuickSelect("ETK-4082")}
                className="font-mono font-semibold text-accent-blue underline-offset-2 hover:underline cursor-pointer"
              >
                ETK-4082
              </button>
              ,{" "}
              <button
                type="button"
                onClick={() => handleQuickSelect("ETK-4083")}
                className="font-mono font-semibold text-accent-blue underline-offset-2 hover:underline cursor-pointer"
              >
                ETK-4083
              </button>{" "}
              {t("sandbox.notFoundOr")}{" "}
              <button
                type="button"
                onClick={() => handleQuickSelect("ETK-4084")}
                className="font-mono font-semibold text-accent-blue underline-offset-2 hover:underline cursor-pointer"
              >
                ETK-4084
              </button>
              .
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
