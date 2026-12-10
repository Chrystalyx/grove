const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");

const BACKEND_SKILLS_DIR = path.resolve(__dirname, "../../skills");
const WORKSPACE_SKILLS_DIR = path.resolve(__dirname, "../../../.agents/skills");
const MANIFEST_PATH = path.join(BACKEND_SKILLS_DIR, "manifest.json");
const MAX_DIGEST_CHARS = 1900;
const MAX_TOTAL_PROMPT_CHARS = 6500;
const PACKAGE_SLUG_RE = /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+@[a-zA-Z0-9_.-]+$/;

let cachedCatalog = null;

function readManifest() {
  try {
    if (!fs.existsSync(MANIFEST_PATH)) return {};
    const raw = fs.readFileSync(MANIFEST_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (err) {
    console.warn("[SkillRegistry] Failed to read manifest.json:", err.message);
    return {};
  }
}

function writeManifest(manifest) {
  try {
    fs.mkdirSync(BACKEND_SKILLS_DIR, { recursive: true });
    fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  } catch (err) {
    console.warn("[SkillRegistry] Failed to write manifest.json:", err.message);
  }
}

function unquoteYaml(value) {
  const trimmed = String(value || "").trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function parseSkillMarkdown(rawText, fallbackId) {
  const normalized = String(rawText || "").replace(/\r\n/g, "\n");
  const meta = {
    name: fallbackId,
    description: "",
    version: null,
  };
  let body = normalized.trim();

  if (normalized.startsWith("---\n")) {
    const endIdx = normalized.indexOf("\n---", 4);
    if (endIdx !== -1) {
      const fmBlock = normalized.slice(4, endIdx);
      body = normalized.slice(endIdx + 4).replace(/^\n+/, "").trim();

      const lines = fmBlock.split("\n");
      let currentKey = null;
      let multilineBuf = [];

      const flushMultiline = () => {
        if (!currentKey) return;
        const joined = multilineBuf.join(" ").replace(/\s+/g, " ").trim();
        if (joined) meta[currentKey] = joined;
        currentKey = null;
        multilineBuf = [];
      };

      for (const line of lines) {
        if (currentKey && (/^\s+/.test(line) || line.trim() === "")) {
          if (line.trim()) multilineBuf.push(line.trim());
          continue;
        }
        flushMultiline();

        const match = /^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/.exec(line);
        if (!match) continue;
        const key = match[1].toLowerCase();
        const val = match[2].trim();

        if (val === ">" || val === "|" || val === ">-" || val === "|-") {
          if (key === "description" || key === "name") {
            currentKey = key;
            multilineBuf = [];
          }
          continue;
        }

        if (key === "name" && val) meta.name = unquoteYaml(val);
        if (key === "description" && val) meta.description = unquoteYaml(val);
        if (key === "version" && val) meta.version = unquoteYaml(val);
      }
      flushMultiline();
    }
  }

  if (!meta.description) {
    const firstParagraph = body
      .split("\n")
      .map((l) => l.trim())
      .find((l) => l && !l.startsWith("#") && !l.startsWith("```"));
    if (firstParagraph) {
      meta.description = firstParagraph.slice(0, 220);
    }
  }

  return { meta, body };
}

function buildPlaybookDigest(markdownBody, maxChars = MAX_DIGEST_CHARS) {
  const cleaned = String(markdownBody || "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (cleaned.length <= maxChars) return cleaned;

  const slice = cleaned.slice(0, maxChars);
  const lastBreak = Math.max(slice.lastIndexOf("\n\n"), slice.lastIndexOf("\n"));
  const cut = lastBreak > maxChars * 0.65 ? slice.slice(0, lastBreak) : slice;
  return `${cut.trim()}\n... (ringkasan skill terpotong untuk efisiensi token)`;
}

function titleFromSlug(slug) {
  return String(slug || "")
    .split(/[-_]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function scanSkillDirectory(dirPath, sourceTag, manifest, map) {
  if (!fs.existsSync(dirPath)) return;
  let entries = [];
  try {
    entries = fs.readdirSync(dirPath, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const skillId = entry.name.trim();
    if (!skillId || skillId.startsWith(".")) continue;
    if (map.has(skillId)) continue;

    const skillFile = path.join(dirPath, skillId, "SKILL.md");
    if (!fs.existsSync(skillFile)) continue;

    try {
      const rawFile = fs.readFileSync(skillFile, "utf8");
      const { meta, body } = parseSkillMarkdown(rawFile, skillId);
      const m = manifest[skillId] || {};
      const packageSlug = m.packageSlug || null;
      const skillsShUrl =
        m.skillsShUrl ||
        (packageSlug
          ? `https://skills.sh/${packageSlug.replace("@", "/")}`
          : null);

      map.set(skillId, {
        id: skillId,
        name: m.displayName || meta.name || titleFromSlug(skillId),
        description: meta.description || m.summary || "Modular agent skill playbook.",
        version: meta.version || null,
        category: m.category || (sourceTag === "workspace" ? "Workspace" : "General"),
        packageSlug,
        skillsShUrl,
        recommendedRoles: Array.isArray(m.recommendedRoles) ? m.recommendedRoles : [],
        source: sourceTag,
        relativePath:
          sourceTag === "bundled"
            ? `backend/skills/${skillId}/SKILL.md`
            : `.agents/skills/${skillId}/SKILL.md`,
        digest: buildPlaybookDigest(body),
        rawContent: body,
        charCount: body.length,
      });
    } catch (err) {
      console.warn(`[SkillRegistry] Failed to parse ${skillFile}:`, err.message);
    }
  }
}

function loadSkillCatalog(forceRefresh = false) {
  if (cachedCatalog && !forceRefresh) return cachedCatalog;
  const manifest = readManifest();
  const map = new Map();

  // Priority 1: tracked backend/skills (bundled for team portability)
  scanSkillDirectory(BACKEND_SKILLS_DIR, "bundled", manifest, map);
  // Priority 2: local workspace .agents/skills (installed via npx skills add)
  scanSkillDirectory(WORKSPACE_SKILLS_DIR, "workspace", manifest, map);

  cachedCatalog = map;
  return cachedCatalog;
}

function reloadSkillCatalog() {
  return loadSkillCatalog(true);
}

function listInstalledSkills({ refresh = false } = {}) {
  const catalog = loadSkillCatalog(refresh);
  return Array.from(catalog.values())
    .map(({ rawContent: _raw, digest: _digest, ...summary }) => summary)
    .sort((a, b) => {
      if (a.category !== b.category) return a.category.localeCompare(b.category);
      return a.name.localeCompare(b.name);
    });
}

function getSkillDetail(skillId) {
  if (!skillId) return null;
  const catalog = loadSkillCatalog(false);
  return catalog.get(String(skillId).trim()) || null;
}

function validateSkillIds(ids) {
  if (!Array.isArray(ids)) return [];
  const catalog = loadSkillCatalog(false);
  const seen = new Set();
  const valid = [];
  for (const raw of ids) {
    const id = String(raw || "").trim();
    if (!id || seen.has(id) || !catalog.has(id)) continue;
    seen.add(id);
    valid.push(id);
    if (valid.length >= 10) break;
  }
  return valid;
}

function buildSkillsPromptSection(skillIds = []) {
  if (!Array.isArray(skillIds) || skillIds.length === 0) return "";
  const catalog = loadSkillCatalog(false);
  const blocks = [];
  let usedChars = 0;

  for (const rawId of skillIds) {
    const skill = catalog.get(String(rawId || "").trim());
    if (!skill) continue;

    const header = `### Skill: ${skill.name} (${skill.id})${
      skill.packageSlug ? ` [${skill.packageSlug}]` : ""
    }`;
    const remaining = MAX_TOTAL_PROMPT_CHARS - usedChars;
    if (remaining < 350) break;

    const snippet =
      skill.digest.length > remaining - header.length - 20
        ? buildPlaybookDigest(skill.digest, Math.max(250, remaining - header.length - 40))
        : skill.digest;

    const section = `${header}\n${snippet}`;
    blocks.push(section);
    usedChars += section.length;
  }

  if (blocks.length === 0) return "";
  return [
    "=== INSTALLED AGENT SKILLS (skills.sh) ===",
    "Ikuti metodologi, standar kualitas, dan struktur kerja dari skill terpasang berikut saat mengerjakan tugas:",
    ...blocks,
    "=== END INSTALLED AGENT SKILLS ===",
  ].join("\n\n");
}

function copyDirRecursive(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function installSkillFromSkillsSh(packageSlug) {
  const slug = String(packageSlug || "").trim();
  if (!PACKAGE_SLUG_RE.test(slug)) {
    const err = new Error(
      "Format paket skills.sh tidak valid. Gunakan format owner/repo@skill (contoh: coreyhaines31/marketingskills@seo-audit)."
    );
    err.status = 400;
    return Promise.reject(err);
  }

  const skillName = slug.split("@")[1];
  const workspaceRoot = path.resolve(__dirname, "../../..");

  return new Promise((resolve, reject) => {
    execFile(
      process.platform === "win32" ? "npx.cmd" : "npx",
      ["-y", "skills", "add", slug, "-y"],
      {
        cwd: workspaceRoot,
        timeout: 90000,
        maxBuffer: 2 * 1024 * 1024,
      },
      (error, stdout, stderr) => {
        if (error) {
          const err = new Error(
            `Gagal menginstal skill "${slug}" dari skills.sh: ${
              (stderr || stdout || error.message).toString().slice(0, 260)
            }`
          );
          err.status = 502;
          return reject(err);
        }

        // Sync installed folder into backend/skills so it is immediately tracked/portable
        const installedInWorkspace = path.join(WORKSPACE_SKILLS_DIR, skillName);
        if (fs.existsSync(path.join(installedInWorkspace, "SKILL.md"))) {
          copyDirRecursive(installedInWorkspace, path.join(BACKEND_SKILLS_DIR, skillName));
        }

        const manifest = readManifest();
        manifest[skillName] = {
          ...manifest[skillName],
          packageSlug: slug,
          skillsShUrl: `https://skills.sh/${slug.replace("@", "/")}`,
          category: manifest[skillName]?.category || "Custom (skills.sh)",
          recommendedRoles: manifest[skillName]?.recommendedRoles || [],
        };
        writeManifest(manifest);

        reloadSkillCatalog();
        const detail = getSkillDetail(skillName);
        if (!detail) {
          const err = new Error(
            `Skill "${slug}" selesai dijalankan, namun file SKILL.md untuk "${skillName}" tidak ditemukan di direktori skills.`
          );
          err.status = 404;
          return reject(err);
        }
        return resolve(detail);
      }
    );
  });
}

module.exports = {
  BACKEND_SKILLS_DIR,
  WORKSPACE_SKILLS_DIR,
  listInstalledSkills,
  getSkillDetail,
  validateSkillIds,
  buildSkillsPromptSection,
  reloadSkillCatalog,
  installSkillFromSkillsSh,
};
