import type { AppLocale } from "@/i18n/routing";
import type {
  Incident,
  Manifest,
  Package,
  WhatsAppNotification,
} from "@/types/courier";

const MOCK_PACKAGES_BY_LOCALE: Record<AppLocale, Package[]> = {
  es: [
    {
      id: "pkg_4082",
      trackingCode: "ETK-4082",
      carrierTrackingNumber: "1Z999AA10123456784",
      customerName: "Carlos Méndez",
      lockerCode: "NI-104",
      customerPhone: "+505 8842-1904",
      originHub: "Bodega Miami (Doral, FL)",
      destinationBranch: "Sucursal Managua · Carretera a Masaya",
      modality: "air",
      weightLbs: 3.2,
      amountUsd: 14.4,
      status: "ready_pickup",
      manifestCode: "MNF-1904",
      description: "Accesorios electrónicos y repuestos de oficina",
      createdAt: "2026-12-16T14:20:00Z",
      updatedAt: "2026-12-19T13:15:00Z",
      events: [
        {
          id: "evt_4082_1",
          packageId: "pkg_4082",
          status: "pre_alerted",
          title: "Pre-alerta registrada por cliente",
          description: "Factura comercial adjunta y casillero NI-104 validado.",
          location: "Portal Cliente ENTREKIA",
          timestamp: "2026-12-16T14:20:00Z",
          actor: "Carlos Méndez",
        },
        {
          id: "evt_4082_2",
          packageId: "pkg_4082",
          status: "received_miami",
          title: "Escaneado y pesado en Bodega Miami",
          description:
            "Peso verificado en báscula digital: 3.2 lb. Etiqueta interna generada.",
          location: "Bodega Miami (Doral, FL)",
          timestamp: "2026-12-17T16:05:00Z",
          actor: "Operador Bodega MIA-02",
        },
        {
          id: "evt_4082_3",
          packageId: "pkg_4082",
          status: "in_manifest",
          title: "Consolidado en Manifiesto MNF-1904",
          description:
            "Incluido en lote aéreo consolidado de 148 paquetes rumbo a Managua.",
          location: "Bodega Miami (Doral, FL)",
          timestamp: "2026-12-18T09:40:00Z",
          actor: "Coordinación Despacho MIA",
        },
        {
          id: "evt_4082_4",
          packageId: "pkg_4082",
          status: "in_transit",
          title: "En tránsito aéreo hacia Managua",
          description: "Salida confirmada en vuelo de carga MIA → MGA.",
          location: "Corredor Aéreo MIA → MGA",
          timestamp: "2026-12-18T18:30:00Z",
          actor: "Sistema ENTREKIA",
        },
        {
          id: "evt_4082_5",
          packageId: "pkg_4082",
          status: "ready_pickup",
          title: "Listo para retiro en Sucursal Managua",
          description:
            "Liberado y clasificado en anaquel B-04. Alerta WhatsApp enviada.",
          location: "Sucursal Managua · Carretera a Masaya",
          timestamp: "2026-12-19T13:15:00Z",
          actor: "Recepción Sucursal MGA",
        },
      ],
    },
    {
      id: "pkg_4083",
      trackingCode: "ETK-4083",
      carrierTrackingNumber: "TBA309841227001",
      customerName: "Lucía Morales",
      lockerCode: "NI-219",
      customerPhone: "+505 8719-4420",
      originHub: "Bodega Miami (Doral, FL)",
      destinationBranch: "Sucursal Managua · Galerías",
      modality: "air",
      weightLbs: 5.8,
      amountUsd: 26.1,
      status: "in_transit",
      manifestCode: "MNF-1904",
      description: "Calzado deportivo e indumentaria textil",
      createdAt: "2026-12-17T10:15:00Z",
      updatedAt: "2026-12-18T18:30:00Z",
      events: [
        {
          id: "evt_4083_1",
          packageId: "pkg_4083",
          status: "received_miami",
          title: "Recibido en Bodega Miami",
          description:
            "Ingreso por escáner de código de barras. Peso confirmado: 5.8 lb.",
          location: "Bodega Miami (Doral, FL)",
          timestamp: "2026-12-17T15:10:00Z",
          actor: "Operador Bodega MIA-01",
        },
        {
          id: "evt_4083_2",
          packageId: "pkg_4083",
          status: "in_manifest",
          title: "Consolidado en Manifiesto MNF-1904",
          description: "Asignado a despacho aéreo Miami → Managua.",
          location: "Bodega Miami (Doral, FL)",
          timestamp: "2026-12-18T09:42:00Z",
          actor: "Coordinación Despacho MIA",
        },
        {
          id: "evt_4083_3",
          packageId: "pkg_4083",
          status: "in_transit",
          title: "En tránsito aéreo",
          description:
            "Lote MNF-1904 en ruta hacia aeropuerto Augusto C. Sandino (MGA).",
          location: "Corredor Aéreo MIA → MGA",
          timestamp: "2026-12-18T18:30:00Z",
          actor: "Sistema ENTREKIA",
        },
      ],
    },
    {
      id: "pkg_4084",
      trackingCode: "ETK-4084",
      carrierTrackingNumber: "9400111899223847102219",
      customerName: "Roberto Aguilar",
      lockerCode: "NI-312",
      customerPhone: "+505 8920-6135",
      originHub: "Bodega Miami (Doral, FL)",
      destinationBranch: "Entrega a domicilio · Managua",
      modality: "air",
      weightLbs: 2.4,
      amountUsd: 10.8,
      status: "incident",
      manifestCode: "MNF-1904",
      description: "Insumos médicos no refrigerados",
      createdAt: "2026-12-17T11:50:00Z",
      updatedAt: "2026-12-19T14:02:00Z",
      events: [
        {
          id: "evt_4084_1",
          packageId: "pkg_4084",
          status: "received_miami",
          title: "Recibido en Bodega Miami",
          description: "Peso registrado: 2.4 lb. Empaque en buen estado.",
          location: "Bodega Miami (Doral, FL)",
          timestamp: "2026-12-17T17:25:00Z",
          actor: "Operador Bodega MIA-02",
        },
        {
          id: "evt_4084_2",
          packageId: "pkg_4084",
          status: "in_manifest",
          title: "Consolidado en Manifiesto MNF-1904",
          description: "Etiquetado para entrega a domicilio en Managua.",
          location: "Bodega Miami (Doral, FL)",
          timestamp: "2026-12-18T09:45:00Z",
          actor: "Coordinación Despacho MIA",
        },
        {
          id: "evt_4084_3",
          packageId: "pkg_4084",
          status: "incident",
          title: "Incidencia abierta: INC-09 (Dirección incompleta)",
          description:
            "Falta referencia exacta de reparto y número de casa para programar mensajero.",
          location: "Centro de Distribución Managua",
          timestamp: "2026-12-19T14:02:00Z",
          actor: "Soporte Operativo MGA",
        },
      ],
    },
    {
      id: "pkg_4085",
      trackingCode: "ETK-4085",
      carrierTrackingNumber: "4203316692748902114560",
      customerName: "Sofía Castillo",
      lockerCode: "NI-187",
      customerPhone: "+505 8635-7712",
      originHub: "Bodega Miami (Doral, FL)",
      destinationBranch: "Sucursal Managua · Carretera a Masaya",
      modality: "sea",
      weightLbs: 11.5,
      amountUsd: 34.5,
      status: "received_miami",
      description: "Artículos para el hogar y cocina (carga marítima)",
      createdAt: "2026-12-18T20:10:00Z",
      updatedAt: "2026-12-19T12:40:00Z",
      events: [
        {
          id: "evt_4085_1",
          packageId: "pkg_4085",
          status: "pre_alerted",
          title: "Pre-alerta marítima recibida",
          description: "Cliente seleccionó tarifa marítima estándar.",
          location: "Portal Cliente ENTREKIA",
          timestamp: "2026-12-18T20:10:00Z",
          actor: "Sofía Castillo",
        },
        {
          id: "evt_4085_2",
          packageId: "pkg_4085",
          status: "received_miami",
          title: "Recibido y cubicado en Bodega Miami",
          description:
            "Peso real: 11.5 lb. En espera de cierre de manifiesto marítimo semanal.",
          location: "Bodega Miami (Doral, FL)",
          timestamp: "2026-12-19T12:40:00Z",
          actor: "Operador Bodega MIA-03",
        },
      ],
    },
  ],
  en: [
    {
      id: "pkg_4082",
      trackingCode: "ETK-4082",
      carrierTrackingNumber: "1Z999AA10123456784",
      customerName: "Carlos Méndez",
      lockerCode: "NI-104",
      customerPhone: "+505 8842-1904",
      originHub: "Miami Warehouse (Doral, FL)",
      destinationBranch: "Managua Branch · Carretera a Masaya",
      modality: "air",
      weightLbs: 3.2,
      amountUsd: 14.4,
      status: "ready_pickup",
      manifestCode: "MNF-1904",
      description: "Electronic accessories and office replacement parts",
      createdAt: "2026-12-16T14:20:00Z",
      updatedAt: "2026-12-19T13:15:00Z",
      events: [
        {
          id: "evt_4082_1",
          packageId: "pkg_4082",
          status: "pre_alerted",
          title: "Pre-alert submitted by customer",
          description: "Commercial invoice attached and suite NI-104 verified.",
          location: "ENTREKIA Customer Portal",
          timestamp: "2026-12-16T14:20:00Z",
          actor: "Carlos Méndez",
        },
        {
          id: "evt_4082_2",
          packageId: "pkg_4082",
          status: "received_miami",
          title: "Scanned and weighed at Miami Warehouse",
          description:
            "Verified weight on digital scale: 3.2 lb. Internal label generated.",
          location: "Miami Warehouse (Doral, FL)",
          timestamp: "2026-12-17T16:05:00Z",
          actor: "Miami Warehouse Operator MIA-02",
        },
        {
          id: "evt_4082_3",
          packageId: "pkg_4082",
          status: "in_manifest",
          title: "Consolidated into Manifest MNF-1904",
          description:
            "Included in consolidated 148-package air batch bound for Managua.",
          location: "Miami Warehouse (Doral, FL)",
          timestamp: "2026-12-18T09:40:00Z",
          actor: "MIA Dispatch Desk",
        },
        {
          id: "evt_4082_4",
          packageId: "pkg_4082",
          status: "in_transit",
          title: "In air transit to Managua",
          description: "Departure confirmed on MIA → MGA cargo flight.",
          location: "Air Corridor MIA → MGA",
          timestamp: "2026-12-18T18:30:00Z",
          actor: "ENTREKIA System",
        },
        {
          id: "evt_4082_5",
          packageId: "pkg_4082",
          status: "ready_pickup",
          title: "Ready for pickup at Managua Branch",
          description:
            "Cleared and sorted on shelf B-04. Automated WhatsApp alert sent.",
          location: "Managua Branch · Carretera a Masaya",
          timestamp: "2026-12-19T13:15:00Z",
          actor: "MGA Branch Front Desk",
        },
      ],
    },
    {
      id: "pkg_4083",
      trackingCode: "ETK-4083",
      carrierTrackingNumber: "TBA309841227001",
      customerName: "Lucía Morales",
      lockerCode: "NI-219",
      customerPhone: "+505 8719-4420",
      originHub: "Miami Warehouse (Doral, FL)",
      destinationBranch: "Managua Branch · Galerías",
      modality: "air",
      weightLbs: 5.8,
      amountUsd: 26.1,
      status: "in_transit",
      manifestCode: "MNF-1904",
      description: "Athletic footwear and apparel",
      createdAt: "2026-12-17T10:15:00Z",
      updatedAt: "2026-12-18T18:30:00Z",
      events: [
        {
          id: "evt_4083_1",
          packageId: "pkg_4083",
          status: "received_miami",
          title: "Received at Miami Warehouse",
          description: "Barcode intake completed. Confirmed weight: 5.8 lb.",
          location: "Miami Warehouse (Doral, FL)",
          timestamp: "2026-12-17T15:10:00Z",
          actor: "Miami Warehouse Operator MIA-01",
        },
        {
          id: "evt_4083_2",
          packageId: "pkg_4083",
          status: "in_manifest",
          title: "Consolidated into Manifest MNF-1904",
          description: "Assigned to Miami → Managua air dispatch.",
          location: "Miami Warehouse (Doral, FL)",
          timestamp: "2026-12-18T09:42:00Z",
          actor: "MIA Dispatch Desk",
        },
        {
          id: "evt_4083_3",
          packageId: "pkg_4083",
          status: "in_transit",
          title: "In air transit",
          description:
            "Batch MNF-1904 en route to Augusto C. Sandino Airport (MGA).",
          location: "Air Corridor MIA → MGA",
          timestamp: "2026-12-18T18:30:00Z",
          actor: "ENTREKIA System",
        },
      ],
    },
    {
      id: "pkg_4084",
      trackingCode: "ETK-4084",
      carrierTrackingNumber: "9400111899223847102219",
      customerName: "Roberto Aguilar",
      lockerCode: "NI-312",
      customerPhone: "+505 8920-6135",
      originHub: "Miami Warehouse (Doral, FL)",
      destinationBranch: "Local Delivery · Managua",
      modality: "air",
      weightLbs: 2.4,
      amountUsd: 10.8,
      status: "incident",
      manifestCode: "MNF-1904",
      description: "Non-refrigerated medical supplies",
      createdAt: "2026-12-17T11:50:00Z",
      updatedAt: "2026-12-19T14:02:00Z",
      events: [
        {
          id: "evt_4084_1",
          packageId: "pkg_4084",
          status: "received_miami",
          title: "Received at Miami Warehouse",
          description: "Logged weight: 2.4 lb. Outer box in good condition.",
          location: "Miami Warehouse (Doral, FL)",
          timestamp: "2026-12-17T17:25:00Z",
          actor: "Miami Warehouse Operator MIA-02",
        },
        {
          id: "evt_4084_2",
          packageId: "pkg_4084",
          status: "in_manifest",
          title: "Consolidated into Manifest MNF-1904",
          description: "Labeled for local last-mile delivery in Managua.",
          location: "Miami Warehouse (Doral, FL)",
          timestamp: "2026-12-18T09:45:00Z",
          actor: "MIA Dispatch Desk",
        },
        {
          id: "evt_4084_3",
          packageId: "pkg_4084",
          status: "incident",
          title: "Open Exception: INC-09 (Incomplete address)",
          description:
            "Missing exact street landmark and house number to schedule courier.",
          location: "Managua Distribution Hub",
          timestamp: "2026-12-19T14:02:00Z",
          actor: "MGA Operations Support",
        },
      ],
    },
    {
      id: "pkg_4085",
      trackingCode: "ETK-4085",
      carrierTrackingNumber: "4203316692748902114560",
      customerName: "Sofía Castillo",
      lockerCode: "NI-187",
      customerPhone: "+505 8635-7712",
      originHub: "Miami Warehouse (Doral, FL)",
      destinationBranch: "Managua Branch · Carretera a Masaya",
      modality: "sea",
      weightLbs: 11.5,
      amountUsd: 34.5,
      status: "received_miami",
      description: "Home and kitchen goods (ocean freight)",
      createdAt: "2026-12-18T20:10:00Z",
      updatedAt: "2026-12-19T12:40:00Z",
      events: [
        {
          id: "evt_4085_1",
          packageId: "pkg_4085",
          status: "pre_alerted",
          title: "Ocean pre-alert received",
          description: "Customer selected standard ocean rate tier.",
          location: "ENTREKIA Customer Portal",
          timestamp: "2026-12-18T20:10:00Z",
          actor: "Sofía Castillo",
        },
        {
          id: "evt_4085_2",
          packageId: "pkg_4085",
          status: "received_miami",
          title: "Received and measured at Miami Warehouse",
          description:
            "Actual weight: 11.5 lb. Awaiting weekly ocean manifest cutoff.",
          location: "Miami Warehouse (Doral, FL)",
          timestamp: "2026-12-19T12:40:00Z",
          actor: "Miami Warehouse Operator MIA-03",
        },
      ],
    },
  ],
};

