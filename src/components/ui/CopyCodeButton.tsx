"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";

export interface CopyCodeButtonProps {
  code: string;
  variant?: "light" | "dark";
  className?: string;
}

export function CopyCodeButton({
  code,
  variant = "light",
  className,
}: CopyCodeButtonProps) {
  const t = useTranslations("Common");
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in non-secure context; degrade gracefully
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={
        copied
          ? t("copyCode.ariaCopied", { code })
          : t("copyCode.ariaCopy", { code })
      }
      title={copied ? t("copyCode.copied") : t("copyCode.copy")}
      className={cn(
        "inline-flex h-6 w-6 items-center justify-center rounded transition-colors duration-150 ease-out cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
        variant === "dark"
          ? "text-dark-slate-text hover:bg-white/10 hover:text-white focus-visible:ring-brand-amber focus-visible:ring-offset-brand-navy"
          : "text-slate-subtle hover:bg-surface-muted hover:text-accent-blue focus-visible:ring-accent-blue",
        className
      )}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-mint-ink" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
      )}
    </button>
  );
}
