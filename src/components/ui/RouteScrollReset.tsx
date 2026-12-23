"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { LOCALE_SCROLL_RESTORE_KEY } from "@/lib/scrollytelling-bridge";
import { syncThemeFromStorage } from "@/lib/theme";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * 1. Sincroniza `html[data-theme]` desde `localStorage` antes de pintar al montar o cambiar `locale`
 *    (blinda React 19 Strict Mode y remounts de `[locale]` sin `setState` en efectos).
 * 2. Limpia de forma incondicional `html[data-locale-switching]` al asentarse un nuevo `locale`
 *    (garantiza fade-in 0.72 -> 1 en 180ms incluso en rutas PPR con <Suspense> y Strict Mode).
 * 3. Resetea el scroll a `y = 0` de forma determinista al navegar entre rutas lógicas distintas
 *    (sin disparar reset al alternar solo de idioma `/` <-> `/en`).
 */
export function RouteScrollReset() {
  const locale = useLocale();
  const pathname = usePathname();
  const prevPathnameRef = useRef<string | null>(null);

  useIsomorphicLayoutEffect(() => {
    syncThemeFromStorage();
  }, [locale]);

  // Limpieza determinista del estado visual de cross-fade al montar/actualizar `locale`
  // Doble rAF: asegura que el primer frame del nuevo locale pinte en 0.72 y haga fade-in real a 1 en 180ms
  useEffect(() => {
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
  }, [locale, pathname]);

  // Reset determinista a y = 0 solo al cambiar la ruta lógica (sin prefijo de idioma)
  useEffect(() => {
    if (prevPathnameRef.current === null) {
      prevPathnameRef.current = pathname;
      return;
    }

    if (prevPathnameRef.current === pathname) {
      return;
    }

    prevPathnameRef.current = pathname;

    if (window.location.hash) {
      return;
    }

    try {
      if (window.sessionStorage.getItem(LOCALE_SCROLL_RESTORE_KEY)) {
        return;
      }
    } catch {
      // Ignore storage failures in restricted contexts
    }

    const resetTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    resetTop();
    const rafId = window.requestAnimationFrame(() => {
      resetTop();
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [pathname]);

  return null;
}