const MOCK_MANIFESTS_BY_LOCALE: Record<AppLocale, Manifest[]> = {
  es: [
    {
      id: "mnf_1904",
      code: "MNF-1904",
      originHub: "Miami (MIA)",
      destinationHub: "Managua (MGA)",
      modality: "air",
      status: "in_transit",
      packageCount: 148,
      totalWeightLbs: 412.5,
      flightOrVesselRef: "Aéreo MIA → MGA · Lote #1904",
      departureAt: "2026-12-18T18:30:00Z",
      estimatedArrivalAt: "2026-12-19T15:00:00Z",
      packageCodes: ["ETK-4082", "ETK-4083", "ETK-4084"],
    },
  ],
  en: [
    {
      id: "mnf_1904",
      code: "MNF-1904",
      originHub: "Miami (MIA)",
      destinationHub: "Managua (MGA)",
      modality: "air",
      status: "in_transit",
      packageCount: 148,
      totalWeightLbs: 412.5,
      flightOrVesselRef: "Air MIA → MGA · Batch #1904",
      departureAt: "2026-12-18T18:30:00Z",
      estimatedArrivalAt: "2026-12-19T15:00:00Z",
      packageCodes: ["ETK-4082", "ETK-4083", "ETK-4084"],
    },
  ],
};

