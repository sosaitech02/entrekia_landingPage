import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { DemoTabsFromQuery } from "@/components/app/DemoTabsFromQuery";
import { EntrekiaLogo } from "@/components/brand/EntrekiaLogo";
import { InteractiveDemo } from "@/components/landing/InteractiveDemo";
import { buttonVariants } from "@/components/ui/Button";
import { SmoothAnchorLink } from "@/components/ui/SmoothAnchorLink";
import { CONTACT_INFO, WHATSAPP_DEMO_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Demo Interactiva en Vivo",
  description:
    "Explora en tiempo real recepción con escaneo QR, cierre de manifiestos en 1 clic, avisos automáticos por WhatsApp y control de incidencias en ENTREKIA.",
  alternates: {
    canonical: "/demo",
  },
};

export default function DemoPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-subtle text-midnight-ink">
      <header className="sticky top-0 z-50 w-full border-b border-outline bg-white/95 backdrop-blur-md">
        <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <SmoothAnchorLink
              href="/"
              ariaLabel="ENTREKIA — Ir al inicio"
              className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
            >
              <EntrekiaLogo variant="light" size="md" showWordmark />
            </SmoothAnchorLink>
            <span className="hidden rounded-full bg-ice-surface px-3 py-1 font-mono text-[11.5px] font-semibold text-brand-blue sm:inline-flex">
              Demo Interactiva · MIA → MGA
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className={buttonVariants({
                variant: "ghost",
                size: "sm",
                className: "hidden md:inline-flex",
              })}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Volver a la Landing
            </Link>
            <Link
              href="/track/ETK-4082"
              className={buttonVariants({
                variant: "secondary",
                size: "sm",
                className: "hidden sm:inline-flex",
              })}
            >
              Portal Rastreo
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <a
              href={WHATSAPP_DEMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              Agendar Demo Real
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto max-w-[1240px] px-5 pt-7 sm:px-8 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-sans text-[12px] font-bold uppercase tracking-[0.08em] text-brand-blue">
                ENTORNO INTERACTIVO DE PRUEBA
              </span>
              <h1 className="mt-1 font-display text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-midnight-ink sm:text-[32px]">
                Prueba el Flujo Operativo Completo de ENTREKIA
              </h1>
              <p className="mt-1 font-sans text-[14.5px] text-slate-muted">
                Simula escaneos QR, cierra manifiestos, dispara avisos de WhatsApp y
                resuelve incidencias con datos del corredor Miami → Managua.
              </p>
            </div>
          </div>
        </div>

        <Suspense fallback={<InteractiveDemo standalone />}>
          <DemoTabsFromQuery />
        </Suspense>
      </main>

      <footer className="border-t border-outline bg-surface py-5">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 px-5 text-[12.5px] text-slate-subtle sm:px-8 lg:px-10">
          <span>
            Datos demostrativos ficticios · Entorno listo para personalizar con tu
            agencia.
          </span>
          <span className="font-mono">
            {CONTACT_INFO.name} · {CONTACT_INFO.phoneDisplay} · {CONTACT_INFO.email}
          </span>
        </div>
      </footer>
    </div>
  );
}
