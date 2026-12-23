"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  getThemeServerSnapshot,
  getThemeSnapshot,
  subscribeTheme,
  toggleAppTheme,
} from "@/lib/theme";

export interface ThemeToggleProps {
  size?: "sm" | "md";
  showLabel?: boolean;
  className?: string;
}

export function ThemeToggle({
  size = "md",
  showLabel = false,
  className,
}: ThemeToggleProps) {
  const t = useTranslations("Common.themeSwitcher");
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  const isDark = theme === "dark";
  const actionLabel = isDark ? t("switchToLight") : t("switchToDark");

  return (
    <button
      type="button"
      onClick={() => toggleAppTheme()}
      aria-label={actionLabel}
      aria-pressed={isDark}
      title={actionLabel}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border border-outline bg-surface-subtle text-slate-muted transition-colors duration-150 ease-out cursor-pointer select-none",
        "hover:border-outline-strong hover:text-midnight-ink",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue focus-visible:ring-offset-1",
        showLabel
          ? size === "sm"
            ? "h-8 gap-1.5 px-3 font-sans text-[12px] font-semibold"
            : "h-9 gap-1.5 px-3.5 font-sans text-[12.5px] font-semibold"
          : size === "sm"
            ? "h-8 w-8"
            : "h-9 w-9",
        className
      )}
    >
      {/* Zero-flicker: ambos íconos existen en SSR y CSS muestra el correcto antes de hidratar */}
      <Moon className="block h-4 w-4 shrink-0 dark:hidden" aria-hidden="true" />
      <Sun
        className="hidden h-4 w-4 shrink-0 text-brand-amber dark:block"
        aria-hidden="true"
      />
      {showLabel && (
        <>
          <span className="block dark:hidden">{t("darkLabel")}</span>
          <span className="hidden dark:block">{t("lightLabel")}</span>
        </>
      )}
    </button>
  );
}
