"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function RouteTransitionBar() {
  const pathname = usePathname();
  const barRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const previousPathRef = useRef(pathname);

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => {
    const startTransition = () => {
      const el = barRef.current;
      if (!el) return;

      clearTimers();
      activeRef.current = true;

      el.style.transition = "none";
      el.style.opacity = "1";
      el.style.transform = "scaleX(0.14)";

      // Force style commit, then glide to 85% while route loads
      void el.offsetWidth;
      el.style.transition = "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)";
      el.style.transform = "scaleX(0.85)";

      // Safety fade-out in case a navigation is cancelled
      const safetyId = window.setTimeout(() => {
        if (!activeRef.current) return;
        activeRef.current = false;
        el.style.transition = "opacity 240ms ease-out";
        el.style.opacity = "0";
      }, 4500);
      timersRef.current.push(safetyId);
    };

    const handleDocumentClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0
      ) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:")
      ) {
        return;
      }

      try {
        const dest = new URL(anchor.href, window.location.origin);
        if (dest.origin !== window.location.origin) return;
        if (dest.pathname === window.location.pathname) return;
        startTransition();
      } catch {
        // Ignore malformed URLs
      }
    };

    document.addEventListener("click", handleDocumentClick, true);
    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
      clearTimers();
    };
  }, []);

  // Complete progress bar smoothly whenever pathname settles
  useEffect(() => {
    if (previousPathRef.current === pathname) return;
    previousPathRef.current = pathname;

    const el = barRef.current;
    if (!el) return;

    clearTimers();
    activeRef.current = false;

    el.style.opacity = "1";
    el.style.transition = "transform 160ms ease-out";
    el.style.transform = "scaleX(1)";

    const fadeId = window.setTimeout(() => {
      el.style.transition = "opacity 280ms ease-out";
      el.style.opacity = "0";
      const resetId = window.setTimeout(() => {
        el.style.transition = "none";
        el.style.transform = "scaleX(0)";
      }, 290);
      timersRef.current.push(resetId);
    }, 120);

    timersRef.current.push(fadeId);
  }, [pathname]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-0 z-[70] h-[2.5px] bg-transparent"
    >
      <div
        ref={barRef}
        style={{
          transform: "scaleX(0)",
          transformOrigin: "left center",
          willChange: "transform, opacity",
          opacity: 0,
        }}
        className="h-full w-full bg-gradient-to-r from-[#0065CA] via-[#11A1E8] to-[#F36A13]"
      />
    </div>
  );
}
