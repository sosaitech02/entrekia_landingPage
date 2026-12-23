"use client";

import { useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { buttonVariants } from "@/components/ui/Button";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/formatters";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

type OperationalProfile = "single" | "multi";

interface CalculatorState {
  packages: number;
  profile: OperationalProfile;
}

const MIN_PACKAGES = 50;
const MAX_PACKAGES = 3000;
const STEP_PACKAGES = 50;
const DEFAULT_PACKAGES = 600;
const MANUAL_HOURS_PER_PKG = 0.12;
const ENTREKIA_HOURS_PER_PKG = 0.027;
const MULTI_MULTIPLIER = 1.25;
const CALCULATOR_STORAGE_KEY = "entrekia:calculator-state";

const DEFAULT_CALCULATOR_STATE: CalculatorState = {
  packages: DEFAULT_PACKAGES,
  profile: "single",
};

const listeners = new Set<() => void>();
let cachedClientState: CalculatorState | null = null;

function roundHours(value: number): number {
  if (value >= 10) return Math.round(value);
  return Math.max(0.1, Math.round(value * 10) / 10);
}

function clampPackages(val: number): number {
  if (!Number.isFinite(val)) return DEFAULT_CALCULATOR_STATE.packages;
  return Math.min(
    MAX_PACKAGES,
    Math.max(MIN_PACKAGES, Math.round(val / STEP_PACKAGES) * STEP_PACKAGES)
  );
}

function readStoredCalculatorState(): CalculatorState {
  if (cachedClientState) return cachedClientState;
  try {
    const raw = window.sessionStorage.getItem(CALCULATOR_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CalculatorState>;
      const packages = clampPackages(
        typeof parsed.packages === "number"
          ? parsed.packages
          : DEFAULT_CALCULATOR_STATE.packages
      );
      const profile: OperationalProfile =
        parsed.profile === "multi" ? "multi" : "single";
      cachedClientState = { packages, profile };
      return cachedClientState;
    }
  } catch {
    // Ignore storage failures in restricted contexts
  }
  cachedClientState = DEFAULT_CALCULATOR_STATE;
  return cachedClientState;
}

function writeCalculatorState(next: CalculatorState) {
  cachedClientState = next;
  try {
    window.sessionStorage.setItem(CALCULATOR_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage failures in restricted contexts
  }
  for (const listener of listeners) {
    listener();
  }
}

function subscribeCalculatorState(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getServerCalculatorState(): CalculatorState {
  return DEFAULT_CALCULATOR_STATE;
}

export function TimeCalculator() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("Calculator");
  const { packages, profile } = useSyncExternalStore(
    subscribeCalculatorState,
    readStoredCalculatorState,
    getServerCalculatorState
  );

  function setPackages(nextPackages: number) {
    writeCalculatorState({ packages: clampPackages(nextPackages), profile });
  }

  function setProfile(nextProfile: OperationalProfile) {
    writeCalculatorState({ packages, profile: nextProfile });
  }

  const multiplier = profile === "single" ? 1.0 : MULTI_MULTIPLIER;
  const manualRaw = packages * MANUAL_HOURS_PER_PKG * multiplier;
  const entrekiaRaw = packages * ENTREKIA_HOURS_PER_PKG * multiplier;
  const savedRaw = manualRaw - entrekiaRaw;

  const manualHours = roundHours(manualRaw);
  const entrekiaHours = roundHours(entrekiaRaw);
  const savedHours = roundHours(Math.max(0.1, manualHours - entrekiaHours));
  const reductionPct = Math.round((savedRaw / manualRaw) * 100);

  const manualWeekly = roundHours(manualRaw / 4);
  const entrekiaWeekly = roundHours(entrekiaRaw / 4);
  const weeklySaved = roundHours(savedRaw / 4);
  const dailySaved = roundHours(savedRaw / 22);

  const manualMinutesPerPkg =
    Math.round(MANUAL_HOURS_PER_PKG * multiplier * 60 * 10) / 10;
  const entrekiaMinutesPerPkg =
    Math.round(ENTREKIA_HOURS_PER_PKG * multiplier * 60 * 10) / 10;

  const fillPct =
    ((packages - MIN_PACKAGES) / (MAX_PACKAGES - MIN_PACKAGES)) * 100;
  const formattedPackages =
    packages >= MAX_PACKAGES
      ? `${formatNumber(MAX_PACKAGES, locale)}+`
      : formatNumber(packages, locale);
  const formattedReadout = t("packagesReadout", {
    formatted: formattedPackages,
  });
  const profilePhrase =
    profile === "single"
      ? t("profileWhatsappPhrase.single")
      : t("profileWhatsappPhrase.multi");

  const whatsappHref = buildWhatsAppUrl(
    t("whatsappMessage", {
      packages: formattedPackages,
      profilePhrase,
      savedHours: formatNumber(savedHours, locale),
    })
  );

  return (
    <section
      id="calculadora"
      className="w-full scroll-mt-20 bg-surface-subtle py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-16">
        {/* Encabezado Centrado */}
        <header className="mb-10 flex flex-col items-center gap-4 text-center">
          <h2 className="font-display text-[28px] font-extrabold leading-[1.15] tracking-[-0.02em] text-midnight-ink text-balance lg:text-[36px]">
            {t("title")}
          </h2>
          <p className="max-w-[600px] font-sans text-[15px] leading-[1.55] text-slate-muted text-pretty">
            {t("subtitle")}
          </p>
        </header>

        {/* Contenedor Central de la Calculadora */}
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7 rounded-2xl border border-outline bg-surface p-6 shadow-elevated sm:p-9">
          {/* 1. Control Deslizante */}
          <div className="flex flex-col gap-3.5">
            <label
              htmlFor="package-slider"
              className="font-display text-[16px] font-bold leading-[1.3] tracking-[-0.01em] text-midnight-ink"
            >
              {t("sliderLabel")}
            </label>

            <div className="pt-1">
              <input
                id="package-slider"
                type="range"
                min={MIN_PACKAGES}
                max={MAX_PACKAGES}
                step={STEP_PACKAGES}
                value={packages}
                onChange={(e) => setPackages(Number(e.target.value))}
                aria-label={t("sliderAriaLabel")}
                aria-valuemin={MIN_PACKAGES}
                aria-valuemax={MAX_PACKAGES}
                aria-valuenow={packages}
                aria-valuetext={formattedReadout}
                className="entrekia-slider"
                style={{
                  background: `linear-gradient(to right, var(--entrekia-accent-blue) 0%, var(--entrekia-accent-blue) ${fillPct.toFixed(2)}%, var(--entrekia-outline-strong) ${fillPct.toFixed(2)}%, var(--entrekia-outline-strong) 100%)`,
                }}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[12px] font-medium text-slate-subtle tabular-nums">
                {formatNumber(MIN_PACKAGES, locale)}
              </span>
              <div className="rounded-lg border border-outline bg-surface px-3.5 py-1.5 shadow-sm">
                <span className="font-mono text-[13px] font-semibold text-midnight-ink tabular-nums">
                  {formattedReadout}
                </span>
              </div>
              <span className="font-mono text-[12px] font-medium text-slate-subtle tabular-nums">
                {formatNumber(MAX_PACKAGES, locale)}+
              </span>
            </div>
          </div>

          {/* 2. Selector de Perfil Operativo */}
          <div>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <span className="font-sans text-[14px] font-medium text-slate-muted">
                {t("profileLabel")}
              </span>
              <div
                role="group"
                aria-label={t("profileAriaLabel")}
                className="flex flex-wrap items-center gap-2.5"
              >
                <button
                  type="button"
                  aria-pressed={profile === "single"}
                  onClick={() => setProfile("single")}
                  className={cn(
                    "rounded-full px-4 py-2 font-sans text-[13px] font-semibold transition-colors duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                    profile === "single"
                      ? "bg-brand-blue text-white"
                      : "border border-outline bg-surface text-slate-muted hover:border-outline-strong"
                  )}
                >
                  {t("profileSingle")}
                </button>
                <button
                  type="button"
                  aria-pressed={profile === "multi"}
                  onClick={() => setProfile("multi")}
                  className={cn(
                    "rounded-full px-4 py-2 font-sans text-[13px] font-semibold transition-colors duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                    profile === "multi"
                      ? "bg-brand-blue text-white"
                      : "border border-outline bg-surface text-slate-muted hover:border-outline-strong"
                  )}
                >
                  {t("profileMulti")}
                </button>
              </div>
            </div>
            <p className="mt-2 font-sans text-xs leading-relaxed text-slate-muted">
              {profile === "single"
                ? t("profileHelp.single")
                : t("profileHelp.multi")}
            </p>
          </div>

          {/* 3. Dos Tarjetas Comparativas Lado a Lado */}
          <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2">
            {/* Tarjeta Izquierda: Operación Manual */}
            <article className="flex h-full flex-col justify-between gap-3 rounded-xl border border-outline bg-surface p-5">
              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-[16px] font-bold text-midnight-ink">
                    {t("manual.title")}
                  </h3>
                  <span className="inline-flex shrink-0 items-center rounded-full border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#B91C1C] tabular-nums dark:border-[#7F2D3F] dark:bg-[#3B1821] dark:text-[#FCA5A5]">
                    {t("minutesPerPkgPill", {
                      minutes: formatNumber(manualMinutesPerPkg, locale),
                    })}
                  </span>
                </div>
                <p className="font-sans text-[13.5px] leading-[1.5] text-slate-subtle">
                  {t("manual.subtitle")}
                </p>
              </div>
              <div className="pt-1">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] text-coral-danger tabular-nums">
                    {t("manual.hoursUnit", {
                      hours: formatNumber(manualHours, locale),
                    })}
                  </span>
                  <span className="font-sans text-[14px] font-medium text-slate-subtle">
                    {t("manual.perMonth")}
                  </span>
                </div>
                <p className="mt-1.5 font-sans text-[12px] text-slate-subtle tabular-nums">
                  {t("manual.weeklyNote", {
                    hours: formatNumber(manualWeekly, locale),
                  })}
                </p>
              </div>
            </article>

            {/* Tarjeta Derecha: Con ENTREKIA */}
            <article className="flex h-full flex-col justify-between gap-3 rounded-xl border-[1.5px] border-accent-blue bg-surface p-5">
              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-[16px] font-bold text-midnight-ink">
                    {t("entrekia.title")}
                  </h3>
                  <span className="inline-flex shrink-0 items-center rounded-full border border-accent-blue/30 bg-ice-surface px-2.5 py-0.5 font-mono text-[11px] font-semibold text-accent-blue tabular-nums">
                    {t("minutesPerPkgPill", {
                      minutes: formatNumber(entrekiaMinutesPerPkg, locale),
                    })}
                  </span>
                </div>
                <p className="font-sans text-[13.5px] leading-[1.5] text-slate-subtle">
                  {t("entrekia.subtitle")}
                </p>
              </div>
              <div className="pt-1">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] text-accent-blue tabular-nums">
                    {t("entrekia.hoursUnit", {
                      hours: formatNumber(entrekiaHours, locale),
                    })}
                  </span>
                  <span className="font-sans text-[14px] font-medium text-slate-subtle">
                    {t("entrekia.perMonth")}
                  </span>
                </div>
                <p className="mt-1.5 font-sans text-[12px] text-slate-subtle tabular-nums">
                  {t("entrekia.weeklyNote", {
                    hours: formatNumber(entrekiaWeekly, locale),
                  })}
                </p>
              </div>
            </article>
          </div>

          {/* 4. Banner de Resultado Positivo */}
          <div
            role="status"
            aria-live="polite"
            className="w-full rounded-lg border border-mint-border bg-mint-surface px-4 py-3.5 text-center"
          >
            <p className="font-sans text-[15px] font-semibold text-emerald-ink tabular-nums">
              {t("savingsBanner", {
                savedHours: formatNumber(savedHours, locale),
                savedPercent: reductionPct,
              })}
            </p>
            <p className="mt-1 font-sans text-[13px] font-medium text-emerald-ink/90 tabular-nums">
              {t("dailyEquivalence", {
                weeklyHours: formatNumber(weeklySaved, locale),
                dailyHours: formatNumber(dailySaved, locale),
              })}
            </p>
          </div>

          {/* 4.5. Transparencia de Fórmula (sin JS extra) */}
          <details className="group rounded-xl border border-outline bg-surface-subtle px-4 py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-sans text-[13px] font-semibold text-accent-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue focus-visible:ring-offset-2 focus-visible:ring-offset-surface-subtle [&::-webkit-details-marker]:hidden">
              <span>{t("formula.summary")}</span>
              <ChevronDown
                className="h-4 w-4 shrink-0 transition-transform duration-150 group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <div className="mt-2.5 space-y-1.5 border-t border-outline pt-2.5 font-sans text-[12.5px] leading-[1.55] text-slate-muted">
              <p>{t("formula.baseReference")}</p>
              <p>{t("formula.multiBranchNote")}</p>
            </div>
          </details>

          {/* 5. CTA y Nota de Transparencia */}
          <div className="flex flex-col items-center gap-3 pt-1">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({
                variant: "primary",
                size: "lg",
                className:
                  "h-auto min-h-12 w-full max-w-full whitespace-normal px-5 py-3 text-center leading-snug sm:w-auto sm:whitespace-nowrap sm:px-7 shadow-[0_10px_24px_-6px_rgba(243,106,19,0.38)]",
              })}
            >
              {t("cta")}
            </a>

            <p className="max-w-[560px] text-center font-sans text-[12px] leading-[1.45] text-slate-subtle">
              {t("estimateNote")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