const MOCK_INCIDENTS_BY_LOCALE: Record<AppLocale, Incident[]> = {
  es: [
    {
      id: "inc_09",
      code: "INC-09",
      packageId: "pkg_4084",
      trackingCode: "ETK-4084",
      customerName: "Roberto Aguilar",
      lockerCode: "NI-312",
      category: "incomplete_address",
      title: "Dirección incompleta",
      description:
        "La guía indica únicamente 'Villa Fontana, Managua' sin punto de referencia ni número de casa para ruta de última milla.",
      severity: "medium",
      status: "open",
      openedAt: "2026-12-19T14:02:00Z",
      assignedTo: "Ana Belén · Operaciones MGA",
      timeline: [
        {
          id: "inc_09_t1",
          timestamp: "2026-12-19T14:02:00Z",
          actor: "Soporte Operativo MGA",
          note: "Incidencia abierta automáticamente al validar hoja de ruta. Se disparó solicitud de ubicación por WhatsApp al cliente.",
          statusAfter: "open",
        },
        {
          id: "inc_09_t2",
          timestamp: "2026-12-19T14:18:00Z",
          actor: "Sistema ENTREKIA",
          note: "Mensaje de confirmación entregado en WhatsApp (+505 8920-6135). Pendiente de respuesta para reprogramar entrega.",
          statusAfter: "in_review",
        },
      ],
    },
  ],
  en: [
    {
      id: "inc_09",
      code: "INC-09",
      packageId: "pkg_4084",
      trackingCode: "ETK-4084",
      customerName: "Roberto Aguilar",
      lockerCode: "NI-312",
      category: "incomplete_address",
      title: "Incomplete address",
      description:
        "Waybill only lists 'Villa Fontana, Managua' without a street landmark or house number for last-mile delivery dispatch.",
      severity: "medium",
      status: "open",
      openedAt: "2026-12-19T14:02:00Z",
      assignedTo: "Ana Belén · MGA Operations",
      timeline: [
        {
          id: "inc_09_t1",
          timestamp: "2026-12-19T14:02:00Z",
          actor: "MGA Operations Support",
          note: "Exception opened automatically during route validation. Automated location pin request sent to customer on WhatsApp.",
          statusAfter: "open",
        },
        {
          id: "inc_09_t2",
          timestamp: "2026-12-19T14:18:00Z",
          actor: "ENTREKIA System",
          note: "Confirmation message delivered via WhatsApp (+505 8920-6135). Awaiting customer reply to reschedule delivery.",
          statusAfter: "in_review",
        },
      ],
    },
  ],
};

