import fs from "node:fs";
import path from "node:path";

const MESSAGES_DIR = path.resolve("messages");
const BASE_LOCALE = "es";
const TARGET_LOCALES = ["en"];
const ALL_LOCALES = [BASE_LOCALE, ...TARGET_LOCALES];

const REQUIRED_PACKAGE_STATUSES = [
  "pre_alerted",
  "received_miami",
  "in_manifest",
  "in_transit",
  "ready_pickup",
  "out_for_delivery",
  "delivered",
  "incident",
];

const SERVER_ONLY_NAMESPACES = new Set([
  "Metadata",
  "OpenGraph",
  "StructuredData",
  "Hero",
  "Features",
  "DarkConnected",
  "Faq",
  "Footer",
  "Dashboard",
  "NotFound",
]);

const CLIENT_NAMESPACES = new Set([
  "Common",
  "Error",
  "Nav",
  "Scrollytelling",
  "Calculator",
  "Demo",
  "Tracking",
]);

// Presupuestos de longitud en espacios críticos (Navbar 1024px y cristal 300x690 matrix3d)
const NAV_LINKS_MAX_CHARS = 26;
const PHONE_BUBBLE_BUDGETS = {
  "Scrollytelling.scene4.phone.onlineStatus": 36,
  "Scrollytelling.scene4.phone.bubble1Customer": 45,
  "Scrollytelling.scene4.phone.bubble2Bot": 115,
  "Scrollytelling.scene4.phone.bubble3Status": 24,
  "Scrollytelling.scene4.phone.bubble3Meta": 52,
  "Scrollytelling.scene4.phone.bubble3Cta": 30,
};

function flatten(obj, prefix = "", out = new Map()) {
  if (obj === null || typeof obj !== "object" || Array.isArray(obj)) {
    throw new Error(`Se esperaba objeto en "${prefix || "<root>"}".`);
  }
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") {
      out.set(fullKey, value);
    } else if (
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value)
    ) {
      flatten(value, fullKey, out);
    } else {
      throw new Error(
        `Valor inválido en clave "${fullKey}" (debe ser string u objeto).`
      );
    }
  }
  return out;
}

function extractPlaceholders(str) {
  const matches = str.matchAll(/\{([a-zA-Z0-9_]+)(?:,[^}]*)?\}/g);
  return [...new Set(Array.from(matches, (m) => m[1]))].sort();
}

function loadRawDictionary(locale) {
  const filePath = path.join(MESSAGES_DIR, `${locale}.json`);
  if (!fs.existsSync(filePath)) {
    throw new Error(`No se encontró el diccionario: ${filePath}`);
  }
  const rawText = fs.readFileSync(filePath, "utf8");
  const json = JSON.parse(rawText);
  return {
    filePath,
    bytes: Buffer.byteLength(rawText, "utf8"),
    json,
    flat: flatten(json),
  };
}

function serializedKb(obj) {
  return (Buffer.byteLength(JSON.stringify(obj), "utf8") / 1024).toFixed(2);
}

const dictionaries = Object.fromEntries(
  ALL_LOCALES.map((loc) => [loc, loadRawDictionary(loc)])
);

const errors = [];
const baseDict = dictionaries[BASE_LOCALE];

// 1. Verificar cero cadenas vacías + estados canónicos + presupuestos en todos los idiomas
for (const locale of ALL_LOCALES) {
  const { flat, json } = dictionaries[locale];

  for (const [key, val] of flat.entries()) {
    if (val.trim().length === 0) {
      errors.push(`[${locale}] Clave vacía o solo espacios: "${key}"`);
    }

    // Presupuesto crítico de enlaces Nav (<= 26 chars)
    if (key.startsWith("Nav.links.") && val.length > NAV_LINKS_MAX_CHARS) {
      errors.push(
        `[${locale}] Excede presupuesto Nav (>${NAV_LINKS_MAX_CHARS} chars): "${key}" tiene ${val.length} chars ("${val}")`
      );
    }

    // Presupuesto crítico de burbujas en cristal 300x690
    if (
      Object.prototype.hasOwnProperty.call(PHONE_BUBBLE_BUDGETS, key) &&
      val.length > PHONE_BUBBLE_BUDGETS[key]
    ) {
      errors.push(
        `[${locale}] Excede presupuesto teléfono 300x690 (>${PHONE_BUBBLE_BUDGETS[key]} chars): "${key}" tiene ${val.length} chars`
      );
    }
  }

  // Presencia obligatoria de los 8 estados canónicos de PackageStatus
  for (const status of REQUIRED_PACKAGE_STATUSES) {
    const statusKey = `Common.status.${status}`;
    if (!flat.has(statusKey)) {
      errors.push(`[${locale}] Falta estado canónico obligatorio: "${statusKey}"`);
    }
  }

  // Verificar que todos los namespaces raíz estén clasificados (server o client)
  for (const ns of Object.keys(json)) {
    if (!SERVER_ONLY_NAMESPACES.has(ns) && !CLIENT_NAMESPACES.has(ns)) {
      errors.push(
        `[${locale}] Namespace sin clasificar en servidor/cliente: "${ns}"`
      );
    }
  }
}

