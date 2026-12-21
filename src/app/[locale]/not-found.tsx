import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { EntrekiaLogo } from "@/components/brand/EntrekiaLogo";
import { buttonVariants } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-subtle px-5 py-16 text-center text-midnight-ink">
      <div className="w-full max-w-lg rounded-2xl border border-outline bg-surface p-8 shadow-elevated sm:p-10">
        <div className="mb-6 flex justify-center">
          <EntrekiaLogo variant="light" size="md" showWordmark />
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-ice-surface px-3 py-1 font-mono text-[12px] font-semibold text-brand-blue">
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          ERROR 404 · RUTA NO ENCONTRADA
        </span>

        <h1 className="mt-4 font-display text-[28px] font-extrabold leading-tight tracking-[-0.02em] text-midnight-ink">
          Esta dirección no existe en nuestra ruta
        </h1>

        <p className="mt-2.5 font-sans text-[15px] leading-relaxed text-slate-muted">
          Verifica el enlace o regresa al inicio para explorar la plataforma de
          gestión courier de ENTREKIA.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className={buttonVariants({ variant: "primary", size: "md" })}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Volver al Inicio
          </Link>
          <Link
            href="/demo"
            className={buttonVariants({ variant: "secondary", size: "md" })}
          >
            Probar Demo Interactiva
          </Link>
        </div>
      </div>
    </div>
  );
}
