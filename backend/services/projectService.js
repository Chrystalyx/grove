const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const sharp = require("sharp");
const { Op } = require("sequelize");
const { Project } = require("../models");
const {
  ensureProjectTranslationsColumn,
  syncProjectTranslations,
  translateProjectFields,
  pickProjectTranslatable,
  TRANSLATABLE_KEYS,
} = require("./ai/projectTranslationService");

const PROJECT_UPLOADS_DIR = path.join(__dirname, "..", "uploads", "projects");

/**
 * Saves base64 data-URI images to /uploads/projects/ so MySQL stores short URLs
 * instead of multi-megabyte base64 blobs.
 */
async function persistImageValue(value, prefix = "project") {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  const match = /^data:image\/([a-z0-9+.-]+);base64,(.+)$/i.exec(trimmed);
  if (!match) return value;

  if (!fs.existsSync(PROJECT_UPLOADS_DIR)) {
    fs.mkdirSync(PROJECT_UPLOADS_DIR, { recursive: true });
  }

  const rawExt = match[1].toLowerCase().split("+")[0];
  const buffer = Buffer.from(match[2], "base64");
  const safePrefix = slugify(prefix) || "project";
  const uniqueId = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;

  if (rawExt === "svg") {
    const filename = `${safePrefix}-${uniqueId}.svg`;
    await fs.promises.writeFile(path.join(PROJECT_UPLOADS_DIR, filename), buffer);
    return `/uploads/projects/${filename}`;
  }

  const filename = `${safePrefix}-${uniqueId}.webp`;
  const output = await sharp(buffer)
    .rotate()
    .webp({ quality: 88 })
    .toBuffer();
  await fs.promises.writeFile(path.join(PROJECT_UPLOADS_DIR, filename), output);
  return `/uploads/projects/${filename}`;
}

async function normalizeProjectMedia(payload, slugHint) {
  const next = { ...payload };
  const urlCache = new Map();

  const resolveMedia = async (val) => {
    if (typeof val !== "string" || !val.startsWith("data:image/")) return val;
    if (urlCache.has(val)) return urlCache.get(val);
    const savedUrl = await persistImageValue(val, slugHint);
    urlCache.set(val, savedUrl);
    return savedUrl;
  };

  if (Object.prototype.hasOwnProperty.call(next, "coverImage") && next.coverImage) {
    next.coverImage = await resolveMedia(next.coverImage);
  }
  if (Array.isArray(next.galleryImages)) {
    next.galleryImages = await Promise.all(next.galleryImages.map(resolveMedia));
  }
  return next;
}

