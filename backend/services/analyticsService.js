const { Op } = require("sequelize");
const {
  db,
  EmailInquiry,
  AcquisitionChannel,
  TopVisitedPage,
  DomesticCityTraffic,
} = require("../models");
const { queryHelper } = require("../helpers");

const analyticsService = {
  "read-AnalyticsOverview": async () => {
    const totalInquiriesCount = await EmailInquiry.count();

    const channels = await AcquisitionChannel.findAll({
      order: [["share", "DESC"]],
    });
    const topPages = await TopVisitedPage.findAll({
      order: [["views", "DESC"]],
    });
    const cityTraffics = await DomesticCityTraffic.findAll({
      order: [["visitors", "DESC"]],
    });

    const topChannel = channels.length > 0 ? channels[0] : null;
    const totalVisitors = channels.reduce(
      (sum, c) => sum + (Number(c.visitors) || 0),
      0
    );
    const totalPageViews = topPages.reduce(
      (sum, p) => sum + (Number(p.views) || 0),
      0
    );
    const domesticVisitors = cityTraffics.reduce(
      (sum, c) => sum + (Number(c.visitors) || 0),
      0
    );
    const internationalVisitors = Math.max(0, totalVisitors - domesticVisitors);

    const conversionRate =
      totalVisitors > 0
        ? ((totalInquiriesCount / totalVisitors) * 100).toFixed(1) + "%"
        : "0%";
    const viewsPerSession =
      totalVisitors > 0 ? Number((totalPageViews / totalVisitors).toFixed(2)) : 0;

    return {
      kpis: {
        totalVisitors,
        totalPageViews,
        viewsPerSession,
        avgDuration: totalVisitors > 0 ? "1m 30s" : "0m 00s",
        bounceRate: totalVisitors > 0 ? "0%" : "0%",
        totalInquiries: totalInquiriesCount,
        conversionRate,
        topChannel: topChannel ? topChannel.name : "None",
        topChannelShare: topChannel ? `${topChannel.share}%` : "0%",
        domesticVisitors,
        internationalVisitors,
      },
      trendData: [],
    };
  },

  "read-InquiriesList": async ({
    page = 1,
    limit = 10,
    status = "all",
    source = "all",
    search = "",
  }) => {
    const pagination = queryHelper["extract-PaginationParams"]({ page, limit });
    const where = {};

    if (status && status !== "all") {
      where.status = status;
    }

    if (source && source !== "all") {
      where.source = source;
    }

    if (search && search.trim()) {
      const searchFilter = queryHelper["build-SearchFilter"](search, [
        "sender",
        "company",
        "email",
        "category",
        "message",
      ]);
      Object.assign(where, searchFilter);
    }

    const { count, rows: inquiries } = await EmailInquiry.findAndCountAll({
      where,
      limit: pagination.limit,
      offset: pagination.offset,
      order: [["inquiry_date", "DESC"]],
    });

    return {
      data: inquiries,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        totalItems: count,
        totalPages: Math.ceil(count / pagination.limit),
      },
    };
  },

  "create-Inquiry": async ({
    sender,
    company = null,
    email,
    category,
    budget = null,
    source = "Website",
    origin = null,
    message,
    journey = null,
  }) => {
    if (!sender || !email || !category || !message) {
      const error = new Error("Sender, email, category, and message are required");
      error.statusCode = 400;
      throw error;
    }

    const inqId = `inq-${Date.now()}`;
    return await EmailInquiry.create({
      id: inqId,
      sender: sender.trim(),
      company: company ? company.trim() : null,
      email: email.trim().toLowerCase(),
      category: category.trim(),
      budget,
      source: source.trim(),
      origin,
      message: message.trim(),
      journey,
      status: "New Inquiry",
      inquiryDate: new Date(),
    });
  },

  "update-InquiryStatus": async ({ inquiryId, status }) => {
    const validStatuses = [
      "New Inquiry",
      "In Review",
      "Contacted",
      "Closed",
      "Archived",
    ];

    if (!validStatuses.includes(status)) {
      const error = new Error(`Invalid status '${status}'. Must be one of: ${validStatuses.join(", ")}`);
      error.statusCode = 400;
      throw error;
    }

    const inquiry = await EmailInquiry.findByPk(inquiryId);
    if (!inquiry) {
      const error = new Error(`Inquiry with ID '${inquiryId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    await inquiry.update({ status });
    return inquiry;
  },

  "delete-Inquiry": async (inquiryId) => {
    const inquiry = await EmailInquiry.findByPk(inquiryId);
    if (!inquiry) {
      const error = new Error(`Inquiry with ID '${inquiryId}' not found`);
      error.statusCode = 404;
      throw error;
    }

    await inquiry.destroy();
    return { success: true, message: "Inquiry deleted successfully" };
  },

  "read-AcquisitionChannels": async () => {
    const channels = await AcquisitionChannel.findAll({
      order: [["share", "DESC"]],
    });

    return channels.map((c) => ({
      id: c.id,
      name: c.name,
      handle: c.handle,
      visitors: c.visitors,
      share: Number(c.share),
      emailsSent: c.emailsSent,
      trend: c.trend,
      brandColor: c.brandColor,
      badge: c.badge,
    }));
  },

  "read-TopVisitedPages": async () => {
    const pages = await TopVisitedPage.findAll({
      order: [["views", "DESC"]],
    });

    return pages.map((p) => ({
      id: p.id,
      path: p.path,
      title: p.title,
      views: p.views,
      share: Number(p.share),
      avgTime: p.avgTime,
      bounce: p.bounce,
      status: p.status,
      isConversionHub: p.isConversionHub,
    }));
  },

  "read-CityTraffic": async () => {
    const cities = await DomesticCityTraffic.findAll({
      order: [["visitors", "DESC"]],
    });

    return cities.map((c) => ({
      id: c.id,
      name: c.name,
      visitors: c.visitors,
      share: Number(c.share),
      emails: c.emails,
      growth: c.growth,
    }));
  },
};

module.exports = analyticsService;
