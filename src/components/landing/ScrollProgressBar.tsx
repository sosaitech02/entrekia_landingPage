"use client";

import { useEffect, useRef } from "react";

export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const el = barRef.current;
      if (!el) return;

      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        0
      );

      if (maxScroll <= 80 || window.scrollY <= 0) {
        el.style.opacity = "0";
        el.style.transform = "scaleX(0)";
        return;
      }

      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      el.style.opacity = "1";
      el.style.transform = `scaleX(${progress})`;
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(document.documentElement);
    if (document.body) {
      resizeObserver.observe(document.body);
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.addEventListener("entrekia:scroll", scheduleUpdate, { passive: true });
    window.addEventListener("load", scheduleUpdate);

    scheduleUpdate();
    const hydrateTimer = window.setTimeout(scheduleUpdate, 350);

    return () => {
      window.clearTimeout(hydrateTimer);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("entrekia:scroll", scheduleUpdate);
      window.removeEventListener("load", scheduleUpdate);
      resizeObserver.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 left-0 right-0 z-10 h-[3px]"
    >
      <div
        ref={barRef}
        style={{
          transform: "scaleX(0)",
          transformOrigin: "left center",
          willChange: "transform",
          opacity: 0,
        }}
        className="h-full w-full bg-gradient-to-r from-[#0065CA] via-[#11A1E8] to-[#F36A13]"
      />
    </div>
  );
}
