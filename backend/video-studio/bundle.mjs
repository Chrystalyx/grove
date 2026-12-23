import path from "path";
import { fileURLToPath } from "url";
import { bundle } from "@remotion/bundler";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const entryPoint = path.join(__dirname, "src", "index.ts");
const outDir = path.join(__dirname, "dist-bundle");

async function main() {
  console.log("[VideoStudio] Bundling Remotion project...");
  const start = Date.now();
  await bundle({
    entryPoint,
    outDir,
    webpackOverride: (config) => config,
  });
  console.log(`[VideoStudio] Bundle ready at ${outDir} (${((Date.now() - start) / 1000).toFixed(1)}s)`);
}

main().catch((err) => {
  console.error("[VideoStudio] Bundle failed:", err);
  process.exit(1);
});
