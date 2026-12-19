import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "_assets", "raw-videos");
const OUT_DIR = path.join(ROOT, "public", "scrollytelling");
const FRAMES_DIR = path.join(OUT_DIR, "frames");
const MASTER_VIDEO = path.join(RAW_DIR, "master_entrekia.mp4");
const CONCAT_LIST = path.join(RAW_DIR, "concat_list.txt");
const MOBILE_PREVIEW = path.join(OUT_DIR, "mobile-preview.mp4");
const MOBILE_POSTER = path.join(OUT_DIR, "mobile-poster.webp");
const MANIFEST_PATH = path.join(OUT_DIR, "manifest.json");

const MAX_FRAMES_BYTES = 4.5 * 1024 * 1024; // 4.5 MB strict budget
const MAX_MOBILE_BYTES = 1 * 1024 * 1024; // 1.0 MB strict budget
const QUALITY_LADDER = [78, 70, 65];
const TARGET_FPS = 10;

const CLIPS = [
  { name: "01_escaneo.mp4", trimmedName: "01_escaneo.trimmed.mp4", duration: 2.6 },
  { name: "02_manifiesto_ruta.mp4", trimmedName: "02_manifiesto_ruta.trimmed.mp4", duration: 3.6 },
  { name: "03_ruta_telefono.mp4", trimmedName: "03_ruta_telefono.trimmed.mp4", duration: 3.7 },
];

function resolveBinary(binName) {
  const candidates = [binName];
  if (process.platform === "win32") {
    const localAppData = process.env.LOCALAPPDATA;
    if (localAppData) {
      candidates.push(path.join(localAppData, "Microsoft", "WinGet", "Links", `${binName}.exe`));
      const pkgRoot = path.join(localAppData, "Microsoft", "WinGet", "Packages");
      if (fs.existsSync(pkgRoot)) {
        for (const pkg of fs.readdirSync(pkgRoot)) {
          if (!pkg.toLowerCase().includes("ffmpeg")) continue;
          const pkgDir = path.join(pkgRoot, pkg);
          if (!fs.statSync(pkgDir).isDirectory()) continue;
          candidates.push(path.join(pkgDir, "bin", `${binName}.exe`));
          for (const sub of fs.readdirSync(pkgDir)) {
            const subBin = path.join(pkgDir, sub, "bin", `${binName}.exe`);
            if (fs.existsSync(subBin)) candidates.push(subBin);
          }
        }
      }
    }
  }
  for (const candidate of candidates) {
    try {
      execFileSync(candidate, ["-version"], { stdio: "ignore" });
      return candidate;
    } catch {
      // Try next candidate
    }
  }
  throw new Error(
    `No se encontró "${binName}" en PATH. Instálalo con: winget install -e --id Gyan.FFmpeg`
  );
}

const FFMPEG = resolveBinary("ffmpeg");
const FFPROBE = resolveBinary("ffprobe");

