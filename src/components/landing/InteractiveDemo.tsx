"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useLocale, useTranslations } from "next-intl";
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
import { getMockCourierData } from "@/data/mock-courier";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import {
  formatCourierTimestamp,
  formatUsd,
  formatWeightLbs,
} from "@/lib/formatters";
import type {
  Incident,
  Manifest,
  Package,
  ServiceModality,
  WhatsAppNotification,
} from "@/types/courier";

export type DemoTabId = "reception" | "manifest" | "whatsapp" | "incidents";

type IncidentReasonKey = "wrong_address" | "unclaimed" | "delay";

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

const TAB_IDS: readonly DemoTabId[] = [
  "reception",
  "manifest",
  "whatsapp",
  "incidents",
] as const;

const SIMULATED_QR_SAMPLES = [
  {
    customerName: "Andrea Bermúdez",
    lockerCode: "NI-415",
    weightLbs: 4.6,
    modality: "air" as ServiceModality,
    descKey: "s1" as const,
  },
  {
    customerName: "Javier Solís",
    lockerCode: "NI-288",
    weightLbs: 7.4,
    modality: "air" as ServiceModality,
    descKey: "s2" as const,
  },
  {
    customerName: "Valeria Rivas",
    lockerCode: "NI-509",
    weightLbs: 14.2,
    modality: "sea" as ServiceModality,
    descKey: "s3" as const,
  },
];

export interface InteractiveDemoProps {
  standalone?: boolean;
  initialTab?: DemoTabId;
}

