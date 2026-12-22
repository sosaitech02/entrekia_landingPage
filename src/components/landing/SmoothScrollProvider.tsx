"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { useLocale } from "next-intl";
import type Lenis from "lenis";
import { usePathname } from "@/i18n/navigation";
import {
  LOCALE_SCROLL_RESTORE_KEY,
  LOCALE_SCROLL_RESTORE_TTL_MS,
  LOCALE_TRANSITION_END_EVENT,
  SCROLLYTELLING_READY_EVENT,
  readScrollytellingRuntimeState,
  type LocaleScrollRestorePayload,
} from "@/lib/scrollytelling-bridge";

export interface ScrollToHashOptions {
  highlightFeature?: string;
}

export interface SmoothNavigationContextValue {
  scrollToHash: (hash: string, options?: ScrollToHashOptions) => void;
  scrollToTop: () => void;
}

const SmoothNavigationContext =
  createContext<SmoothNavigationContextValue | null>(null);

const ANCHOR_TOP_OFFSET = 88;

function cleanHashId(hash: string): string {
  return hash.replace(/^\/?#/, "").trim();
}

function dispatchFeatureHighlight(slug?: string) {
  if (!slug || typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<string>("entrekia:highlight-feature", { detail: slug })
  );
}

function consumeLocaleScrollRestore(
  expectedPathname: string
): LocaleScrollRestorePayload | null {
  try {
    const raw = window.sessionStorage.getItem(LOCALE_SCROLL_RESTORE_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(LOCALE_SCROLL_RESTORE_KEY);
    const parsed = JSON.parse(raw) as LocaleScrollRestorePayload;
    if (
      typeof parsed?.ts !== "number" ||
      Date.now() - parsed.ts >= LOCALE_SCROLL_RESTORE_TTL_MS ||
      parsed.pathname !== expectedPathname
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export interface SmoothScrollProviderProps {
  children?: ReactNode;
}

/**
 * Montado exclusivamente en `/` (src/app/[locale]/page.tsx).
 * Inicializa Lenis + ticker GSAP solo en desktop con puntero fino y sin prefers-reduced-motion.
 */
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const locale = useLocale();
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const scrollTriggerRef = useRef<
    typeof import("gsap/ScrollTrigger").ScrollTrigger | null
  >(null);
  const restoredForLocaleRef = useRef<string | null>(null);

  useEffect(() => {
    const finePointerQuery = window.matchMedia("(pointer: fine)");
    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    if (!finePointerQuery.matches || reducedMotionQuery.matches) {
      return;
    }

    let cancelled = false;
    let teardown: (() => void) | undefined;

    const initSmoothScroll = async () => {
      const [{ default: LenisCtor }, { default: gsap }, { ScrollTrigger }] =
        await Promise.all([
          import("lenis"),
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);

      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);
      scrollTriggerRef.current = ScrollTrigger;

      const lenis = new LenisCtor({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1,
      });

      lenisRef.current = lenis;

      const onLenisScroll = () => {
        ScrollTrigger.update();
        window.dispatchEvent(new Event("entrekia:scroll"));
      };

      const onGsapTick = (time: number) => {
        lenis.raf(time * 1000);
      };

      lenis.on("scroll", onLenisScroll);
      gsap.ticker.add(onGsapTick);
      gsap.ticker.lagSmoothing(0);

      teardown = () => {
        gsap.ticker.remove(onGsapTick);
        lenis.off("scroll", onLenisScroll);
        lenis.stop();
        lenis.destroy();
        if (lenisRef.current === lenis) {
          lenisRef.current = null;
        }
      };
    };

    void initSmoothScroll();

    return () => {
      cancelled = true;
      teardown?.();
    };
  }, []);

  const scrollToHash = useCallback(
    (hash: string, options?: ScrollToHashOptions) => {
      const cleanId = cleanHashId(hash);
      if (!cleanId) return;

      const el = document.getElementById(cleanId);
      if (!el) return;

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      let targetY: number;

      if (cleanId === "como-funciona") {
        // Aterrizar siempre al inicio exacto del <section> / Escena 1
        const st = scrollTriggerRef.current?.getById("entrekia-scrollytelling");
        if (st && typeof st.start === "number") {
          targetY = Math.max(0, st.start);
        } else {
          const pinSpacer = el.querySelector<HTMLElement>(".pin-spacer");
          const anchorEl = pinSpacer ?? el;
          targetY = Math.max(
            0,
            anchorEl.getBoundingClientRect().top +
              window.scrollY -
              ANCHOR_TOP_OFFSET
          );
        }
      } else {
        // Siempre al inicio exacto del <section> con margen superior -88px
        targetY = Math.max(
          0,
          el.getBoundingClientRect().top + window.scrollY - ANCHOR_TOP_OFFSET
        );
      }

      // Preservar pathname actual (incluyendo `/en`) al actualizar el hash
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}#${cleanId}`
      );

      const lenis = lenisRef.current;
      if (lenis && !reducedMotion) {
        lenis.scrollTo(targetY, {
          duration: 0.85,
          easing: (t) => 1 - Math.pow(1 - t, 3),
          lock: false,
        });
      } else {
        window.scrollTo({
          top: targetY,
          left: 0,
          behavior: reducedMotion ? "auto" : "smooth",
        });
      }

      if (options?.highlightFeature) {
        const slug = options.highlightFeature;
        window.setTimeout(() => dispatchFeatureHighlight(slug), 550);
      }
    },
    []
  );

  const scrollToTop = useCallback(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname);
    }

    const lenis = lenisRef.current;
    if (lenis && !reducedMotion) {
      lenis.scrollTo(0, {
        duration: 0.85,
        easing: (t) => 1 - Math.pow(1 - t, 3),
        lock: false,
      });
    } else {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }
  }, []);

  // Restauración limpia tras cambio de idioma (`ES <-> EN`) en 4 escenarios (Hero, sección, scrollytelling fijado, #hash)
  useEffect(() => {
    const saved = consumeLocaleScrollRestore(pathname);

    if (saved) {
      restoredForLocaleRef.current = locale;
      let cancelled = false;
      let executed = false;

      const applyRestore = async () => {
        if (executed || cancelled) return;
        executed = true;

        if (document.fonts?.ready) {
          try {
            await document.fonts.ready;
          } catch {
            // Continue even if fonts.ready rejects
          }
        }
        if (cancelled) return;

        window.requestAnimationFrame(() => {
          if (cancelled) return;

          const stApi = scrollTriggerRef.current;
          stApi?.refresh();
          lenisRef.current?.resize();

          let targetY = saved.y;
          if (saved.inScrollytelling) {
            const st = stApi?.getById("entrekia-scrollytelling");
            const bridge = readScrollytellingRuntimeState();
            const start =
              typeof st?.start === "number" ? st.start : bridge?.start;
            const end = typeof st?.end === "number" ? st.end : bridge?.end;
            if (typeof start === "number" && typeof end === "number" && end > start) {
              targetY = Math.max(
                0,
                start + saved.scrollyProgress * (end - start)
              );
            }
          }

          lenisRef.current?.scrollTo(targetY, {
            immediate: true,
            force: true,
          });
          window.scrollTo({ top: targetY, left: 0, behavior: "instant" });
          stApi?.update();
          window.dispatchEvent(new Event("entrekia:scroll"));
          window.dispatchEvent(new CustomEvent(LOCALE_TRANSITION_END_EVENT));
        });
      };

      const isAlreadyReady =
        Boolean(scrollTriggerRef.current?.getById("entrekia-scrollytelling")) ||
        Boolean(readScrollytellingRuntimeState());

      if (isAlreadyReady) {
        void applyRestore();
        return () => {
          cancelled = true;
        };
      }

      const onReady = () => {
        void applyRestore();
      };
      window.addEventListener(SCROLLYTELLING_READY_EVENT, onReady, {
        once: true,
      });
      // Timeout de seguridad de 600ms para móvil o prefers-reduced-motion
      const fallbackTimer = window.setTimeout(() => {
        void applyRestore();
      }, 600);

      return () => {
        cancelled = true;
        window.removeEventListener(SCROLLYTELLING_READY_EVENT, onReady);
        window.clearTimeout(fallbackTimer);
      };
    }

    // Si no fue un cambio de idioma pero entramos a `/` con hash (ej. `/demo` -> `/#calculadora`)
    if (restoredForLocaleRef.current === locale) {
      return;
    }

    const initialHash = cleanHashId(window.location.hash);
    if (!initialHash) return;

    const timer = window.setTimeout(() => {
      scrollTriggerRef.current?.refresh();
      scrollToHash(initialHash);
    }, 220);

    return () => window.clearTimeout(timer);
  }, [locale, pathname, scrollToHash]);

  const value = useMemo<SmoothNavigationContextValue>(
    () => ({ scrollToHash, scrollToTop }),
    [scrollToHash, scrollToTop]
  );

  return (
    <SmoothNavigationContext.Provider value={value}>
      {children}
    </SmoothNavigationContext.Provider>
  );
}

export function useSmoothNavigation(): SmoothNavigationContextValue {
  const ctx = useContext(SmoothNavigationContext);
  if (ctx) return ctx;

  return {
    scrollToHash: (hash: string) => {
      const cleanId = cleanHashId(hash);
      const el = document.getElementById(cleanId);
      if (el) {
        const y = Math.max(
          0,
          el.getBoundingClientRect().top + window.scrollY - ANCHOR_TOP_OFFSET
        );
        window.scrollTo({ top: y, behavior: "smooth" });
      }
    },
    scrollToTop: () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
  };
}
