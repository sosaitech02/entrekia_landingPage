import { cn } from "@/lib/cn";
import type { PackageStatus } from "@/types/courier";

export const PACKAGE_STATUS_META: Record<
  PackageStatus,
  {
    label: string;
    containerClass: string;
    dotClass: string;
  }
> = {
  pre_alerted: {
    label: "Pre-alertado",
    containerClass:
      "bg-surface-muted text-slate-muted border-outline dark:bg-[#142C47] dark:text-[#CBD5E1] dark:border-[#35557A]",
    dotClass: "bg-slate-subtle dark:bg-[#9FB3C8]",
  },
  received_miami: {
    label: "Recibido en Miami",
    containerClass:
      "bg-ice-surface text-brand-blue border-brand-blue/20 dark:bg-[#0E345A] dark:text-[#7CC4FF] dark:border-[#1F5D99]",
    dotClass: "bg-brand-blue dark:bg-[#56B4FF]",
  },
  in_manifest: {
    label: "En manifiesto",
    containerClass:
      "bg-ice-surface text-brand-navy border-brand-blue/25 dark:bg-[#17345E] dark:text-[#93C5FD] dark:border-[#2B5B9E]",
    dotClass: "bg-brand-navy dark:bg-[#93C5FD]",
  },
  in_transit: {
    label: "En tránsito",
    containerClass:
      "bg-ice-surface text-brand-blue border-brand-cyan/35 dark:bg-[#0A3854] dark:text-[#5CE1FF] dark:border-[#166894]",
    dotClass: "bg-brand-cyan dark:bg-[#5CE1FF]",
  },
  ready_pickup: {
    label: "Listo en Sucursal",
    containerClass:
      "bg-mint-surface text-emerald-ink border-mint-border dark:bg-[#0B352A] dark:text-[#6EE7B7] dark:border-[#1B6B54]",
    dotClass: "bg-mint-ink dark:bg-[#34D399]",
  },
  out_for_delivery: {
    label: "En ruta de entrega",
    containerClass:
      "bg-cream-surface text-brand-orange border-brand-amber/40 dark:bg-[#382112] dark:text-[#FDBA74] dark:border-[#7C4722]",
    dotClass: "bg-brand-orange dark:bg-[#F5A158]",
  },
  delivered: {
    label: "Entregado",
    containerClass:
      "bg-mint-surface text-mint-ink border-mint-border dark:bg-[#0D382B] dark:text-[#86EFAC] dark:border-[#1E6E54]",
    dotClass: "bg-emerald-ink dark:bg-[#6EE7B7]",
  },
  incident: {
    label: "Incidencia abierta",
    containerClass:
      "bg-coral-danger/10 text-coral-danger border-coral-danger/30 dark:bg-[#3B1821] dark:text-[#FCA5A5] dark:border-[#7F2D3F]",
    dotClass: "bg-coral-danger dark:bg-[#F87171]",
  },
};

export interface StatusBadgeProps {
  status: PackageStatus;
  label?: string;
  showDot?: boolean;
  size?: "sm" | "md";
  className?: string;
}

export function StatusBadge({
  status,
  label,
  showDot = true,
  size = "md",
  className,
}: StatusBadgeProps) {
  const meta = PACKAGE_STATUS_META[status];

  return (
    <span
      role="status"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-sans font-semibold leading-none whitespace-nowrap",
        size === "sm" ? "px-2.5 py-1 text-[11.5px]" : "px-3 py-1.5 text-[12.5px]",
        meta.containerClass,
        className
      )}
    >
      {showDot && (
        <span
          aria-hidden="true"
          className={cn("h-1.5 w-1.5 shrink-0 rounded-full", meta.dotClass)}
        />
      )}
      <span>{label ?? meta.label}</span>
    </span>
  );
}