// 2. Paridad bidireccional de claves + placeholders ICU
for (const locale of TARGET_LOCALES) {
  const targetFlat = dictionaries[locale].flat;

  for (const [key, baseVal] of baseDict.flat.entries()) {
    if (!targetFlat.has(key)) {
      errors.push(`[${locale}] Falta clave: "${key}"`);
      continue;
    }
    const targetVal = targetFlat.get(key);
    const baseVars = extractPlaceholders(baseVal);
    const targetVars = extractPlaceholders(targetVal);
    if (baseVars.join(",") !== targetVars.join(",")) {
      errors.push(
        `[${locale}] Placeholders ICU distintos en "${key}": es={${baseVars.join(",")}} vs ${locale}={${targetVars.join(",")}}`
      );
    }
  }

  for (const key of targetFlat.keys()) {
    if (!baseDict.flat.has(key)) {
      errors.push(
        `[${locale}] Clave sobrante no presente en ${BASE_LOCALE}: "${key}"`
      );
    }
  }
}

// 3. Reporte de métricas por namespace y tamaño KB (Server vs Client)
const namespaceStats = Object.keys(baseDict.json).map((ns) => {
  const count = flatten(baseDict.json[ns], ns).size;
  const scope = SERVER_ONLY_NAMESPACES.has(ns) ? "SERVER (0 KB client)" : "CLIENT (route-scoped)";
  const esKb = serializedKb({ [ns]: baseDict.json[ns] });
  const enKb = serializedKb({ [ns]: dictionaries.en.json[ns] });
  return { ns, scope, count, esKb, enKb };
});

const esServerObj = Object.fromEntries(
  Object.entries(baseDict.json).filter(([ns]) => SERVER_ONLY_NAMESPACES.has(ns))
);
const esClientObj = Object.fromEntries(
  Object.entries(baseDict.json).filter(([ns]) => CLIENT_NAMESPACES.has(ns))
);
const enServerObj = Object.fromEntries(
  Object.entries(dictionaries.en.json).filter(([ns]) =>
    SERVER_ONLY_NAMESPACES.has(ns)
  )
);
const enClientObj = Object.fromEntries(
  Object.entries(dictionaries.en.json).filter(([ns]) =>
    CLIENT_NAMESPACES.has(ns)
  )
);

console.log("=== REPORTE i18n (ENTREKIA) ===");
console.log(
  `Archivo es.json: ${(baseDict.bytes / 1024).toFixed(2)} KB | en.json: ${(dictionaries.en.bytes / 1024).toFixed(2)} KB`
);
console.log(
  `Total claves por idioma: ${baseDict.flat.size} (17 namespaces: ${SERVER_ONLY_NAMESPACES.size} server / ${CLIENT_NAMESPACES.size} client)`
);
console.log(
  `Estimado minificado ES -> Server-only: ${serializedKb(esServerObj)} KB | Client total (todas las rutas): ${serializedKb(esClientObj)} KB`
);
console.log(
  `Estimado minificado EN -> Server-only: ${serializedKb(enServerObj)} KB | Client total (todas las rutas): ${serializedKb(enClientObj)} KB`
);
console.log("");
console.log("Namespace          | Scope                 | Keys | ES KB | EN KB");
console.log("-------------------+-----------------------+------+-------+------");
for (const row of namespaceStats) {
  console.log(
    `${row.ns.padEnd(18)} | ${row.scope.padEnd(21)} | ${String(row.count).padStart(4)} | ${String(row.esKb).padStart(5)} | ${String(row.enKb).padStart(5)}`
  );
}
console.log("");

if (errors.length > 0) {
  console.error(`ERROR (${errors.length} fallo(s) detectado(s)):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `OK: ${baseDict.flat.size} claves validadas (paridad ES/EN, 8 PackageStatus, placeholders ICU, presupuestos Nav <= ${NAV_LINKS_MAX_CHARS} chars y burbujas 300x690).`
);
