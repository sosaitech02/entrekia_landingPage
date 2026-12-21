"use client";

import { useSearchParams } from "next/navigation";
import {
  InteractiveDemo,
  resolveDemoTab,
} from "@/components/landing/InteractiveDemo";

export function DemoTabsFromQuery() {
  const searchParams = useSearchParams();
  const initialTab = resolveDemoTab(searchParams.get("tab"));

  return <InteractiveDemo key={initialTab} standalone initialTab={initialTab} />;
}
