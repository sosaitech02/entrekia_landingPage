import { getTranslations } from "next-intl/server";
import { EntrekiaLogo } from "@/components/brand/EntrekiaLogo";
import { buttonVariants } from "@/components/ui/Button";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { SmoothAnchorLink } from "@/components/ui/SmoothAnchorLink";
import { Link } from "@/i18n/navigation";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { MobileNavMenu } from "./MobileNavMenu";
import { NavbarCenterLinks } from "./NavbarCenterLinks";
import { ScrollProgressBar } from "./ScrollProgressBar";

export interface NavbarProps {
  showScrollProgress?: boolean;
}

export async function Navbar({ showScrollProgress = false }: NavbarProps) {
  const [tNav, tCommon] = await Promise.all([
    getTranslations("Nav"),
    getTranslations("Common"),
  ]);
  const whatsappDemoUrl = buildWhatsAppUrl(tCommon("whatsapp.demoMessage"));

  return (
    <header className="sticky top-0 z-50 w-full border-b border-outline bg-white/95 backdrop-blur-md">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <SmoothAnchorLink
          href="/"
          ariaLabel={tCommon("homeAriaLabel")}
          className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
        >
          <EntrekiaLogo variant="light" size="md" showWordmark />
        </SmoothAnchorLink>

        {/* Navegación central desktop (>= 1024px) con Mega Menú + ScrollSpy */}
        <NavbarCenterLinks />

        {/* Acciones derecha */}
        <div className="flex items-center gap-2.5 xl:gap-4">
          <div className="hidden items-center gap-4 lg:flex xl:gap-5">
            <Link
              href="/track/ETK-4082"
              className="whitespace-nowrap rounded font-sans text-[14px] font-medium text-slate-muted transition-colors duration-150 ease-out hover:text-midnight-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
            >
              {tNav("links.track")}
            </Link>
            <Link
              href="/demo"
              className="whitespace-nowrap rounded font-sans text-[14px] font-semibold text-brand-blue transition-colors duration-150 ease-out hover:text-brand-blue-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
            >
              {tNav("links.demo")}
            </Link>
          </div>

          {/* Contenedor reservado para utilidades de cabecera (ES | EN + futuro tema) */}
          <div className="hidden items-center gap-2 sm:flex">
            <LocaleSwitcher size="sm" />
          </div>

          <a
            href={whatsappDemoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({
              variant: "primary",
              size: "md",
              className:
                "hidden whitespace-nowrap sm:inline-flex shadow-[0_6px_16px_-4px_rgba(243,106,19,0.32)]",
            })}
          >
            {tNav("links.requestDemo")}
          </a>
          <MobileNavMenu />
        </div>
      </div>

      {showScrollProgress && <ScrollProgressBar />}
    </header>
  );
}
