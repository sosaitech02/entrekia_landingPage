"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { EntrekiaLogo } from "@/components/brand/EntrekiaLogo";
import { Button, buttonVariants } from "@/components/ui/Button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error only in development diagnostics without exposing internal stack to users
    if (process.env.NODE_ENV === "development") {
      console.error("[ENTREKIA Error Boundary]", error);
    }
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-subtle px-5 py-16 text-center text-midnight-ink">
      <div className="w-full max-w-lg rounded-2xl border border-outline bg-surface p-8 shadow-elevated sm:p-10">
        <div className="mb-6 flex justify-center">
          <EntrekiaLogo variant="light" size="md" showWordmark />
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-coral-danger/30 bg-coral-danger/10 px-3 py-1 font-mono text-[12px] font-semibold text-coral-danger">
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          INCIDENCIA INESPERADA
        </span>

        <h1 className="mt-4 font-display text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-midnight-ink">
          Ocurrió un problema al cargar esta vista
        </h1>

        <p className="mt-2.5 font-sans text-[15px] leading-relaxed text-slate-muted">
          Puedes reintentar la operación o volver a la página principal sin perder
          tu navegación.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" size="md" onClick={reset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reintentar
          </Button>
          <Link
            href="/"
            className={buttonVariants({ variant: "secondary", size: "md" })}
          >
            Ir al Inicio
          </Link>
          <Link
            href="/demo"
            className={buttonVariants({ variant: "ghost", size: "md" })}
          >
            Abrir Demo
          </Link>
        </div>
      </div>
    </div>
  );
}
