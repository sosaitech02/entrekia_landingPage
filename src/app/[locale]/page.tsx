import type { Metadata } from "next";
import { DarkConnectedSection } from "@/components/landing/DarkConnectedSection";
import { FaqAndFooter } from "@/components/landing/FaqAndFooter";
import { FeatureGridSection } from "@/components/landing/FeatureGridSection";
import { HeroSection } from "@/components/landing/HeroSection";
import {
  LazyInteractiveDemo,
  LazyScrollytellingCanvas,
  LazyTimeCalculator,
} from "@/components/landing/LazyBelowFold";
import { Navbar } from "@/components/landing/Navbar";
import { SmoothScrollProvider } from "@/components/landing/SmoothScrollProvider";
import { StructuredData } from "@/components/seo/StructuredData";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <SmoothScrollProvider>
      <div className="flex min-h-screen flex-col bg-surface text-midnight-ink">
        <StructuredData />
        <Navbar showScrollProgress />
        <main className="flex-1">
          <HeroSection />
          <LazyScrollytellingCanvas />
          <FeatureGridSection />
          <LazyTimeCalculator />
          <DarkConnectedSection />
          <LazyInteractiveDemo />
        </main>
        <FaqAndFooter />
      </div>
    </SmoothScrollProvider>
  );
}
