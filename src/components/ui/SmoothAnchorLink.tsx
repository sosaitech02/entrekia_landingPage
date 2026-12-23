"use client";

import type { MouseEvent, ReactNode } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { useSmoothNavigation } from "@/components/landing/SmoothScrollProvider";

export interface SmoothAnchorLinkProps {
  href: string;
  className?: string;
  highlightFeature?: string;
  onNavigate?: () => void;
  ariaLabel?: string;
  prefetch?: boolean;
  children: ReactNode;
}

export function SmoothAnchorLink({
  href,
  className,
  highlightFeature,
  onNavigate,
  ariaLabel,
  prefetch,
  children,
}: SmoothAnchorLinkProps) {
  const pathname = usePathname();
  const { scrollToHash, scrollToTop } = useSmoothNavigation();

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }

    // Solo intercepta navegación en `/` (tanto ES como EN) donde vive SmoothScrollProvider.
    // En subrutas (`/demo`, `/track/[code]`, `/dashboard`), `@/i18n/navigation` navega de forma nativa.
    if (pathname === "/") {
      if (href === "/") {
        e.preventDefault();
        onNavigate?.();
        scrollToTop();
        return;
      }

      const hashIndex = href.indexOf("#");
      if (hashIndex !== -1) {
        const targetPath = href.slice(0, hashIndex) || "/";
        const hash = href.slice(hashIndex);
        if (targetPath === "/") {
          e.preventDefault();
          onNavigate?.();
          scrollToHash(hash, { highlightFeature });
          return;
        }
      }
    }

    onNavigate?.();
  }

  return (
    <Link
      href={href}
      prefetch={prefetch}
      onClick={handleClick}
      aria-label={ariaLabel}
      className={className}
    >
      {children}
    </Link>
  );
}
