const { Op } = require("sequelize");
const { db, WebsiteContent, SeoMetadata } = require("../models");
const { seoHelper } = require("../helpers");

const DEFAULT_WEBSITE_CONTENTS = [
  {
    sectionKey: "hero",
    fieldKey: "headline",
    fieldLabel: "Hero Headline",
    fieldType: "text",
    fieldValue: "Architecting High-Throughput Digital Products & Enterprise Solutions",
  },
  {
    sectionKey: "hero",
    fieldKey: "subheadline",
    fieldLabel: "Hero Subheadline",
    fieldType: "textarea",
    fieldValue: "Grove is an elite engineering and design studio crafting bespoke web platforms, telemetry pipelines, and scalable cloud infrastructure.",
  },
  {
    sectionKey: "hero",
    fieldKey: "cta_text",
    fieldLabel: "Primary CTA Label",
    fieldType: "text",
    fieldValue: "Schedule Consultation",
  },
  {
    sectionKey: "hero",
    fieldKey: "cta_url",
    fieldLabel: "Primary CTA Destination",
    fieldType: "text",
    fieldValue: "/contact",
  },
  {
    sectionKey: "about",
    fieldKey: "company_name",
    fieldLabel: "Studio Name",
    fieldType: "text",
    fieldValue: "Grove Studio ID",
  },
  {
    sectionKey: "about",
    fieldKey: "tagline",
    fieldLabel: "Studio Tagline",
    fieldType: "text",
    fieldValue: "Precision Engineering & Design",
  },
  {
    sectionKey: "about",
    fieldKey: "mission",
    fieldLabel: "Studio Mission & Philosophy",
    fieldType: "textarea",
    fieldValue: "Founded by senior engineers and designers passionate about crafting resilient, high-speed applications.",
  },
  {
    sectionKey: "contact",
    fieldKey: "email",
    fieldLabel: "Inquiry Email",
    fieldType: "text",
    fieldValue: "hello@grove.dev",
  },
  {
    sectionKey: "contact",
    fieldKey: "phone",
    fieldLabel: "WhatsApp / Support Phone",
    fieldType: "text",
    fieldValue: "+62 812-3456-7890",
  },
  {
    sectionKey: "contact",
    fieldKey: "address",
    fieldLabel: "Physical Office Location",
    fieldType: "text",
    fieldValue: "Jakarta, Indonesia",
  },
];

const websiteContentService = {
  "read-WebsiteContent": async (sectionKey = null) => {
    // Populate defaults on first query if table is empty
    const totalCount = await WebsiteContent.count();
    if (totalCount === 0) {
      await WebsiteContent.bulkCreate(DEFAULT_WEBSITE_CONTENTS);
    }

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
            fieldValue: String(item.fieldValue),
            ...(item.fieldLabel ? { fieldLabel: item.fieldLabel } : {}),
            ...(item.fieldType ? { fieldType: item.fieldType } : {}),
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
    if (pagePath) {
      const formattedPath = pagePath.startsWith("/") ? pagePath : `/${pagePath}`;
      const seo = await SeoMetadata.findOne({
        where: { pagePath: formattedPath },
      });

      if (!seo) {
        const error = new Error(`SEO metadata for path '${formattedPath}' not found`);
        error.statusCode = 404;
        throw error;
      }

      return {
        seo,
        formattedTags: seoHelper["format-MetaTags"](seo),
      };
    }

    const allSeo = await SeoMetadata.findAll({
      order: [["page_path", "ASC"]],
    });

    return allSeo.map((rec) => ({
      ...rec.toJSON(),
      formattedTags: seoHelper["format-MetaTags"](rec),
    }));
  },

  "update-SeoMetadata": async (pagePath, updateData) => {
    const formattedPath = pagePath.startsWith("/") ? pagePath : `/${pagePath}`;
    const seo = await SeoMetadata.findOne({
      where: { pagePath: formattedPath },
    });

    if (!seo) {
      const error = new Error(`SEO metadata for path '${formattedPath}' not found`);
      error.statusCode = 404;
      throw error;
    }

    const allowedFields = [
      "pageName",
      "metaTitle",
      "metaDescription",
      "metaKeywords",
      "canonicalUrl",
      "ogTitle",
      "ogDescription",
      "ogImage",
      "structuredData",
      "isIndexed",
      "changeFrequency",
      "priority",
    ];

    const fieldsToUpdate = {};
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        fieldsToUpdate[field] = updateData[field];
      }
    }

    await seo.update(fieldsToUpdate);
    return {
      seo,
      formattedTags: seoHelper["format-MetaTags"](seo),
    };
  },

  "read-SitemapXml": async (baseUrl = "https://grove.dev") => {
    const seoRecords = await SeoMetadata.findAll({
      where: { isIndexed: true },
      order: [["priority", "DESC"], ["page_path", "ASC"]],
    });

    return seoHelper["generate-SitemapXml"](seoRecords, baseUrl);
  },

  "read-RobotsTxt": async (baseUrl = "https://grove.dev") => {
    const isProduction = process.env.NODE_ENV === "production";
    return seoHelper["build-RobotsTxt"](baseUrl, isProduction);
  },
};

module.exports = websiteContentService;
