const analyticsService = require("../services/analyticsService");
const { responseHelper } = require("../helpers");

const analyticsController = {
  "read-AnalyticsOverview": async (req, res, next) => {
    try {
      const data = await analyticsService["read-AnalyticsOverview"]();

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            data,
            "Analytics overview retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-InquiriesList": async (req, res, next) => {
    try {
      const { page, limit, status, source, search } = req.query;

      const result = await analyticsService["read-InquiriesList"]({
        page,
        limit,
        status,
        source,
        search,
      });

      res
        .status(200)
        .json(
          responseHelper["format-PaginatedResponse"](
            result.data,
            result.pagination,
            "Inquiries retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "create-Inquiry": async (req, res, next) => {
    try {
      const {
        sender,
        company,
        email,
        category,
        budget,
        source,
        origin,
        message,
        journey,
      } = req.body;

      const newInquiry = await analyticsService["create-Inquiry"]({
        sender,
        company,
        email,
        category,
        budget,
        source,
        origin,
        message,
        journey,
      });

      res
        .status(201)
        .json(
          responseHelper["format-SuccessResponse"](
            newInquiry,
            "Inquiry submitted successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "update-InquiryStatus": async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const updated = await analyticsService["update-InquiryStatus"]({
        inquiryId: id,
        status,
      });

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            updated,
            "Inquiry status updated successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "delete-Inquiry": async (req, res, next) => {
    try {
      const { id } = req.params;
      const result = await analyticsService["delete-Inquiry"](id);

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            result,
            "Inquiry deleted successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-AcquisitionChannels": async (req, res, next) => {
    try {
      const channels = await analyticsService["read-AcquisitionChannels"]();

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            channels,
            "Acquisition channels retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-TopVisitedPages": async (req, res, next) => {
    try {
      const pages = await analyticsService["read-TopVisitedPages"]();

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            pages,
            "Top visited pages retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },

  "read-CityTraffic": async (req, res, next) => {
    try {
      const cities = await analyticsService["read-CityTraffic"]();

      res
        .status(200)
        .json(
          responseHelper["format-SuccessResponse"](
            cities,
            "Domestic city traffic data retrieved successfully"
          )
        );
    } catch (err) {
      next(err);
    }
  },
};

module.exports = analyticsController;