function slugify(text) {
  return String(text)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const projectService = {
  "read-ProjectsList": async ({
    category = null,
    status = null,
    search = null,
    page = 1,
    limit = 20,
    sort = "order_index",
    order = "ASC",
  } = {}) => {
    await ensureProjectTranslationsColumn();
    const where = {};

    if (category && category !== "All Works" && category !== "All") {
      where.category = { [Op.like]: `%${category}%` };
    }

    if (status) {
      where.status = status;
    }

    if (search && search.trim()) {
      const term = `%${search.trim()}%`;
      where[Op.or] = [
        { title: { [Op.like]: term } },
        { description: { [Op.like]: term } },
        { client: { [Op.like]: term } },
        { category: { [Op.like]: term } },
      ];
    }

    const offset = Math.max(0, (Number(page) - 1) * Number(limit));
    const safeLimit = Math.max(1, Math.min(100, Number(limit)));

    const { count, rows } = await Project.findAndCountAll({
      where,
      order: [
        [sort, order.toUpperCase() === "DESC" ? "DESC" : "ASC"],
        ["created_at", "DESC"],
      ],
      offset,
      limit: safeLimit,
    });

    return {
      projects: rows,
      total: count,
      page: Number(page),
      limit: safeLimit,
      totalPages: Math.ceil(count / safeLimit),
    };
  },

  "read-ProjectDetail": async (slugOrId) => {
    await ensureProjectTranslationsColumn();
    if (!slugOrId) {
      const error = new Error("Project slug or ID is required");
      error.statusCode = 400;
      throw error;
    }

    const cleanSlug = slugify(slugOrId);
    const project = await Project.findOne({
      where: {
        [Op.or]: [
          { id: slugOrId },
          { slug: slugOrId },
          { slug: cleanSlug },
          { title: slugOrId },
        ],
      },
    });

    if (!project) {
      const error = new Error(`Project '${slugOrId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    return project;
  },

  "create-Project": async (payload) => {
    const {
      title,
      slug,
      category,
      description = null,
      industry = null,
      duration = null,
      services = null,
      client = null,
      coverImage = null,
      galleryImages = [],
      challenge = null,
      solution = null,
      process = [],
      features = [],
      tags = [],
      orderIndex = 0,
      status = "published",
    } = payload;

    if (!title || !title.trim()) {
      const error = new Error("Project title is required");
      error.statusCode = 400;
      throw error;
    }

    if (!category || !category.trim()) {
      const error = new Error("Project category is required");
      error.statusCode = 400;
      throw error;
    }

    let finalSlug = slug && slug.trim() ? slugify(slug) : slugify(title);
    if (!finalSlug) {
      finalSlug = `project-${Date.now()}`;
    }

    // Check slug collision (including soft-deleted rows)
    let existing = await Project.findOne({ where: { slug: finalSlug }, paranoid: false });
    while (existing) {
      finalSlug = `${finalSlug}-${Math.floor(1000 + Math.random() * 9000)}`;
      existing = await Project.findOne({ where: { slug: finalSlug }, paranoid: false });
    }

    const normalized = await normalizeProjectMedia(
      { coverImage, galleryImages },
      finalSlug
    );

    return await Project.create({
      title: title.trim(),
      slug: finalSlug,
      category: category.trim(),
      description,
      industry,
      duration,
      services,
      client,
      coverImage: normalized.coverImage,
      galleryImages: Array.isArray(normalized.galleryImages) ? normalized.galleryImages : [],
      challenge,
      solution,
      process: Array.isArray(process) ? process : [],
      features: Array.isArray(features) ? features : [],
      tags: Array.isArray(tags) ? tags : [],
      orderIndex: Number(orderIndex) || 0,
      status: status === "draft" ? "draft" : "published",
    });
  },

  "update-Project": async (id, payload) => {
    await ensureProjectTranslationsColumn();
    const project = await Project.findByPk(id);
    if (!project) {
      const error = new Error(`Project with ID '${id}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const editLang = payload.editLang === "en" ? "en" : "id";
    const updateData = { ...payload };
    delete updateData.editLang;

    const explicitSlugChanged =
      updateData.slug && updateData.slug.trim() && slugify(updateData.slug) !== project.slug;
    const titleChanged =
      updateData.title !== undefined &&
      String(updateData.title || "").trim() &&
      String(updateData.title).trim() !== project.title;

    if (explicitSlugChanged) {
      const slugCandidate = slugify(updateData.slug);
      const collision = await Project.findOne({
        where: { slug: slugCandidate, id: { [Op.ne]: id } },
        paranoid: false,
      });
      if (collision) {
        const error = new Error(`Project slug '${slugCandidate}' is already in use`);
        error.statusCode = 409;
        throw error;
      }
      updateData.slug = slugCandidate;
    } else if (titleChanged) {
      let baseSlug = slugify(updateData.title) || `project-${Date.now()}`;
      let candidate = baseSlug;
      let suffix = 2;
      while (
        await Project.findOne({
          where: { slug: candidate, id: { [Op.ne]: id } },
          paranoid: false,
        })
      ) {
        candidate = `${baseSlug}-${suffix++}`;
      }
      updateData.slug = candidate;
    }

    const hasTranslatableChange = [
      "description",
      "industry",
      "duration",
      "services",
      "challenge",
      "solution",
      "process",
      "features",
      "tags",
    ].some((k) => updateData[k] !== undefined);

    if (hasTranslatableChange) {
      const { translations } = await syncProjectTranslations({
        editLang,
        baseProject: project,
        changedFields: updateData,
      });
      updateData.translations = translations;
      // Primary DB columns reflect Indonesian version when edited in ID; title is NEVER translated
      if (editLang === "id") {
        for (const [k, v] of Object.entries(translations.id || {})) {
          if (k !== "title") updateData[k] = v;
        }
      } else {
        for (const k of [
          "description",
          "industry",
          "duration",
          "services",
          "challenge",
          "solution",
          "process",
          "features",
          "tags",
        ]) {
          if (project[k] !== undefined) updateData[k] = project[k];
        }
      }
    }

    const normalizedPayload = await normalizeProjectMedia(
      updateData,
      updateData.slug || project.slug || project.title
    );

    await project.update(normalizedPayload);
    return project;
  },

  "translate-Project": async (id, { targetLang = "en", force = false } = {}) => {
    await ensureProjectTranslationsColumn();
    const project = await Project.findByPk(id);
    if (!project) {
      const error = new Error(`Project with ID '${id}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const toLang = targetLang === "id" ? "id" : "en";
    const fromLang = toLang === "en" ? "id" : "en";
    const existing =
      project.translations && typeof project.translations === "object"
        ? project.translations
        : {};
    const targetBlock = pickProjectTranslatable(existing[toLang] || {});
    const hasExistingTarget = TRANSLATABLE_KEYS.some((k) => {
      const v = targetBlock[k];
      return Array.isArray(v) ? v.length > 0 : Boolean(typeof v === "string" && v.trim());
    });

    if (hasExistingTarget && !force) {
      return { project, translated: false, cached: true };
    }

    const sourceBlock = pickProjectTranslatable({
      ...project.toJSON(),
      ...(existing[fromLang] || {}),
    });
    const translatedFields = await translateProjectFields(sourceBlock, fromLang, toLang);
    if (!translatedFields) {
      return {
        project,
        translated: false,
        skippedReason: "Auto-translate service (9Router) is currently unavailable.",
      };
    }

    const nextTranslations = {
      ...existing,
      [fromLang]: sourceBlock,
      [toLang]: { ...targetBlock, ...translatedFields },
    };

    const updates = { translations: nextTranslations };
    if (toLang === "id") {
      for (const [k, v] of Object.entries(translatedFields)) {
        if (k !== "title" && v !== undefined) updates[k] = v;
      }
    }

    await project.update(updates);
    return { project, translated: true, cached: false };
  },

  "delete-Project": async (id, { force = false } = {}) => {
    const project = await Project.findByPk(id, { paranoid: false });
    if (!project) {
      const error = new Error(`Project with ID '${id}' not found`);
      error.statusCode = 404;
      throw error;
    }

    await project.destroy({ force: Boolean(force) });
    return { success: true, message: "Project deleted successfully" };
  },
};

module.exports = projectService;