export function InteractiveDemo({
  standalone = false,
  initialTab = "reception",
}: InteractiveDemoProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("Demo");
  const tCommon = useTranslations("Common");
  const initialData = useMemo(() => getMockCourierData(locale), [locale]);

  const [activeTab, setActiveTab] = useState<DemoTabId>(initialTab);

  // Shared live operational state seeded from localized mock-courier.ts
  const [packages, setPackages] = useState<Package[]>(
    () => initialData.packages
  );
  const [manifest, setManifest] = useState<Manifest>(
    () => initialData.manifests[0]
  );
  const [incidents, setIncidents] = useState<Incident[]>(
    () => initialData.incidents
  );
  const [notifications, setNotifications] = useState<WhatsAppNotification[]>(
    () => initialData.notifications
  );

  // Tab 1: Quick reception form + QR scan simulator
  const [formCustomer, setFormCustomer] = useState("");
  const [formLocker, setFormLocker] = useState("");
  const [formWeight, setFormWeight] = useState("3.5");
  const [formModality, setFormModality] = useState<ServiceModality>("air");
  const [qrCounter, setQrCounter] = useState(0);
  const [recentEventBanner, setRecentEventBanner] = useState<string | null>(
    null
  );

  // Tab 2: Manifest selection (inicializada con los paquetes reales ya incluidos en MNF-1904)
  const baseManifest = initialData.manifests[0];
  const baseManifestCodeSet = useMemo(
    () => new Set(baseManifest.packageCodes),
    [baseManifest.packageCodes]
  );

  const [selectedCodes, setSelectedCodes] = useState<string[]>(() => [
    ...initialData.manifests[0].packageCodes,
  ]);
  const [closedSnapshot, setClosedSnapshot] = useState<{
    code: string;
    closedAt: string;
    packageCount: number;
    totalWeightLbs: number;
    items: Package[];
  } | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Marca <body> cuando el documento imprimible del manifiesto está abierto para @media print en 1 página
  useEffect(() => {
    const active = Boolean(showPrintModal && closedSnapshot);
    document.body.classList.toggle("entrekia-printing-manifest", active);
    return () => {
      document.body.classList.remove("entrekia-printing-manifest");
    };
  }, [showPrintModal, closedSnapshot]);

  // Tab 3: WhatsApp + Client Portal
  const [selectedWaCode, setSelectedWaCode] = useState<string>("ETK-4083");

  // Tab 4: Incidents form
  const [incPkgCode, setIncPkgCode] = useState<string>("ETK-4085");
  const [incType, setIncType] = useState<IncidentReasonKey>("wrong_address");
  const [incNote, setIncNote] = useState("");
  const idSeqRef = useRef(100);

  function nextId(prefix: string): string {
    idSeqRef.current += 1;
    return `${prefix}_${idSeqRef.current}`;
  }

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

  // Suma únicamente paquetes NUEVOS que no pertenecían al lote base MNF-1904 (evita doble conteo / libras infladas)
  const newManifestPackages = useMemo(
    () =>
      selectedManifestPackages.filter(
        (p) =>
          !baseManifestCodeSet.has(p.trackingCode) &&
          p.manifestCode !== baseManifest.code
      ),
    [selectedManifestPackages, baseManifestCodeSet, baseManifest.code]
  );

  const newManifestWeight = useMemo(
    () =>
      Number(
        newManifestPackages.reduce((acc, p) => acc + p.weightLbs, 0).toFixed(1)
      ),
    [newManifestPackages]
  );

  const projectedBatchCount =
    baseManifest.packageCount + newManifestPackages.length;
  const projectedBatchWeight = Number(
    (baseManifest.totalWeightLbs + newManifestWeight).toFixed(1)
  );

  const activeWaPackage = useMemo(
    () =>
      packages.find((p) => p.trackingCode === selectedWaCode) ?? packages[0],
    [packages, selectedWaCode]
  );

  function getIncidentReasonLabel(key: IncidentReasonKey): string {
    switch (key) {
      case "unclaimed":
        return t("incidentsTab.reasonUnclaimed");
      case "delay":
        return t("incidentsTab.reasonDelay");
      case "wrong_address":
      default:
        return t("incidentsTab.reasonWrongAddress");
    }
  }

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
    const formattedWeight = formatWeightLbs(input.weightLbs, locale);

    const newPkg: Package = {
      id: pkgId,
      trackingCode,
      carrierTrackingNumber: `1Z999ETK${nextNum}001`,
      customerName:
        input.customerName.trim() || t("receptionForm.defaultCustomer"),
      lockerCode:
        input.lockerCode.trim().toUpperCase() || `NI-${100 + packages.length}`,
      customerPhone: "+505 8800-4099",
      originHub: t("receptionForm.originHub"),
      destinationBranch: t("receptionForm.destinationBranch"),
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
          title: t("receptionForm.eventTitle"),
          description: t("receptionForm.eventDescription", {
            weight: formattedWeight,
          }),
          location: t("receptionForm.originHub"),
          timestamp: nowIso,
          actor: t("receptionForm.eventActor"),
        },
      ],
    };

    setPackages((prev) => [newPkg, ...prev]);
    setSelectedCodes((prev) =>
      closedSnapshot ? prev : [trackingCode, ...prev]
    );
    setRecentEventBanner(
      t("receptionForm.recentBanner", {
        code: trackingCode,
        weight: formattedWeight,
        locker: newPkg.lockerCode,
        time: formatCourierTimestamp(nowIso, locale, "time"),
      })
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
      description: t("receptionForm.manualDescription"),
    });
    setFormCustomer("");
    setFormLocker("");
    setFormWeight("3.5");
  }

  function handleSimulateQrScan() {
    const sample = SIMULATED_QR_SAMPLES[qrCounter % SIMULATED_QR_SAMPLES.length];
    setQrCounter((c) => c + 1);
    createReceivedPackage({
      customerName: sample.customerName,
      lockerCode: sample.lockerCode,
      weightLbs: sample.weightLbs,
      modality: sample.modality,
      description: t(`receptionForm.qrSamples.${sample.descKey}`),
    });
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
    const snapshotCount = projectedBatchCount;
    const snapshotWeight = projectedBatchWeight;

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
        selectedCodes.includes(pkg.trackingCode) &&
        pkg.status === "received_miami"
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
                  title: t("whatsappTab.eventReadyTitle"),
                  description: t("whatsappTab.eventReadyDescription"),
                  location: t("whatsappTab.eventReadyLocation"),
                  timestamp: nowIso,
                  actor: t("whatsappTab.eventReadyActor"),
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
      messagePreview: t("whatsappTab.liveMessageTemplate", {
        firstName: targetPkg.customerName.split(" ")[0],
        code: targetPkg.trackingCode,
        weight: formatWeightLbs(targetPkg.weightLbs, locale),
        amount: formatUsd(targetPkg.amountUsd, locale),
      }),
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
    const reasonLabel = getIncidentReasonLabel(incType);
    const categoryMap: Record<IncidentReasonKey, Incident["category"]> = {
      wrong_address: "incomplete_address",
      unclaimed: "missing_locker",
      delay: "customs_hold",
    };

    const opsActor = t("incidentsTab.opsActor");
    const created: Incident = {
      id: nextId("inc_live"),
      code: nextCode,
      packageId: targetPkg.id,
      trackingCode: targetPkg.trackingCode,
      customerName: targetPkg.customerName,
      lockerCode: targetPkg.lockerCode,
      category: categoryMap[incType],
      title: reasonLabel,
      description:
        incNote.trim() ||
        t("incidentsTab.defaultDescription", { reason: reasonLabel }),
      severity: incType === "unclaimed" ? "high" : "medium",
      status: "open",
      openedAt: nowIso,
      assignedTo: opsActor,
      timeline: [
        {
          id: nextId("tl"),
          timestamp: nowIso,
          actor: opsActor,
          note:
            incNote.trim() ||
            t("incidentsTab.defaultOpenNote", {
              incCode: nextCode,
              code: targetPkg.trackingCode,
              reason: reasonLabel,
            }),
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
                  actor: t("incidentsTab.supervisorActor"),
                  note: t("incidentsTab.resolveNote"),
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
        "w-full",
        standalone
          ? "bg-surface-canvas py-8 lg:py-10"
          : "scroll-mt-20 border-b border-outline bg-surface-subtle py-16 lg:py-20"
      )}
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-10">
        {!standalone && (
          <>
            <header className="mb-8 flex flex-col items-center gap-3.5 text-center">
              <span className="font-sans text-[12px] font-bold uppercase tracking-[0.08em] text-accent-blue">
                {t("section.eyebrow")}
              </span>
              <h2 className="font-display text-[28px] font-extrabold leading-[1.15] tracking-[-0.02em] text-midnight-ink text-balance lg:text-[36px]">
                {t("section.title")}
              </h2>
            </header>

            <TrackingSandboxBar />
          </>
        )}

        {/* 4 Pestañas Horizontales Interactivas */}
        <div
          role="tablist"
          aria-label={t("section.tablistAriaLabel")}
          className="mb-7 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
        >
          {TAB_IDS.map((tabId) => {
            const isActive = activeTab === tabId;
            return (
              <button
                key={tabId}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tabId)}
                className={cn(
                  "rounded-lg border px-4 py-2.5 font-sans text-[13px] font-semibold transition-colors duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue focus-visible:ring-offset-2 focus-visible:ring-offset-surface-canvas",
                  isActive
                    ? "border-brand-blue bg-brand-blue text-white"
                    : "border-outline bg-surface text-slate-muted hover:border-outline-strong hover:text-midnight-ink"
                )}
              >
                {t(`tabs.${tabId}.tabLabel`)}
              </button>
            );
          })}
        </div>

        {/* Ventana de Aplicación ENTREKIA */}
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-outline bg-surface shadow-elevated lg:grid-cols-[235px_1fr]">
          {/* Sidebar Oscuro (#08294B) */}
          <aside className="flex flex-col justify-between gap-6 bg-brand-navy p-5 text-white dark:border-b dark:border-white/10 lg:dark:border-b-0 lg:dark:border-r">
            <div>
              <div className="mb-4 border-b border-white/15 pb-5">
                <EntrekiaLogo variant="dark" size="sm" showWordmark />
              </div>

              <ul
                className="flex flex-col gap-1.5"
                aria-label={t("section.sidebarAriaLabel")}
              >
                {TAB_IDS.map((tabId) => {
                  const isActive = activeTab === tabId;
                  const countBadge =
                    tabId === "reception"
                      ? packages.length
                      : tabId === "manifest"
                        ? 1
                        : tabId === "whatsapp"
                          ? notifications.length
                          : openIncidentsCount;

                  return (
                    <li key={tabId}>
                      <button
                        type="button"
                        onClick={() => setActiveTab(tabId)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-sans text-[13px] font-semibold transition-colors cursor-pointer",
                          isActive
                            ? "bg-white/15 text-white"
                            : "text-[#CBD5E1] hover:bg-white/5 hover:text-white"
                        )}
                      >
                        <span>{t(`tabs.${tabId}.sidebarLabel`)}</span>
                        <span
                          className={cn(
                            "font-mono text-[12px] tabular-nums",
                            tabId === "incidents" && openIncidentsCount > 0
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
              <p className="font-mono text-[12px] text-[#CBD5E1]">
                {t("section.corridorLabel")}
              </p>
              <Link
                href="/track/ETK-4082"
                prefetch={false}
                className="inline-flex items-center gap-1.5 font-sans text-[12px] font-medium text-brand-cyan hover:underline"
              >
                {t("section.publicPortalLink")}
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
                  {t(`tabs.${activeTab}.title`)}
                </h3>
                <p className="mt-0.5 font-sans text-[13.5px] text-slate-muted">
                  {t(`tabs.${activeTab}.subtitle`)}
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
                  {t("section.openFullDemoCta")}
                </Link>
              ) : (
                <Link
                  href="/dashboard"
                  prefetch={false}
                  className={buttonVariants({
                    variant: "secondary",
                    size: "sm",
                    className: "shrink-0",
                  })}
                >
                  {t("section.openDashboardCta")}
                </Link>
              )}
            </div>

            {/* ============================================================ */}
            {/* TAB 1 — RECEPCIÓN Y TRACKING                                 */}
            {/* ============================================================ */}
            {activeTab === "reception" && (
              <div
                key="reception"
                className="animate-tab-enter flex flex-col gap-5"
              >
                <form
                  onSubmit={handleQuickReceptionSubmit}
                  className="grid grid-cols-1 gap-3 rounded-xl border border-outline bg-surface-subtle p-4 sm:grid-cols-2 lg:grid-cols-12"
                >
                  <div className="lg:col-span-4">
                    <label
                      htmlFor="demo-customer"
                      className="mb-1 block font-sans text-[11.5px] font-semibold text-slate-muted"
                    >
                      {t("receptionForm.customerLabel")}
                    </label>
                    <input
                      id="demo-customer"
                      type="text"
                      value={formCustomer}
                      onChange={(e) => setFormCustomer(e.target.value)}
                      placeholder={t("receptionForm.customerPlaceholder")}
                      className="h-9 w-full rounded-lg border border-outline-strong bg-surface-subtle px-3 font-sans text-[13px] text-midnight-ink placeholder:text-slate-subtle focus:border-accent-blue focus:outline-none focus:ring-2 focus:ring-accent-blue/25"
                    />
                  </div>
                  <div className="lg:col-span-2">
                    <label
                      htmlFor="demo-locker"
                      className="mb-1 block font-sans text-[11.5px] font-semibold text-slate-muted"
                    >
                      {t("receptionForm.lockerLabel")}
                    </label>
                    <input
                      id="demo-locker"
                      type="text"
                      value={formLocker}
                      onChange={(e) => setFormLocker(e.target.value)}
                      placeholder={t("receptionForm.lockerPlaceholder")}
                      className="h-9 w-full rounded-lg border border-outline-strong bg-surface-subtle px-3 font-mono text-[13px] text-midnight-ink placeholder:text-slate-subtle focus:border-accent-blue focus:outline-none focus:ring-2 focus:ring-accent-blue/25"
                    />
                  </div>
                  <div className="lg:col-span-2">
                    <label
                      htmlFor="demo-weight"
                      className="mb-1 block font-sans text-[11.5px] font-semibold text-slate-muted"
                    >
                      {t("receptionForm.weightLabel")}
                    </label>
                    <input
                      id="demo-weight"
                      type="number"
                      step="0.1"
                      min="0.5"
                      value={formWeight}
                      onChange={(e) => setFormWeight(e.target.value)}
                      className="h-9 w-full rounded-lg border border-outline-strong bg-surface-subtle px-3 font-mono text-[13px] text-midnight-ink tabular-nums placeholder:text-slate-subtle focus:border-accent-blue focus:outline-none focus:ring-2 focus:ring-accent-blue/25"
                    />
                  </div>
                  <div className="lg:col-span-4">
                    <label
                      htmlFor="demo-modality"
                      className="mb-1 block font-sans text-[11.5px] font-semibold text-slate-muted"
                    >
                      {t("receptionForm.modalityLabel")}
                    </label>
                    <select
                      id="demo-modality"
                      value={formModality}
                      onChange={(e) =>
                        setFormModality(e.target.value as ServiceModality)
                      }
                      className="h-9 w-full rounded-lg border border-outline-strong bg-surface-subtle px-2.5 font-sans text-[13px] text-midnight-ink focus:border-accent-blue focus:outline-none focus:ring-2 focus:ring-accent-blue/25"
                    >
                      <option value="air">
                        {t("receptionForm.modalityAirOption")}
                      </option>
                      <option value="sea">
                        {t("receptionForm.modalitySeaOption")}
                      </option>
                    </select>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1 sm:col-span-2 lg:col-span-12">
                    <Button type="submit" variant="secondary" size="sm">
                      {t("receptionForm.submitBtn")}
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={handleSimulateQrScan}
                    >
                      <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                      {t("receptionForm.simulateQrBtn")}
                    </Button>
                  </div>
                </form>

                {recentEventBanner && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-center gap-2 rounded-lg border border-mint-border bg-mint-surface px-3.5 py-2.5 font-sans text-[13px] font-medium text-emerald-ink"
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-mint-ink"
                      aria-hidden="true"
                    />
                    <span>{recentEventBanner}</span>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-outline text-[12.5px] font-semibold text-slate-subtle">
                        <th className="py-2.5 pr-4">
                          {t("receptionTable.colCode")}
                        </th>
                        <th className="py-2.5 pr-4">
                          {t("receptionTable.colCustomer")}
                        </th>
                        <th className="py-2.5 pr-4">
                          {t("receptionTable.colModality")}
                        </th>
                        <th className="py-2.5 pr-4">
                          {t("receptionTable.colWeightAmount")}
                        </th>
                        <th className="py-2.5 pr-4">
                          {t("receptionTable.colStatus")}
                        </th>
                        <th className="py-2.5">
                          {t("receptionTable.colTracking")}
                        </th>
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
                            {tCommon(`modality.${pkg.modality}`)} · MIA→MGA
                          </td>
                          <td className="py-3 pr-4 font-mono text-[12.5px] text-midnight-ink tabular-nums">
                            {formatWeightLbs(pkg.weightLbs, locale)} ·{" "}
                            {formatUsd(pkg.amountUsd, locale)}
                          </td>
                          <td className="py-3 pr-4">
                            <StatusBadge
                              status={pkg.status}
                              label={tCommon(`status.${pkg.status}`)}
                              size="sm"
                            />
                          </td>
                          <td className="py-3">
                            <Link
                              href={`/track/${pkg.trackingCode}`}
                              prefetch={false}
                              className="font-sans text-[12.5px] font-semibold text-accent-blue hover:underline"
                            >
                              {t("receptionTable.viewPortalLink")}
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
              <div
                key="manifest"
                className="animate-tab-enter flex flex-col gap-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-outline bg-surface-subtle p-4">
                  <div className="flex flex-wrap items-center gap-5">
                    <div>
                      <p className="font-sans text-[11.5px] font-semibold uppercase tracking-[0.06em] text-slate-subtle">
                        {t("manifestTab.manifestLabel")}
                      </p>
                      <p className="font-mono text-[18px] font-semibold text-midnight-ink">
                        {manifest.code}
                      </p>
                    </div>
                    <div>
                      <p className="font-sans text-[11.5px] font-semibold uppercase tracking-[0.06em] text-slate-subtle">
                        {t("manifestTab.selectedLabel")}
                      </p>
                      <p className="font-mono text-[15px] font-semibold text-accent-blue tabular-nums">
                        {t("manifestTab.selectedSummary", {
                          count: selectedManifestPackages.length,
                          weight: formatWeightLbs(
                            selectedManifestWeight,
                            locale
                          ),
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="font-sans text-[11.5px] font-semibold uppercase tracking-[0.06em] text-slate-subtle">
                        {t("manifestTab.batchTotalLabel")}
                      </p>
                      <p className="font-mono text-[15px] font-semibold text-midnight-ink tabular-nums">
                        {closedSnapshot
                          ? t("manifestTab.batchSummary", {
                              count: closedSnapshot.packageCount,
                              weight: formatWeightLbs(
                                closedSnapshot.totalWeightLbs,
                                locale
                              ),
                            })
                          : t("manifestTab.batchSummary", {
                              count: projectedBatchCount,
                              weight: formatWeightLbs(
                                projectedBatchWeight,
                                locale
                              ),
                            })}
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
                        {t("manifestTab.closeBtn", { code: manifest.code })}
                      </Button>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-mint-border bg-mint-surface px-3 py-1.5 font-mono text-[12px] font-semibold text-emerald-ink">
                          <CheckCircle2
                            className="h-3.5 w-3.5 text-mint-ink"
                            aria-hidden="true"
                          />
                          {t("manifestTab.closedBadge")}
                        </span>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setShowPrintModal(true)}
                        >
                          <Printer className="h-4 w-4" aria-hidden="true" />
                          {t("manifestTab.printBtn")}
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-outline text-[12.5px] font-semibold text-slate-subtle">
                        <th className="w-10 py-2.5 pr-3">
                          {t("manifestTab.colBatch")}
                        </th>
                        <th className="py-2.5 pr-4">
                          {t("manifestTab.colCode")}
                        </th>
                        <th className="py-2.5 pr-4">
                          {t("manifestTab.colCustomer")}
                        </th>
                        <th className="py-2.5 pr-4">
                          {t("manifestTab.colWeight")}
                        </th>
                        <th className="py-2.5">{t("manifestTab.colStatus")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline text-[13.5px]">
                      {packages.map((pkg) => {
                        const checked = selectedCodes.includes(
                          pkg.trackingCode
                        );
                        return (
                          <tr
                            key={pkg.id}
                            className={cn(
                              checked
                                ? "bg-ice-surface/40"
                                : "hover:bg-surface-subtle"
                            )}
                          >
                            <td className="py-3 pr-3">
                              <input
                                type="checkbox"
                                checked={checked}
                                disabled={Boolean(closedSnapshot)}
                                onChange={() =>
                                  toggleManifestPackage(pkg.trackingCode)
                                }
                                aria-label={t(
                                  "manifestTab.includeCheckboxAria",
                                  {
                                    code: pkg.trackingCode,
                                    manifest: manifest.code,
                                  }
                                )}
                                className="h-4 w-4 rounded border-outline-strong bg-surface-subtle accent-brand-blue focus:ring-accent-blue"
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
                              {formatWeightLbs(pkg.weightLbs, locale)}
                            </td>
                            <td className="py-3">
                              <StatusBadge
                                status={pkg.status}
                                label={tCommon(`status.${pkg.status}`)}
                                size="sm"
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {showPrintModal &&
                  closedSnapshot &&
                  typeof document !== "undefined" &&
                  createPortal(
                    <div
                      data-printable-manifest-root=""
                      role="dialog"
                      aria-modal="true"
                      aria-label={t("manifestTab.printModal.ariaLabel", {
                        code: closedSnapshot.code,
                      })}
                      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111A2B]/60 p-4 backdrop-blur-xs dark:bg-[#020B17]/75"
                    >
                      <div
                        data-printable-manifest=""
                        className="w-full max-w-2xl rounded-2xl border border-outline bg-surface p-6 text-midnight-ink shadow-elevated"
                      >
                        <div className="flex items-start justify-between gap-4 border-b border-outline pb-4">
                          <div className="space-y-2">
                            <EntrekiaLogo
                              variant="auto"
                              size="sm"
                              showWordmark
                              className="print:hidden"
                            />
                            <EntrekiaLogo
                              variant="light"
                              size="sm"
                              showWordmark
                              className="hidden print:inline-flex"
                            />
                            <div>
                              <span className="font-mono text-[11px] font-semibold uppercase text-accent-blue">
                                {t("manifestTab.printModal.eyebrow")}
                              </span>
                              <h4 className="mt-0.5 font-display text-[22px] font-extrabold text-midnight-ink">
                                {t("manifestTab.printModal.title", {
                                  code: closedSnapshot.code,
                                })}
                              </h4>
                              <p className="font-mono text-[12px] text-slate-subtle">
                                {t("manifestTab.printModal.closedAt", {
                                  time: formatCourierTimestamp(
                                    closedSnapshot.closedAt,
                                    locale,
                                    "datetime"
                                  ),
                                })}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            data-print-hide=""
                            onClick={() => setShowPrintModal(false)}
                            aria-label={t("manifestTab.printModal.closeAria")}
                            className="rounded-lg p-1.5 text-slate-muted hover:bg-surface-muted cursor-pointer"
                          >
                            <X className="h-5 w-5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="my-4 grid grid-cols-2 gap-3 rounded-xl border border-outline bg-surface-subtle p-4 font-mono text-[13px]">
                          <div>
                            <span className="block text-[11px] text-slate-subtle">
                              {t("manifestTab.printModal.totalPackages")}
                            </span>
                            <strong className="text-[18px] text-midnight-ink tabular-nums">
                              {closedSnapshot.packageCount}
                            </strong>
                          </div>
                          <div>
                            <span className="block text-[11px] text-slate-subtle">
                              {t("manifestTab.printModal.totalWeight")}
                            </span>
                            <strong className="text-[18px] text-midnight-ink tabular-nums">
                              {formatWeightLbs(
                                closedSnapshot.totalWeightLbs,
                                locale
                              )}
                            </strong>
                          </div>
                        </div>

                        <div className="max-h-56 overflow-y-auto print:max-h-none print:overflow-visible">
                          <table className="w-full border-collapse text-left text-[12.5px]">
                            <thead>
                              <tr className="border-b border-outline font-sans text-[11.5px] font-semibold uppercase tracking-[0.04em] text-slate-subtle">
                                <th className="py-2 pr-3">
                                  {t("manifestTab.colCode")}
                                </th>
                                <th className="py-2 pr-3">
                                  {t("manifestTab.colCustomer")}
                                </th>
                                <th className="py-2 pr-3">
                                  {t("receptionTable.colModality")}
                                </th>
                                <th className="py-2 text-right">
                                  {t("manifestTab.colWeight")}
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-outline">
                              {closedSnapshot.items.map((item) => (
                                <tr key={item.id}>
                                  <td className="py-2 pr-3 font-mono font-semibold text-midnight-ink">
                                    {item.trackingCode}
                                  </td>
                                  <td className="py-2 pr-3 text-midnight-ink">
                                    {item.customerName}{" "}
                                    <span className="font-mono text-[11.5px] text-slate-subtle">
                                      · {item.lockerCode}
                                    </span>
                                  </td>
                                  <td className="py-2 pr-3 text-slate-muted">
                                    {tCommon(`modality.${item.modality}`)}
                                  </td>
                                  <td className="py-2 text-right font-mono text-midnight-ink tabular-nums">
                                    {formatWeightLbs(item.weightLbs, locale)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <div
                          data-print-hide=""
                          className="mt-5 flex items-center justify-end gap-2.5 border-t border-outline pt-4"
                        >
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowPrintModal(false)}
                          >
                            {t("manifestTab.printModal.closeBtn")}
                          </Button>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => window.print()}
                          >
                            <Printer className="h-4 w-4" aria-hidden="true" />
                            {t("manifestTab.printModal.printBtn")}
                          </Button>
                        </div>
                      </div>
                    </div>,
                    document.body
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
                      {t("whatsappTab.selectPrompt")}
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
                                ? "border-accent-blue bg-ice-surface/50"
                                : "border-outline bg-surface"
                            )}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedWaCode(pkg.trackingCode)
                              }
                              className="text-left cursor-pointer"
                            >
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[13px] font-semibold text-midnight-ink">
                                  {pkg.trackingCode}
                                </span>
                                <StatusBadge
                                  status={pkg.status}
                                  label={tCommon(`status.${pkg.status}`)}
                                  size="sm"
                                />
                              </div>
                              <p className="mt-1 font-sans text-[12.5px] text-slate-muted">
                                {pkg.customerName} ·{" "}
                                {formatWeightLbs(pkg.weightLbs, locale)} ·{" "}
                                {formatUsd(pkg.amountUsd, locale)}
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
                                ? t("whatsappTab.resendBtn")
                                : t("whatsappTab.markReadyBtn")}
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
                          className="h-4 w-4 text-accent-blue"
                          aria-hidden="true"
                        />
                        <span className="font-display text-[14px] font-bold text-midnight-ink">
                          {t("whatsappTab.portalTitle", {
                            code: activeWaPackage.trackingCode,
                          })}
                        </span>
                      </div>
                      <StatusBadge
                        status={activeWaPackage.status}
                        label={tCommon(`status.${activeWaPackage.status}`)}
                        size="sm"
                      />
                    </div>
                    <p className="mt-2.5 font-sans text-[13px] text-slate-muted">
                      {t("whatsappTab.latestEventLabel")}{" "}
                      <strong className="text-midnight-ink">
                        {
                          activeWaPackage.events[
                            activeWaPackage.events.length - 1
                          ]?.title
                        }
                      </strong>
                    </p>
                    <div className="mt-3">
                      <Link
                        href={`/track/${activeWaPackage.trackingCode}`}
                        prefetch={false}
                        className="inline-flex items-center gap-1 font-sans text-[13px] font-semibold text-accent-blue hover:underline"
                      >
                        {t("whatsappTab.openPublicTrack", {
                          code: activeWaPackage.trackingCode,
                        })}
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Columna Derecha: Mockup WhatsApp en vivo */}
                <div className="flex flex-col overflow-hidden rounded-2xl border border-outline bg-[#0B141A] text-white shadow-card dark:border-white/12">
                  <div className="flex items-center gap-2.5 border-b border-white/10 bg-brand-navy px-4 py-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-orange font-display text-[12px] font-extrabold text-white">
                      EK
                    </span>
                    <div>
                      <p className="font-display text-[13.5px] font-bold leading-tight">
                        {t("whatsappTab.mockupTitle")}
                      </p>
                      <p className="font-sans text-[11px] text-[#A7F3D0]">
                        {t("whatsappTab.mockupSubtitle")}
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
                            {formatCourierTimestamp(
                              notif.sentAt,
                              locale,
                              "time"
                            )}
                          </span>
                        </div>
                        <p className="text-white/95">{notif.messagePreview}</p>
                        <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] text-dark-slate-text">
                          <MessageCircle
                            className="h-3 w-3"
                            aria-hidden="true"
                          />
                          <span>{t("whatsappTab.deliveredLabel")}</span>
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
              <div
                key="incidents"
                className="animate-tab-enter flex flex-col gap-5"
              >
                <form
                  onSubmit={handleCreateIncident}
                  className="grid grid-cols-1 gap-3 rounded-xl border border-outline bg-surface-subtle p-4 sm:grid-cols-2 lg:grid-cols-[0.8fr_1fr_1.4fr_auto]"
                >
                  <div>
                    <label
                      htmlFor="inc-pkg"
                      className="mb-1 block font-sans text-[11.5px] font-semibold text-slate-muted"
                    >
                      {t("incidentsTab.packageLabel")}
                    </label>
                    <select
                      id="inc-pkg"
                      value={incPkgCode}
                      onChange={(e) => setIncPkgCode(e.target.value)}
                      className="h-9 w-full rounded-lg border border-outline-strong bg-surface-subtle px-2.5 font-mono text-[13px] text-midnight-ink focus:border-accent-blue focus:outline-none focus:ring-2 focus:ring-accent-blue/25"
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
                      {t("incidentsTab.reasonLabel")}
                    </label>
                    <select
                      id="inc-type"
                      value={incType}
                      onChange={(e) =>
                        setIncType(e.target.value as IncidentReasonKey)
                      }
                      className="h-9 w-full rounded-lg border border-outline-strong bg-surface-subtle px-2.5 font-sans text-[13px] text-midnight-ink focus:border-accent-blue focus:outline-none focus:ring-2 focus:ring-accent-blue/25"
                    >
                      <option value="wrong_address">
                        {t("incidentsTab.reasonWrongAddress")}
                      </option>
                      <option value="unclaimed">
                        {t("incidentsTab.reasonUnclaimed")}
                      </option>
                      <option value="delay">
                        {t("incidentsTab.reasonDelay")}
                      </option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="inc-note"
                      className="mb-1 block font-sans text-[11.5px] font-semibold text-slate-muted"
                    >
                      {t("incidentsTab.noteLabel")}
                    </label>
                    <input
                      id="inc-note"
                      type="text"
                      value={incNote}
                      onChange={(e) => setIncNote(e.target.value)}
                      placeholder={t("incidentsTab.notePlaceholder")}
                      className="h-9 w-full rounded-lg border border-outline-strong bg-surface-subtle px-3 font-sans text-[13px] text-midnight-ink placeholder:text-slate-subtle focus:border-accent-blue focus:outline-none focus:ring-2 focus:ring-accent-blue/25"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button type="submit" variant="primary" size="sm">
                      <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                      {t("incidentsTab.openBtn")}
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
                                  <CheckCircle2
                                    className="h-3 w-3 text-mint-ink"
                                    aria-hidden="true"
                                  />
                                  {t("incidentsTab.statusResolved")}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-full border border-coral-danger/35 bg-coral-danger/10 px-2.5 py-0.5 font-sans text-[11.5px] font-semibold text-coral-danger">
                                  <AlertTriangle
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                  {t("incidentsTab.statusOpen")}
                                </span>
                              )}
                            </div>
                            <h4 className="mt-1 font-display text-[15px] font-bold text-midnight-ink">
                              {inc.title} — {inc.customerName} ({inc.lockerCode}
                              )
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
                              {t("incidentsTab.markResolvedBtn")}
                            </Button>
                          )}
                        </div>

                        <div className="mt-3 space-y-1.5 border-t border-outline pt-3">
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
                                {formatCourierTimestamp(
                                  entry.timestamp,
                                  locale,
                                  "time"
                                )}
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
