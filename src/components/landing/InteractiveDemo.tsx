"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCheck,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  MessageCircle,
  Package as PackageIcon,
  Printer,
  QrCode,
  ShieldAlert,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { EntrekiaLogo } from "@/components/brand/EntrekiaLogo";
import { Button, buttonVariants } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TrackingSandboxBar } from "@/components/landing/TrackingSandboxBar";
import {
  MOCK_INCIDENTS,
  MOCK_MANIFESTS,
  MOCK_PACKAGES,
  MOCK_WHATSAPP_NOTIFICATIONS,
} from "@/data/mock-courier";
import type {
  Incident,
  Manifest,
  Package,
  ServiceModality,
  WhatsAppNotification,
} from "@/types/courier";

export type DemoTabId = "reception" | "manifest" | "whatsapp" | "incidents";

export function resolveDemoTab(tabParam: string | null | undefined): DemoTabId {
  const normalized = (tabParam ?? "").trim().toLowerCase();
  switch (normalized) {
    case "manifiesto":
    case "manifest":
      return "manifest";
    case "whatsapp":
      return "whatsapp";
    case "incidencias":
    case "incidents":
      return "incidents";
    case "recepcion":
    case "reception":
    default:
      return "reception";
  }
}

const TAB_CONFIG: {
  id: DemoTabId;
  tabLabel: string;
  sidebarLabel: string;
  title: string;
  subtitle: string;
}[] = [
  {
    id: "reception",
    tabLabel: "1. Recepción y Tracking",
    sidebarLabel: "Paquetes",
    title: "Recepción de Paquetes · Bodega Miami → Managua",
    subtitle:
      "Escaneo instantáneo con peso, casillero y creación automática del evento de trazabilidad.",
  },
  {
    id: "manifest",
    tabLabel: "2. Manifiesto en 1 Clic",
    sidebarLabel: "Manifiestos",
    title: "Manifiesto Aéreo #MNF-1904 · Consolidación Automática",
    subtitle:
      "Selecciona paquetes recibidos, suma libras en vivo y congela el snapshot del lote.",
  },
  {
    id: "whatsapp",
    tabLabel: "3. WhatsApp + Portal Cliente",
    sidebarLabel: "WhatsApp",
    title: "WhatsApp Automático + Portal de Rastreo",
    subtitle:
      "Marca un paquete disponible para retiro y observa el aviso instantáneo al cliente.",
  },
  {
    id: "incidents",
    tabLabel: "4. Control de Incidencias",
    sidebarLabel: "Incidencias",
    title: "Control de Incidencias · Resolución Trazable",
    subtitle:
      "Registra incidencias puntuales o resuelve casos abiertos guardando hora y responsable.",
  },
];

const SIMULATED_QR_SAMPLES = [
  {
    customerName: "Andrea Bermúdez",
    lockerCode: "NI-415",
    weightLbs: 4.6,
    modality: "air" as ServiceModality,
    description: "Electrónica personal · Amazon US",
  },
  {
    customerName: "Javier Solís",
    lockerCode: "NI-288",
    weightLbs: 7.4,
    modality: "air" as ServiceModality,
    description: "Repuestos automotrices livianos",
  },
  {
    customerName: "Valeria Rivas",
    lockerCode: "NI-509",
    weightLbs: 14.2,
    modality: "sea" as ServiceModality,
    description: "Artículos de hogar · Lote Marítimo",
  },
];

function formatTimeShort(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-NI", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "Ahora";
  }
}

export interface InteractiveDemoProps {
  standalone?: boolean;
  initialTab?: DemoTabId;
}

