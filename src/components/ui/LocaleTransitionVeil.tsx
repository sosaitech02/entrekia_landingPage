"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import {
  LOCALE_TRANSITION_END_EVENT,
  LOCALE_TRANSITION_START_EVENT,
  type LocaleTransitionStartDetail,
} from "@/lib/scrollytelling-bridge";

const FAILSAFE_TIMEOUT_MS = 500;
const FADE_IN_MS = 120;
const FADE_OUT_MS = 180;

/**
 * Hermano de `{children}` en `src/app/[locale]/layout.tsx` (NUNCA wrapper).
 * Cubre el breve desmontaje del `pin-spacer` al cambiar `ES <-> EN` usando únicamente `opacity`.
 */
export function LocaleTransitionVeil() {
  const locale = useLocale();
  const pathname = usePathname();
  const veilRef = useRef<HTMLDivElement | null>(null);
  const failsafeTimerRef = useRef<number | null>(null);
  const activeRef = useRef(false);
  const prevLocaleRef = useRef(locale);

  useEffect(() => {
    const clearFailsafe = () => {
      if (failsafeTimerRef.current !== null) {
        window.clearTimeout(failsafeTimerRef.current);
        failsafeTimerRef.current = null;
      }
    };

    const hideVeil = () => {
      clearFailsafe();
      activeRef.current = false;
      const el = veilRef.current;
      if (!el) return;
      el.style.transition = `opacity ${FADE_OUT_MS}ms ease-out`;
      el.style.opacity = "0";
    };

    const handleStart = (event: Event) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      const el = veilRef.current;
      if (!el) return;

      const detail = (event as CustomEvent<LocaleTransitionStartDetail>).detail;
      const isDark = Boolean(detail?.dark);

      clearFailsafe();
      activeRef.current = true;
      el.style.backgroundColor = isDark
        ? "rgba(8, 41, 75, 0.72)"
        : "rgba(255, 255, 255, 0.78)";
      el.style.transition = `opacity ${FADE_IN_MS}ms ease-out`;
      el.style.opacity = "1";

      // Failsafe obligatorio: garantiza fade-out aunque algún evento de cierre no llegue
      failsafeTimerRef.current = window.setTimeout(() => {
        hideVeil();
      }, FAILSAFE_TIMEOUT_MS);
    };

    const handleEnd = () => {
      if (!activeRef.current) return;
      hideVeil();
    };

    window.addEventListener(LOCALE_TRANSITION_START_EVENT, handleStart);
    window.addEventListener(LOCALE_TRANSITION_END_EVENT, handleEnd);

    return () => {
      clearFailsafe();
      window.removeEventListener(LOCALE_TRANSITION_START_EVENT, handleStart);
      window.removeEventListener(LOCALE_TRANSITION_END_EVENT, handleEnd);
    };
  }, []);

  // En subrutas (`/demo`, `/track/[code]`, `/dashboard`), cierra el velo en cuanto asienta el nuevo `locale`
  useEffect(() => {
    if (prevLocaleRef.current === locale) return;
    prevLocaleRef.current = locale;

    if (pathname === "/" || !activeRef.current) return;

    const rafId = window.requestAnimationFrame(() => {
      window.dispatchEvent(new CustomEvent(LOCALE_TRANSITION_END_EVENT));
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [locale, pathname]);

  return (
    <div
      ref={veilRef}
      aria-hidden="true"
      style={{ opacity: 0 }}
      className="pointer-events-none fixed inset-0 z-[80] bg-white/75 backdrop-blur-[2px] transition-opacity duration-[180ms] ease-out motion-reduce:hidden"
    />
  );
}
