const { Op } = require("sequelize");
const { Project } = require("../models");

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
      results = [],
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

    return await Project.create({
      title: title.trim(),
      slug: finalSlug,
      category: category.trim(),
      description,
      industry,
      duration,
      services,
      client,
      coverImage,
      galleryImages: Array.isArray(galleryImages) ? galleryImages : [],
      challenge,
      solution,
      process: Array.isArray(process) ? process : [],
      features: Array.isArray(features) ? features : [],
      results: Array.isArray(results) ? results : [],
      tags: Array.isArray(tags) ? tags : [],
      orderIndex: Number(orderIndex) || 0,
      status: status === "draft" ? "draft" : "published",
    });
  },

  "update-Project": async (id, payload) => {
    const project = await Project.findByPk(id);
    if (!project) {
      const error = new Error(`Project with ID '${id}' not found`);
      error.statusCode = 404;
      throw error;
    }

    if (payload.slug && payload.slug !== project.slug) {
      const slugCandidate = slugify(payload.slug);
      const collision = await Project.findOne({
        where: { slug: slugCandidate, id: { [Op.ne]: id } },
      });
      if (collision) {
        const error = new Error(`Project slug '${slugCandidate}' is already in use`);
        error.statusCode = 409;
        throw error;
      }
      payload.slug = slugCandidate;
    }

    await project.update(payload);
    return project;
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
