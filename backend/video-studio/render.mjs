import fs from "fs";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const entryPoint = path.join(__dirname, "src", "index.ts");
const bundleDir = path.join(__dirname, "dist-bundle");

/**
 * Tiny ephemeral HTTP server to serve the mastered audio file to Remotion Chromium
 * with full HTTP Range support (avoids file:// restrictions on Windows & Linux VPS).
 */
function startAudioServer(audioFilePath) {
  return new Promise((resolve, reject) => {
    if (!audioFilePath || !fs.existsSync(audioFilePath)) {
      return resolve({ url: null, close: () => Promise.resolve() });
    }
    const stat = fs.statSync(audioFilePath);
    const ext = path.extname(audioFilePath).toLowerCase();
    const contentType = ext === ".wav" ? "audio/wav" : "audio/mpeg";

    const server = http.createServer((req, res) => {
      const range = req.headers.range;
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Accept-Ranges", "bytes");
      res.setHeader("Content-Type", contentType);

      if (range) {
        const parts = range.replace(/bytes=/, "").split("-");
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
        res.writeHead(206, {
          "Content-Range": `bytes ${start}-${end}/${stat.size}`,
          "Content-Length": end - start + 1,
        });
        fs.createReadStream(audioFilePath, { start, end }).pipe(res);
      } else {
        res.writeHead(200, { "Content-Length": stat.size });
        fs.createReadStream(audioFilePath).pipe(res);
      }
    });

    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({
        url: `http://127.0.0.1:${addr.port}/master${ext || ".mp3"}`,
        close: () => new Promise((r) => server.close(() => r())),
      });
    });
  });
}

async function ensureBundle() {
  if (fs.existsSync(path.join(bundleDir, "index.html"))) {
    return bundleDir;
  }
  console.log("[VideoStudio] Pre-bundle not found, bundling once...");
  await bundle({
    entryPoint,
    outDir: bundleDir,
  });
  return bundleDir;
}

async function main() {
  const jobJsonPath = process.argv[2];
  const outputPath = process.argv[3];
  if (!jobJsonPath || !outputPath) {
    console.error("Usage: node render.mjs <jobJsonPath> <outputMp4Path>");
    process.exit(1);
  }

  const startMs = Date.now();
  const job = JSON.parse(fs.readFileSync(jobJsonPath, "utf8"));
  const serveUrl = await ensureBundle();

  const audioServer = await startAudioServer(job.localAudioPath || null);
  try {
    const inputProps = {
      ...job.props,
      audioSrc: audioServer.url || undefined,
    };

    const chromiumOptions = {
      disableWebSecurity: false,
      gl: "angle",
    };

    const composition = await selectComposition({
      serveUrl,
      id: job.compositionId || "GroveExplainer",
      inputProps,
      chromiumOptions,
    });

    let lastPct = -1;
    await renderMedia({
      composition,
      serveUrl,
      codec: "h264",
      audioCodec: "aac",
      outputLocation: outputPath,
      inputProps,
      // VPS-safe 2 vCPU / 4 GB RAM configuration: strictly 1 Chromium tab
      concurrency: Number(process.env.IXIA_RENDER_CONCURRENCY || 1),
      crf: Number(process.env.IXIA_VIDEO_CRF || 23),
      pixelFormat: "yuv420p",
      chromiumOptions,
      onProgress: ({ progress }) => {
        const pct = Math.floor(progress * 100);
        if (pct >= lastPct + 10 || pct === 100) {
          lastPct = pct;
          console.log(`[VideoStudio] Progress: ${pct}%`);
        }
      },
    });

    const elapsedSec = ((Date.now() - startMs) / 1000).toFixed(1);
    const memMb = Math.round(process.memoryUsage().rss / (1024 * 1024));
    console.log(
      JSON.stringify({
        ok: true,
        outputPath,
        elapsedSec: Number(elapsedSec),
        peakNodeRssMb: memMb,
        width: composition.width,
        height: composition.height,
        fps: composition.fps,
        durationInFrames: composition.durationInFrames,
      })
    );
  } finally {
    await audioServer.close();
  }
}

main().catch((err) => {
  console.error("[VideoStudio] Render failed:", err);
  process.exit(1);
});
