const fs = require("fs");
const path = require("path");
const archiverPkg = require("archiver");
const contentPipeline = require("./contentPipelineService");

function createZipArchive(options = { zlib: { level: 5 } }) {
  if (typeof archiverPkg === "function") return archiverPkg("zip", options);
  if (typeof archiverPkg?.ZipArchive === "function") return new archiverPkg.ZipArchive(options);
  if (typeof archiverPkg?.default === "function") return archiverPkg.default("zip", options);
  throw new Error("Unsupported archiver export format");
}

const AI_MEDIA_ROOT = path.resolve(__dirname, "..", "..", "uploads", "ai-media");

const MEDIA_CATEGORIES = {
  videos: {
    id: "videos",
    label: "Video (Ixia)",
    dir: path.join(AI_MEDIA_ROOT, "videos"),
  },
  canva: {
    id: "canva",
    label: "Output Canva (Sena)",
    dir: path.join(AI_MEDIA_ROOT, "canva"),
  },
  unsplash: {
    id: "unsplash",
    label: "Assets Unsplash",
    dir: path.join(AI_MEDIA_ROOT, "unsplash"),
  },
};

function scanCategoryDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    return { count: 0, totalBytes: 0, totalMb: 0, files: [] };
  }
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  let totalBytes = 0;
  const files = [];
  for (const entry of entries) {
    if (!entry.isFile() || entry.name.startsWith(".")) continue;
    const fullPath = path.join(dirPath, entry.name);
    try {
      const stat = fs.statSync(fullPath);
      totalBytes += stat.size;
      files.push({
        name: entry.name,
        fullPath,
        bytes: stat.size,
        mtime: stat.mtime.toISOString(),
      });
    } catch {
      // ignore unreadable file
    }
  }
  return {
    count: files.length,
    totalBytes,
    totalMb: Number((totalBytes / (1024 * 1024)).toFixed(2)),
    files,
  };
}

/**
 * Return storage summary (file count & MB) for each categorized ai-media folder.
 */
function getMediaStorageSummary() {
  const categories = {};
  let totalFiles = 0;
  let totalBytes = 0;

  for (const [key, meta] of Object.entries(MEDIA_CATEGORIES)) {
    const info = scanCategoryDir(meta.dir);
    categories[key] = {
      id: meta.id,
      label: meta.label,
      count: info.count,
      totalBytes: info.totalBytes,
      totalMb: info.totalMb,
    };
    totalFiles += info.count;
    totalBytes += info.totalBytes;
  }

  return {
    totalFiles,
    totalBytes,
    totalMb: Number((totalBytes / (1024 * 1024)).toFixed(2)),
    categories,
  };
}

/**
 * Stream a categorized ZIP backup directly to Express `res` (VPS-safe low memory).
 * category: "all" | "videos" | "canva" | "unsplash"
 */
async function streamBackupZip(res, category = "all") {
  const normalized = ["all", "videos", "canva", "unsplash"].includes(
    String(category || "all").toLowerCase()
  )
    ? String(category || "all").toLowerCase()
    : "all";

  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `grove-content-backup-${normalized}-${dateStamp}.zip`;

  res.setHeader("Content-Type", "application/zip");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

  const archive = createZipArchive({ zlib: { level: 5 } });

  return new Promise(async (resolve, reject) => {
    archive.on("error", (err) => {
      reject(err);
    });
    res.on("close", resolve);
    res.on("finish", resolve);

    archive.pipe(res);

    const targets =
      normalized === "all" ? ["videos", "canva", "unsplash"] : [normalized];

    for (const key of targets) {
      const meta = MEDIA_CATEGORIES[key];
      if (!meta) continue;
      const info = scanCategoryDir(meta.dir);
      for (const file of info.files) {
        archive.file(file.fullPath, { name: `${key}/${file.name}` });
      }
    }

    // Include Content Hub metadata JSON backup
    try {
      const items = await contentPipeline.listContentItems({ limit: 100 });
      const manifest = {
        exportedAt: new Date().toISOString(),
        category: normalized,
        storageSummary: getMediaStorageSummary(),
        contentItemsCount: items.length,
        contentItems: items,
      };
      archive.append(JSON.stringify(manifest, null, 2), {
        name: "content-items.json",
      });
    } catch (err) {
      archive.append(
        JSON.stringify({ exportedAt: new Date().toISOString(), error: err.message }, null, 2),
        { name: "content-items.json" }
      );
    }

    await archive.finalize();
  });
}

module.exports = {
  AI_MEDIA_ROOT,
  MEDIA_CATEGORIES,
  getMediaStorageSummary,
  streamBackupZip,
};
