"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";

export interface TrackingSearchFormProps {
  initialCode?: string;
}

export function TrackingSearchForm({
  initialCode = "",
}: TrackingSearchFormProps) {
  const t = useTranslations("Tracking");
  const router = useRouter();
  const [query, setQuery] = useState(initialCode);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleaned = query.trim().toUpperCase();
    if (!cleaned) return;
    router.push(`/track/${encodeURIComponent(cleaned)}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-md items-center gap-2"
      role="search"
      aria-label={t("search.formAriaLabel")}
    >
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-subtle"
          aria-hidden="true"
        />
        <input
          id="tracking-search-input"
          name="trackingCode"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("search.inputPlaceholder")}
          aria-label={t("search.inputAriaLabel")}
          className="h-10 w-full rounded-lg border border-outline-strong bg-surface-subtle pl-9 pr-3 font-mono text-[13.5px] font-medium uppercase text-midnight-ink placeholder:normal-case placeholder:text-slate-subtle focus:border-accent-blue focus:outline-none focus:ring-2 focus:ring-accent-blue/25 focus-visible:ring-accent-blue"
        />
      </div>
      <Button type="submit" variant="primary" size="sm" className="h-10 px-4">
        {t("search.submitBtn")}
      </Button>
    </form>
  );
}