const MOCK_WHATSAPP_BY_LOCALE: Record<AppLocale, WhatsAppNotification[]> = {
  es: [
    {
      id: "wa_01",
      packageId: "pkg_4082",
      trackingCode: "ETK-4082",
      recipientName: "Carlos Méndez",
      recipientPhone: "+505 8842-1904",
      channel: "whatsapp",
      triggerStatus: "ready_pickup",
      templateName: "paquete_listo_sucursal",
      messagePreview:
        "Hola Carlos, tu paquete ETK-4082 (3.2 lb · $14.40) ya está listo para retiro en Sucursal Managua. Rastrea aquí: entrekia.com/track/ETK-4082",
      deliveryStatus: "read",
      sentAt: "2026-12-19T13:16:00Z",
    },
    {
      id: "wa_02",
      packageId: "pkg_4083",
      trackingCode: "ETK-4083",
      recipientName: "Lucía Morales",
      recipientPhone: "+505 8719-4420",
      channel: "whatsapp",
      triggerStatus: "in_transit",
      templateName: "paquete_en_transito",
      messagePreview:
        "Hola Lucía, tu paquete ETK-4083 (5.8 lb) salió en el manifiesto aéreo MNF-1904 rumbo a Managua.",
      deliveryStatus: "delivered",
      sentAt: "2026-12-18T18:32:00Z",
    },
    {
      id: "wa_03",
      packageId: "pkg_4084",
      trackingCode: "ETK-4084",
      recipientName: "Roberto Aguilar",
      recipientPhone: "+505 8920-6135",
      channel: "whatsapp",
      triggerStatus: "incident",
      templateName: "incidencia_confirmar_direccion",
      messagePreview:
        "Hola Roberto, necesitamos confirmar tu dirección exacta para entregar ETK-4084 (Caso INC-09). Responde con tu ubicación para agendar ruta hoy.",
      deliveryStatus: "delivered",
      sentAt: "2026-12-19T14:03:00Z",
    },
    {
      id: "wa_04",
      packageId: "pkg_4085",
      trackingCode: "ETK-4085",
      recipientName: "Sofía Castillo",
      recipientPhone: "+505 8635-7712",
      channel: "whatsapp",
      triggerStatus: "received_miami",
      templateName: "paquete_recibido_miami",
      messagePreview:
        "Hola Sofía, recibimos tu paquete ETK-4085 en Bodega Miami (11.5 lb · Marítimo). Te avisaremos al asignarlo al próximo contenedor.",
      deliveryStatus: "read",
      sentAt: "2026-12-19T12:41:00Z",
    },
  ],
  en: [
    {
      id: "wa_01",
      packageId: "pkg_4082",
      trackingCode: "ETK-4082",
      recipientName: "Carlos Méndez",
      recipientPhone: "+505 8842-1904",
      channel: "whatsapp",
      triggerStatus: "ready_pickup",
      templateName: "paquete_listo_sucursal",
      messagePreview:
        "Hi Carlos, your package ETK-4082 (3.2 lb · $14.40) is ready for pickup at Managua Branch. Track here: entrekia.com/en/track/ETK-4082",
      deliveryStatus: "read",
      sentAt: "2026-12-19T13:16:00Z",
    },
    {
      id: "wa_02",
      packageId: "pkg_4083",
      trackingCode: "ETK-4083",
      recipientName: "Lucía Morales",
      recipientPhone: "+505 8719-4420",
      channel: "whatsapp",
      triggerStatus: "in_transit",
      templateName: "paquete_en_transito",
      messagePreview:
        "Hi Lucía, your package ETK-4083 (5.8 lb) departed on air manifest MNF-1904 bound for Managua.",
      deliveryStatus: "delivered",
      sentAt: "2026-12-18T18:32:00Z",
    },
    {
      id: "wa_03",
      packageId: "pkg_4084",
      trackingCode: "ETK-4084",
      recipientName: "Roberto Aguilar",
      recipientPhone: "+505 8920-6135",
      channel: "whatsapp",
      triggerStatus: "incident",
      templateName: "incidencia_confirmar_direccion",
      messagePreview:
        "Hi Roberto, we need to confirm your exact delivery address for ETK-4084 (Case INC-09). Reply with your location pin to schedule today's route.",
      deliveryStatus: "delivered",
      sentAt: "2026-12-19T14:03:00Z",
    },
    {
      id: "wa_04",
      packageId: "pkg_4085",
      trackingCode: "ETK-4085",
      recipientName: "Sofía Castillo",
      recipientPhone: "+505 8635-7712",
      channel: "whatsapp",
      triggerStatus: "received_miami",
      templateName: "paquete_recibido_miami",
      messagePreview:
        "Hi Sofía, we received your package ETK-4085 at Miami Warehouse (11.5 lb · Ocean). We'll alert you once assigned to the next container.",
      deliveryStatus: "read",
      sentAt: "2026-12-19T12:41:00Z",
    },
  ],
};

