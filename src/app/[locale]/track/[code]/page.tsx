import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Package as PackageIcon,
  Plane,
  Scale,
  Ship,
} from "lucide-react";
import { EntrekiaLogo } from "@/components/brand/EntrekiaLogo";
import { TrackingSearchForm } from "@/components/app/TrackingSearchForm";
import { buttonVariants } from "@/components/ui/Button";
import { SmoothAnchorLink } from "@/components/ui/SmoothAnchorLink";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TrackingCode } from "@/components/ui/TrackingCode";
import {
  MOCK_PACKAGES,
  getIncidentByPackageCode,
  getNotificationsByPackageCode,
  getPackageByCode,
} from "@/data/mock-courier";
import { WHATSAPP_DEMO_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Portal Público de Rastreo",
  description:
    "Consulta en tiempo real el estado, peso y línea de tiempo de tu envío en el corredor EE. UU. ↔ LATAM con ENTREKIA.",
  robots: {
    index: false,
    follow: false,
  },
};

const TRACKING_CODE_PATTERN = /^[A-Z0-9-]{3,24}$/i;

function sanitizeTrackingCode(rawCode: string): string | null {
  let decoded = rawCode;
  try {
    decoded = decodeURIComponent(rawCode);
  } catch {
    return null;
  }
  const normalized = decoded.trim().toUpperCase();
  if (!TRACKING_CODE_PATTERN.test(normalized)) {
    return null;
  }
  return normalized;
}

