"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { SmoothAnchorLink } from "@/components/ui/SmoothAnchorLink";
import { usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { PlatformMegaMenu } from "./PlatformMegaMenu";

const TRACKED_SECTIONS = [
  "como-funciona",
  "funcionalidades",
  "calculadora",
  "empresas-piloto",
] as const;

type TrackedSectionId = (typeof TRACKED_SECTIONS)[number];

export function NavbarCenterLinks() {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState<TrackedSectionId | null>(
    null
  );

  useEffect(() => {
    if (pathname !== "/") {
      return;
    }

    const intersecting = new Set<TrackedSectionId>();

    const syncActive = () => {
      if (window.scrollY < 160) {
        setActiveSection(null);
        return;
      }

      let next: TrackedSectionId | null = null;
      for (const id of TRACKED_SECTIONS) {
        if (intersecting.has(id)) {
          next = id;
          break;
        }
      }
      setActiveSection(next);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as TrackedSectionId;
          if (!TRACKED_SECTIONS.includes(id)) continue;
          if (entry.isIntersecting) {
            intersecting.add(id);
          } else {
            intersecting.delete(id);
          }
        }
        syncActive();
      },
      {
        rootMargin: "-20% 0px -60% 0px",
        threshold: 0,
      }
    );

    const observedNodes = new Map<TrackedSectionId, Element>();

    const observeSections = () => {
      for (const id of TRACKED_SECTIONS) {
        const el = document.getElementById(id);
        const current = observedNodes.get(id);
        if (el && el !== current) {
          if (current) {
            observer.unobserve(current);
          }
          observer.observe(el);
          observedNodes.set(id, el);
        }
      }
    };

    observeSections();

    // Re-bind when next/dynamic swaps skeletons for real below-the-fold sections
    const mainEl = document.querySelector("main");
    const mutationObserver = mainEl
      ? new MutationObserver(() => observeSections())
      : null;
    if (mainEl && mutationObserver) {
      mutationObserver.observe(mainEl, { childList: true, subtree: true });
    }

    const onScroll = () => {
      if (window.scrollY < 160) {
        setActiveSection(null);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("entrekia:scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      mutationObserver?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("entrekia:scroll", onScroll);
    };
  }, [pathname]);

  const currentSection = pathname === "/" ? activeSection : null;

  return (
    <nav
      aria-label={t("primaryAriaLabel")}
      className="hidden items-center lg:flex lg:gap-3 xl:gap-7"
    >
      <PlatformMegaMenu isActive={currentSection === "funcionalidades"} />

      <SmoothAnchorLink
        href="/#como-funciona"
        className={cn(
          "relative whitespace-nowrap rounded py-1 font-sans text-[13.5px] font-medium transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue focus-visible:ring-offset-2 focus-visible:ring-offset-surface-canvas xl:text-[14px]",
          currentSection === "como-funciona"
            ? "font-semibold text-accent-blue"
            : "text-slate-muted hover:text-midnight-ink"
        )}
      >
        {t("links.howItWorks")}
        {currentSection === "como-funciona" && (
          <span
            aria-hidden="true"
            className="absolute inset-x-0 -bottom-[17px] h-[2px] rounded-full bg-accent-blue"
          />
        )}
      </SmoothAnchorLink>

      <SmoothAnchorLink
        href="/#calculadora"
        className={cn(
          "relative whitespace-nowrap rounded py-1 font-sans text-[13.5px] font-medium transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue focus-visible:ring-offset-2 focus-visible:ring-offset-surface-canvas xl:text-[14px]",
          currentSection === "calculadora"
            ? "font-semibold text-accent-blue"
            : "text-slate-muted hover:text-midnight-ink"
        )}
      >
        {t("links.calculator")}
        {currentSection === "calculadora" && (
          <span
            aria-hidden="true"
            className="absolute inset-x-0 -bottom-[17px] h-[2px] rounded-full bg-accent-blue"
          />
        )}
      </SmoothAnchorLink>

      <SmoothAnchorLink
        href="/#empresas-piloto"
        className={cn(
          "relative whitespace-nowrap rounded py-1 font-sans text-[13.5px] font-semibold transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-surface-canvas xl:text-[14px]",
          currentSection === "empresas-piloto"
            ? "text-accent-blue"
            : "text-brand-orange hover:opacity-85 dark:text-brand-amber"
        )}
      >
        {t("links.pilotProgram")}
        {currentSection === "empresas-piloto" && (
          <span
            aria-hidden="true"
            className="absolute inset-x-0 -bottom-[17px] h-[2px] rounded-full bg-accent-blue"
          />
        )}
      </SmoothAnchorLink>
    </nav>
  );
}
