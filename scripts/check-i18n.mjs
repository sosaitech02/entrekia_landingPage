import fs from "node:fs";
import path from "node:path";

const MESSAGES_DIR = path.resolve("messages");
const BASE_LOCALE = "es";
const TARGET_LOCALES = ["en"];

function flatten(obj, prefix = "", out = new Map()) {
  if (obj === null || typeof obj !== "object" || Array.isArray(obj)) {
    throw new Error(`Se esperaba objeto en "${prefix || "<root>"}".`);
  }
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") {
      out.set(fullKey, value);
    } else if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      flatten(value, fullKey, out);
    } else {
      throw new Error(`Valor inválido en clave "${fullKey}" (debe ser string u objeto).`);
    }
  }
  return out;
}

function extractPlaceholders(str) {
  const matches = str.matchAll(/\{([a-zA-Z0-9_]+)(?:,[^}]*)?\}/g);
  return [...new Set(Array.from(matches, (m) => m[1]))].sort();
}

function loadDictionary(locale) {
  const filePath = path.join(MESSAGES_DIR, `${locale}.json`);
  if (!fs.existsSync(filePath)) {
    throw new Error(`No se encontró el diccionario: ${filePath}`);
  }
  const raw = fs.readFileSync(filePath, "utf8");
  return flatten(JSON.parse(raw));
}

const errors = [];
const baseMap = loadDictionary(BASE_LOCALE);

for (const [key, val] of baseMap.entries()) {
  if (val.trim().length === 0) {
    errors.push(`[${BASE_LOCALE}] Clave vacía: "${key}"`);
  }
}

for (const locale of TARGET_LOCALES) {
  const targetMap = loadDictionary(locale);

  for (const [key, baseVal] of baseMap.entries()) {
    if (!targetMap.has(key)) {
      errors.push(`[${locale}] Falta clave: "${key}"`);
      continue;
    }
    const targetVal = targetMap.get(key);
    if (targetVal.trim().length === 0) {
      errors.push(`[${locale}] Clave vacía: "${key}"`);
      continue;
    }
    const baseVars = extractPlaceholders(baseVal);
    const targetVars = extractPlaceholders(targetVal);
    if (baseVars.join(",") !== targetVars.join(",")) {
      errors.push(
        `[${locale}] Placeholders ICU distintos en "${key}": es={${baseVars.join(",")}} vs ${locale}={${targetVars.join(",")}}`
      );
    }
  }

  for (const key of targetMap.keys()) {
    if (!baseMap.has(key)) {
      errors.push(`[${locale}] Clave sobrante no presente en ${BASE_LOCALE}: "${key}"`);
    }
  }
}

if (errors.length > 0) {
  console.error("ERROR en paridad de diccionarios i18n:");
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `OK: ${baseMap.size} claves validadas con paridad exacta entre [${BASE_LOCALE}, ${TARGET_LOCALES.join(", ")}].`
);