export function InteractiveDemo({
  standalone = false,
  initialTab = "reception",
}: InteractiveDemoProps) {
  const [activeTab, setActiveTab] = useState<DemoTabId>(initialTab);

  // Shared live operational state seeded from mock-courier.ts
  const [packages, setPackages] = useState<Package[]>(MOCK_PACKAGES);
  const [manifest, setManifest] = useState<Manifest>(MOCK_MANIFESTS[0]);
  const [incidents, setIncidents] = useState<Incident[]>(MOCK_INCIDENTS);
  const [notifications, setNotifications] = useState<WhatsAppNotification[]>(
    MOCK_WHATSAPP_NOTIFICATIONS
  );

  // Tab 1: Quick reception form + QR scan simulator
  const [formCustomer, setFormCustomer] = useState("");
  const [formLocker, setFormLocker] = useState("");
  const [formWeight, setFormWeight] = useState("3.5");
  const [formModality, setFormModality] = useState<ServiceModality>("air");
  const [qrCounter, setQrCounter] = useState(0);
  const [recentEventBanner, setRecentEventBanner] = useState<string | null>(null);

  // Tab 2: Manifest selection, closure snapshot & print modal
  const [selectedCodes, setSelectedCodes] = useState<string[]>([
    "ETK-4082",
    "ETK-4083",
    "ETK-4084",
    "ETK-4085",
  ]);
  const [closedSnapshot, setClosedSnapshot] = useState<{
    code: string;
    closedAt: string;
    packageCount: number;
    totalWeightLbs: number;
    items: Package[];
  } | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Tab 3: WhatsApp + Client Portal
  const [selectedWaCode, setSelectedWaCode] = useState<string>("ETK-4083");

  // Tab 4: Incidents form
  const [incPkgCode, setIncPkgCode] = useState<string>("ETK-4085");
  const [incType, setIncType] = useState<
    "Dirección incorrecta" | "Sin dueño" | "Retraso"
  >("Dirección incorrecta");
  const [incNote, setIncNote] = useState("");
  const idSeqRef = useRef(100);

  function nextId(prefix: string): string {
    idSeqRef.current += 1;
    return `${prefix}_${idSeqRef.current}`;
  }

  const activeTabMeta =
    TAB_CONFIG.find((t) => t.id === activeTab) ?? TAB_CONFIG[0];

  const openIncidentsCount = useMemo(
    () => incidents.filter((inc) => inc.status !== "resolved").length,
    [incidents]
  );

  const selectedManifestPackages = useMemo(
    () => packages.filter((p) => selectedCodes.includes(p.trackingCode)),
    [packages, selectedCodes]
  );

  const selectedManifestWeight = useMemo(() => {
    const sum = selectedManifestPackages.reduce((acc, p) => acc + p.weightLbs, 0);
    return Number(sum.toFixed(1));
  }, [selectedManifestPackages]);

  const activeWaPackage = useMemo(
    () =>
      packages.find((p) => p.trackingCode === selectedWaCode) ?? packages[0],
    [packages, selectedWaCode]
  );

  // --- TAB 1 HANDLERS ---
  function createReceivedPackage(input: {
    customerName: string;
    lockerCode: string;
    weightLbs: number;
    modality: ServiceModality;
    description: string;
  }) {
    const nextNum = 4082 + packages.length;
    const trackingCode = `ETK-${nextNum}`;
    const nowIso = new Date().toISOString();
    const rate = input.modality === "air" ? 4.5 : 2.5;
    const amountUsd = Number((input.weightLbs * rate).toFixed(2));
    const pkgId = `pkg_${nextNum}`;

    const newPkg: Package = {
      id: pkgId,
      trackingCode,
      carrierTrackingNumber: `1Z999ETK${nextNum}001`,
      customerName: input.customerName.trim() || "Cliente Nuevo",
      lockerCode: input.lockerCode.trim().toUpperCase() || `NI-${100 + packages.length}`,
      customerPhone: "+505 8800-4099",
      originHub: "Bodega Miami (Doral, FL)",
      destinationBranch: "Sucursal Managua · Carretera a Masaya",
      modality: input.modality,
      weightLbs: input.weightLbs,
      amountUsd,
      status: "received_miami",
      description: input.description,
      createdAt: nowIso,
      updatedAt: nowIso,
      events: [
        {
          id: `evt_${nextNum}_1`,
          packageId: pkgId,
          status: "received_miami",
          title: "Escaneado y registrado en Bodega Miami",
          description: `Ingreso rápido vía escáner QR. Peso verificado: ${input.weightLbs.toFixed(1)} lb.`,
          location: "Bodega Miami (Doral, FL)",
          timestamp: nowIso,
          actor: "Operador Demo MIA",
        },
      ],
    };

    setPackages((prev) => [newPkg, ...prev]);
    setSelectedCodes((prev) =>
      closedSnapshot ? prev : [trackingCode, ...prev]
    );
    setRecentEventBanner(
      `${trackingCode} registrado (${newPkg.weightLbs.toFixed(1)} lb · ${newPkg.lockerCode}) — PackageEvent creado a las ${formatTimeShort(nowIso)}`
    );
  }

  function handleQuickReceptionSubmit(e: FormEvent) {
    e.preventDefault();
    const parsedWeight = Number.parseFloat(formWeight);
    const safeWeight =
      Number.isFinite(parsedWeight) && parsedWeight > 0 ? parsedWeight : 2.5;
    createReceivedPackage({
      customerName: formCustomer || "Mariana López",
      lockerCode: formLocker || "NI-340",
      weightLbs: safeWeight,
      modality: formModality,
      description: "Recepción manual desde mostrador Bodega Miami",
    });
    setFormCustomer("");
    setFormLocker("");
    setFormWeight("3.5");
  }

  function handleSimulateQrScan() {
    const sample = SIMULATED_QR_SAMPLES[qrCounter % SIMULATED_QR_SAMPLES.length];
    setQrCounter((c) => c + 1);
    createReceivedPackage(sample);
  }

  // --- TAB 2 HANDLERS ---
  function toggleManifestPackage(code: string) {
    if (closedSnapshot) return;
    setSelectedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  }

  function handleCloseManifest() {
    if (selectedManifestPackages.length === 0 || closedSnapshot) return;
    const nowIso = new Date().toISOString();
    // Base historical batch + newly added demo items
    const baseExtraCount = Math.max(0, manifest.packageCount - 3);
    const baseExtraWeight = Math.max(0, Number((manifest.totalWeightLbs - 11.4).toFixed(1)));
    const snapshotCount = baseExtraCount + selectedManifestPackages.length;
    const snapshotWeight = Number(
      (baseExtraWeight + selectedManifestWeight).toFixed(1)
    );

    const snapshot = {
      code: manifest.code,
      closedAt: nowIso,
      packageCount: snapshotCount,
      totalWeightLbs: snapshotWeight,
      items: selectedManifestPackages.map((p) => ({ ...p })),
    };

    setClosedSnapshot(snapshot);
    setManifest((prev) => ({
      ...prev,
      status: "closed",
      packageCount: snapshotCount,
      totalWeightLbs: snapshotWeight,
      packageCodes: selectedManifestPackages.map((p) => p.trackingCode),
    }));
    setPackages((prev) =>
      prev.map((pkg) =>
        selectedCodes.includes(pkg.trackingCode) && pkg.status === "received_miami"
          ? {
              ...pkg,
              status: "in_manifest",
              manifestCode: manifest.code,
              updatedAt: nowIso,
            }
          : pkg
      )
    );
  }

  // --- TAB 3 HANDLERS ---
  function handleMarkReadyForPickup(targetPkg: Package) {
    const nowIso = new Date().toISOString();
    setPackages((prev) =>
      prev.map((pkg) =>
        pkg.trackingCode === targetPkg.trackingCode
          ? {
              ...pkg,
              status: "ready_pickup",
              updatedAt: nowIso,
              events: [
                ...pkg.events,
                {
                  id: nextId("evt_ready"),
                  packageId: pkg.id,
                  status: "ready_pickup",
                  title: "Listo para retiro en Sucursal Managua",
                  description:
                    "Disponible en mostrador. Notificación automática enviada por WhatsApp.",
                  location: "Sucursal Managua · Carretera a Masaya",
                  timestamp: nowIso,
                  actor: "Panel ENTREKIA",
                },
              ],
            }
          : pkg
      )
    );

    const newNotif: WhatsAppNotification = {
      id: nextId("wa_live"),
      packageId: targetPkg.id,
      trackingCode: targetPkg.trackingCode,
      recipientName: targetPkg.customerName,
      recipientPhone: targetPkg.customerPhone,
      channel: "whatsapp",
      triggerStatus: "ready_pickup",
      templateName: "paquete_listo_sucursal",
      messagePreview: `Hola ${targetPkg.customerName.split(" ")[0]}, tu paquete #${targetPkg.trackingCode} (${targetPkg.weightLbs.toFixed(1)} lb · $${targetPkg.amountUsd.toFixed(2)}) ya está disponible para retiro en Sucursal Managua. Rastrea aquí: entrekia.com/track/${targetPkg.trackingCode}`,
      deliveryStatus: "delivered",
      sentAt: nowIso,
    };

    setNotifications((prev) => [newNotif, ...prev]);
    setSelectedWaCode(targetPkg.trackingCode);
  }

  // --- TAB 4 HANDLERS ---
  function handleCreateIncident(e: FormEvent) {
    e.preventDefault();
    const targetPkg = packages.find((p) => p.trackingCode === incPkgCode);
    if (!targetPkg) return;
    const nowIso = new Date().toISOString();
    const nextCode = `INC-${String(9 + incidents.length).padStart(2, "0")}`;
    const categoryMap: Record<
      typeof incType,
      Incident["category"]
    > = {
      "Dirección incorrecta": "incomplete_address",
      "Sin dueño": "missing_locker",
      Retraso: "customs_hold",
    };

    const created: Incident = {
      id: nextId("inc_live"),
      code: nextCode,
      packageId: targetPkg.id,
      trackingCode: targetPkg.trackingCode,
      customerName: targetPkg.customerName,
      lockerCode: targetPkg.lockerCode,
      category: categoryMap[incType],
      title: incType,
      description:
        incNote.trim() ||
        `Incidencia operativa (${incType}) aislada para seguimiento sin frenar el lote.`,
      severity: incType === "Sin dueño" ? "high" : "medium",
      status: "open",
      openedAt: nowIso,
      assignedTo: "Ana Belén · Operaciones MGA",
      timeline: [
        {
          id: nextId("tl"),
          timestamp: nowIso,
          actor: "Ana Belén · Operaciones MGA",
          note:
            incNote.trim() ||
            `Caso ${nextCode} abierto sobre ${targetPkg.trackingCode} (${incType}).`,
          statusAfter: "open",
        },
      ],
    };

    setIncidents((prev) => [created, ...prev]);
    setPackages((prev) =>
      prev.map((pkg) =>
        pkg.trackingCode === targetPkg.trackingCode
          ? { ...pkg, status: "incident", updatedAt: nowIso }
          : pkg
      )
    );
    setIncNote("");
  }

  function handleResolveIncident(incidentId: string) {
    const nowIso = new Date().toISOString();
    const target = incidents.find((i) => i.id === incidentId);
    if (!target || target.status === "resolved") return;

    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              status: "resolved",
              resolvedAt: nowIso,
              timeline: [
                ...inc.timeline,
                {
                  id: nextId("tl_res"),
                  timestamp: nowIso,
                  actor: "Cruzmar Sosa · Supervisor Operativo",
                  note: "Dirección validada con el cliente. Paquete liberado a ruta de entrega.",
                  statusAfter: "resolved",
                },
              ],
            }
          : inc
      )
    );

    setPackages((prev) =>
      prev.map((pkg) =>
        pkg.trackingCode === target.trackingCode
          ? { ...pkg, status: "ready_pickup", updatedAt: nowIso }
          : pkg
      )
    );
  }

  return (
    <section
      id={standalone ? undefined : "demo"}
      className={cn(
        "w-full border-b border-outline bg-surface-subtle",
        standalone ? "py-8 lg:py-10" : "scroll-mt-20 py-16 lg:py-20"
      )}
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-10">
        {!standalone && (
          <>
            <header className="mb-8 flex flex-col items-center gap-3.5 text-center">
              <span className="font-sans text-[12px] font-bold uppercase tracking-[0.08em] text-brand-blue">
                EXPLORA EL PRODUCTO
              </span>
              <h2 className="font-display text-[28px] font-extrabold leading-[1.15] tracking-[-0.02em] text-midnight-ink text-balance lg:text-[36px]">
                Mira Cómo Funciona una Operación Real en ENTREKIA
              </h2>
            </header>

            <TrackingSandboxBar />
          </>
        )}

        {/* 4 Pestañas Horizontales Interactivas */}
        <div
          role="tablist"
          aria-label="Vistas de demostración ENTREKIA"
          className="mb-7 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
        >
          {TAB_CONFIG.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "rounded-lg border px-4 py-2.5 font-sans text-[13px] font-semibold transition-colors duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2",
                  isActive
                    ? "border-brand-blue bg-brand-blue text-white"
                    : "border-outline bg-surface text-slate-muted hover:border-outline-strong hover:text-midnight-ink"
                )}
              >
                {tab.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Ventana de Aplicación ENTREKIA */}
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-outline bg-surface shadow-[0_20px_50px_-14px_rgba(17,26,43,0.1)] lg:grid-cols-[235px_1fr]">
          {/* Sidebar Oscuro (#08294B) */}
          <aside className="flex flex-col justify-between gap-6 bg-brand-navy p-5 text-white">
            <div>
              <div className="mb-4 border-b border-white/15 pb-5">
                <EntrekiaLogo variant="dark" size="sm" showWordmark />
              </div>

              <ul className="flex flex-col gap-1.5" aria-label="Módulos del panel">
                {TAB_CONFIG.map((tab) => {
                  const isActive = activeTab === tab.id;
                  const countBadge =
                    tab.id === "reception"
                      ? packages.length
                      : tab.id === "manifest"
                        ? 1
                        : tab.id === "whatsapp"
                          ? notifications.length
                          : openIncidentsCount;

                  return (
                    <li key={tab.id}>
                      <button
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-sans text-[13px] font-semibold transition-colors cursor-pointer",
                          isActive
                            ? "bg-white/15 text-white"
                            : "text-dark-slate-text hover:bg-white/5 hover:text-white"
                        )}
                      >
                        <span>{tab.sidebarLabel}</span>
                        <span
                          className={cn(
                            "font-mono text-[12px] tabular-nums",
                            tab.id === "incidents" && openIncidentsCount > 0
                              ? "text-coral-danger"
                              : "text-brand-amber"
                          )}
                        >
                          {countBadge}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="space-y-2 border-t border-white/15 pt-4">
              <p className="font-mono text-[12px] text-dark-slate-text">
                Corredor MIA → MGA
              </p>
              <Link
                href="/track/ETK-4082"
                className="inline-flex items-center gap-1.5 font-sans text-[12px] font-medium text-brand-cyan hover:underline"
              >
                Portal Público ETK-4082
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </aside>

          {/* Panel Principal Interactivo */}
          <div className="flex flex-col gap-5 bg-surface p-5 sm:p-6">
            {/* Header del Panel */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline pb-4">
              <div>
                <h3 className="font-display text-[19px] font-bold leading-snug text-midnight-ink sm:text-[20px]">
                  {activeTabMeta.title}
                </h3>
                <p className="mt-0.5 font-sans text-[13.5px] text-slate-muted">
                  {activeTabMeta.subtitle}
                </p>
              </div>

              {!standalone ? (
                <Link
                  href="/demo"
                  className={buttonVariants({
                    variant: "primary",
                    size: "sm",
                    className: "shrink-0",
                  })}
                >
                  Abrir Demo Completa →
                </Link>
              ) : (
                <Link
                  href="/dashboard"
                  className={buttonVariants({
                    variant: "secondary",
                    size: "sm",
                    className: "shrink-0",
                  })}
                >
                  Ver Vista Operativa →
                </Link>
              )}
            </div>

            {/* ============================================================ */}
            {/* TAB 1 — RECEPCIÓN Y TRACKING                                 */}
            {/* ============================================================ */}
            {activeTab === "reception" && (
              <div key="reception" className="animate-tab-enter flex flex-col gap-5">
                <form
                  onSubmit={handleQuickReceptionSubmit}
                  className="grid grid-cols-1 gap-3 rounded-xl border border-outline bg-surface-subtle p-4 sm:grid-cols-2 lg:grid-cols-12"
                >
                  <div className="lg:col-span-4">
                    <label
                      htmlFor="demo-customer"
                      className="mb-1 block font-sans text-[11.5px] font-semibold text-slate-muted"
                    >
                      Cliente
                    </label>
                    <input
                      id="demo-customer"
                      type="text"
                      value={formCustomer}
                      onChange={(e) => setFormCustomer(e.target.value)}
                      placeholder="Ej. Mariana López"
                      className="h-9 w-full rounded-lg border border-outline bg-surface px-3 font-sans text-[13px] text-midnight-ink focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
                    />
                  </div>
                  <div className="lg:col-span-2">
                    <label
                      htmlFor="demo-locker"
                      className="mb-1 block font-sans text-[11.5px] font-semibold text-slate-muted"
                    >
                      Casillero
                    </label>
                    <input
                      id="demo-locker"
                      type="text"
                      value={formLocker}
                      onChange={(e) => setFormLocker(e.target.value)}
                      placeholder="NI-340"
                      className="h-9 w-full rounded-lg border border-outline bg-surface px-3 font-mono text-[13px] text-midnight-ink focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
                    />
                  </div>
                  <div className="lg:col-span-2">
                    <label
                      htmlFor="demo-weight"
                      className="mb-1 block font-sans text-[11.5px] font-semibold text-slate-muted"
                    >
                      Peso (lb)
                    </label>
                    <input
                      id="demo-weight"
                      type="number"
                      step="0.1"
                      min="0.5"
                      value={formWeight}
                      onChange={(e) => setFormWeight(e.target.value)}
                      className="h-9 w-full rounded-lg border border-outline bg-surface px-3 font-mono text-[13px] text-midnight-ink tabular-nums focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
                    />
                  </div>
                  <div className="lg:col-span-4">
                    <label
                      htmlFor="demo-modality"
                      className="mb-1 block font-sans text-[11.5px] font-semibold text-slate-muted"
                    >
                      Modalidad
                    </label>
                    <select
                      id="demo-modality"
                      value={formModality}
                      onChange={(e) =>
                        setFormModality(e.target.value as ServiceModality)
                      }
                      className="h-9 w-full rounded-lg border border-outline bg-surface px-2.5 font-sans text-[13px] text-midnight-ink focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
                    >
                      <option value="air">Aéreo · $4.50/lb</option>
                      <option value="sea">Marítimo · $2.50/lb</option>
                    </select>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1 sm:col-span-2 lg:col-span-12">
                    <Button type="submit" variant="secondary" size="sm">
                      Registrar
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={handleSimulateQrScan}
                    >
                      <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                      Simular escaneo QR
                    </Button>
                  </div>
                </form>

                {recentEventBanner && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-center gap-2 rounded-lg border border-mint-border bg-mint-surface px-3.5 py-2.5 font-sans text-[13px] font-medium text-emerald-ink"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-mint-ink" aria-hidden="true" />
                    <span>{recentEventBanner}</span>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-outline text-[12.5px] font-semibold text-slate-subtle">
                        <th className="py-2.5 pr-4">Código</th>
                        <th className="py-2.5 pr-4">Cliente / Casillero</th>
                        <th className="py-2.5 pr-4">Modalidad</th>
                        <th className="py-2.5 pr-4">Peso / Monto</th>
                        <th className="py-2.5 pr-4">Estado</th>
                        <th className="py-2.5">Rastreo</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline text-[13.5px]">
                      {packages.map((pkg) => (
                        <tr key={pkg.id} className="hover:bg-surface-subtle/70">
                          <td className="py-3 pr-4 font-mono text-[13px] font-semibold text-midnight-ink">
                            {pkg.trackingCode}
                          </td>
                          <td className="py-3 pr-4">
                            <span className="font-medium text-midnight-ink">
                              {pkg.customerName}
                            </span>{" "}
                            <span className="font-mono text-[12px] text-slate-subtle">
                              · {pkg.lockerCode}
                            </span>
                          </td>
                          <td className="py-3 pr-4 text-slate-muted">
                            {pkg.modality === "air" ? "Aéreo" : "Marítimo"} · MIA→MGA
                          </td>
                          <td className="py-3 pr-4 font-mono text-[12.5px] text-midnight-ink tabular-nums">
                            {pkg.weightLbs.toFixed(1)} lb · ${pkg.amountUsd.toFixed(2)}
                          </td>
                          <td className="py-3 pr-4">
                            <StatusBadge status={pkg.status} size="sm" />
                          </td>
                          <td className="py-3">
                            <Link
                              href={`/track/${pkg.trackingCode}`}
                              className="font-sans text-[12.5px] font-semibold text-brand-blue hover:underline"
                            >
                              Ver portal →
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 2 — MANIFIESTO EN 1 CLIC                                 */}
            {/* ============================================================ */}
            {activeTab === "manifest" && (
              <div key="manifest" className="animate-tab-enter flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-outline bg-surface-subtle p-4">
                  <div className="flex flex-wrap items-center gap-5">
                    <div>
                      <p className="font-sans text-[11.5px] font-semibold uppercase tracking-[0.06em] text-slate-subtle">
                        Manifiesto
                      </p>
                      <p className="font-mono text-[18px] font-semibold text-midnight-ink">
                        {manifest.code}
                      </p>
                    </div>
                    <div>
                      <p className="font-sans text-[11.5px] font-semibold uppercase tracking-[0.06em] text-slate-subtle">
                        Seleccionados en demo
                      </p>
                      <p className="font-mono text-[15px] font-semibold text-brand-blue tabular-nums">
                        {selectedManifestPackages.length} paquetes ·{" "}
                        {selectedManifestWeight.toFixed(1)} lb
                      </p>
                    </div>
                    <div>
                      <p className="font-sans text-[11.5px] font-semibold uppercase tracking-[0.06em] text-slate-subtle">
                        Lote consolidado total
                      </p>
                      <p className="font-mono text-[15px] font-semibold text-midnight-ink tabular-nums">
                        {closedSnapshot
                          ? `${closedSnapshot.packageCount} paq · ${closedSnapshot.totalWeightLbs} lb`
                          : `${manifest.packageCount} paq · ${manifest.totalWeightLbs} lb`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {!closedSnapshot ? (
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={selectedManifestPackages.length === 0}
                        onClick={handleCloseManifest}
                      >
                        <ClipboardList className="h-4 w-4" aria-hidden="true" />
                        Cerrar Manifiesto {manifest.code}
                      </Button>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-mint-border bg-mint-surface px-3 py-1.5 font-mono text-[12px] font-semibold text-emerald-ink">
                          <CheckCircle2 className="h-3.5 w-3.5 text-mint-ink" aria-hidden="true" />
                          CERRADO · SNAPSHOT CONGELADO
                        </span>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setShowPrintModal(true)}
                        >
                          <Printer className="h-4 w-4" aria-hidden="true" />
                          Vista Imprimible
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-outline text-[12.5px] font-semibold text-slate-subtle">
                        <th className="w-10 py-2.5 pr-3">Lote</th>
                        <th className="py-2.5 pr-4">Código</th>
                        <th className="py-2.5 pr-4">Cliente / Casillero</th>
                        <th className="py-2.5 pr-4">Peso</th>
                        <th className="py-2.5">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline text-[13.5px]">
                      {packages.map((pkg) => {
                        const checked = selectedCodes.includes(pkg.trackingCode);
                        return (
                          <tr
                            key={pkg.id}
                            className={cn(
                              checked ? "bg-ice-surface/40" : "hover:bg-surface-subtle"
                            )}
                          >
                            <td className="py-3 pr-3">
                              <input
                                type="checkbox"
                                checked={checked}
                                disabled={Boolean(closedSnapshot)}
                                onChange={() => toggleManifestPackage(pkg.trackingCode)}
                                aria-label={`Incluir ${pkg.trackingCode} en ${manifest.code}`}
                                className="h-4 w-4 rounded border-outline-strong text-brand-blue focus:ring-brand-blue"
                              />
                            </td>
                            <td className="py-3 pr-4 font-mono text-[13px] font-semibold text-midnight-ink">
                              {pkg.trackingCode}
                            </td>
                            <td className="py-3 pr-4 text-midnight-ink">
                              {pkg.customerName}{" "}
                              <span className="font-mono text-[12px] text-slate-subtle">
                                · {pkg.lockerCode}
                              </span>
                            </td>
                            <td className="py-3 pr-4 font-mono text-[13px] text-midnight-ink tabular-nums">
                              {pkg.weightLbs.toFixed(1)} lb
                            </td>
                            <td className="py-3">
                              <StatusBadge status={pkg.status} size="sm" />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {showPrintModal && closedSnapshot && (
                  <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Resumen imprimible del manifiesto ${closedSnapshot.code}`}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-midnight-ink/60 p-4 backdrop-blur-xs"
                  >
                    <div className="w-full max-w-lg rounded-2xl border border-outline bg-surface p-6 shadow-2xl">
                      <div className="flex items-start justify-between gap-4 border-b border-outline pb-4">
                        <div>
                          <span className="font-mono text-[11px] font-semibold uppercase text-brand-blue">
                            Snapshot Inmutable · ENTREKIA
                          </span>
                          <h4 className="mt-1 font-display text-[20px] font-bold text-midnight-ink">
                            Manifiesto {closedSnapshot.code}
                          </h4>
                          <p className="font-mono text-[12px] text-slate-subtle">
                            Cerrado a las {formatTimeShort(closedSnapshot.closedAt)} · MIA →
                            MGA
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowPrintModal(false)}
                          aria-label="Cerrar resumen imprimible"
                          className="rounded-lg p-1.5 text-slate-muted hover:bg-surface-muted cursor-pointer"
                        >
                          <X className="h-5 w-5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="my-4 grid grid-cols-2 gap-3 rounded-xl bg-surface-subtle p-3.5 font-mono text-[13px]">
                        <div>
                          <span className="block text-[11px] text-slate-subtle">
                            TOTAL PAQUETES
                          </span>
                          <strong className="text-midnight-ink">
                            {closedSnapshot.packageCount}
                          </strong>
                        </div>
                        <div>
                          <span className="block text-[11px] text-slate-subtle">
                            PESO TOTAL LOTE
                          </span>
                          <strong className="text-midnight-ink">
                            {closedSnapshot.totalWeightLbs} lb
                          </strong>
                        </div>
                      </div>

                      <ul className="max-h-48 divide-y divide-outline overflow-y-auto text-[13px]">
                        {closedSnapshot.items.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between py-2"
                          >
                            <span className="font-mono font-semibold text-midnight-ink">
                              {item.trackingCode} · {item.lockerCode}
                            </span>
                            <span className="font-mono text-slate-muted tabular-nums">
                              {item.weightLbs.toFixed(1)} lb
                            </span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-outline pt-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowPrintModal(false)}
                        >
                          Cerrar
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => window.print()}
                        >
                          <Printer className="h-4 w-4" aria-hidden="true" />
                          Imprimir / Guardar PDF
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 3 — WHATSAPP + PORTAL CLIENTE                            */}
            {/* ============================================================ */}
            {activeTab === "whatsapp" && activeWaPackage && (
              <div
                key="whatsapp"
                className="animate-tab-enter grid grid-cols-1 gap-5 lg:grid-cols-[1.15fr_0.85fr]"
              >
                {/* Columna Izquierda: Selector de paquete + Portal Cliente */}
                <div className="flex flex-col gap-4">
                  <div className="space-y-2">
                    <p className="font-sans text-[12px] font-semibold uppercase tracking-[0.06em] text-slate-subtle">
                      Selecciona un paquete para notificar al cliente
                    </p>
                    <div className="space-y-2">
                      {packages.slice(0, 4).map((pkg) => {
                        const isSelected =
                          pkg.trackingCode === activeWaPackage.trackingCode;
                        return (
                          <div
                            key={pkg.id}
                            className={cn(
                              "flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors",
                              isSelected
                                ? "border-brand-blue bg-ice-surface/50"
                                : "border-outline bg-surface"
                            )}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedWaCode(pkg.trackingCode)}
                              className="text-left cursor-pointer"
                            >
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[13px] font-semibold text-midnight-ink">
                                  {pkg.trackingCode}
                                </span>
                                <StatusBadge status={pkg.status} size="sm" />
                              </div>
                              <p className="mt-1 font-sans text-[12.5px] text-slate-muted">
                                {pkg.customerName} · {pkg.weightLbs.toFixed(1)} lb · $
                                {pkg.amountUsd.toFixed(2)}
                              </p>
                            </button>

                            <Button
                              variant={
                                pkg.status === "ready_pickup"
                                  ? "secondary"
                                  : "primary"
                              }
                              size="sm"
                              onClick={() => handleMarkReadyForPickup(pkg)}
                            >
                              {pkg.status === "ready_pickup"
                                ? "Reenviar Aviso"
                                : "Marcar Disponible para Retiro"}
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Vista previa viva del Portal del Cliente */}
                  <div className="rounded-xl border border-outline bg-surface-subtle p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline pb-3">
                      <div className="flex items-center gap-2">
                        <PackageIcon
                          className="h-4 w-4 text-brand-blue"
                          aria-hidden="true"
                        />
                        <span className="font-display text-[14px] font-bold text-midnight-ink">
                          Portal Cliente · {activeWaPackage.trackingCode}
                        </span>
                      </div>
                      <StatusBadge status={activeWaPackage.status} size="sm" />
                    </div>
                    <p className="mt-2.5 font-sans text-[13px] text-slate-muted">
                      Último evento:{" "}
                      <strong className="text-midnight-ink">
                        {
                          activeWaPackage.events[activeWaPackage.events.length - 1]
                            ?.title
                        }
                      </strong>
                    </p>
                    <div className="mt-3">
                      <Link
                        href={`/track/${activeWaPackage.trackingCode}`}
                        className="inline-flex items-center gap-1 font-sans text-[13px] font-semibold text-brand-blue hover:underline"
                      >
                        Abrir vista pública /track/{activeWaPackage.trackingCode} →
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Columna Derecha: Mockup WhatsApp en vivo */}
                <div className="flex flex-col overflow-hidden rounded-2xl border border-outline bg-[#0B141A] text-white shadow-card">
                  <div className="flex items-center gap-2.5 border-b border-white/10 bg-brand-navy px-4 py-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-orange font-display text-[12px] font-extrabold text-white">
                      EK
                    </span>
                    <div>
                      <p className="font-display text-[13.5px] font-bold leading-tight">
                        Notificaciones ENTREKIA
                      </p>
                      <p className="font-sans text-[11px] text-mint-border">
                        WhatsApp Business · Disparo automático
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-4">
                    {notifications.slice(0, 3).map((notif) => (
                      <div
                        key={notif.id}
                        className="rounded-xl rounded-tl-sm bg-[#1F2C34] p-3 text-[12.5px] leading-[1.45] shadow-sm"
                      >
                        <div className="mb-1 flex items-center justify-between font-mono text-[10.5px] text-brand-amber">
                          <span>
                            {notif.trackingCode} → {notif.recipientName}
                          </span>
                          <span className="text-dark-slate-text">
                            {formatTimeShort(notif.sentAt)}
                          </span>
                        </div>
                        <p className="text-white/95">{notif.messagePreview}</p>
                        <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] text-dark-slate-text">
                          <MessageCircle className="h-3 w-3" aria-hidden="true" />
                          <span>Entregado</span>
                          <CheckCheck
                            className="h-3.5 w-3.5 text-brand-cyan"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* TAB 4 — CONTROL DE INCIDENCIAS                               */}
            {/* ============================================================ */}
            {activeTab === "incidents" && (
              <div key="incidents" className="animate-tab-enter flex flex-col gap-5">
                <form
                  onSubmit={handleCreateIncident}
                  className="grid grid-cols-1 gap-3 rounded-xl border border-outline bg-surface-subtle p-4 sm:grid-cols-2 lg:grid-cols-[0.8fr_1fr_1.4fr_auto]"
                >
                  <div>
                    <label
                      htmlFor="inc-pkg"
                      className="mb-1 block font-sans text-[11.5px] font-semibold text-slate-muted"
                    >
                      Paquete
                    </label>
                    <select
                      id="inc-pkg"
                      value={incPkgCode}
                      onChange={(e) => setIncPkgCode(e.target.value)}
                      className="h-9 w-full rounded-lg border border-outline bg-surface px-2.5 font-mono text-[13px] text-midnight-ink"
                    >
                      {packages.map((p) => (
                        <option key={p.id} value={p.trackingCode}>
                          {p.trackingCode} · {p.lockerCode}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="inc-type"
                      className="mb-1 block font-sans text-[11.5px] font-semibold text-slate-muted"
                    >
                      Motivo
                    </label>
                    <select
                      id="inc-type"
                      value={incType}
                      onChange={(e) =>
                        setIncType(e.target.value as typeof incType)
                      }
                      className="h-9 w-full rounded-lg border border-outline bg-surface px-2.5 font-sans text-[13px] text-midnight-ink"
                    >
                      <option value="Dirección incorrecta">
                        Dirección incorrecta
                      </option>
                      <option value="Sin dueño">Sin dueño</option>
                      <option value="Retraso">Retraso</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="inc-note"
                      className="mb-1 block font-sans text-[11.5px] font-semibold text-slate-muted"
                    >
                      Nota operativa
                    </label>
                    <input
                      id="inc-note"
                      type="text"
                      value={incNote}
                      onChange={(e) => setIncNote(e.target.value)}
                      placeholder="Ej. Falta referencia de entrega..."
                      className="h-9 w-full rounded-lg border border-outline bg-surface px-3 font-sans text-[13px] text-midnight-ink"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button type="submit" variant="primary" size="sm">
                      <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                      Abrir Incidencia
                    </Button>
                  </div>
                </form>

                <div className="space-y-3">
                  {incidents.map((inc) => {
                    const isResolved = inc.status === "resolved";
                    return (
                      <article
                        key={inc.id}
                        className="rounded-xl border border-outline bg-surface p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[13px] font-semibold text-midnight-ink">
                                {inc.code} · {inc.trackingCode}
                              </span>
                              {isResolved ? (
                                <span className="inline-flex items-center gap-1 rounded-full border border-mint-border bg-mint-surface px-2.5 py-0.5 font-sans text-[11.5px] font-semibold text-emerald-ink">
                                  <CheckCircle2 className="h-3 w-3 text-mint-ink" aria-hidden="true" />
                                  Resuelta
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-full border border-coral-danger/35 bg-coral-danger/10 px-2.5 py-0.5 font-sans text-[11.5px] font-semibold text-coral-danger">
                                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                                  Abierta
                                </span>
                              )}
                            </div>
                            <h4 className="mt-1 font-display text-[15px] font-bold text-midnight-ink">
                              {inc.title} — {inc.customerName} ({inc.lockerCode})
                            </h4>
                            <p className="mt-1 font-sans text-[13px] text-slate-muted">
                              {inc.description}
                            </p>
                          </div>

                          {!isResolved && (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleResolveIncident(inc.id)}
                            >
                              Marcar Resuelta
                            </Button>
                          )}
                        </div>

                        <div className="mt-3 border-t border-outline pt-3 space-y-1.5">
                          {inc.timeline.map((entry) => (
                            <div
                              key={entry.id}
                              className="flex flex-wrap items-baseline justify-between gap-2 text-[12px]"
                            >
                              <span className="text-slate-body">
                                <strong className="font-semibold text-midnight-ink">
                                  {entry.actor}:
                                </strong>{" "}
                                {entry.note}
                              </span>
                              <span className="font-mono text-[11px] text-slate-subtle">
                                {formatTimeShort(entry.timestamp)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
