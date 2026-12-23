const contentPipeline = require("../services/ai/contentPipelineService");
const mediaBackupService = require("../services/ai/mediaBackupService");
const { responseHelper } = require("../helpers");

const contentController = {
  list: async (req, res, next) => {
    try {
      const { status, platform, limit } = req.query;
      const items = await contentPipeline.listContentItems({ status, platform, limit });
      res
        .status(200)
        .json(responseHelper["format-SuccessResponse"](items, "Content items retrieved"));
    } catch (err) {
      next(err);
    }
  },

  mediaSummary: async (req, res, next) => {
    try {
      const summary = mediaBackupService.getMediaStorageSummary();
      res
        .status(200)
        .json(responseHelper["format-SuccessResponse"](summary, "Media storage summary retrieved"));
    } catch (err) {
      next(err);
    }
  },

  exportBackup: async (req, res, next) => {
    try {
      const category = String(req.query.category || "all").toLowerCase();
      await mediaBackupService.streamBackupZip(res, category);
    } catch (err) {
      if (!res.headersSent) next(err);
    }
  },

  approve: async (req, res, next) => {
    try {
      const { id } = req.params;
      const item = await contentPipeline.approveContentItem(id, req.user);
      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            item,
            "Content plan disetujui, ditambahkan ke Calendar, dan dikirim ke Sena untuk produksi."
          )
        );
    } catch (err) {
      next(err);
    }
  },

  reject: async (req, res, next) => {
    try {
      const { id } = req.params;
      const { reason } = req.body || {};
      const item = await contentPipeline.rejectContentItem(id, reason);
      res
        .status(200)
        .json(responseHelper["format-SuccessResponse"](item, "Content plan ditolak."));
    } catch (err) {
      next(err);
    }
  },

  publish: async (req, res, next) => {
    try {
      const { id } = req.params;
      const item = await contentPipeline.markPublished(id);
      res
        .status(200)
        .json(responseHelper["format-SuccessResponse"](item, "Content ditandai sudah diposting."));
    } catch (err) {
      next(err);
    }
  },

  retry: async (req, res, next) => {
    try {
      const { id } = req.params;
      const item = await contentPipeline.retryProduction(id, req.user);
      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            item,
            "Produksi konten dikirim ulang ke Sena."
          )
        );
    } catch (err) {
      next(err);
    }
  },

  remove: async (req, res, next) => {
    try {
      const { id } = req.params;
      const result = await contentPipeline.deleteContentItem(id);
      res
        .status(200)
        .json(responseHelper["format-SuccessResponse"](result, "Content item dihapus."));
    } catch (err) {
      next(err);
    }
  },
};

module.exports = contentController;
