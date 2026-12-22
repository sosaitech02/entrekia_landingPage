export const LOCALE_SCROLL_RESTORE_KEY = "entrekia:locale-scroll-restore";
export const LOCALE_SCROLL_RESTORE_TTL_MS = 4000;
export const SCROLLYTELLING_READY_EVENT = "entrekia:scrollytelling-ready";
export const LOCALE_TRANSITION_START_EVENT = "entrekia:locale-transition-start";
export const LOCALE_TRANSITION_END_EVENT = "entrekia:locale-transition-end";

export interface LocaleTransitionStartDetail {
  dark?: boolean;
}

export interface ScrollytellingRuntimeState {
  inScrollytelling: boolean;
  scrollyProgress: number;
  start: number;
  end: number;
}

export interface LocaleScrollRestorePayload {
  y: number;
  hash: string;
  pathname: string;
  inScrollytelling: boolean;
  scrollyProgress: number;
  ts: number;
}

declare global {
  interface Window {
    __entrekiaGetScrollytellingState?: () => ScrollytellingRuntimeState | null;
  }
}

export function readScrollytellingRuntimeState(): ScrollytellingRuntimeState | null {
  if (typeof window === "undefined") return null;
  return window.__entrekiaGetScrollytellingState?.() ?? null;
}
