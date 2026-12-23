"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  BarChart3,
  ChevronDown,
  ClipboardList,
  MapPin,
  MessageCircle,
  Package,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Truck,
  Upload,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { SmoothAnchorLink } from "@/components/ui/SmoothAnchorLink";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import {
  PLATFORM_CATEGORIES,
  type PlatformCategoryId,
  type PlatformIconName,
} from "@/data/platform-nav";

const ICON_MAP: Record<PlatformIconName, LucideIcon> = {
  package: Package,
  clipboard: ClipboardList,
  "shield-alert": ShieldAlert,
  "shield-check": ShieldCheck,
  "qr-code": QrCode,
  "message-circle": MessageCircle,
  "map-pin": MapPin,
  truck: Truck,
  wallet: Wallet,
  "bar-chart": BarChart3,
  upload: Upload,
  sparkles: Sparkles,
};

const HOVER_CLOSE_DELAY_MS = 120;

export interface PlatformMegaMenuProps {
  isActive?: boolean;
}

export function PlatformMegaMenu({ isActive = false }: PlatformMegaMenuProps) {
  const t = useTranslations("Nav");
  const [open, setOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] =
    useState<PlatformCategoryId>("operacion");

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openMenu = useCallback(() => {
    clearCloseTimer();
    setOpen(true);
  }, [clearCloseTimer]);

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, HOVER_CLOSE_DELAY_MS);
  }, [clearCloseTimer]);

  const closeImmediately = useCallback(() => {
    clearCloseTimer();
    setOpen(false);
  }, [clearCloseTimer]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, [clearCloseTimer]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeImmediately();
        triggerRef.current?.focus();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (
        containerRef.current &&
        target &&
        !containerRef.current.contains(target)
      ) {
        closeImmediately();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open, closeImmediately]);

  const activeCategory =
    PLATFORM_CATEGORIES.find((cat) => cat.id === activeCategoryId) ??
    PLATFORM_CATEGORIES[0];

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="platform-mega-menu"
        aria-haspopup="true"
        onClick={() => (open ? closeImmediately() : openMenu())}
        className={cn(
          "relative inline-flex items-center gap-1 whitespace-nowrap rounded px-1.5 py-1 font-sans text-[13.5px] font-medium transition-colors duration-150 ease-out cursor-pointer xl:text-[14px]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue focus-visible:ring-offset-2 focus-visible:ring-offset-surface-canvas",
          open || isActive
            ? "text-accent-blue"
            : "text-slate-muted hover:text-midnight-ink"
        )}
      >
        <span>{t("links.platform")}</span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "h-4 w-4 transition-transform duration-150 ease-out",
            open && "rotate-180 text-accent-blue",
            isActive && "text-accent-blue"
          )}
        />
        {isActive && (
          <span
            aria-hidden="true"
            className="absolute inset-x-1.5 -bottom-[17px] h-[2px] rounded-full bg-accent-blue"
          />
        )}
      </button>

      {/* Lazy-mounted panel: 0 DOM nodes in initial SSR HTML */}
      {open && (
        <div
          id="platform-mega-menu"
          role="region"
          aria-label={t("megaMenu.regionAriaLabel")}
          onMouseEnter={openMenu}
          onMouseLeave={scheduleClose}
          className="fixed left-1/2 top-16 z-50 w-[min(96vw,1060px)] -translate-x-1/2 pt-2.5"
        >
          <div className="grid grid-cols-[240px_1fr_275px] overflow-hidden rounded-2xl border border-outline bg-surface shadow-2xl dark:shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
            {/* Columna Izquierda: 3 Categorías + Pie fijo */}
            <div className="flex flex-col justify-between border-r border-outline bg-surface-subtle p-4">
              <div>
                <p className="mb-2.5 px-2.5 font-sans text-[11px] font-bold uppercase tracking-[0.08em] text-slate-subtle">
                  {t("megaMenu.categoriesHeading")}
                </p>
                <div
                  className="flex flex-col gap-1"
                  role="tablist"
                  aria-label={t("megaMenu.categoriesAriaLabel")}
                >
                  {PLATFORM_CATEGORIES.map((category) => {
                    const isCatActive = category.id === activeCategory.id;
                    return (
                      <button
                        key={category.id}
                        type="button"
                        role="tab"
                        aria-selected={isCatActive}
                        onMouseEnter={() => setActiveCategoryId(category.id)}
                        onFocus={() => setActiveCategoryId(category.id)}
                        onClick={() => setActiveCategoryId(category.id)}
                        className={cn(
                          "w-full rounded-lg border-l-2 px-3 py-2.5 text-left transition-colors duration-150 cursor-pointer",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue",
                          isCatActive
                            ? "border-l-accent-blue bg-surface text-accent-blue shadow-xs"
                            : "border-l-transparent text-midnight-ink hover:bg-surface/70"
                        )}
                      >
                        <span className="block font-display text-[13.5px] font-bold leading-snug">
                          {t(`categories.${category.id}.label`)}
                        </span>
                        <span className="mt-0.5 block font-sans text-[11.5px] leading-snug text-slate-subtle">
                          {t(`categories.${category.id}.subtitle`)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 border-t border-outline pt-3">
                <SmoothAnchorLink
                  href="/#funcionalidades"
                  onNavigate={closeImmediately}
                  className="inline-flex items-center gap-1.5 rounded px-2 py-1 font-sans text-[13px] font-semibold text-accent-blue transition-colors hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
                >
                  <span>{t("links.viewAllFeatures")} →</span>
                </SmoothAnchorLink>
              </div>
            </div>

            {/* Columna Central: Grilla 2x2 de módulos reales */}
            <div className="bg-surface p-5">
              <p className="mb-3 font-sans text-[11px] font-bold uppercase tracking-[0.08em] text-accent-blue">
                {t(`categories.${activeCategory.id}.label`)}
              </p>

              <div className="grid grid-cols-2 gap-3">
                {activeCategory.items.map((item) => {
                  const Icon = ICON_MAP[item.icon];
                  return (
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
                      onNavigate={closeImmediately}
                      className="group flex items-start gap-3 rounded-xl border border-transparent p-3 transition-colors duration-150 hover:border-outline hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ice-surface text-accent-blue transition-colors group-hover:bg-brand-blue group-hover:text-white"
                      >
                        <Icon className="h-4 w-4 stroke-[1.9]" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-display text-[13.5px] font-bold leading-snug text-midnight-ink group-hover:text-accent-blue">
                            {t(`modules.${item.messageKey}.title`)}
                          </span>
                          {item.isRoadmap && (
                            <span className="inline-flex items-center rounded-full bg-surface-muted px-2 py-0.5 font-sans text-[10.5px] font-semibold text-slate-muted">
                              {t("megaMenu.roadmapBadge")}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 font-sans text-[12px] leading-[1.45] text-slate-muted">
                          {t(`modules.${item.messageKey}.description`)}
                        </p>
                      </div>
                    </SmoothAnchorLink>
                  );
                })}
              </div>
            </div>

            {/* Columna Derecha: Destacado */}
            <div className="flex flex-col justify-between border-l border-outline bg-surface-subtle/70 p-5">
              <div>
                <p className="mb-3 font-sans text-[11px] font-bold uppercase tracking-[0.08em] text-slate-subtle">
                  {t("megaMenu.featuredHeading")}
                </p>

                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-outline bg-surface">
                  <Image
                    src="/images/hero-warehouse.webp"
                    alt={t("megaMenu.featuredImageAlt")}
                    fill
                    sizes="240px"
                    className="object-cover"
                  />
                </div>

                <h3 className="mt-3.5 font-display text-[15px] font-bold leading-snug text-midnight-ink">
                  {t("megaMenu.featuredTitle")}
                </h3>
                <p className="mt-1 font-sans text-[12.5px] leading-[1.5] text-slate-muted">
                  {t("megaMenu.featuredDescription")}
                </p>
              </div>

              <Link
                href="/demo"
                onClick={closeImmediately}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-3.5 py-2 font-sans text-[13px] font-semibold text-white transition-colors hover:bg-brand-blue-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                <span>{t("links.exploreDemo")}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
