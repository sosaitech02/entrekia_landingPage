"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "@/i18n/navigation";
import { LOCALE_SCROLL_RESTORE_KEY } from "@/lib/scrollytelling-bridge";

/**
 * Resetea el scroll a `y = 0` de forma determinista al navegar entre rutas lógicas
 * distintas (ej. `/` -> `/track/ETK-4082`, `/en` -> `/en/demo`, `/dashboard`),
 * sin interferir con cambios de idioma (`/` <-> `/en`) ni con enlaces `#hash`.
 */
export function RouteScrollReset() {
  const pathname = usePathname();
  const prevPathnameRef = useRef<string | null>(null);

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
