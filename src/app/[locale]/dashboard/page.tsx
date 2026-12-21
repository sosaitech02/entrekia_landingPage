import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Database,
  Lock,
  Package as PackageIcon,
  ShieldCheck,
} from "lucide-react";
import { EntrekiaLogo } from "@/components/brand/EntrekiaLogo";
import { buttonVariants } from "@/components/ui/Button";
import { SmoothAnchorLink } from "@/components/ui/SmoothAnchorLink";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TrackingCode } from "@/components/ui/TrackingCode";
import {
  MOCK_INCIDENTS,
  MOCK_MANIFESTS,
  MOCK_PACKAGES,
} from "@/data/mock-courier";
import { WHATSAPP_DEMO_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Panel Operativo · Acceso Piloto",
  description:
    "Vista ejecutiva y acceso de operadores para agencias courier en el Programa de Empresas Fundadoras de ENTREKIA.",
  robots: {
    index: false,
    follow: false,
  },
};

const MVP_READINESS = [
  {
    title: "Arquitectura Multi-Agencia (PostgreSQL)",
    status: "Esquema de dominio tipado en src/types/courier.ts",
  },
  {
    title: "Autenticación por Roles (Bodega · Sucursal · Admin)",
    status: "Habilitada en incorporación de Empresas Piloto",
  },
  {
    title: "Portal Público de Rastreo (/track/[code])",
    status: "Operativo y listo para dominio personalizado",
  },
  {
    title: "Notificaciones WhatsApp Business API",
    status: "Flujo validado con plantillas por cambio de estado",
  },
] as const;

