import { cn } from "@/lib/cn";

export type EntrekiaLogoVariant = "light" | "dark" | "auto";
export type EntrekiaLogoSize = "sm" | "md" | "lg";

export interface EntrekiaLogoProps {
  variant?: EntrekiaLogoVariant;
  showWordmark?: boolean;
  showDescriptor?: boolean;
  descriptor?: string;
  size?: EntrekiaLogoSize;
  className?: string;
}

const SIZE_MAP: Record<
  EntrekiaLogoSize,
  { icon: number; gap: string; wordmark: string; descriptor: string }
> = {
  sm: {
    icon: 28,
    gap: "gap-2",
    wordmark: "text-lg leading-none",
    descriptor: "text-[9px] tracking-[0.12em]",
  },
  md: {
    icon: 36,
    gap: "gap-2.5",
    wordmark: "text-2xl leading-none",
    descriptor: "text-[10px] tracking-[0.14em]",
  },
  lg: {
    icon: 52,
    gap: "gap-4",
    wordmark: "text-4xl leading-none",
    descriptor: "text-[11px] tracking-[0.14em]",
  },
};

export function EntrekiaLogo({
  variant = "light",
  showWordmark = true,
  showDescriptor = false,
  descriptor = "Courier & Delivery Operations Platform",
  size = "md",
  className,
}: EntrekiaLogoProps) {
  const isAuto = variant === "auto";
  const isDark = variant === "dark";

  const primaryProps = isAuto
    ? { className: "fill-[#0065CA] dark:fill-white" }
    : { fill: isDark ? "#FFFFFF" : "#0065CA" };

  const accentProps = isAuto
    ? { className: "fill-[#F36A13] dark:fill-[#F5A158]" }
    : { fill: isDark ? "#F5A158" : "#F36A13" };

  const scale = SIZE_MAP[size];

  return (
    <span
      role="img"
      aria-label="ENTREKIA"
      className={cn("inline-flex items-center select-none", scale.gap, className)}
    >
      <svg
        width={scale.icon}
        height={scale.icon}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* E: 3 trazos horizontales paralelos de longitud progresiva */}
        <rect x="17" y="10" width="17" height="6.5" rx="1.6" {...primaryProps} />
        <rect x="13" y="28.75" width="21" height="6.5" rx="1.6" {...primaryProps} />
        <rect x="9" y="47.5" width="25" height="6.5" rx="1.6" {...primaryProps} />
        {/* Mástil vertical compartido */}
        <rect x="29.5" y="10" width="6.5" height="44" rx="1.6" {...primaryProps} />
        {/* K: diagonal descendente a 45° */}
        <path
          d="M35.5 31.8L53.2 49.5C54.1 50.4 54.1 51.8 53.2 52.7L51.7 54.2C50.8 55.1 49.4 55.1 48.5 54.2L30.8 36.5L35.5 31.8Z"
          {...primaryProps}
        />
        {/* K: diagonal ascendente a 45° de despacho/entrega */}
        <path
          d="M30.8 27.5L48.5 9.8C49.4 8.9 50.8 8.9 51.7 9.8L53.2 11.3C54.1 12.2 54.1 13.6 53.2 14.5L35.5 32.2L30.8 27.5Z"
          {...accentProps}
        />
      </svg>

      {showWordmark && (
        <span aria-hidden="true" className="flex flex-col gap-1">
          <span
            className={cn(
              "font-display font-extrabold tracking-[-0.02em]",
              scale.wordmark,
              isAuto
                ? "text-midnight-ink"
                : isDark
                  ? "text-white"
                  : "text-[#111A2B]"
            )}
          >
            ENTREKIA
          </span>
          {showDescriptor && (
            <span
              className={cn(
                "font-sans font-semibold uppercase leading-none",
                scale.descriptor,
                isAuto
                  ? "text-slate-muted"
                  : isDark
                    ? "text-dark-slate-text"
                    : "text-[#475569]"
              )}
            >
              {descriptor}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
