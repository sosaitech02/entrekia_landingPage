export type AppTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "entrekia:theme";

const THEME_CHANGE_EVENT = "entrekia:theme-change";

/**
 * Script síncrono pre-paint inyectado en `<head>` para eliminar FOUC.
 * Política bloqueada: Light Mode por defecto siempre que no exista `"dark"`
 * explícitamente guardado en `localStorage` (sin leer `prefers-color-scheme`).
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="dark"){document.documentElement.dataset.theme="dark";}else{document.documentElement.dataset.theme="light";}}catch(e){}})();`;

function readStoredTheme(): AppTheme {
  if (typeof window === "undefined") return "light";
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === "dark"
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}

export function getThemeServerSnapshot(): AppTheme {
  return "light";
}

export function getThemeSnapshot(): AppTheme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function syncThemeFromStorage(): AppTheme {
  const resolved = readStoredTheme();
  if (typeof document !== "undefined") {
    if (document.documentElement.dataset.theme !== resolved) {
      document.documentElement.dataset.theme = resolved;
    }
  }
  return resolved;
}

export function setAppTheme(next: AppTheme): void {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = next;
  }
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in private/restricted browser contexts
    }
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }
}

export function toggleAppTheme(): AppTheme {
  const next: AppTheme = getThemeSnapshot() === "dark" ? "light" : "dark";
  setAppTheme(next);
  return next;
}

export function subscribeTheme(listener: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleInternalChange = () => {
    listener();
  };

  const handleStorageChange = (event: StorageEvent) => {
    if (event.key !== null && event.key !== THEME_STORAGE_KEY) {
      return;
    }
    syncThemeFromStorage();
    listener();
  };

  window.addEventListener(THEME_CHANGE_EVENT, handleInternalChange);
  window.addEventListener("storage", handleStorageChange);

  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, handleInternalChange);
    window.removeEventListener("storage", handleStorageChange);
  };
}
