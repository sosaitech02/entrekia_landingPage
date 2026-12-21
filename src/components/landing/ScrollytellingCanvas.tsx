"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AlertTriangle,
  ArrowRight,
  BatteryFull,
  CheckCheck,
  CheckCircle2,
  FileSpreadsheet,
  MapPin,
  MessageCircle,
  Mic,
  Package as PackageIcon,
  Paperclip,
  Plane,
  Signal,
  Smile,
  Wifi,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";
import { SmoothAnchorLink } from "@/components/ui/SmoothAnchorLink";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { computeCssMatrix3d, type Point2D } from "@/lib/homography";
import {
  MOCK_INCIDENTS,
  MOCK_MANIFESTS,
  MOCK_PACKAGES,
} from "@/data/mock-courier";

gsap.registerPlugin(ScrollTrigger);

// Coordenadas exactas normalizadas (0..1) del cristal del smartphone en frame_099.webp (1280x720)
const PHONE_SCREEN_W = 300;
const PHONE_SCREEN_H = 690; // Relación real 1:2.30 del smartphone
const PHONE_CORNERS_NORM: [Point2D, Point2D, Point2D, Point2D] = [
  { x: 0.684029, y: 0.137297 }, // TL
  { x: 0.850162, y: 0.148411 }, // TR
  { x: 0.783664, y: 0.842578 }, // BR
  { x: 0.616157, y: 0.797252 }, // BL
];

interface ScrollytellingManifest {
  totalFrames: number;
  width: number;
  height: number;
  fps: number;
  durationSeconds: number;
  clipBoundaries: {
    scene1End: number;
    scene2End: number;
    scene3End: number;
  };
}

const DEFAULT_TOTAL_FRAMES = 99;
const PRELOAD_CONCURRENCY = 8;
const VIDEO_FREEZE_PROGRESS = 0.78;

function getFrameUrl(zeroBasedIndex: number): string {
  const num = String(zeroBasedIndex + 1).padStart(3, "0");
  return `/scrollytelling/frames/frame_${num}.webp`;
}

const FEATURED_PKG = MOCK_PACKAGES[0];
const FEATURED_MANIFEST = MOCK_MANIFESTS[0];
const FEATURED_INCIDENT = MOCK_INCIDENTS[0];

