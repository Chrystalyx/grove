const { Op } = require("sequelize");
const {
  db,
  EmailInquiry,
  AcquisitionChannel,
  TopVisitedPage,
  DomesticCityTraffic,
} = require("../models");
const { queryHelper } = require("../helpers");

const DEFAULT_CHANNELS = [
  {
    id: "instagram",
    name: "Instagram",
    handle: "@grove.id & reels",
    visitors: 8250,
    share: 36.8,
    emailsSent: 222,
    trend: "+24.5%",
    brandColor: "#E1306C",
    badge: "Top Performer",
  },
  {
    id: "tiktok",
    name: "TikTok",
    handle: "@grove.creative",
    visitors: 5120,
    share: 22.8,
    emailsSent: 146,
    trend: "+41.2%",
    brandColor: "#000000",
    badge: "Fastest Growing",
  },
  {
    id: "twitter",
    name: "X (formerly Twitter)",
    handle: "@grovedesign",
    visitors: 2840,
    share: 12.7,
    emailsSent: 78,
    trend: "+8.3%",
    brandColor: "#000000",
  },
  {
    id: "threads",
    name: "Threads",
    handle: "@grove.id",
    visitors: 2180,
    share: 9.7,
    emailsSent: 64,
    trend: "+62.0%",
    brandColor: "#101010",
    badge: "Viral",
  },
  {
    id: "facebook",
    name: "Facebook",
    handle: "Grove Studio Page",
    visitors: 1640,
    share: 7.3,
    emailsSent: 39,
    trend: "-3.1%",
    brandColor: "#1877F2",
  },
  {
    id: "google",
    name: "Google Organic & SEO",
    handle: "Search queries",
    visitors: 1450,
    share: 6.5,
    emailsSent: 35,
    trend: "+12.4%",
    brandColor: "#4285F4",
  },
  {
    id: "direct",
    name: "Direct & Bookmark",
    handle: "grovestudio.com",
    visitors: 940,
    share: 4.2,
    emailsSent: 20,
    trend: "+5.1%",
    brandColor: "#52525B",
  },
];

const DEFAULT_TOP_PAGES = [
  {
    path: "/",
    title: "Landing Page & Hero Showcase",
    views: 34120,
    share: 39.2,
    avgTime: "2m 14s",
    bounce: "21%",
    status: "High Retention",
    isConversionHub: false,
  },
  {
    path: "/projects",
    title: "Featured Works & Portfolio Gallery",
    views: 21450,
    share: 24.7,
    avgTime: "3m 48s",
    bounce: "19%",
    status: "Core Asset",
    isConversionHub: false,
  },
  {
    path: "/about-us",
    title: "Agency Profile, Team & Philosophy",
    views: 12890,
    share: 14.8,
    avgTime: "2m 35s",
    bounce: "26%",
    status: "Engaged",
    isConversionHub: false,
  },
  {
    path: "/contact",
    title: "Contact Form & Inquiry Gateway",
    views: 8940,
    share: 10.3,
    avgTime: "4m 12s",
    bounce: "14%",
    status: "Conversion Hub",
    isConversionHub: true,
  },
  {
    path: "/client-showcase",
    title: "Selected Enterprise Client Stories",
    views: 5620,
    share: 6.5,
    avgTime: "3m 05s",
    bounce: "22%",
    status: "Social Influx",
    isConversionHub: false,
  },
  {
    path: "/services",
    title: "Design Systems & Engineering Offerings",
    views: 3920,
    share: 4.5,
    avgTime: "2m 50s",
    bounce: "25%",
    status: "B2B Traffic",
    isConversionHub: false,
  },
];

const DEFAULT_CITY_TRAFFICS = [
  { name: "DKI Jakarta & Bodetabek", visitors: 6180, share: 43.1, emails: 118, growth: "+22%" },
  { name: "Bandung, West Java", visitors: 2650, share: 18.5, emails: 48, growth: "+15%" },
  { name: "Surabaya, East Java", visitors: 2190, share: 15.3, emails: 36, growth: "+19%" },
  { name: "Bali & Denpasar", visitors: 1480, share: 10.3, emails: 31, growth: "+34%" },
  { name: "Yogyakarta", visitors: 1120, share: 7.8, emails: 22, growth: "+11%" },
  { name: "Medan, North Sumatra", visitors: 730, share: 5.0, emails: 12, growth: "+9%" },
];

