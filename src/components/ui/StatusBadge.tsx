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
    containerClass: "bg-surface-muted text-slate-muted border-outline",
    dotClass: "bg-slate-subtle",
  },
  received_miami: {
    label: "Recibido en Miami",
    containerClass: "bg-ice-surface text-brand-blue border-brand-blue/20",
    dotClass: "bg-brand-blue",
  },
  in_manifest: {
    label: "En manifiesto",
    containerClass: "bg-ice-surface text-brand-navy border-brand-blue/25",
    dotClass: "bg-brand-navy",
  },
  in_transit: {
    label: "En tránsito",
    containerClass: "bg-ice-surface text-brand-blue border-brand-cyan/35",
    dotClass: "bg-brand-cyan",
  },
  ready_pickup: {
    label: "Listo en Sucursal",
    containerClass: "bg-mint-surface text-emerald-ink border-mint-border",
    dotClass: "bg-mint-ink",
  },
  out_for_delivery: {
    label: "En ruta de entrega",
    containerClass: "bg-cream-surface text-brand-orange border-brand-amber/40",
    dotClass: "bg-brand-orange",
  },
  delivered: {
    label: "Entregado",
    containerClass: "bg-mint-surface text-mint-ink border-mint-border",
    dotClass: "bg-emerald-ink",
  },
  incident: {
    label: "Incidencia abierta",
    containerClass: "bg-coral-danger/10 text-coral-danger border-coral-danger/30",
    dotClass: "bg-coral-danger",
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
