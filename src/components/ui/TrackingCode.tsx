import { cn } from "@/lib/cn";
import { CopyCodeButton } from "./CopyCodeButton";

export interface TrackingCodeProps {
  code: string;
  copyable?: boolean;
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<TrackingCodeProps["size"]>, string> = {
  sm: "text-xs",
  md: "text-[13px]",
  lg: "text-[15px]",
};

export function TrackingCode({
  code,
  copyable = false,
  variant = "light",
  size = "md",
  className,
}: TrackingCodeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-mono font-semibold tabular-nums tracking-[-0.01em]",
        SIZE_CLASSES[size],
        variant === "dark" ? "text-white" : "text-midnight-ink",
        className
      )}
    >
      <span>{code}</span>
      {copyable && <CopyCodeButton code={code} variant={variant} />}
    </span>
  );
}
