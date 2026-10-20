const { Op } = require("sequelize");
const { db, WebsiteContent, SeoMetadata } = require("../models");
const { seoHelper } = require("../helpers");

const websiteContentService = {
  "read-WebsiteContent": async (sectionKey = null) => {
    const where = {};
    if (sectionKey) {
      where.sectionKey = sectionKey;
    }

    const contents = await WebsiteContent.findAll({
      where,
      order: [["section_key", "ASC"], ["field_key", "ASC"]],
    });

    const grouped = {};
    contents.forEach((item) => {
      if (!grouped[item.sectionKey]) {
        grouped[item.sectionKey] = {};
      }
      grouped[item.sectionKey][item.fieldKey] = {
        id: item.id,
        label: item.fieldLabel,
        type: item.fieldType,
        value: item.fieldValue,
      };
    });

    return {
      sections: grouped,
      rawList: contents,
    };
  },

  "update-WebsiteContent": async (items = []) => {
    if (!Array.isArray(items) || items.length === 0) {
      const error = new Error("Items array is required for batch content update");
      error.statusCode = 400;
      throw error;
    }

    const t = await db.transaction();
    try {
      for (const item of items) {
        if (!item.sectionKey || !item.fieldKey || item.fieldValue === undefined) {
          continue;
        }

        const [record] = await WebsiteContent.findOrCreate({
          where: { sectionKey: item.sectionKey, fieldKey: item.fieldKey },
          defaults: {
            fieldLabel: item.fieldLabel || `${item.sectionKey} ${item.fieldKey}`,
            fieldType: item.fieldType || "text",
            fieldValue: String(item.fieldValue),
          },
          transaction: t,
        });

        await record.update(
          {
            fieldLabel: item.fieldLabel || record.fieldLabel,
            fieldType: item.fieldType || record.fieldType,
            fieldValue: String(item.fieldValue),
          },
          { transaction: t }
        );
      }

      await t.commit();
      return await websiteContentService["read-WebsiteContent"]();
    } catch (err) {
      await t.rollback();
      throw err;
    }
  },

  "read-SeoMetadata": async (pagePath = null) => {
    const where = {};
    if (pagePath) {
      where.pagePath = pagePath;
    }

    return await SeoMetadata.findAll({
      where,
      order: [["priority", "DESC"]],
    });
  },

  "update-SeoMetadata": async (pagePath, payload) => {
    const decodedPath = decodeURIComponent(pagePath);
    const [seo, created] = await SeoMetadata.findOrCreate({
      where: { pagePath: decodedPath },
      defaults: {
        pageName: payload.pageName || decodedPath,
        metaTitle: payload.metaTitle || "Grove Workspace",
        metaDescription: payload.metaDescription || "Grove Digital Workspace Studio",
        canonicalUrl: payload.canonicalUrl,
        ogTitle: payload.ogTitle || payload.metaTitle,
        ogDescription: payload.ogDescription || payload.metaDescription,
        ogImage: payload.ogImage,
        structuredData: payload.structuredData,
        isIndexed: payload.isIndexed !== undefined ? payload.isIndexed : true,
        changeFrequency: payload.changeFrequency || "weekly",
        priority: payload.priority || 0.8,
      },
    });

    if (!created) {
      await seo.update(payload);
    }

    return seo;
  },

  "generate-SitemapXml": async (baseUrl) => {
    const pages = await SeoMetadata.findAll({
      where: { isIndexed: true },
      order: [["priority", "DESC"]],
    });

    return seoHelper["build-SitemapXml"](pages, baseUrl);
  },

  "read-SitemapXml": async (baseUrl) => {
    const pages = await SeoMetadata.findAll({
      where: { isIndexed: true },
      order: [["priority", "DESC"]],
    });

    return seoHelper["build-SitemapXml"](pages, baseUrl);
  },

  "generate-RobotsTxt": async (baseUrl) => {
    return seoHelper["build-RobotsTxt"](baseUrl);
  },

  "read-RobotsTxt": async (baseUrl) => {
    return seoHelper["build-RobotsTxt"](baseUrl);
  },
};

module.exports = websiteContentService;
