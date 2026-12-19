"use client";

import { useEffect, type ReactNode } from "react";

export interface SmoothScrollProviderProps {
  children?: ReactNode;
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  useEffect(() => {
    const finePointerQuery = window.matchMedia("(pointer: fine)");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!finePointerQuery.matches || reducedMotionQuery.matches) {
      return;
    }

    let cancelled = false;
    let teardown: (() => void) | undefined;

    const initSmoothScroll = async () => {
      const [{ default: Lenis }, { default: gsap }, { ScrollTrigger }] =
        await Promise.all([
          import("lenis"),
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);

      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);

      const previousScrollBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = "auto";

      const lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1,
      });

      const onLenisScroll = () => {
        ScrollTrigger.update();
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
        lenis.destroy();
        document.documentElement.style.scrollBehavior = previousScrollBehavior;
      };
    };

    void initSmoothScroll();

    return () => {
      cancelled = true;
      teardown?.();
    };
  }, []);

  return children ? <>{children}</> : null;
}