function run(bin, args) {
  return execFileSync(bin, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

function probeVideo(filePath) {
  const raw = run(FFPROBE, [
    "-v",
    "error",
    "-select_streams",
    "v:0",
    "-show_entries",
    "stream=codec_name,width,height,r_frame_rate,avg_frame_rate,pix_fmt",
    "-show_entries",
    "format=duration,size",
    "-of",
    "json",
    filePath,
  ]);
  const parsed = JSON.parse(raw);
  const stream = parsed.streams?.[0] ?? {};
  const format = parsed.format ?? {};
  return {
    codec: stream.codec_name ?? "unknown",
    width: Number(stream.width ?? 0),
    height: Number(stream.height ?? 0),
    fps: stream.r_frame_rate ?? "unknown",
    pixFmt: stream.pix_fmt ?? "unknown",
    duration: Number(format.duration ?? 0),
    sizeBytes: Number(format.size ?? 0),
  };
}

function toPosixPath(p) {
  return path.resolve(p).replace(/\\/g, "/");
}

function formatMB(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatKB(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function cleanFramesDir() {
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
  for (const entry of fs.readdirSync(FRAMES_DIR)) {
    if (entry.endsWith(".webp")) {
      fs.unlinkSync(path.join(FRAMES_DIR, entry));
    }
  }
}

function measureFramesDir() {
  const files = fs
    .readdirSync(FRAMES_DIR)
    .filter((f) => /^frame_\d+\.webp$/.test(f))
    .sort();
  let totalBytes = 0;
  for (const f of files) {
    totalBytes += fs.statSync(path.join(FRAMES_DIR, f)).size;
  }
  return { count: files.length, totalBytes };
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(FRAMES_DIR, { recursive: true });

  console.log("=== ENTREKIA Scrollytelling FFmpeg Pipeline ===");
  console.log(`FFmpeg:  ${FFMPEG}`);
  console.log(`FFprobe: ${FFPROBE}\n`);

  // 1. Inspect source videos & trim with CFR unified re-encode
  const trimmedMeta = [];
  const concatLines = [];

  const unifiedFilter =
    "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=24,format=yuv420p";

  for (const clip of CLIPS) {
    const srcPath = path.join(RAW_DIR, clip.name);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Falta video fuente requerido: ${srcPath}`);
    }
    const srcInfo = probeVideo(srcPath);
    console.log(
      `[Fuente] ${clip.name}: ${srcInfo.width}x${srcInfo.height} | ${srcInfo.codec} | ${srcInfo.fps} fps | ${srcInfo.duration.toFixed(3)}s | ${formatMB(srcInfo.sizeBytes)}`
    );

    const trimmedPath = path.join(RAW_DIR, clip.trimmedName);
    run(FFMPEG, [
      "-y",
      "-i",
      srcPath,
      "-t",
      String(clip.duration),
      "-vf",
      unifiedFilter,
      "-fps_mode",
      "cfr",
      "-c:v",
      "libx264",
      "-crf",
      "16",
      "-preset",
      "medium",
      "-an",
      "-movflags",
      "+faststart",
      trimmedPath,
    ]);

    const trimmedInfo = probeVideo(trimmedPath);
    console.log(
      `[Recorte] ${clip.trimmedName}: ${trimmedInfo.width}x${trimmedInfo.height} | ${trimmedInfo.fps} fps | ${trimmedInfo.duration.toFixed(3)}s`
    );
    trimmedMeta.push(trimmedInfo);
    concatLines.push(`file '${toPosixPath(trimmedPath)}'`);
  }

  // 2. Write UTF-8 (no BOM) concat list with POSIX paths & concatenate
  const concatContent = concatLines.join("\n") + "\n";
  fs.writeFileSync(CONCAT_LIST, concatContent, { encoding: "utf8" });

  run(FFMPEG, [
    "-y",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    CONCAT_LIST,
    "-c",
    "copy",
    "-movflags",
    "+faststart",
    MASTER_VIDEO,
  ]);

  const masterInfo = probeVideo(MASTER_VIDEO);
  console.log(
    `\n[Master] master_entrekia.mp4: ${masterInfo.width}x${masterInfo.height} | ${masterInfo.duration.toFixed(3)}s | ${formatMB(masterInfo.sizeBytes)}`
  );

  // 3 & 4. Extract WebP frames with strict <= 4.5 MB weight budget
  let selectedQuality = QUALITY_LADDER[0];
  let framesStats = { count: 0, totalBytes: 0 };

  for (const q of QUALITY_LADDER) {
    cleanFramesDir();
    run(FFMPEG, [
      "-y",
      "-i",
      MASTER_VIDEO,
      "-vf",
      `fps=${TARGET_FPS},scale=1280:-1:flags=lanczos`,
      "-c:v",
      "libwebp",
      "-lossless",
      "0",
      "-compression_level",
      "6",
      "-q:v",
      String(q),
      path.join(FRAMES_DIR, "frame_%03d.webp"),
    ]);

    framesStats = measureFramesDir();
    selectedQuality = q;
    console.log(
      `[Frames WebP -q:v ${q}] ${framesStats.count} frames | Peso total: ${formatMB(framesStats.totalBytes)} (${framesStats.totalBytes.toLocaleString("en-US")} bytes)`
    );

    if (framesStats.totalBytes <= MAX_FRAMES_BYTES) {
      break;
    }
    console.log(`  ↳ Supera 4.50 MB, reintentando con menor calidad...`);
  }

  if (framesStats.totalBytes > MAX_FRAMES_BYTES) {
    console.warn(
      `ADVERTENCIA: Los frames aún pesan ${formatMB(framesStats.totalBytes)} (> 4.50 MB) incluso con -q:v ${selectedQuality}.`
    );
  }

  // 5. Mobile lightweight fallback (< 1 MB) + instant poster
  const mobileCrfLadder = [28, 30, 32];
  let mobileSize = 0;
  let mobileCrfUsed = 28;

  for (const crf of mobileCrfLadder) {
    run(FFMPEG, [
      "-y",
      "-i",
      MASTER_VIDEO,
      "-vf",
      "scale=720:-2",
      "-c:v",
      "libx264",
      "-crf",
      String(crf),
      "-preset",
      "slow",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      "-an",
      MOBILE_PREVIEW,
    ]);
    mobileSize = fs.statSync(MOBILE_PREVIEW).size;
    mobileCrfUsed = crf;
    console.log(
      `[Mobile MP4 -crf ${crf}] mobile-preview.mp4: ${formatKB(mobileSize)} (${formatMB(mobileSize)})`
    );
    if (mobileSize < MAX_MOBILE_BYTES) {
      break;
    }
    console.log("  ↳ Supera 1.00 MB, subiendo CRF automáticamente...");
  }

  run(FFMPEG, [
    "-y",
    "-i",
    MASTER_VIDEO,
    "-vframes",
    "1",
    "-vf",
    "scale=720:-1:flags=lanczos",
    "-c:v",
    "libwebp",
    "-lossless",
    "0",
    "-compression_level",
    "6",
    "-q:v",
    "75",
    MOBILE_POSTER,
  ]);
  const posterSize = fs.statSync(MOBILE_POSTER).size;
  console.log(`[Mobile Poster] mobile-poster.webp: ${formatKB(posterSize)} (${posterSize} bytes)`);

  // 6. Dynamic manifest.json computed from real ffprobe durations and exact frame count
  const d1 = trimmedMeta[0].duration;
  const d2 = trimmedMeta[1].duration;
  const totalDuration = masterInfo.duration > 0 ? masterInfo.duration : d1 + d2 + trimmedMeta[2].duration;

  const scene1End = Number((d1 / totalDuration).toFixed(4));
  const scene2End = Number(((d1 + d2) / totalDuration).toFixed(4));

  const manifest = {
    totalFrames: framesStats.count,
    width: masterInfo.width || 1280,
    height: masterInfo.height || 720,
    fps: TARGET_FPS,
    durationSeconds: Number(totalDuration.toFixed(2)),
    clipBoundaries: {
      scene1End,
      scene2End,
      scene3End: 1.0,
    },
  };

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n", { encoding: "utf8" });
  console.log("\n[Manifest] public/scrollytelling/manifest.json:");
  console.log(JSON.stringify(manifest, null, 2));
  console.log(
    `\nListo: ${framesStats.count} frames (-q:v ${selectedQuality}, ${formatMB(framesStats.totalBytes)}), mobile-preview.mp4 (-crf ${mobileCrfUsed}, ${formatKB(mobileSize)}), mobile-poster.webp (${formatKB(posterSize)}).`
  );
}

main();