export default function DashboardPage() {
  const readyCount = MOCK_PACKAGES.filter(
    (p) => p.status === "ready_pickup"
  ).length;
  const openIncidents = MOCK_INCIDENTS.filter(
    (i) => i.status !== "resolved"
  ).length;
  const activeManifest = MOCK_MANIFESTS[0];

  return (
    <div className="flex min-h-screen flex-col bg-surface-subtle text-midnight-ink">
      {/* Barra superior unificada */}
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
            <span className="hidden rounded-full bg-cream-surface px-3 py-1 font-mono text-[11px] font-semibold text-brand-orange sm:inline-flex">
              Fase Piloto · Multi-Empresa
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className={buttonVariants({
                variant: "ghost",
                size: "sm",
                className: "hidden sm:inline-flex",
              })}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Landing
            </Link>
            <Link
              href="/demo"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              Ir a Demo Interactiva
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-5 py-10 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-sans text-[12px] font-bold uppercase tracking-[0.08em] text-brand-blue">
              ACCESO OPERATIVO Y RESUMEN
            </span>
            <h1 className="mt-1 font-display text-[28px] font-extrabold tracking-[-0.02em] text-midnight-ink sm:text-[34px]">
              Panel Operativo ENTREKIA
            </h1>
            <p className="mt-1 max-w-2xl font-sans text-[14.5px] text-slate-muted">
              Espacio preparado para conectar PostgreSQL y autenticación por agencia
              en la fase piloto. Vista previa con datos del corredor Miami → Managua.
            </p>
          </div>
        </div>

        {/* KPIs Operativos */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article className="rounded-xl border border-outline bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between text-slate-subtle">
              <span className="font-sans text-[12.5px] font-semibold">
                Paquetes en Corredor
              </span>
              <PackageIcon className="h-4 w-4 text-brand-blue" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-[28px] font-semibold text-midnight-ink tabular-nums">
              {MOCK_PACKAGES.length}
            </p>
            <p className="mt-1 font-sans text-[12px] text-slate-subtle">
              Muestra activa MIA → MGA
            </p>
          </article>

          <article className="rounded-xl border border-outline bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between text-slate-subtle">
              <span className="font-sans text-[12.5px] font-semibold">
                Manifiesto Activo
              </span>
              <ClipboardList
                className="h-4 w-4 text-brand-blue"
                aria-hidden="true"
              />
            </div>
            <p className="mt-2 font-mono text-[22px] font-semibold text-midnight-ink tabular-nums">
              {activeManifest.code}
            </p>
            <p className="mt-1 font-mono text-[12px] text-slate-subtle tabular-nums">
              {activeManifest.packageCount} paq · {activeManifest.totalWeightLbs} lb
            </p>
          </article>

          <article className="rounded-xl border border-outline bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between text-slate-subtle">
              <span className="font-sans text-[12.5px] font-semibold">
                Listos para Retiro
              </span>
              <CheckCircle2 className="h-4 w-4 text-mint-ink" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-[28px] font-semibold text-emerald-ink tabular-nums">
              {readyCount}
            </p>
            <p className="mt-1 font-sans text-[12px] text-slate-subtle">
              Notificados por WhatsApp
            </p>
          </article>

          <article className="rounded-xl border border-outline bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between text-slate-subtle">
              <span className="font-sans text-[12.5px] font-semibold">
                Incidencias Abiertas
              </span>
              <AlertTriangle
                className="h-4 w-4 text-coral-danger"
                aria-hidden="true"
              />
            </div>
            <p className="mt-2 font-mono text-[28px] font-semibold text-coral-danger tabular-nums">
              {openIncidents}
            </p>
            <p className="mt-1 font-mono text-[12px] text-slate-subtle">
              Caso INC-09 aislado
            </p>
          </article>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          {/* Tabla Resumen Operativo */}
          <section className="rounded-2xl border border-outline bg-surface p-6 shadow-card">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-[18px] font-bold text-midnight-ink">
                Paquetes Recientes · Miami → Managua
              </h2>
              <Link
                href="/demo"
                className="font-sans text-[13px] font-semibold text-brand-blue hover:underline"
              >
                Manipular en Demo Interactiva →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-outline text-[12px] font-semibold text-slate-subtle">
                    <th className="py-2.5 pr-4">Código</th>
                    <th className="py-2.5 pr-4">Cliente</th>
                    <th className="py-2.5 pr-4">Peso</th>
                    <th className="py-2.5 pr-4">Estado</th>
                    <th className="py-2.5">Portal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline text-[13.5px]">
                  {MOCK_PACKAGES.map((pkg) => (
                    <tr key={pkg.id}>
                      <td className="py-3 pr-4">
                        <TrackingCode code={pkg.trackingCode} copyable size="sm" />
                      </td>
                      <td className="py-3 pr-4">
                        <span className="font-medium text-midnight-ink">
                          {pkg.customerName}
                        </span>{" "}
                        <span className="font-mono text-[12px] text-slate-subtle">
                          · {pkg.lockerCode}
                        </span>
                      </td>
                      <td className="py-3 pr-4 font-mono text-[12.5px] tabular-nums">
                        {pkg.weightLbs.toFixed(1)} lb
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={pkg.status} size="sm" />
                      </td>
                      <td className="py-3">
                        <Link
                          href={`/track/${pkg.trackingCode}`}
                          className="font-sans text-[12.5px] font-semibold text-brand-blue hover:underline"
                        >
                          Rastrear →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Tarjeta de Acceso Operadores / Estado Fase Piloto */}
          <div className="space-y-6">
            <section className="rounded-2xl border border-outline bg-surface p-6 shadow-card">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ice-surface text-brand-blue">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-[16px] font-bold text-midnight-ink">
                    Acceso de Agencias Piloto
                  </h2>
                  <p className="font-sans text-[12.5px] text-slate-subtle">
                    Autenticación multiempresa (próxima activación)
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-outline bg-surface-subtle p-4 text-[13px] leading-relaxed text-slate-muted">
                El inicio de sesión con credenciales dedicadas y base de datos
                PostgreSQL aislada por agencia se habilita al incorporar tu empresa al{" "}
                <strong className="text-midnight-ink">
                  Programa de Empresas Fundadoras
                </strong>
                .
              </div>

              <div className="mt-4 flex flex-col gap-2.5">
                <a
                  href={WHATSAPP_DEMO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({
                    variant: "primary",
                    size: "md",
                    className: "w-full",
                  })}
                >
                  Solicitar Acceso Piloto por WhatsApp
                </a>
                <Link
                  href="/demo"
                  className={buttonVariants({
                    variant: "secondary",
                    size: "md",
                    className: "w-full",
                  })}
                >
                  Explorar Demo sin Registro
                </Link>
              </div>
            </section>

            <section className="rounded-2xl border border-outline bg-surface p-5">
              <div className="flex items-center gap-2">
                <Database
                  className="h-4 w-4 text-brand-blue"
                  aria-hidden="true"
                />
                <h2 className="font-display text-[14.5px] font-bold text-midnight-ink">
                  Preparación MVP
                </h2>
              </div>
              <ul className="mt-3 space-y-2.5">
                {MVP_READINESS.map((item) => (
                  <li key={item.title} className="flex items-start gap-2.5">
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-mint-ink"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-sans text-[13px] font-semibold text-midnight-ink">
                        {item.title}
                      </p>
                      <p className="font-sans text-[12px] text-slate-subtle">
                        {item.status}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
