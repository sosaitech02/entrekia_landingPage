"use client";

import { useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import {
  InteractiveDemo,
  resolveDemoTab,
} from "@/components/landing/InteractiveDemo";

export function DemoTabsFromQuery() {
  const locale = useLocale();
  const searchParams = useSearchParams();
  const initialTab = resolveDemoTab(searchParams.get("tab"));

  return (
    <InteractiveDemo
      key={`${locale}-${initialTab}`}
      standalone
      initialTab={initialTab}
    />
  );
}
