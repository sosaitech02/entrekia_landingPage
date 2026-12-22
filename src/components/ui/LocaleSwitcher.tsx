"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import {
  LOCALE_SCROLL_RESTORE_KEY,
  readScrollytellingRuntimeState,
  type LocaleScrollRestorePayload,
} from "@/lib/scrollytelling-bridge";

export interface LocaleSwitcherProps {
  size?: "sm" | "md";
  onSwitch?: () => void;
  className?: string;
}

export function LocaleSwitcher({
  size = "sm",
  onSwitch,
  className,
}: LocaleSwitcherProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("Common");
  const pathname = usePathname();
  const router = useRouter();

  function handleSelect(nextLocale: AppLocale) {
    if (nextLocale === locale) return;

    const search = typeof window !== "undefined" ? window.location.search : "";
    const hash = typeof window !== "undefined" ? window.location.hash : "";

    try {
      const scrolly = readScrollytellingRuntimeState();
      const payload: LocaleScrollRestorePayload = {
        y: window.scrollY,
        hash,
        pathname,
        inScrollytelling: Boolean(scrolly?.inScrollytelling),
        scrollyProgress: scrolly?.scrollyProgress ?? 0,
        ts: Date.now(),
      };
      window.sessionStorage.setItem(
        LOCALE_SCROLL_RESTORE_KEY,
        JSON.stringify(payload)
      );
    } catch {
      // Ignore storage failures in restricted contexts
    }

    onSwitch?.();
    router.replace(`${pathname}${search}${hash}`, {
      locale: nextLocale,
      scroll: false,
    });
  }

  const buttonBase = cn(
    "inline-flex items-center justify-center rounded-md font-mono font-semibold uppercase tracking-[0.04em] transition-colors duration-150 ease-out cursor-pointer",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-1",
    size === "sm" ? "h-7 px-2 text-[11.5px]" : "h-8 px-2.5 text-[12px]"
  );

  return (
    <div
      role="group"
      aria-label={t("localeSwitcher.ariaLabel")}
      className={cn(
        "inline-flex shrink-0 items-center rounded-lg border border-outline bg-surface-subtle p-0.5",
        className
      )}
    >
      <button
        type="button"
        onClick={() => handleSelect("es")}
        aria-current={locale === "es" ? "true" : undefined}
        aria-label={t("localeSwitcher.switchToEs")}
        className={cn(
          buttonBase,
          locale === "es"
            ? "bg-[#0065CA] text-white shadow-xs"
            : "text-slate-muted hover:text-midnight-ink"
        )}
      >
        {t("localeSwitcher.esLabel")}
      </button>
      <button
        type="button"
        onClick={() => handleSelect("en")}
        aria-current={locale === "en" ? "true" : undefined}
        aria-label={t("localeSwitcher.switchToEn")}
        className={cn(
          buttonBase,
          locale === "en"
            ? "bg-[#0065CA] text-white shadow-xs"
            : "text-slate-muted hover:text-midnight-ink"
        )}
      >
        {t("localeSwitcher.enLabel")}
      </button>
    </div>
  );
}
