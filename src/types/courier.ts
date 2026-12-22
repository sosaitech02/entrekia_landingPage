import type { AppLocale } from "@/i18n/routing";

/**
 * Idioma preferido del cliente o agencia para comunicaciones y portal
 * (preparado para persistencia futura en base de datos, sin lógica de backend en MVP landing).
 */
export type PreferredLocale = AppLocale;

export type PackageStatus =
  | "pre_alerted"
  | "received_miami"
  | "in_manifest"
  | "in_transit"
  | "ready_pickup"
  | "out_for_delivery"
  | "delivered"
  | "incident";

export type ServiceModality = "air" | "sea";

export type NotificationChannel = "whatsapp";

export type NotificationDeliveryStatus = "queued" | "sent" | "delivered" | "read" | "failed";

export type IncidentStatus = "open" | "in_review" | "resolved";

export type IncidentSeverity = "low" | "medium" | "high";

export interface PackageEvent {
  id: string;
  packageId: string;
  status: PackageStatus;
  title: string;
  description: string;
  location: string;
  timestamp: string;
  actor: string;
}

export interface Package {
  id: string;
  trackingCode: string;
  carrierTrackingNumber: string;
  customerName: string;
  lockerCode: string;
  customerPhone: string;
  originHub: string;
  destinationBranch: string;
  modality: ServiceModality;
  weightLbs: number;
  amountUsd: number;
  status: PackageStatus;
  manifestCode?: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  events: PackageEvent[];
}

export interface Manifest {
  id: string;
  code: string;
  originHub: string;
  destinationHub: string;
  modality: ServiceModality;
  status: "draft" | "sealed" | "in_transit" | "arrived" | "closed";
  packageCount: number;
  totalWeightLbs: number;
  flightOrVesselRef: string;
  departureAt: string;
  estimatedArrivalAt: string;
  packageCodes: string[];
}

export interface IncidentTimelineEntry {
  id: string;
  timestamp: string;
  actor: string;
  note: string;
  statusAfter: IncidentStatus;
}

export interface Incident {
  id: string;
  code: string;
  packageId: string;
  trackingCode: string;
  customerName: string;
  lockerCode: string;
  category:
    | "incomplete_address"
    | "missing_locker"
    | "customs_hold"
    | "damaged_box"
    | "weight_discrepancy";
  title: string;
  description: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  openedAt: string;
  resolvedAt?: string;
  assignedTo: string;
  timeline: IncidentTimelineEntry[];
}

export interface WhatsAppNotification {
  id: string;
  packageId: string;
  trackingCode: string;
  recipientName: string;
  recipientPhone: string;
  channel: NotificationChannel;
  triggerStatus: PackageStatus;
  templateName: string;
  messagePreview: string;
  deliveryStatus: NotificationDeliveryStatus;
  sentAt: string;
}