export function generateStaticParams() {
  return MOCK_PACKAGES.map((pkg) => ({
    code: pkg.trackingCode,
  }));
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-NI", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

async function TrackingDetails({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const validCode = sanitizeTrackingCode(code);
  const pkg = validCode ? getPackageByCode(validCode) : undefined;
  const incident = validCode ? getIncidentByPackageCode(validCode) : undefined;
  const notifications = validCode ? getNotificationsByPackageCode(validCode) : [];

  if (!validCode || !pkg) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-outline bg-surface p-8 text-center shadow-card">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-slate-muted">
          <PackageIcon className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-[24px] font-extrabold text-midnight-ink">
          {validCode ? (
            <>
              No encontramos el código{" "}
              <span className="font-mono text-brand-blue">{validCode}</span>
            </>
          ) : (
            "Código de rastreo no válido"
          )}
        </h1>
        <p className="mt-2 font-sans text-[14.5px] leading-relaxed text-slate-muted">
          {validCode
            ? "En este entorno demostrativo puedes consultar los siguientes códigos de prueba del corredor Miami → Managua:"
            : "Ingresa un código alfanumérico de entre 3 y 24 caracteres (por ejemplo, ETK-4082) o prueba uno de los códigos de muestra:"}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {MOCK_PACKAGES.map((sample) => (
            <Link
              key={sample.id}
              href={`/track/${sample.trackingCode}`}
              className="rounded-lg border border-outline bg-surface-subtle px-3.5 py-2 font-mono text-[13px] font-semibold text-brand-blue transition-colors hover:border-brand-blue hover:bg-ice-surface"
            >
              {sample.trackingCode}
            </Link>
          ))}
        </div>

        <div className="mt-6 flex justify-center">
          <TrackingSearchForm initialCode={validCode ?? ""} />
        </div>
      </div>
    );
  }

  const orderedEvents = [...pkg.events].reverse();

  return (
    <div className="space-y-6">
      {/* Encabezado y barra de búsqueda */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="font-sans text-[12px] font-bold uppercase tracking-[0.08em] text-brand-blue">
            PORTAL DE RASTREO 24/7
          </span>
          <h1 className="mt-1 font-display text-[26px] font-extrabold tracking-[-0.02em] text-midnight-ink sm:text-[32px]">
            Seguimiento de Envío
          </h1>
        </div>
        <TrackingSearchForm initialCode={pkg.trackingCode} />
      </div>

      {/* Tarjeta Resumen del Paquete */}
      <section className="rounded-2xl border border-outline bg-surface p-6 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-outline pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <TrackingCode code={pkg.trackingCode} copyable size="lg" />
              <StatusBadge status={pkg.status} />
            </div>
            <p className="mt-2 font-sans text-[14.5px] text-slate-muted">
              Cliente:{" "}
              <strong className="font-semibold text-midnight-ink">
                {pkg.customerName}
              </strong>{" "}
              · Casillero{" "}
              <span className="font-mono font-semibold text-midnight-ink">
                {pkg.lockerCode}
              </span>
            </p>
            <p className="mt-1 font-sans text-[13.5px] text-slate-subtle">
              {pkg.description}
            </p>
          </div>

          <div className="rounded-xl border border-outline bg-surface-subtle px-4 py-3 text-right">
            <span className="block font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-subtle">
              Total Estimado
            </span>
            <span className="font-mono text-[24px] font-semibold text-midnight-ink tabular-nums">
              ${pkg.amountUsd.toFixed(2)}
            </span>
            <span className="block font-mono text-[11.5px] text-slate-subtle">
              USD · {pkg.modality === "air" ? "Tarifa Aérea" : "Tarifa Marítima"}
            </span>
          </div>
        </div>

        {/* Métricas operativas */}
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-xl bg-surface-subtle p-3.5">
            <span className="flex items-center gap-1.5 font-sans text-[11.5px] font-semibold text-slate-subtle">
              <Scale className="h-3.5 w-3.5 text-brand-blue" aria-hidden="true" />
              Peso Facturable
            </span>
            <p className="mt-1 font-mono text-[15px] font-semibold text-midnight-ink tabular-nums">
              {pkg.weightLbs.toFixed(1)} lb
            </p>
          </div>

          <div className="rounded-xl bg-surface-subtle p-3.5">
            <span className="flex items-center gap-1.5 font-sans text-[11.5px] font-semibold text-slate-subtle">
              {pkg.modality === "air" ? (
                <Plane className="h-3.5 w-3.5 text-brand-blue" aria-hidden="true" />
              ) : (
                <Ship className="h-3.5 w-3.5 text-brand-blue" aria-hidden="true" />
              )}
              Modalidad / Lote
            </span>
            <p className="mt-1 font-mono text-[14px] font-semibold text-midnight-ink">
              {pkg.modality === "air" ? "Aéreo" : "Marítimo"}{" "}
              {pkg.manifestCode ? `· ${pkg.manifestCode}` : "· En espera"}
            </p>
          </div>

          <div className="rounded-xl bg-surface-subtle p-3.5">
            <span className="flex items-center gap-1.5 font-sans text-[11.5px] font-semibold text-slate-subtle">
              <MapPin className="h-3.5 w-3.5 text-brand-blue" aria-hidden="true" />
              Origen
            </span>
            <p className="mt-1 font-sans text-[13.5px] font-semibold text-midnight-ink">
              {pkg.originHub}
            </p>
          </div>

          <div className="rounded-xl bg-surface-subtle p-3.5">
            <span className="flex items-center gap-1.5 font-sans text-[11.5px] font-semibold text-slate-subtle">
              <CheckCircle2
                className="h-3.5 w-3.5 text-mint-ink"
                aria-hidden="true"
              />
              Destino / Sucursal
            </span>
            <p className="mt-1 font-sans text-[13.5px] font-semibold text-midnight-ink">
              {pkg.destinationBranch}
            </p>
          </div>
        </div>
      </section>

      {/* Aviso de Incidencia si aplica */}
      {incident && (
        <section className="rounded-2xl border border-coral-danger/35 bg-coral-danger/5 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-coral-danger"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-[16px] font-bold text-midnight-ink">
                Incidencia registrada: {incident.code} — {incident.title}
              </h2>
              <p className="mt-1 font-sans text-[14px] text-slate-body">
                {incident.description}
              </p>
              <p className="mt-2 font-mono text-[12px] text-slate-muted">
                Responsable: {incident.assignedTo}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Línea de tiempo de PackageEvent + Avisos WhatsApp */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <section className="rounded-2xl border border-outline bg-surface p-6 shadow-card">
          <h2 className="font-display text-[18px] font-bold text-midnight-ink">
            Línea de Tiempo Operativa ({pkg.events.length} eventos)
          </h2>
          <ol className="mt-5 space-y-5 border-l-2 border-outline pl-5">
            {orderedEvents.map((evt, index) => {
              const isLatest = index === 0;
              return (
                <li key={evt.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={
                      isLatest
                        ? "absolute -left-[27px] top-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-brand-orange ring-4 ring-brand-orange/20"
                        : "absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-blue"
                    }
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-[15px] font-bold text-midnight-ink">
                      {evt.title}
                    </h3>
                    <span className="font-mono text-[12px] text-slate-subtle tabular-nums">
                      {formatDateTime(evt.timestamp)}
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-[13.5px] leading-relaxed text-slate-muted">
                    {evt.description}
                  </p>
                  <p className="mt-1 font-mono text-[11.5px] text-slate-subtle">
                    {evt.location} · {evt.actor}
                  </p>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Columna Lateral: WhatsApp + Otros códigos de ejemplo */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-outline bg-surface p-5 shadow-card">
            <div className="flex items-center gap-2">
              <MessageCircle
                className="h-4 w-4 text-mint-ink"
                aria-hidden="true"
              />
              <h2 className="font-display text-[15px] font-bold text-midnight-ink">
                Avisos WhatsApp Enviados
              </h2>
            </div>
            <div className="mt-3 space-y-3">
              {notifications.length > 0 ? (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className="rounded-xl border border-mint-border bg-mint-surface/60 p-3 text-[13px] text-slate-body"
                  >
                    <p>{notif.messagePreview}</p>
                    <p className="mt-1.5 font-mono text-[11px] text-emerald-ink">
                      {formatDateTime(notif.sentAt)} · {notif.recipientPhone}
                    </p>
                  </div>
                ))
              ) : (
                <p className="font-sans text-[13px] text-slate-muted">
                  Sin notificaciones registradas aún para este envío.
                </p>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-outline bg-surface p-5">
            <h2 className="font-display text-[14px] font-bold text-midnight-ink">
              Probar otros códigos de muestra
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {MOCK_PACKAGES.map((sample) => (
                <Link
                  key={sample.id}
                  href={`/track/${sample.trackingCode}`}
                  className={
                    sample.trackingCode === pkg.trackingCode
                      ? "rounded-lg border border-brand-blue bg-brand-blue px-3 py-1.5 font-mono text-[12px] font-semibold text-white"
                      : "rounded-lg border border-outline bg-surface-subtle px-3 py-1.5 font-mono text-[12px] font-semibold text-slate-muted hover:border-brand-blue hover:text-brand-blue"
                  }
                >
                  {sample.trackingCode}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function TrackCodePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-surface-subtle text-midnight-ink">
      <header className="sticky top-0 z-50 w-full border-b border-outline bg-white/95 backdrop-blur-md">
        <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <SmoothAnchorLink
            href="/"
            ariaLabel="ENTREKIA — Ir al inicio"
            className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
          >
            <EntrekiaLogo variant="light" size="md" showWordmark />
          </SmoothAnchorLink>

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
              Inicio
            </Link>
            <Link
              href="/demo"
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              Probar Demo
            </Link>
            <a
              href={WHATSAPP_DEMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              ¿Quieres este portal?
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1120px] flex-1 px-5 py-10 sm:px-8">
        <Suspense
          fallback={
            <div className="h-[460px] w-full animate-pulse rounded-2xl border border-outline bg-surface" />
          }
        >
          <TrackingDetails params={params} />
        </Suspense>
      </main>
    </div>
  );
}