export function getMockPackages(locale: AppLocale = "es"): Package[] {
  return MOCK_PACKAGES_BY_LOCALE[locale];
}

export function getMockManifests(locale: AppLocale = "es"): Manifest[] {
  return MOCK_MANIFESTS_BY_LOCALE[locale];
}

export function getMockIncidents(locale: AppLocale = "es"): Incident[] {
  return MOCK_INCIDENTS_BY_LOCALE[locale];
}

export function getMockWhatsAppNotifications(
  locale: AppLocale = "es"
): WhatsAppNotification[] {
  return MOCK_WHATSAPP_BY_LOCALE[locale];
}

export function getMockCourierData(locale: AppLocale = "es") {
  return {
    packages: getMockPackages(locale),
    manifests: getMockManifests(locale),
    incidents: getMockIncidents(locale),
    notifications: getMockWhatsAppNotifications(locale),
  };
}

// Retrocompatibilidad temporal con componentes sin migrar hasta Fase 3
export const MOCK_PACKAGES: Package[] = getMockPackages("es");
export const MOCK_MANIFESTS: Manifest[] = getMockManifests("es");
export const MOCK_INCIDENTS: Incident[] = getMockIncidents("es");
export const MOCK_WHATSAPP_NOTIFICATIONS: WhatsAppNotification[] =
  getMockWhatsAppNotifications("es");

export function getPackageByCode(
  code: string,
  locale: AppLocale = "es"
): Package | undefined {
  const normalized = code.trim().toUpperCase();
  return getMockPackages(locale).find(
    (pkg) => pkg.trackingCode.toUpperCase() === normalized
  );
}

export function getIncidentByPackageCode(
  code: string,
  locale: AppLocale = "es"
): Incident | undefined {
  const normalized = code.trim().toUpperCase();
  return getMockIncidents(locale).find(
    (inc) => inc.trackingCode.toUpperCase() === normalized
  );
}

export function getNotificationsByPackageCode(
  code: string,
  locale: AppLocale = "es"
): WhatsAppNotification[] {
  const normalized = code.trim().toUpperCase();
  return getMockWhatsAppNotifications(locale).filter(
    (notif) => notif.trackingCode.toUpperCase() === normalized
  );
}
