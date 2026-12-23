"use client";

import { useEffect } from "react";

const HIGHLIGHT_CLASSES = [
  "ring-2",
  "ring-accent-blue",
  "ring-offset-2",
  "ring-offset-surface-canvas",
  "shadow-elevated",
  "-translate-y-0.5",
  "bg-ice-surface/50",
] as const;

export function FeatureHighlightListener() {
  useEffect(() => {
    let activeEl: HTMLElement | null = null;
    let clearTimer: number | null = null;

    const clearCurrent = () => {
      if (clearTimer !== null) {
        window.clearTimeout(clearTimer);
        clearTimer = null;
      }
      if (activeEl) {
        activeEl.classList.remove(...HIGHLIGHT_CLASSES);
        activeEl = null;
      }
    };

    const onHighlight = (event: Event) => {
      const slug = (event as CustomEvent<string>).detail;
      if (!slug || typeof slug !== "string") return;

      clearCurrent();

      const target = document.querySelector<HTMLElement>(
        `[data-feature-slug="${slug}"]`
      );
      if (!target) return;

      // Opcionalmente solo resalta la tarjeta si está en vista
      const rect = target.getBoundingClientRect();
      const inView = rect.top >= 48 && rect.bottom <= window.innerHeight;
      if (!inView) return;

      activeEl = target;
      target.classList.add(...HIGHLIGHT_CLASSES);

      clearTimer = window.setTimeout(() => {
        clearCurrent();
      }, 1600);
    };

    window.addEventListener("entrekia:highlight-feature", onHighlight);
    return () => {
      window.removeEventListener("entrekia:highlight-feature", onHighlight);
      clearCurrent();
    };
  }, []);

  return null;
}