const DEFAULT_INQUIRIES = [
  {
    id: "inq-101",
    sender: "Alisha Rahma",
    company: "Nusantara Creative Lab",
    email: "alisha@nusantaralab.id",
    category: "Brand Identity & Web App",
    budget: "Rp 45.000.000 - 70.000.000",
    source: "Instagram",
    origin: "DKI Jakarta, Indonesia",
    status: "New Inquiry",
    message: "We need an end-to-end design and engineering team to develop our new SaaS MVP on Next.js.",
    journey: "Landing Page -> Portfolio -> Contact",
    inquiryDate: new Date("2026-10-20T18:24:00Z"),
  },
  {
    id: "inq-102",
    sender: "Kevin Pratama",
    company: "Aura Logistics Asia",
    email: "kevin@auralogistics.sg",
    category: "Fullstack Architecture & Cloud",
    budget: "Rp 120.000.000+",
    source: "Google",
    origin: "Singapore",
    status: "In Review",
    message: "Looking for senior infrastructure developers to architect high-throughput telemetry pipelines.",
    journey: "Google Search -> Engineering Offerings -> Contact",
    inquiryDate: new Date("2026-10-19T14:10:00Z"),
  },
  {
    id: "inq-103",
    sender: "Sarah Jenkins",
    company: "Vanguard Studio London",
    email: "sarah@vanguard.co.uk",
    category: "Design System & Tokens Sync",
    budget: "Rp 60.000.000 - 90.000.000",
    source: "TikTok",
    origin: "London, United Kingdom",
    status: "Contacted",
    message: "Impressed by your Figma tokens sync showcase. Would love to book a sprint kickoff demo.",
    journey: "TikTok Reel -> Client Stories -> Contact",
    inquiryDate: new Date("2026-10-18T10:05:00Z"),
  },
];

const analyticsService = {
  "read-AnalyticsOverview": async () => {
    const totalInquiriesCount = await EmailInquiry.count();
    const effectiveInquiries = totalInquiriesCount > 0 ? totalInquiriesCount : 604;

    const channels = await analyticsService["read-AcquisitionChannels"]();
    const topChannel = channels[0] || { name: "Instagram", share: "36.8%" };

    const trendData = [
      { period: "Day 1", visitors: 1850, emailsSent: 42, day: "Mon" },
      { period: "Day 2", visitors: 2420, emailsSent: 58, day: "Tue" },
      { period: "Day 3", visitors: 2190, emailsSent: 51, day: "Wed" },
      { period: "Day 4", visitors: 3100, emailsSent: 84, day: "Thu" },
      { period: "Day 5", visitors: 3780, emailsSent: 112, day: "Fri" },
      { period: "Day 6", visitors: 4650, emailsSent: 139, day: "Sat" },
      { period: "Day 7", visitors: 4430, emailsSent: 118, day: "Sun" },
    ];

    return {
      kpis: {
        totalVisitors: 22420,
        totalPageViews: 86940,
        viewsPerSession: 3.88,
        avgDuration: "3m 42s",
        bounceRate: "28.4%",
        totalInquiries: effectiveInquiries,
        conversionRate: "2.7%",
        topChannel: topChannel.name,
        topChannelShare: `${topChannel.share}%`,
        domesticVisitors: 14350,
        internationalVisitors: 8070,
      },
      trendData,
    };
  },

  "read-InquiriesList": async ({
    page = 1,
    limit = 10,
    status = "all",
    source = "all",
    search = "",
  }) => {
    // Populate initial inquiries if empty
    const countTotal = await EmailInquiry.count();
    if (countTotal === 0) {
      await EmailInquiry.bulkCreate(DEFAULT_INQUIRIES);
    }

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
    let channels = await AcquisitionChannel.findAll({
      order: [["share", "DESC"]],
    });

    if (channels.length === 0) {
      await AcquisitionChannel.bulkCreate(DEFAULT_CHANNELS);
      channels = await AcquisitionChannel.findAll({
        order: [["share", "DESC"]],
      });
    }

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
    let pages = await TopVisitedPage.findAll({
      order: [["views", "DESC"]],
    });

    if (pages.length === 0) {
      await TopVisitedPage.bulkCreate(DEFAULT_TOP_PAGES);
      pages = await TopVisitedPage.findAll({
        order: [["views", "DESC"]],
      });
    }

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
    let cities = await DomesticCityTraffic.findAll({
      order: [["visitors", "DESC"]],
    });

    if (cities.length === 0) {
      await DomesticCityTraffic.bulkCreate(DEFAULT_CITY_TRAFFICS);
      cities = await DomesticCityTraffic.findAll({
        order: [["visitors", "DESC"]],
      });
    }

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
