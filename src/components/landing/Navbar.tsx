import Link from "next/link";
import { EntrekiaLogo } from "@/components/brand/EntrekiaLogo";
import { buttonVariants } from "@/components/ui/Button";
import { NAV_LINKS, WHATSAPP_DEMO_URL } from "@/lib/constants";
import { MobileNavMenu } from "./MobileNavMenu";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-outline bg-white/95 backdrop-blur-md">
      <div className="relative mx-auto flex h-[76px] max-w-[1360px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-16">
        <Link
          href="/"
          aria-label="ENTREKIA — Ir al inicio"
          className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
        >
          <EntrekiaLogo variant="light" size="md" showWordmark />
        </Link>

        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap font-sans text-[14px] font-medium text-slate-muted transition-colors duration-150 ease-out hover:text-midnight-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 rounded"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/#empresas-piloto"
            className="whitespace-nowrap font-sans text-[14px] font-semibold text-brand-orange transition-opacity duration-150 ease-out hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 rounded"
          >
            Empresas Piloto
          </Link>
        </nav>

        <div className="flex items-center gap-3">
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
    </header>
  );
}
