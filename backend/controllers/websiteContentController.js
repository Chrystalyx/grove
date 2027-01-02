const websiteContentService = require("../services/websiteContentService");
const { responseHelper } = require("../helpers");

const STUDIO_PROFILE_SECTION = "studio-profile";
const PUBLIC_STUDIO_KEYS = ["studioName", "whatsappNumber", "contactEmail"];

const websiteContentController = {
  "read-PublicStudioProfile": async (req, res, next) => {
    try {
      const { sections } = await websiteContentService["read-WebsiteContent"](
        STUDIO_PROFILE_SECTION
      );
      const sectionData = sections?.[STUDIO_PROFILE_SECTION] || {};
      const publicProfile = {};
      for (const key of PUBLIC_STUDIO_KEYS) {
        publicProfile[key] = sectionData[key]?.value || "";
      }

      return res.status(200).json(
        responseHelper["format-SuccessResponse"](
          publicProfile,
          "Public studio profile retrieved successfully"
        )
      );
    } catch (err) {
      return next(err);
    }
  },

  "read-WebsiteContent": async (req, res, next) => {
    try {
      const { section } = req.query;
      const content = await websiteContentService["read-WebsiteContent"](section);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            content,
            "Website content retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "update-WebsiteContent": async (req, res, next) => {
    try {
      const { items } = req.body;
      const updated = await websiteContentService["update-WebsiteContent"](items);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            updated,
            "Website content updated successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-SeoMetadata": async (req, res, next) => {
    try {
      const { path: pagePath } = req.query;
      const data = await websiteContentService["read-SeoMetadata"](pagePath);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            data,
            "SEO metadata retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "update-SeoMetadata": async (req, res, next) => {
    try {
      const { path: pagePath } = req.params;
      const decodedPath = decodeURIComponent(pagePath);
      const updated = await websiteContentService["update-SeoMetadata"](
        decodedPath,
        req.body
      );

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            updated,
            "SEO metadata updated successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-SitemapXml": async (req, res, next) => {
    try {
      const baseUrl = req.protocol + "://" + req.get("host");
      const xml = await websiteContentService["read-SitemapXml"](baseUrl);

      res.header("Content-Type", "application/xml");
      res.status(200).send(xml);
    } catch (err) {
      next(err);
    }
  },

  "read-RobotsTxt": async (req, res, next) => {
    try {
      const baseUrl = req.protocol + "://" + req.get("host");
      const robots = await websiteContentService["read-RobotsTxt"](baseUrl);

      res.header("Content-Type", "text/plain");
      res.status(200).send(robots);
    } catch (err) {
      next(err);
    }
  },
};

module.exports = websiteContentController;
