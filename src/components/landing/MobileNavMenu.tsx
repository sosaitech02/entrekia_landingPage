"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { buttonVariants } from "@/components/ui/Button";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { SmoothAnchorLink } from "@/components/ui/SmoothAnchorLink";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Link } from "@/i18n/navigation";
import {
  PLATFORM_CATEGORIES,
  type PlatformCategoryId,
} from "@/data/platform-nav";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function MobileNavMenu() {
  const tNav = useTranslations("Nav");
  const tCommon = useTranslations("Common");
  const [open, setOpen] = useState(false);
  const [openCategory, setOpenCategory] = useState<PlatformCategoryId | null>(
    "operacion"
  );

  const whatsappDemoUrl = buildWhatsAppUrl(tCommon("whatsapp.demoMessage"));

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function closeMenu() {
    setOpen(false);
  }

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="mobile-primary-nav"
        aria-label={
          open ? tNav("closeMenuAriaLabel") : tNav("openMenuAriaLabel")
        }
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-outline bg-surface text-midnight-ink transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue cursor-pointer"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div
          id="mobile-primary-nav"
          className="absolute inset-x-0 top-full max-h-[calc(100svh-64px)] overflow-y-auto border-b border-outline bg-surface/98 px-5 pb-6 pt-4 shadow-elevated backdrop-blur-md"
        >
          <nav
            aria-label={tNav("mobileAriaLabel")}
            className="flex flex-col gap-1.5"
          >
            {/* Selector de idioma y tema móvil */}
            <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-outline bg-surface-subtle/60 px-3.5 py-2.5 sm:hidden">
              <span className="font-sans text-[13px] font-semibold text-midnight-ink">
                {tCommon("localeSwitcher.ariaLabel")}
              </span>
              <div className="flex items-center gap-2">
                <LocaleSwitcher size="md" onSwitch={closeMenu} />
                <ThemeToggle size="sm" showLabel />
              </div>
            </div>

            {/* Acordeón táctil de Plataforma (3 categorías) */}
            <div className="mb-1 rounded-xl border border-outline bg-surface-subtle/60 p-2">
              <p className="px-2.5 pb-1.5 pt-1 font-sans text-[11px] font-bold uppercase tracking-[0.08em] text-accent-blue">
                {tNav("links.platform")}
              </p>
              <div className="divide-y divide-outline">
                {PLATFORM_CATEGORIES.map((category) => {
                  const isExpanded = openCategory === category.id;
                  const panelId = `mobile-cat-${category.id}`;
                  return (
                    <div key={category.id} className="py-1">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={panelId}
                        onClick={() =>
                          setOpenCategory(isExpanded ? null : category.id)
                        }
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left font-display text-[14px] font-bold text-midnight-ink cursor-pointer"
                      >
                        <span>{tNav(`categories.${category.id}.label`)}</span>
                        <ChevronDown
                          aria-hidden="true"
                          className={cn(
                            "h-4 w-4 text-slate-muted transition-transform duration-150",
                            isExpanded && "rotate-180 text-accent-blue"
                          )}
                        />
                      </button>

                      {isExpanded && (
                        <div
                          id={panelId}
                          className="mt-1 flex flex-col gap-1 pb-2 pl-2 pr-1"
                        >
                          {category.items.map((item) => (
                            <SmoothAnchorLink
                              key={item.id}
                              href={item.href}
                              prefetch={
                                item.href.startsWith("/track/") ||
                                item.href === "/dashboard"
                                  ? false
                                  : undefined
                              }
                              highlightFeature={item.highlightFeature}
                              onNavigate={closeMenu}
                              className="rounded-lg px-2.5 py-2 transition-colors hover:bg-surface"
                            >
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-sans text-[13.5px] font-semibold text-midnight-ink">
                                  {tNav(`modules.${item.messageKey}.title`)}
                                </span>
                                {item.isRoadmap && (
                                  <span className="rounded-full bg-surface-muted px-2 py-0.5 font-sans text-[10px] font-semibold text-slate-muted">
                                    {tNav("megaMenu.roadmapBadge")}
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 font-sans text-[12px] text-slate-muted">
                                {tNav(`modules.${item.messageKey}.description`)}
                              </p>
                            </SmoothAnchorLink>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <SmoothAnchorLink
                href="/#funcionalidades"
                onNavigate={closeMenu}
                className="mt-1.5 block rounded-lg px-2.5 py-2 font-sans text-[13px] font-semibold text-accent-blue hover:bg-surface"
              >
                {tNav("links.viewAllFeatures")} →
              </SmoothAnchorLink>
            </div>

            {/* Enlaces directos */}
            <SmoothAnchorLink
              href="/#como-funciona"
              onNavigate={closeMenu}
              className="rounded-lg px-3 py-2.5 font-sans text-[15px] font-medium text-slate-muted transition-colors hover:bg-surface-subtle hover:text-midnight-ink"
            >
              {tNav("links.howItWorks")}
            </SmoothAnchorLink>
            <SmoothAnchorLink
              href="/#calculadora"
              onNavigate={closeMenu}
              className="rounded-lg px-3 py-2.5 font-sans text-[15px] font-medium text-slate-muted transition-colors hover:bg-surface-subtle hover:text-midnight-ink"
            >
              {tNav("links.calculator")}
            </SmoothAnchorLink>
            <SmoothAnchorLink
              href="/#empresas-piloto"
              onNavigate={closeMenu}
              className="rounded-lg px-3 py-2.5 font-sans text-[15px] font-semibold text-brand-orange transition-colors hover:bg-cream-surface dark:text-brand-amber"
            >
              {tNav("links.pilotProgram")}
            </SmoothAnchorLink>
            <Link
              href="/track/ETK-4082"
              prefetch={false}
              onClick={closeMenu}
              className="rounded-lg px-3 py-2.5 font-sans text-[15px] font-medium text-slate-muted transition-colors hover:bg-surface-subtle hover:text-midnight-ink"
            >
              {tNav("links.track")}
            </Link>

            <div className="mt-3 flex flex-col gap-2.5 border-t border-outline pt-4">
              <a
                href={whatsappDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeMenu}
                className={buttonVariants({
                  variant: "primary",
                  size: "md",
                  className: "w-full",
                })}
              >
                {tNav("links.requestDemo")}
              </a>
              <Link
                href="/demo"
                onClick={closeMenu}
                className={buttonVariants({
                  variant: "secondary",
                  size: "md",
                  className: "w-full",
                })}
              >
                {tNav("mobileExploreDemoCta")}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
