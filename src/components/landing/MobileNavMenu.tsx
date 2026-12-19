"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";
import { NAV_LINKS, WHATSAPP_DEMO_URL } from "@/lib/constants";

export function MobileNavMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="mobile-primary-nav"
        aria-label={open ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-outline bg-surface text-midnight-ink transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue cursor-pointer"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div
          id="mobile-primary-nav"
          className="absolute inset-x-0 top-full border-b border-outline bg-white/98 px-5 pb-6 pt-4 shadow-elevated backdrop-blur-md"
        >
          <nav aria-label="Navegación móvil" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 font-sans text-[15px] font-medium text-slate-muted transition-colors hover:bg-surface-subtle hover:text-midnight-ink"
              >
                {item.label}
              </Link>
            ))}

            <Link
              href="/#empresas-piloto"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 font-sans text-[15px] font-semibold text-brand-orange transition-colors hover:bg-cream-surface"
            >
              Empresas Piloto
            </Link>

            <div className="mt-3 border-t border-outline pt-4 flex flex-col gap-2.5">
              <a
                href={WHATSAPP_DEMO_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className={buttonVariants({
                  variant: "primary",
                  size: "md",
                  className: "w-full",
                })}
              >
                Solicitar Demo
              </a>
              <Link
                href="/demo"
                onClick={() => setOpen(false)}
                className={buttonVariants({
                  variant: "secondary",
                  size: "md",
                  className: "w-full",
                })}
              >
                Abrir Demo Interactiva
              </Link>
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
