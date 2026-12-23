import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface SectionHeaderProps {
  eyebrow: string;
  title: ReactNode;
  subtitle?: string;
  align?: "left" | "center";
  theme?: "light" | "dark";
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = "center",
  theme = "light",
  className,
}: SectionHeaderProps) {
  const isCentered = align === "center";
  const isDark = theme === "dark";

  return (
    <header
      className={cn(
        "flex flex-col gap-3.5",
        isCentered ? "items-center text-center mx-auto max-w-3xl" : "items-start text-left max-w-2xl",
        className
      )}
    >
      <span
        className={cn(
          "font-sans text-[12px] font-bold uppercase tracking-[0.08em] leading-tight",
          isDark ? "text-brand-cyan" : "text-accent-blue"
        )}
      >
        {eyebrow}
      </span>

      <h2
        className={cn(
          "font-display font-extrabold tracking-[-0.02em] leading-[1.14] text-[28px] sm:text-[34px] lg:text-[38px] text-balance",
          isDark ? "text-white" : "text-midnight-ink"
        )}
      >
        {title}
      </h2>

      {subtitle && (
        <p
          className={cn(
            "font-sans text-[15px] sm:text-[16px] leading-[1.6] max-w-2xl",
            isDark ? "text-dark-slate-text" : "text-slate-muted"
          )}
        >
          {subtitle}
        </p>
      )}
    </header>
  );
}
