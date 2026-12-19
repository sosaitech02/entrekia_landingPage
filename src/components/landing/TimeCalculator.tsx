"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { buttonVariants } from "@/components/ui/Button";

type OperationalProfile = "single" | "multi";

const MIN_PACKAGES = 100;
const MAX_PACKAGES = 3000;

export function TimeCalculator() {
  const [packages, setPackages] = useState<number>(600);
  const [profile, setProfile] = useState<OperationalProfile>("single");

  const factor = profile === "single" ? 1.0 : 1.25;
  const manualHours = Math.round(packages * 0.12 * factor);
  const entrekiaHours = Math.round(packages * 0.027 * factor);
  const savedHours = Math.max(1, manualHours - entrekiaHours);
  const savedPercent = Math.round((savedHours / Math.max(1, manualHours)) * 100);

  const manualWeekly = Math.max(1, Math.round(manualHours / 4));
  const entrekiaWeekly = Math.max(1, Math.round(entrekiaHours / 4));

  const pct = ((packages - MIN_PACKAGES) / (MAX_PACKAGES - MIN_PACKAGES)) * 100;
  const formattedPackages =
    packages >= MAX_PACKAGES ? "3,000+" : packages.toLocaleString("en-US");
  const formattedReadout = `${formattedPackages} paquetes`;
  const profileLabel =
    profile === "single"
      ? "Equipo Reducido (1 oficina)"
      : "Multisucursal (+2 oficinas)";
  const whatsappHref = `https://wa.me/50584272759?text=${encodeURIComponent(
    `Hola Cruzmar, en nuestra agencia procesamos aprox. ${formattedPackages} paquetes/mes (${profileLabel}) y calculé que podemos recuperar ~${savedHours} horas/mes con ENTREKIA. Me gustaría agendar una demo.`
  )}`;

  return (
    <section
      id="calculadora"
      className="w-full scroll-mt-20 bg-surface py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-16">
        {/* Encabezado Centrado */}
        <header className="mb-10 flex flex-col items-center gap-4 text-center">
          <h2 className="font-display text-[28px] font-extrabold leading-[1.15] tracking-[-0.02em] text-midnight-ink text-balance lg:text-[36px]">
            Calcula Cuántas Horas Recupera tu Equipo
          </h2>
          <p className="max-w-[600px] font-sans text-[15px] leading-[1.55] text-slate-muted text-pretty">
            Mover paquetes entre Excel, manifiestos manuales y cientos de chats en
            WhatsApp cuesta horas cada semana. Mueve el deslizador según tu volumen
            real.
          </p>
        </header>

        {/* Contenedor Central de la Calculadora */}
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7 rounded-2xl border border-outline bg-surface p-6 shadow-[0_18px_48px_-16px_rgba(17,26,43,0.08)] sm:p-9">
          {/* 1. Control Deslizante */}
          <div className="flex flex-col gap-3.5">
            <label
              htmlFor="package-slider"
              className="font-display text-[16px] font-bold leading-[1.3] tracking-[-0.01em] text-midnight-ink"
            >
              ¿Cuántos paquetes procesa tu agencia al mes?
            </label>

            <div className="pt-1">
              <input
                id="package-slider"
                type="range"
                min={MIN_PACKAGES}
                max={MAX_PACKAGES}
                step={50}
                value={packages}
                onChange={(e) => setPackages(Number(e.target.value))}
                aria-label="Paquetes procesados al mes"
                aria-valuemin={MIN_PACKAGES}
                aria-valuemax={MAX_PACKAGES}
                aria-valuenow={packages}
                aria-valuetext={formattedReadout}
                className="entrekia-slider"
                style={{
                  background: `linear-gradient(to right, #0065CA 0%, #0065CA ${pct.toFixed(2)}%, #E2E8F0 ${pct.toFixed(2)}%, #E2E8F0 100%)`,
                }}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[12px] font-medium text-slate-subtle tabular-nums">
                100
              </span>
              <div className="rounded-lg border border-outline bg-surface px-3.5 py-1.5 shadow-sm">
                <span className="font-mono text-[13px] font-semibold text-midnight-ink tabular-nums">
                  {formattedReadout}
                </span>
              </div>
              <span className="font-mono text-[12px] font-medium text-slate-subtle tabular-nums">
                3,000+
              </span>
            </div>
          </div>

          {/* 2. Selector de Perfil Operativo */}
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <span className="font-sans text-[14px] font-medium text-slate-muted">
              Estructura de tu operación:
            </span>
            <div
              role="group"
              aria-label="Estructura de tu operación"
              className="flex flex-wrap items-center gap-2.5"
            >
              <button
                type="button"
                aria-pressed={profile === "single"}
                onClick={() => setProfile("single")}
                className={cn(
                  "rounded-full px-4 py-2 font-sans text-[13px] font-semibold transition-colors duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2",
                  profile === "single"
                    ? "bg-brand-blue text-white"
                    : "border border-outline bg-surface text-slate-muted hover:border-outline-strong"
                )}
              >
                Equipo Reducido (1 oficina)
              </button>
              <button
                type="button"
                aria-pressed={profile === "multi"}
                onClick={() => setProfile("multi")}
                className={cn(
                  "rounded-full px-4 py-2 font-sans text-[13px] font-semibold transition-colors duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2",
                  profile === "multi"
                    ? "bg-brand-blue text-white"
                    : "border border-outline bg-surface text-slate-muted hover:border-outline-strong"
                )}
              >
                Multisucursal (+2 oficinas)
              </button>
            </div>
          </div>

          {/* 3. Dos Tarjetas Comparativas Lado a Lado */}
          <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2">
            {/* Tarjeta Izquierda: Operación Manual */}
            <article className="flex h-full flex-col justify-between gap-3 rounded-xl border border-outline bg-surface p-5">
              <div>
                <h3 className="mb-1 font-display text-[16px] font-bold text-midnight-ink">
                  Operación Manual Actual
                </h3>
                <p className="font-sans text-[13.5px] leading-[1.5] text-slate-subtle">
                  Excel + manifiestos manuales + respuestas en WhatsApp
                </p>
              </div>
              <div className="pt-1">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] text-coral-danger tabular-nums">
                    {manualHours} hrs
                  </span>
                  <span className="font-sans text-[14px] font-medium text-slate-subtle">
                    /mes
                  </span>
                </div>
                <p className="mt-1.5 font-sans text-[12px] text-slate-subtle tabular-nums">
                  ≈ {manualWeekly} horas/semana combinadas del equipo
                </p>
              </div>
            </article>

            {/* Tarjeta Derecha: Con ENTREKIA */}
            <article className="flex h-full flex-col justify-between gap-3 rounded-xl border-[1.5px] border-brand-blue bg-surface p-5">
              <div>
                <h3 className="mb-1 font-display text-[16px] font-bold text-midnight-ink">
                  Con ENTREKIA
                </h3>
                <p className="font-sans text-[13.5px] leading-[1.5] text-slate-subtle">
                  Registro ágil, manifiestos en 1 clic y avisos automáticos
                </p>
              </div>
              <div className="pt-1">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] text-brand-blue tabular-nums">
                    {entrekiaHours} hrs
                  </span>
                  <span className="font-sans text-[14px] font-medium text-slate-subtle">
                    /mes
                  </span>
                </div>
                <p className="mt-1.5 font-sans text-[12px] text-slate-subtle tabular-nums">
                  ≈ {entrekiaWeekly} horas/semana de supervisión operativa
                </p>
              </div>
            </article>
          </div>

          {/* 4. Banner de Resultado Positivo */}
          <div
            role="status"
            aria-live="polite"
            className="w-full rounded-lg border border-mint-border bg-mint-surface px-4 py-3.5 text-center"
          >
            <p className="font-sans text-[15px] font-semibold text-emerald-ink tabular-nums">
              ↘ Recuperas ~{savedHours} horas al mes para tu equipo ({savedPercent}%
              menos carga manual)
            </p>
          </div>

          {/* 5. CTA y Nota de Transparencia */}
          <div className="flex flex-col items-center gap-3 pt-1">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({
                variant: "primary",
                size: "lg",
                className:
                  "px-7 shadow-[0_10px_24px_-6px_rgba(243,106,19,0.38)]",
              })}
            >
              Agendar Demo con Estos Datos por WhatsApp →
            </a>

            <p className="max-w-[560px] text-center font-sans text-[12px] leading-[1.45] text-slate-subtle">
              Cálculo estimativo basado en tiempos promedio de registro, manifiestos
              y consultas. En la demo lo ajustamos a tus datos reales.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