export function ScrollytellingCanvas() {
  const [mode, setMode] = useState<"pending" | "desktop" | "fallback">("pending");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [networkFailed, setNetworkFailed] = useState(false);
  const [phoneMatrix3d, setPhoneMatrix3d] = useState<string>("none");

  const effectiveMode = networkFailed ? "fallback" : mode;

  // Refs for desktop engine
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinContainerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  // Refs for mobile fallback video
  const mobileVideoRef = useRef<HTMLVideoElement | null>(null);

  // Frame store & rendering state (kept in refs to avoid React re-renders during scroll)
  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const totalFramesRef = useRef<number>(DEFAULT_TOTAL_FRAMES);
  const currentFrameIndexRef = useRef<number>(0);
  const lastPaintedIndexRef = useRef<number>(-1);
  const rafIdRef = useRef<number | null>(null);
  const preloadStartedRef = useRef<boolean>(false);

  // Determine desktop vs fallback strictly on client so mobile downloads 0 bytes of frames
  useEffect(() => {
    const desktopQuery = window.matchMedia(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)"
    );
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncMode = () => {
      setPrefersReducedMotion(reducedQuery.matches);
      setMode(desktopQuery.matches ? "desktop" : "fallback");
    };

    syncMode();
    desktopQuery.addEventListener("change", syncMode);
    reducedQuery.addEventListener("change", syncMode);

    return () => {
      desktopQuery.removeEventListener("change", syncMode);
      reducedQuery.removeEventListener("change", syncMode);
    };
  }, []);

  // Draw the nearest loaded frame onto the scaled 16:9 canvas
  const drawFrame = useCallback((targetIndex: number, force = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const frames = framesRef.current;
    const maxLen = frames.length || totalFramesRef.current;
    const clamped = Math.max(0, Math.min(maxLen - 1, targetIndex));

    let resolvedIndex = -1;
    let img: HTMLImageElement | null = null;

    if (frames[clamped]?.complete && frames[clamped]!.naturalWidth > 0) {
      resolvedIndex = clamped;
      img = frames[clamped];
    } else {
      for (let offset = 1; offset < maxLen; offset++) {
        const prev = clamped - offset;
        if (prev >= 0 && frames[prev]?.complete && frames[prev]!.naturalWidth > 0) {
          resolvedIndex = prev;
          img = frames[prev];
          break;
        }
        const next = clamped + offset;
        if (
          next < maxLen &&
          frames[next]?.complete &&
          frames[next]!.naturalWidth > 0
        ) {
          resolvedIndex = next;
          img = frames[next];
          break;
        }
      }
    }

    if (!img || resolvedIndex === -1) return;
    if (!force && resolvedIndex === lastPaintedIndexRef.current) return;

    const cw = canvas.width;
    const ch = canvas.height;
    if (cw === 0 || ch === 0) return;

    // Cover fit while preserving exact 16:9 aspect ratio without distortion
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = cw / ch;
    let drawW = cw;
    let drawH = ch;
    let drawX = 0;
    let drawY = 0;

    if (canvasRatio > imgRatio) {
      drawH = cw / imgRatio;
      drawY = (ch - drawH) / 2;
    } else {
      drawW = ch * imgRatio;
      drawX = (cw - drawW) / 2;
    }

    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    lastPaintedIndexRef.current = resolvedIndex;
  }, []);

  const scheduleDraw = useCallback(
    (targetIndex: number, force = false) => {
      currentFrameIndexRef.current = targetIndex;
      if (rafIdRef.current !== null && !force) return;
      if (rafIdRef.current !== null && force) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
      rafIdRef.current = window.requestAnimationFrame(() => {
        rafIdRef.current = null;
        drawFrame(currentFrameIndexRef.current, force);
      });
    },
    [drawFrame]
  );

  // Desktop Canvas sizing (DPR capped at 2) + LCP-safe lazy frame loading + network fallback
  useEffect(() => {
    if (effectiveMode !== "desktop") return;

    const stageEl = stageRef.current;
    const canvasEl = canvasRef.current;
    const sectionEl = sectionRef.current;
    if (!stageEl || !canvasEl || !sectionEl) return;

    let cancelled = false;
    preloadStartedRef.current = false;
    lastPaintedIndexRef.current = -1;

    const syncCanvasSize = () => {
      const rect = stageEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvasEl.width !== targetW || canvasEl.height !== targetH) {
        canvasEl.width = targetW;
        canvasEl.height = targetH;
      }

      // Recalcular homografía proyectiva 2D exacta sobre el rectángulo visible del canvas
      const dstPts: [Point2D, Point2D, Point2D, Point2D] = [
        { x: PHONE_CORNERS_NORM[0].x * rect.width, y: PHONE_CORNERS_NORM[0].y * rect.height },
        { x: PHONE_CORNERS_NORM[1].x * rect.width, y: PHONE_CORNERS_NORM[1].y * rect.height },
        { x: PHONE_CORNERS_NORM[2].x * rect.width, y: PHONE_CORNERS_NORM[2].y * rect.height },
        { x: PHONE_CORNERS_NORM[3].x * rect.width, y: PHONE_CORNERS_NORM[3].y * rect.height },
      ];
      const nextMatrix = computeCssMatrix3d(PHONE_SCREEN_W, PHONE_SCREEN_H, dstPts);
      setPhoneMatrix3d((prev) => (prev === nextMatrix ? prev : nextMatrix));

      scheduleDraw(currentFrameIndexRef.current, true);
    };

    const resizeObserver = new ResizeObserver(() => {
      syncCanvasSize();
    });
    resizeObserver.observe(stageEl);
    syncCanvasSize();

    // 1. Immediately paint ONLY frame_001.webp (~25-35 KB) to protect LCP
    if (!framesRef.current[0]) {
      const firstImg = new Image();
      firstImg.decoding = "async";
      firstImg.onload = () => {
        if (cancelled) return;
        framesRef.current[0] = firstImg;
        scheduleDraw(currentFrameIndexRef.current, true);
      };
      firstImg.onerror = () => {
        if (!cancelled) {
          setNetworkFailed(true);
        }
      };
      firstImg.src = getFrameUrl(0);
    } else {
      scheduleDraw(currentFrameIndexRef.current, true);
    }

    // 2. Lazy preload remaining frames in controlled batches of concurrency = 8
    const startBackgroundPreload = async () => {
      if (preloadStartedRef.current || cancelled) return;
      preloadStartedRef.current = true;

      let totalFrames = DEFAULT_TOTAL_FRAMES;
      try {
        const res = await fetch("/scrollytelling/manifest.json", {
          cache: "force-cache",
        });
        if (!res.ok) {
          if (!cancelled) setNetworkFailed(true);
          return;
        }
        const manifest = (await res.json()) as ScrollytellingManifest;
        if (manifest.totalFrames > 0) {
          totalFrames = manifest.totalFrames;
        }
      } catch {
        if (!cancelled) setNetworkFailed(true);
        return;
      }

      if (cancelled) return;
      totalFramesRef.current = totalFrames;
      if (framesRef.current.length < totalFrames) {
        framesRef.current.length = totalFrames;
      }

      let cursor = 1; // index 0 is already loaded
      let failedCount = 0;

      const loadSingleFrame = (idx: number): Promise<void> =>
        new Promise((resolve) => {
          if (cancelled || framesRef.current[idx]?.complete) {
            resolve();
            return;
          }
          const img = new Image();
          img.decoding = "async";
          img.onload = () => {
            if (!cancelled) {
              framesRef.current[idx] = img;
              if (
                idx === currentFrameIndexRef.current ||
                lastPaintedIndexRef.current === -1
              ) {
                scheduleDraw(currentFrameIndexRef.current, true);
              }
            }
            resolve();
          };
          img.onerror = () => {
            failedCount += 1;
            if (!cancelled && failedCount >= 5) {
              setNetworkFailed(true);
            }
            resolve();
          };
          img.src = getFrameUrl(idx);
        });

      const worker = async () => {
        while (!cancelled && failedCount < 5) {
          const idx = cursor++;
          if (idx >= totalFrames) break;
          await loadSingleFrame(idx);
        }
      };

      const workers = Array.from(
        { length: Math.min(PRELOAD_CONCURRENCY, totalFrames - 1) },
        () => worker()
      );
      await Promise.all(workers);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void startBackgroundPreload();
          io.disconnect();
        }
      },
      { rootMargin: "900px 0px" }
    );
    io.observe(sectionEl);

    // Also allow gentle idle preload after LCP finishes
    let idleHandle: number | null = null;
    let idleTimeout: number | null = null;
    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(
        () => {
          void startBackgroundPreload();
        },
        { timeout: 3500 }
      );
    } else {
      idleTimeout = window.setTimeout(() => {
        void startBackgroundPreload();
      }, 2500);
    }

    return () => {
      cancelled = true;
      resizeObserver.disconnect();
      io.disconnect();
      if (idleHandle !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      }
      if (idleTimeout !== null) {
        window.clearTimeout(idleTimeout);
      }
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [effectiveMode, scheduleDraw]);

  // Desktop GSAP ScrollTrigger + synchronized 4-scene HUD timeline (Strict Mode safe)
  useEffect(() => {
    if (effectiveMode !== "desktop") return;

    const pinEl = pinContainerRef.current;
    const sectionEl = sectionRef.current;
    if (!pinEl || !sectionEl) return;

    let mm: gsap.MatchMedia | null = null;
    let unmounted = false;

    const ctx = gsap.context(() => {
      mm = gsap.matchMedia();

      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          // Initial states for HUD layers
          gsap.set([sectionEl, pinEl], { backgroundColor: "#EEF3F9" });
          gsap.set("[data-scene='1']", { autoAlpha: 1, y: 0 });
          gsap.set("[data-scene='2']", { autoAlpha: 0, y: 24 });
          gsap.set("[data-scene='3']", { autoAlpha: 0, y: 24 });
          gsap.set("[data-scene='4']", { autoAlpha: 0 });
          gsap.set("[data-scene4-copy]", { autoAlpha: 0, y: 18 });
          gsap.set("[data-excel-strike]", { scaleX: 0, transformOrigin: "left center" });
          gsap.set("[data-excel-row]", { opacity: 1 });
          gsap.set("[data-incident-open]", { autoAlpha: 1, y: 0 });
          gsap.set("[data-incident-resolved]", { autoAlpha: 0, y: 8 });
          gsap.set("[data-phone-screen]", { autoAlpha: 0 });
          gsap.set("[data-wa-msg='1']", { autoAlpha: 0, y: 12, scale: 0.96 });
          gsap.set("[data-wa-msg='2']", { autoAlpha: 0, y: 12, scale: 0.96 });
          gsap.set("[data-wa-msg='3']", { autoAlpha: 0, y: 12, scale: 0.96 });

          // Phase-locked frame proxy inside the scrubbed timeline so canvas & HUDs NEVER desync
          const frameProxy = { progress: 0 };

          const tl = gsap.timeline({
            defaults: { ease: "power2.out" },
            scrollTrigger: {
              id: "entrekia-scrollytelling",
              trigger: pinEl,
              start: "top 64px",
              end: "+=3800",
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onRefresh: (self) => {
                // Force immediate sync if jumping by anchor directly to start/end
                const syncedProgress = self.progress;
                const total = totalFramesRef.current;
                const videoProgress = Math.min(
                  syncedProgress / VIDEO_FREEZE_PROGRESS,
                  1
                );
                const targetIdx = Math.min(
                  total - 1,
                  Math.max(0, Math.round(videoProgress * (total - 1)))
                );
                scheduleDraw(targetIdx, true);
              },
            },
          });

          // Normalized 0.00 -> 1.00 phase-locked frame & progress driver
          tl.to(
            frameProxy,
            {
              progress: 1,
              duration: 1,
              ease: "none",
              onUpdate: () => {
                const progress = frameProxy.progress;
                const total = totalFramesRef.current;
                // Mapear los 99 frames a 0.00 -> 0.78; congelar frame_099.webp de 0.78 -> 1.00 (22%)
                const videoProgress = Math.min(
                  progress / VIDEO_FREEZE_PROGRESS,
                  1
                );
                const targetIdx = Math.min(
                  total - 1,
                  Math.max(0, Math.round(videoProgress * (total - 1)))
                );
                if (targetIdx !== currentFrameIndexRef.current) {
                  scheduleDraw(targetIdx);
                }
                if (progressBarRef.current) {
                  progressBarRef.current.style.transform = `scaleX(${progress})`;
                }
              },
            },
            0
          );

          // Ultrawide seamless backdrop transition: #EEF3F9 (0.000-0.250) -> #08294B (0.250-0.328)
          tl.to(
            [sectionEl, pinEl],
            { backgroundColor: "#08294B", duration: 0.078, ease: "none" },
            0.25
          );

          // --- ESCENA 1 (0.000 - 0.158): Recepción y Escaneo ---
          tl.to("[data-excel-strike]", { scaleX: 1, duration: 0.055 }, 0.045);
          tl.to("[data-excel-row]", { opacity: 0.45, duration: 0.045 }, 0.062);
          tl.to(
            "[data-scene='1']",
            { autoAlpha: 0, y: -18, duration: 0.03, ease: "power2.in" },
            0.128
          );

          // --- ESCENA 2 (0.158 - 0.363): Manifiesto Cerrado ---
          tl.to("[data-scene='2']", { autoAlpha: 1, y: 0, duration: 0.037 }, 0.158);
          tl.to(
            "[data-scene='2']",
            { autoAlpha: 0, y: -18, duration: 0.033, ease: "power2.in" },
            0.33
          );

          // --- ESCENA 3 (0.363 - 0.585): Ruta Miami-Managua e Incidencias ---
          tl.to("[data-scene='3']", { autoAlpha: 1, y: 0, duration: 0.037 }, 0.363);
          // At 0.500: INC-09 switches from open coral alert to isolated & resolved mint badge
          tl.to(
            "[data-incident-open]",
            { autoAlpha: 0, y: -8, duration: 0.028 },
            0.5
          );
          tl.to(
            "[data-incident-resolved]",
            { autoAlpha: 1, y: 0, duration: 0.032 },
            0.51
          );
          tl.to(
            "[data-scene='3']",
            { autoAlpha: 0, y: -18, duration: 0.032, ease: "power2.in" },
            0.553
          );

          // --- ESCENA 4 (0.730 - 1.000): Bot de WhatsApp con frame_099 congelado (0.78 -> 1.00) ---
          tl.to("[data-scene='4']", { autoAlpha: 1, duration: 0.015 }, 0.72);
          // Copy izquierdo: fade-in 0.730 -> 0.775
          tl.to(
            "[data-scene4-copy]",
            { autoAlpha: 1, y: 0, duration: 0.045 },
            0.73
          );
          // Pantalla WhatsApp (matrix3d): fade-in limpio 0.780 -> 0.805 con el móvil inmóvil
          tl.to("[data-phone-screen]", { autoAlpha: 1, duration: 0.025 }, 0.78);
          // 3 burbujas progresivas espaciadas cómodamente en 0.810, 0.865 y 0.920
          tl.to(
            "[data-wa-msg='1']",
            { autoAlpha: 1, y: 0, scale: 1, duration: 0.032 },
            0.81
          );
          tl.to(
            "[data-wa-msg='2']",
            { autoAlpha: 1, y: 0, scale: 1, duration: 0.032 },
            0.865
          );
          tl.to(
            "[data-wa-msg='3']",
            { autoAlpha: 1, y: 0, scale: 1, duration: 0.038 },
            0.92
          );
        }
      );
    }, sectionEl);

    const handleRefresh = () => {
      if (!unmounted) {
        ScrollTrigger.refresh();
      }
    };

    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(handleRefresh);
    }
    window.addEventListener("load", handleRefresh);

    return () => {
      unmounted = true;
      window.removeEventListener("load", handleRefresh);
      mm?.revert();
      ctx.revert();
    };
  }, [effectiveMode, scheduleDraw]);

  // Mobile fallback video: lazy autoplay only when entering viewport via IntersectionObserver
  useEffect(() => {
    if (effectiveMode !== "fallback") return;
    const videoEl = mobileVideoRef.current;
    if (!videoEl) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!prefersReducedMotion) {
              void videoEl.play().catch(() => {
                // Ignore browser autoplay block gracefully
              });
            }
          } else {
            videoEl.pause();
          }
        }
      },
      { threshold: 0.25 }
    );

    io.observe(videoEl);
    return () => {
      io.disconnect();
      videoEl.pause();
    };
  }, [effectiveMode, prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="como-funciona"
      aria-label="Recorrido interactivo de la operación courier en ENTREKIA"
      className="relative w-full scroll-mt-20 bg-[#EEF3F9]"
    >
      {/* DESKTOP 3D SCROLLYTELLING ENGINE (>= 768px & motion enabled) */}
      {effectiveMode === "desktop" && (
        <>
        <div
          ref={pinContainerRef}
          className="relative flex h-[calc(100svh-64px)] min-h-[calc(100svh-64px)] w-full items-center justify-center overflow-hidden bg-[#EEF3F9] py-3"
        >
          {/* Locked 16:9 spatial stage constrained in both width and height (safe on 1366x768, 1280x720, 1920+) */}
          <div
            ref={stageRef}
            className="relative mx-auto aspect-video w-full max-w-[min(100%,1440px,calc((100svh-88px)*16/9))] max-h-[calc(100svh-88px)] overflow-hidden"
          >
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              style={{
                maskImage:
                  "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
              }}
              className="block h-full w-full"
            />

            {/* Top slim scroll progress bar */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-30 h-1 bg-midnight-ink/10"
            >
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-brand-blue via-brand-cyan to-brand-orange"
              />
            </div>

            {/* ============================================================== */}
            {/* ESCENA 1 (0.00 - 0.20) — Recepción y Escaneo                   */}
            {/* ============================================================== */}
            <div
              data-scene="1"
              className="pointer-events-none absolute inset-0 z-10 flex items-start justify-between p-8 lg:p-12"
            >
              {/* Copy izquierdo */}
              <div className="max-w-md rounded-2xl border border-outline/80 bg-white/88 p-6 shadow-elevated backdrop-blur-md">
                <span className="inline-flex items-center gap-2 rounded-full bg-ice-surface px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-brand-blue">
                  <PackageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  01 · RECEPCIÓN EN BODEGA
                </span>
                <h3 className="mt-3 font-display text-[26px] font-extrabold leading-[1.14] tracking-[-0.02em] text-midnight-ink lg:text-[32px]">
                  De la caja física al control digital en segundos.
                </h3>
                <p className="mt-2.5 font-sans text-[14.5px] leading-[1.55] text-slate-muted">
                  Escanea la etiqueta al entrar a bodega, registra peso y casillero al
                  instante y elimina la digitación manual en hojas de Excel.
                </p>
              </div>

              {/* Tarjeta flotante derecha */}
              <div className="w-[310px] rounded-xl border border-outline bg-white/95 p-4 shadow-elevated backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[13px] font-semibold text-midnight-ink tabular-nums">
                    {FEATURED_PKG.trackingCode} · {FEATURED_PKG.weightLbs} lb
                  </span>
                  <StatusBadge status="received_miami" size="sm" />
                </div>
                <div className="mt-2 flex items-center justify-between text-[12.5px] text-slate-muted">
                  <span>{FEATURED_PKG.customerName}</span>
                  <span className="font-mono font-medium text-midnight-ink">
                    Casillero {FEATURED_PKG.lockerCode}
                  </span>
                </div>

                {/* Mini-fila estilo Excel tachándose */}
                <div className="relative mt-3.5 overflow-hidden rounded-lg border border-outline bg-surface-subtle px-3 py-2">
                  <div
                    data-excel-row=""
                    className="flex items-center gap-2 font-mono text-[11px] text-slate-subtle"
                  >
                    <FileSpreadsheet
                      className="h-3.5 w-3.5 shrink-0 text-emerald-ink/70"
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      bodega_miami_v7_FINAL.xlsx · Fila 418
                    </span>
                  </div>
                  <div
                    data-excel-strike=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-2.5 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-coral-danger"
                  />
                </div>
              </div>
            </div>

            {/* ============================================================== */}
            {/* ESCENA 2 (0.20 - 0.46) — Manifiesto Cerrado                    */}
            {/* ============================================================== */}
            <div
              data-scene="2"
              className="pointer-events-none invisible absolute inset-0 z-10 flex items-start justify-between p-8 lg:p-12"
            >
              {/* Copy izquierdo */}
              <div className="max-w-md rounded-2xl border border-outline/80 bg-white/90 p-6 shadow-elevated backdrop-blur-md">
                <span className="inline-flex items-center gap-2 rounded-full bg-ice-surface px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-brand-blue">
                  <Plane className="h-3.5 w-3.5" aria-hidden="true" />
                  02 · MANIFIESTOS AUTOMÁTICOS
                </span>
                <h3 className="mt-3 font-display text-[26px] font-extrabold leading-[1.14] tracking-[-0.02em] text-midnight-ink lg:text-[32px]">
                  Manifiestos y lotes cerrados en 1 clic.
                </h3>
                <p className="mt-2.5 font-sans text-[14.5px] leading-[1.55] text-slate-muted">
                  Consolida decenas de guías aéreas o marítimas, valida pesos totales
                  y exporta tu manifiesto consolidado en PDF o Excel sin cuadrar
                  tablas a mano.
                </p>
              </div>

              {/* Tarjeta de manifiesto viva */}
              <div className="w-[330px] rounded-xl border border-outline bg-white/95 p-5 shadow-elevated backdrop-blur-md">
                <div className="flex items-center justify-between gap-2 border-b border-outline pb-3">
                  <div>
                    <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-subtle">
                      Manifiesto Consolidado
                    </p>
                    <p className="mt-0.5 font-mono text-[18px] font-semibold text-midnight-ink tabular-nums">
                      {FEATURED_MANIFEST.code}
                    </p>
                  </div>
                  <span className="rounded-md bg-ice-surface px-2.5 py-1 font-mono text-[11px] font-semibold text-brand-blue">
                    MIA → MGA
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between font-mono text-[13px] font-semibold text-midnight-ink tabular-nums">
                  <span>{FEATURED_MANIFEST.packageCount} paquetes</span>
                  <span className="text-slate-subtle">·</span>
                  <span>{FEATURED_MANIFEST.totalWeightLbs} lb</span>
                </div>

                <div className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-mint-border bg-mint-surface px-3 py-1.5 font-mono text-[11.5px] font-semibold tracking-[0.03em] text-emerald-ink">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  CERRADO · PDF / EXCEL LISTO
                </div>
              </div>
            </div>

            {/* ============================================================== */}
            {/* ESCENA 3 (0.46 - 0.75) — Ruta Miami-Managua e Incidencias      */}
            {/* ============================================================== */}
            <div
              data-scene="3"
              className="pointer-events-none invisible absolute inset-0 z-10"
            >
              {/* Degradado oscuro suave de respaldo en columna izquierda */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-[38%] bg-gradient-to-r from-[#08294B]/90 via-[#08294B]/55 to-transparent"
              />

              {/* Copy blanco compacto (w-[31%] max-w-[330px]) sin invadir el nodo rojo */}
              <div className="absolute left-5 top-6 w-[31%] max-w-[330px] rounded-2xl border border-white/15 bg-brand-navy/80 p-5 shadow-dark-card backdrop-blur-md lg:left-8 lg:top-8">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-amber/35 bg-brand-amber/15 px-2.5 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-brand-amber">
                  <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                  03 · TRAZABILIDAD E INCIDENCIAS
                </span>
                <h3 className="mt-2.5 font-display text-[21px] font-extrabold leading-[1.15] tracking-[-0.02em] text-white lg:text-[25px]">
                  Control total entre EE. UU. y Nicaragua.
                </h3>
                <p className="mt-2 font-sans text-[13px] leading-[1.5] text-dark-slate-text">
                  Cada cambio de estado actualiza la ruta en tiempo real y aísla
                  incidencias puntuales sin detener el despacho completo.
                </p>
              </div>

              {/* Etiqueta espacial MIAMI (sobre nodo inferior izquierdo del frame) */}
              <div
                style={{ left: "19.5%", top: "85%" }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-cyan/45 bg-brand-navy/90 px-3.5 py-1 font-mono text-[12px] font-semibold tracking-[0.08em] text-white shadow-dark-card backdrop-blur-sm">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-brand-cyan"
                  />
                  MIAMI
                </span>
              </div>

              {/* Etiqueta espacial MANAGUA (sobre nodo superior derecho del frame) */}
              <div
                style={{ left: "79.5%", top: "14%" }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-amber/50 bg-brand-navy/90 px-3.5 py-1 font-mono text-[12px] font-semibold tracking-[0.08em] text-white shadow-dark-card backdrop-blur-sm">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-brand-amber"
                  />
                  MANAGUA
                </span>
              </div>

              {/* Línea conectora fina desde el nodo rojo coral (35.5%, 29%) hacia la tarjeta (44%, 15%) */}
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <line
                  x1="35.6"
                  y1="28.6"
                  x2="44.2"
                  y2="20.5"
                  stroke="#DD4C4C"
                  strokeWidth="0.22"
                  strokeOpacity="0.85"
                />
                <circle cx="35.6" cy="28.6" r="0.45" fill="#DD4C4C" />
              </svg>

              {/* Callout INC-09 desplazado arriba/derecha del nodo rojo coral sin colisionar */}
              <div
                style={{ left: "44%", top: "15%" }}
                className="absolute w-[280px]"
              >
                <div className="relative rounded-xl border border-white/15 bg-brand-navy/92 p-3.5 shadow-dark-card backdrop-blur-md">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11.5px] font-semibold text-white">
                      {FEATURED_INCIDENT.code} · {FEATURED_INCIDENT.trackingCode}
                    </span>
                    <span className="font-mono text-[10.5px] text-dark-slate-text">
                      Casillero {FEATURED_INCIDENT.lockerCode}
                    </span>
                  </div>

                  {/* Swapping status block at scroll progress 0.64 */}
                  <div className="relative mt-2 h-9">
                    <div
                      data-incident-open=""
                      className="absolute inset-0 flex items-center gap-2 rounded-lg border border-coral-danger/45 bg-coral-danger/15 px-2.5 py-1.5 text-[11.5px] font-semibold text-[#FCA5A5]"
                    >
                      <AlertTriangle
                        className="h-3.5 w-3.5 shrink-0 text-coral-danger"
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {FEATURED_INCIDENT.code} · {FEATURED_INCIDENT.title}
                      </span>
                    </div>

                    <div
                      data-incident-resolved=""
                      className="invisible absolute inset-0 flex items-center gap-2 rounded-lg border border-mint-border/70 bg-mint-surface px-2.5 py-1.5 text-[11px] font-semibold text-emerald-ink"
                    >
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0 text-mint-ink"
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        Aislada y resuelta · Sin retrasar el lote
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ============================================================== */}
            {/* ESCENA 4 (0.75 - 1.00) — Bot WhatsApp sobre pantalla del móvil */}
            {/* ============================================================== */}
            <div
              data-scene="4"
              className="pointer-events-none invisible absolute inset-0 z-20"
            >
              {/* Bloque izquierdo con degradado suave de contraste (entra 0.81 - 0.85) */}
              <div
                data-scene4-copy=""
                className="pointer-events-none invisible absolute inset-y-0 left-0 flex w-[54%] items-start bg-gradient-to-r from-[#08294B]/90 via-[#08294B]/55 to-transparent p-8 lg:p-14"
              >
                <div className="pointer-events-auto max-w-md pt-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-white shadow-cta">
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    04 · AUTOMATIZACIÓN WHATSAPP 24/7
                  </span>
                  <h3 className="mt-4 font-display text-[26px] font-extrabold leading-[1.12] tracking-[-0.02em] text-white lg:text-[34px]">
                    Tus clientes informados sin saturar tu chat.
                  </h3>
                  <p className="mt-3 font-sans text-[14.5px] leading-[1.6] text-dark-slate-text">
                    Cada consulta por WhatsApp responde al instante con peso real,
                    monto a pagar y enlace directo al portal de rastreo.
                  </p>
                  <div className="mt-5">
                    <SmoothAnchorLink
                      href="/#demo"
                      className={buttonVariants({
                        variant: "primary",
                        size: "md",
                        className: "shadow-cta-lg",
                      })}
                    >
                      Probar Demo Interactiva
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </SmoothAnchorLink>
                  </div>
                </div>
              </div>

              {/* Pantalla WhatsApp Business mapeada con homografía proyectiva 2D exacta (matrix3d, SIN perspective) */}
              <div
                data-phone-screen=""
                className="pointer-events-none invisible absolute inset-0"
              >
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: PHONE_SCREEN_W,
                    height: PHONE_SCREEN_H,
                    transformOrigin: "0 0",
                    transform: phoneMatrix3d,
                    borderRadius: "44px",
                    overflow: "hidden",
                  }}
                  className="pointer-events-auto flex flex-col bg-[#0B141A] text-white"
                >
                  {/* Barra de estado iOS/Android sutil */}
                  <div className="flex items-center justify-between bg-[#1F2C34] px-5 pb-1.5 pt-3 font-sans text-[11px] font-semibold text-[#8696A0]">
                    <span className="tabular-nums">9:42</span>
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <Signal className="h-3 w-3" />
                      <Wifi className="h-3 w-3" />
                      <BatteryFull className="h-3.5 w-3.5" />
                    </div>
                  </div>

                  {/* Cabecera WhatsApp Business Dark Mode (#1F2C34) */}
                  <div className="flex items-center gap-2.5 border-b border-white/10 bg-[#1F2C34] px-4 pb-3 pt-1.5">
                    <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-navy ring-1 ring-white/15">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 64 64"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                      >
                        <rect x="17" y="10" width="17" height="6.5" rx="1.6" fill="#FFFFFF" />
                        <rect x="13" y="28.75" width="21" height="6.5" rx="1.6" fill="#FFFFFF" />
                        <rect x="9" y="47.5" width="25" height="6.5" rx="1.6" fill="#FFFFFF" />
                        <rect x="29.5" y="10" width="6.5" height="44" rx="1.6" fill="#FFFFFF" />
                        <path
                          d="M35.5 31.8L53.2 49.5C54.1 50.4 54.1 51.8 53.2 52.7L51.7 54.2C50.8 55.1 49.4 55.1 48.5 54.2L30.8 36.5L35.5 31.8Z"
                          fill="#FFFFFF"
                        />
                        <path
                          d="M30.8 27.5L48.5 9.8C49.4 8.9 50.8 8.9 51.7 9.8L53.2 11.3C54.1 12.2 54.1 13.6 53.2 14.5L35.5 32.2L30.8 27.5Z"
                          fill="#F5A158"
                        />
                      </svg>
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#1F2C34] bg-[#25D366]"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-[13.5px] font-bold leading-tight text-white">
                        ENTREKIA Business
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 truncate font-sans text-[11px] font-medium leading-tight text-[#25D366]">
                        <span
                          aria-hidden="true"
                          className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#25D366]"
                        />
                        <span className="truncate">
                          En línea · Respuesta automática
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Área de conversación completa (#0B141A) */}
                  <div
                    style={{
                      backgroundImage:
                        "radial-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px)",
                      backgroundSize: "16px 16px",
                    }}
                    className="flex flex-1 flex-col gap-3 overflow-hidden bg-[#0B141A] px-3.5 py-3 text-[12.5px] leading-[1.4]"
                  >
                    {/* Pill "Hoy" */}
                    <div className="mx-auto rounded-lg bg-[#182229] px-3 py-1 font-sans text-[10.5px] font-medium text-[#8696A0]">
                      Hoy
                    </div>

                    {/* Mensaje 1 (0.880) — Cliente (#005C4B) */}
                    <div
                      data-wa-msg="1"
                      className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#005C4B] px-3.5 py-2.5 text-white shadow-sm"
                    >
                      <p>Hola, ¿ya llegó mi paquete de Amazon?</p>
                      <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-white/75">
                        <span>9:42 PM</span>
                        <CheckCheck
                          className="h-3.5 w-3.5 text-[#53BDEB]"
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    {/* Mensaje 2 (0.915) — Bot ENTREKIA (#202C33) */}
                    <div
                      data-wa-msg="2"
                      className="mr-auto max-w-[92%] rounded-2xl rounded-tl-sm bg-[#202C33] px-3.5 py-2.5 text-white shadow-sm"
                    >
                      <p>
                        ¡Hola Carlos! Tu paquete{" "}
                        <strong className="font-mono text-brand-amber">
                          #{FEATURED_PKG.trackingCode}
                        </strong>{" "}
                        ({FEATURED_PKG.weightLbs} lb) ya está listo en Sucursal
                        Managua. Total:{" "}
                        <strong className="font-mono text-white">
                          ${FEATURED_PKG.amountUsd.toFixed(2)}
                        </strong>
                        .
                      </p>
                      <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#8696A0]">
                        <span>Bot ENTREKIA · 2 seg</span>
                        <CheckCheck
                          className="h-3.5 w-3.5 text-[#53BDEB]"
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    {/* Mensaje 3 (0.950) — Tarjeta interactiva ETK-4082 */}
                    <div
                      data-wa-msg="3"
                      className="mr-auto w-full rounded-2xl border border-white/10 bg-[#202C33] p-3.5 shadow-md"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[12px] font-semibold text-white">
                          {FEATURED_PKG.trackingCode}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-mint-surface px-2.5 py-0.5 font-sans text-[10px] font-semibold text-emerald-ink">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-[#25D366]"
                          />
                          Listo para entrega
                        </span>
                      </div>
                      <p className="mt-1.5 font-sans text-[11px] text-[#8696A0]">
                        Sucursal Managua · {FEATURED_PKG.weightLbs} lb · $
                        {FEATURED_PKG.amountUsd.toFixed(2)} USD
                      </p>
                      <Link
                        href={`/track/${FEATURED_PKG.trackingCode}`}
                        className="mt-2.5 flex w-full items-center justify-center gap-1 rounded-lg bg-brand-blue px-3 py-2 font-sans text-[11.5px] font-semibold text-white transition-colors hover:bg-brand-blue-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#53BDEB]"
                      >
                        Ver rastreo en tu Portal →
                      </Link>
                    </div>
                  </div>

                  {/* Barra inferior simulada de entrada WhatsApp (#1F2C34 + micrófono #00A884) */}
                  <div className="border-t border-white/5 bg-[#1F2C34] px-3 pb-4 pt-2.5">
                    <div className="flex items-center gap-2">
                      <div className="flex flex-1 items-center gap-2 rounded-full bg-[#2A3942] px-3 py-2 text-[#8696A0]">
                        <Smile className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="flex-1 truncate font-sans text-[11.5px]">
                          Escribe un mensaje...
                        </span>
                        <Paperclip className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </div>
                      <span
                        aria-hidden="true"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#00A884] text-white shadow-sm"
                      >
                        <Mic className="h-4 w-4" />
                      </span>
                    </div>
                    <div
                      aria-hidden="true"
                      className="mx-auto mt-3 h-1 w-24 rounded-full bg-white/25"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Transición inferior limpia hacia la sección blanca siguiente */}
        <div
          aria-hidden="true"
          className="h-14 w-full bg-gradient-to-b from-transparent to-surface"
        />
        </>
      )}

      {/* ==================================================================== */}
      {/* MOBILE (< 768px), REDUCED MOTION & NETWORK ERROR FALLBACK            */}
      {/* ==================================================================== */}
      {effectiveMode === "fallback" && (
        <div className="w-full bg-surface-subtle py-14 sm:py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <span className="font-sans text-[12px] font-bold uppercase tracking-[0.08em] text-brand-blue">
                OPERACIÓN DE PRINCIPIO A FIN
              </span>
              <h2 className="mt-2.5 font-display text-[28px] font-extrabold leading-[1.15] tracking-[-0.02em] text-midnight-ink sm:text-[34px]">
                Del escaneo en Miami al aviso por WhatsApp en Managua
              </h2>
            </div>

            {/* Lightweight MP4 video (< 500 KB) with instant 9.8 KB WebP poster */}
            <div className="mt-8 overflow-hidden rounded-2xl border border-outline bg-brand-navy shadow-elevated">
              <video
                ref={mobileVideoRef}
                src="/scrollytelling/mobile-preview.mp4"
                poster="/scrollytelling/mobile-poster.webp"
                preload="none"
                muted
                loop
                playsInline
                controls={prefersReducedMotion}
                aria-label="Vista previa del flujo operativo de ENTREKIA desde recepción hasta entrega"
                className="aspect-video w-full object-cover"
              />
            </div>

            {/* 4 Vertical Scene Cards with real domain data */}
            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Tarjeta 1: Recepción */}
              <article className="rounded-xl border border-outline bg-surface p-5 shadow-card">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ice-surface px-2.5 py-1 font-mono text-[11px] font-semibold text-brand-blue">
                  01 · RECEPCIÓN EN BODEGA
                </span>
                <h3 className="mt-3 font-display text-[20px] font-bold leading-snug text-midnight-ink">
                  De la caja física al control digital en segundos.
                </h3>
                <p className="mt-1.5 font-sans text-[14px] leading-relaxed text-slate-muted">
                  Registro con escáner, peso automático y cero hojas de Excel manuales.
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-outline bg-surface-subtle px-3 py-2.5">
                  <span className="font-mono text-[12.5px] font-semibold text-midnight-ink">
                    {FEATURED_PKG.trackingCode} · {FEATURED_PKG.weightLbs} lb ·{" "}
                    {FEATURED_PKG.lockerCode}
                  </span>
                  <StatusBadge status="received_miami" size="sm" />
                </div>
              </article>

              {/* Tarjeta 2: Manifiesto */}
              <article className="rounded-xl border border-outline bg-surface p-5 shadow-card">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ice-surface px-2.5 py-1 font-mono text-[11px] font-semibold text-brand-blue">
                  02 · MANIFIESTOS AUTOMÁTICOS
                </span>
                <h3 className="mt-3 font-display text-[20px] font-bold leading-snug text-midnight-ink">
                  Manifiestos y lotes cerrados en 1 clic.
                </h3>
                <p className="mt-1.5 font-sans text-[14px] leading-relaxed text-slate-muted">
                  Consolidación aérea y marítima lista para exportar en PDF o Excel.
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-outline bg-surface-subtle px-3 py-2.5">
                  <span className="font-mono text-[12.5px] font-semibold text-midnight-ink">
                    {FEATURED_MANIFEST.code} · {FEATURED_MANIFEST.packageCount} paq ·{" "}
                    {FEATURED_MANIFEST.totalWeightLbs} lb
                  </span>
                  <span className="rounded-full border border-mint-border bg-mint-surface px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-emerald-ink">
                    CERRADO · PDF / EXCEL
                  </span>
                </div>
              </article>

              {/* Tarjeta 3: Ruta e Incidencias */}
              <article className="rounded-xl border border-white/10 bg-brand-navy p-5 text-white shadow-dark-card">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-amber/35 bg-brand-amber/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-brand-amber">
                  03 · TRAZABILIDAD E INCIDENCIAS
                </span>
                <h3 className="mt-3 font-display text-[20px] font-bold leading-snug text-white">
                  Control total entre EE. UU. y Nicaragua.
                </h3>
                <p className="mt-1.5 font-sans text-[14px] leading-relaxed text-dark-slate-text">
                  Ruta MIAMI → MANAGUA en vivo aislando incidencias sin retrasar el
                  lote.
                </p>
                <div className="mt-4 space-y-2 rounded-lg border border-white/10 bg-navy-glass/70 p-3">
                  <div className="flex items-center justify-between font-mono text-[12px]">
                    <span className="text-white">
                      {FEATURED_INCIDENT.code} · {FEATURED_INCIDENT.title}
                    </span>
                    <span className="text-dark-slate-text">
                      {FEATURED_INCIDENT.trackingCode}
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-mint-surface px-2.5 py-1 text-[11.5px] font-semibold text-emerald-ink">
                    <CheckCircle2 className="h-3.5 w-3.5 text-mint-ink" aria-hidden="true" />
                    Aislada y resuelta · Sin retrasar el lote
                  </div>
                </div>
              </article>

              {/* Tarjeta 4: Bot WhatsApp */}
              <article className="rounded-xl border border-white/10 bg-brand-navy p-5 text-white shadow-dark-card">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-orange px-2.5 py-1 font-mono text-[11px] font-semibold text-white">
                  04 · AUTOMATIZACIÓN WHATSAPP 24/7
                </span>
                <h3 className="mt-3 font-display text-[20px] font-bold leading-snug text-white">
                  Tus clientes informados sin saturar tu chat.
                </h3>
                <div className="mt-3 space-y-2 rounded-lg border border-white/10 bg-[#0B141A] p-3 text-[12px]">
                  <p className="ml-auto max-w-[85%] rounded-lg bg-[#005C4B] px-2.5 py-1.5 text-white">
                    Hola, ¿ya llegó mi paquete de Amazon?
                  </p>
                  <p className="mr-auto max-w-[92%] rounded-lg bg-[#1F2C34] px-2.5 py-1.5 text-white">
                    ¡Hola Carlos! Tu paquete{" "}
                    <strong className="font-mono text-brand-amber">
                      #{FEATURED_PKG.trackingCode}
                    </strong>{" "}
                    ({FEATURED_PKG.weightLbs} lb) ya está listo en Sucursal Managua.
                    Total: <strong>${FEATURED_PKG.amountUsd.toFixed(2)}</strong>.
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <StatusBadge
                      status="ready_pickup"
                      label="Listo para entrega"
                      size="sm"
                    />
                    <Link
                      href={`/track/${FEATURED_PKG.trackingCode}`}
                      className="font-sans text-[12px] font-semibold text-brand-cyan underline-offset-4 hover:underline"
                    >
                      Ver rastreo en tu Portal →
                    </Link>
                  </div>
                </div>
                <div className="mt-4">
                  <SmoothAnchorLink
                    href="/#demo"
                    className={buttonVariants({
                      variant: "primary",
                      size: "sm",
                      className: "w-full",
                    })}
                  >
                    Probar Demo Interactiva →
                  </SmoothAnchorLink>
                </div>
              </article>
            </div>
          </div>
        </div>
      )}

      {/* Initial SSR / pre-hydration placeholder (0 network requests for frames) */}
      {effectiveMode === "pending" && (
        <div
          aria-hidden="true"
          className="mx-auto flex min-h-[calc(100svh-64px)] w-full items-center justify-center bg-[#EEF3F9]"
        >
          <div className="aspect-video w-full max-w-[min(100%,1440px,calc((100svh-88px)*16/9))] max-h-[calc(100svh-88px)] bg-[#EEF3F9]" />
        </div>
      )}
    </section>
  );
}
