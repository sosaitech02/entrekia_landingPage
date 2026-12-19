"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/Button";

export interface TrackingSearchFormProps {
  initialCode?: string;
}

export function TrackingSearchForm({
  initialCode = "",
}: TrackingSearchFormProps) {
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
      aria-label="Buscar código de rastreo"
    >
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-subtle"
          aria-hidden="true"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ej. ETK-4082"
          aria-label="Código de rastreo ENTREKIA"
          className="h-10 w-full rounded-lg border border-outline bg-surface pl-9 pr-3 font-mono text-[13.5px] font-medium uppercase text-midnight-ink placeholder:normal-case placeholder:text-slate-subtle focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
        />
      </div>
      <Button type="submit" variant="primary" size="sm" className="h-10 px-4">
        Rastrear
      </Button>
    </form>
  );
}
