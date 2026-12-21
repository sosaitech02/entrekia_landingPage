import Link from "next/link";
import { EntrekiaLogo } from "@/components/brand/EntrekiaLogo";
import { buttonVariants } from "@/components/ui/Button";
import { SmoothAnchorLink } from "@/components/ui/SmoothAnchorLink";
import { WHATSAPP_DEMO_URL } from "@/lib/constants";
import { MobileNavMenu } from "./MobileNavMenu";
import { NavbarCenterLinks } from "./NavbarCenterLinks";
import { ScrollProgressBar } from "./ScrollProgressBar";

export interface NavbarProps {
  showScrollProgress?: boolean;
}

export function Navbar({ showScrollProgress = false }: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-outline bg-white/95 backdrop-blur-md">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <SmoothAnchorLink
          href="/"
          ariaLabel="ENTREKIA — Ir al inicio"
          className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
        >
          <EntrekiaLogo variant="light" size="md" showWordmark />
        </SmoothAnchorLink>

        {/* Navegación central desktop (>= 1024px) con Mega Menú + ScrollSpy */}
        <NavbarCenterLinks />

        {/* Acciones derecha */}
        <div className="flex items-center gap-3 xl:gap-4">
          <div className="hidden items-center gap-5 lg:flex">
            <Link
              href="/track/ETK-4082"
              className="whitespace-nowrap rounded font-sans text-[14px] font-medium text-slate-muted transition-colors duration-150 ease-out hover:text-midnight-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
            >
              Rastrear
            </Link>
            <Link
              href="/demo"
              className="whitespace-nowrap rounded font-sans text-[14px] font-semibold text-brand-blue transition-colors duration-150 ease-out hover:text-brand-blue-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
            >
              Demo
            </Link>
          </div>

          <a
            href={WHATSAPP_DEMO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({
              variant: "primary",
              size: "md",
              className:
                "hidden sm:inline-flex shadow-[0_6px_16px_-4px_rgba(243,106,19,0.32)]",
            })}
          >
            Solicitar Demo
          </a>
          <MobileNavMenu />
        </div>
      </div>

      {showScrollProgress && <ScrollProgressBar />}
    </header>
  );
}
