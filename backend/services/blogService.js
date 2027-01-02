const { Op } = require("sequelize");
const { Blog } = require("../models");
const {
  ensureBlogTranslationsColumn,
  syncBilingualTranslations,
} = require("./ai/blogTranslationService");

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

function calculateReadTime(sections = [], summary = "") {
  let wordCount = summary ? summary.split(/\s+/).length : 0;
  if (Array.isArray(sections)) {
    sections.forEach((sec) => {
      if (sec.text) wordCount += sec.text.split(/\s+/).length;
      if (sec.body) wordCount += sec.body.split(/\s+/).length;
      if (Array.isArray(sec.items)) {
        sec.items.forEach((item) => {
          if (item.text) wordCount += item.text.split(/\s+/).length;
          if (item.title) wordCount += item.title.split(/\s+/).length;
          if (item.body) wordCount += item.body.split(/\s+/).length;
        });
      }
    });
  }
  const minutes = Math.max(1, Math.ceil(wordCount / 180));
  return `${minutes} min read`;
}

const blogService = {
  "read-BlogsList": async ({
    category = null,
    status = null,
    search = null,
    page = 1,
    limit = 20,
    sort = "created_at",
    order = "DESC",
  } = {}) => {
    await ensureBlogTranslationsColumn();
    const where = {};

    if (category && category !== "All Articles" && category !== "All") {
      where.category = { [Op.like]: `%${category}%` };
    }

    if (status) {
      where.status = status;
    }

    if (search && search.trim()) {
      const term = `%${search.trim()}%`;
      where[Op.or] = [
        { title: { [Op.like]: term } },
        { summary: { [Op.like]: term } },
        { authorName: { [Op.like]: term } },
        { category: { [Op.like]: term } },
      ];
    }

    const offset = Math.max(0, (Number(page) - 1) * Number(limit));
    const safeLimit = Math.max(1, Math.min(100, Number(limit)));

    const { count, rows } = await Blog.findAndCountAll({
      where,
      order: [[sort, order.toUpperCase() === "ASC" ? "ASC" : "DESC"]],
      offset,
      limit: safeLimit,
    });

    return {
      blogs: rows,
      total: count,
      page: Number(page),
      limit: safeLimit,
      totalPages: Math.ceil(count / safeLimit),
    };
  },

  "read-BlogDetail": async (slugOrId) => {
    await ensureBlogTranslationsColumn();
    if (!slugOrId) {
      const error = new Error("Blog slug or ID is required");
      error.statusCode = 400;
      throw error;
    }

    const cleanSlug = slugify(slugOrId);
    const blog = await Blog.findOne({
      where: {
        [Op.or]: [
          { id: slugOrId },
          { slug: slugOrId },
          { slug: cleanSlug },
          { title: slugOrId },
        ],
      },
    });

    if (!blog) {
      const error = new Error(`Blog article '${slugOrId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    return blog;
  },

  "create-Blog": async (payload) => {
    const {
      title,
      slug,
      summary = null,
      category,
      readTime = null,
      authorName = "Grove Team",
      authorRole = "Engineering Studio",
      authorAvatar = null,
      coverImage = null,
      sections = [],
      status = "published",
    } = payload;

    if (!title || !title.trim()) {
      const error = new Error("Article title is required");
      error.statusCode = 400;
      throw error;
    }

    if (!category || !category.trim()) {
      const error = new Error("Article category is required");
      error.statusCode = 400;
      throw error;
    }

    let finalSlug = slug && slug.trim() ? slugify(slug) : slugify(title);
    if (!finalSlug) {
      finalSlug = `article-${Date.now()}`;
    }

    // Check slug collision (including soft-deleted rows)
    let existing = await Blog.findOne({ where: { slug: finalSlug }, paranoid: false });
    while (existing) {
      finalSlug = `${finalSlug}-${Math.floor(1000 + Math.random() * 9000)}`;
      existing = await Blog.findOne({ where: { slug: finalSlug }, paranoid: false });
    }

    const normalizedSections = Array.isArray(sections) ? sections : [];
    const finalReadTime = readTime && readTime.trim()
      ? readTime.trim()
      : calculateReadTime(normalizedSections, summary);

    return await Blog.create({
      title: title.trim(),
      slug: finalSlug,
      summary,
      category: category.trim(),
      readTime: finalReadTime,
      authorName: authorName.trim(),
      authorRole: authorRole ? authorRole.trim() : "Engineering Studio",
      authorAvatar,
      coverImage,
      sections: normalizedSections,
      status: status === "draft" ? "draft" : "published",
    });
  },

  "update-Blog": async (id, payload) => {
    await ensureBlogTranslationsColumn();
    const blog = await Blog.findByPk(id);
    if (!blog) {
      const error = new Error(`Article with ID '${id}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const editLang = payload.editLang === "en" ? "en" : "id";
    const updateData = { ...payload };
    delete updateData.editLang;

    const explicitSlugChanged =
      updateData.slug && updateData.slug.trim() && slugify(updateData.slug) !== blog.slug;
    const titleChanged =
      updateData.title !== undefined &&
      String(updateData.title || "").trim() &&
      String(updateData.title).trim() !== blog.title;

    if (explicitSlugChanged) {
      const slugCandidate = slugify(updateData.slug);
      const collision = await Blog.findOne({
        where: { slug: slugCandidate, id: { [Op.ne]: id } },
        paranoid: false,
      });
      if (collision) {
        const error = new Error(`Article slug '${slugCandidate}' is already in use`);
        error.statusCode = 409;
        throw error;
      }
      updateData.slug = slugCandidate;
    } else if (titleChanged) {
      let baseSlug = slugify(updateData.title) || `article-${Date.now()}`;
      let candidate = baseSlug;
      let suffix = 2;
      while (
        await Blog.findOne({
          where: { slug: candidate, id: { [Op.ne]: id } },
          paranoid: false,
        })
      ) {
        candidate = `${baseSlug}-${suffix++}`;
      }
      updateData.slug = candidate;
    }

    const hasTextChanges =
      updateData.title !== undefined ||
      updateData.summary !== undefined ||
      updateData.sections !== undefined;

    if (hasTextChanges) {
      const { translations } = await syncBilingualTranslations({
        editLang,
        baseBlog: blog,
        changedFields: {
          ...(updateData.title !== undefined ? { title: updateData.title } : {}),
          ...(updateData.summary !== undefined ? { summary: updateData.summary } : {}),
          ...(updateData.sections !== undefined ? { sections: updateData.sections } : {}),
        },
      });
      updateData.translations = translations;
      // Keep top-level columns always synced to Indonesian primary version
      updateData.title = translations.id.title;
      updateData.summary = translations.id.summary;
      updateData.sections = translations.id.sections;
    }

    if (updateData.sections && (!updateData.readTime || updateData.readTime === blog.readTime)) {
      updateData.readTime = calculateReadTime(
        updateData.sections,
        updateData.summary || blog.summary
      );
    }

    await blog.update(updateData);
    return blog;
  },

  "delete-Blog": async (id, { force = false } = {}) => {
    const blog = await Blog.findByPk(id, { paranoid: false });
    if (!blog) {
      const error = new Error(`Article with ID '${id}' not found`);
      error.statusCode = 404;
      throw error;
    }

    await blog.destroy({ force: Boolean(force) });
    return { success: true, message: "Article deleted successfully" };
  },
};

module.exports = blogService;
