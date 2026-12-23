"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import {
  LOCALE_SCROLL_RESTORE_KEY,
  readScrollytellingRuntimeState,
  type LocaleScrollRestorePayload,
} from "@/lib/scrollytelling-bridge";

const SWITCH_SAFETY_TIMEOUT_MS = 1200;

let globalSwitchSafetyTimer: number | null = null;

function scheduleGlobalSwitchSafetyReset() {
  if (typeof window === "undefined") return;
  if (globalSwitchSafetyTimer !== null) {
    window.clearTimeout(globalSwitchSafetyTimer);
  }
  globalSwitchSafetyTimer = window.setTimeout(() => {
    delete document.documentElement.dataset.localeSwitching;
    globalSwitchSafetyTimer = null;
  }, SWITCH_SAFETY_TIMEOUT_MS);
}

function clearGlobalSwitchSafetyReset() {
  if (typeof window === "undefined") return;
  if (globalSwitchSafetyTimer !== null) {
    window.clearTimeout(globalSwitchSafetyTimer);
    globalSwitchSafetyTimer = null;
  }
}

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
  const [isPending, startTransition] = useTransition();
  const [pendingLocale, setPendingLocale] = useState<AppLocale | null>(null);
  const wasPendingRef = useRef(false);

  const optimisticLocale: AppLocale =
    isPending && pendingLocale ? pendingLocale : locale;

  // Si la transición concluye sin desmontar esta instancia, limpia `data-locale-switching` en el siguiente frame
  useEffect(() => {
    if (isPending) {
      wasPendingRef.current = true;
      return;
    }
    if (!wasPendingRef.current) return;
    wasPendingRef.current = false;
    clearGlobalSwitchSafetyReset();

    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        delete document.documentElement.dataset.localeSwitching;
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [isPending, locale]);

  function handleSelect(nextLocale: AppLocale) {
    if (nextLocale === optimisticLocale) return;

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

    // 1. Indicador optimista inmediato (0 ms)
    setPendingLocale(nextLocale);

    // 2. Cross-fade sutil solo en `[data-locale-content]` (sin velo ni blur)
    document.documentElement.dataset.localeSwitching = "true";
    scheduleGlobalSwitchSafetyReset();

    // 3. Navegación inmediata dentro de `startTransition` conservando scroll, ?tab y #hash
    onSwitch?.();
    startTransition(() => {
      router.replace(`${pathname}${search}${hash}`, {
        locale: nextLocale,
        scroll: false,
      });
    });
  }

  const buttonBase = cn(
    "relative z-10 inline-flex items-center justify-center rounded-full font-mono font-semibold uppercase tracking-[0.04em] transition-colors duration-[180ms] ease-out cursor-pointer select-none",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue focus-visible:ring-offset-1",
    size === "sm" ? "h-7 min-w-[34px] px-2 text-[11.5px]" : "h-8 min-w-[40px] px-2.5 text-[12px]"
  );

  return (
    <div
      role="group"
      aria-label={t("localeSwitcher.ariaLabel")}
      className={cn(
        "relative inline-grid shrink-0 grid-cols-2 rounded-full border border-outline bg-surface-muted p-0.5",
        className
      )}
    >
      {/* Pill deslizante inmediato (180 ms) */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-brand-blue shadow-xs transition-transform duration-[180ms] ease-out motion-reduce:transition-none",
          optimisticLocale === "en" ? "translate-x-full" : "translate-x-0"
        )}
      />

      <button
        type="button"
        onClick={() => handleSelect("es")}
        aria-current={optimisticLocale === "es" ? "true" : undefined}
        aria-label={t("localeSwitcher.switchToEs")}
        className={cn(
          buttonBase,
          optimisticLocale === "es"
            ? "text-white"
            : "text-slate-muted hover:text-midnight-ink"
        )}
      >
        {t("localeSwitcher.esLabel")}
      </button>

      <button
        type="button"
        onClick={() => handleSelect("en")}
        aria-current={optimisticLocale === "en" ? "true" : undefined}
        aria-label={t("localeSwitcher.switchToEn")}
        className={cn(
          buttonBase,
          optimisticLocale === "en"
            ? "text-white"
            : "text-slate-muted hover:text-midnight-ink"
        )}
      >
        {t("localeSwitcher.enLabel")}
      </button>
    </div>
  );
}
