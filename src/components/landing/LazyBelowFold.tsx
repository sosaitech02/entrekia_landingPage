"use client";

import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";

function ScrollytellingSkeleton() {
  const t = useTranslations("Scrollytelling");
  return (
    <section
      id="como-funciona"
      aria-label={t("skeletonScrollytellingAria")}
      className="scrollytelling-track relative w-full scroll-mt-20 bg-[#EEF3F9] dark:bg-[#08294B]"
    >
      <div className="sticky top-16 mx-auto flex h-[calc(100svh-64px)] w-full items-center justify-center px-4 py-3">
        <div className="aspect-video w-full max-w-[min(100%,1440px,calc((100svh-88px)*16/9))] max-h-[calc(100svh-88px)] animate-pulse rounded-xl bg-surface-muted/60 dark:bg-white/10" />
      </div>
    </section>
  );
}

function CalculatorSkeleton() {
  const t = useTranslations("Scrollytelling");
  return (
    <section
      id="calculadora"
      aria-label={t("skeletonCalculatorAria")}
      className="w-full scroll-mt-20 bg-surface-subtle py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[760px] px-5">
        <div className="h-[620px] w-full animate-pulse rounded-2xl border border-outline bg-surface" />
      </div>
    </section>
  );
}

function DemoSkeleton() {
  const t = useTranslations("Scrollytelling");
  return (
    <section
      id="demo"
      aria-label={t("skeletonDemoAria")}
      className="w-full scroll-mt-20 border-b border-outline bg-surface-subtle py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-10">
        <div className="h-[600px] w-full animate-pulse rounded-2xl border border-outline bg-surface" />
      </div>
    </section>
  );
}

export const LazyScrollytellingCanvas = dynamic(
  () =>
    import("./ScrollytellingCanvas").then((mod) => mod.ScrollytellingCanvas),
  {
    ssr: false,
    loading: () => <ScrollytellingSkeleton />,
  }
);

export const LazyTimeCalculator = dynamic(
  () => import("./TimeCalculator").then((mod) => mod.TimeCalculator),
  {
    ssr: false,
    loading: () => <CalculatorSkeleton />,
  }
);

const DynamicInteractiveDemo = dynamic(
  () => import("./InteractiveDemo").then((mod) => mod.InteractiveDemo),
  {
    ssr: false,
    loading: () => <DemoSkeleton />,
  }
);

export function LazyInteractiveDemo() {
  const locale = useLocale();
  return <DynamicInteractiveDemo key={locale} />;
}
