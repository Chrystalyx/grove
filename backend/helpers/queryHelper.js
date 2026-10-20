const { Op } = require("sequelize");

const queryHelper = {
  "extract-PaginationParams": (query = {}, defaultLimit = 10, maxLimit = 100) => {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const requestedLimit = parseInt(query.limit, 10) || defaultLimit;
    const limit = Math.min(Math.max(1, requestedLimit), maxLimit);
    const offset = (page - 1) * limit;

    return { page, limit, offset };
  },

  "build-SearchFilter": (searchKeyword = "", searchableFields = []) => {
    if (!searchKeyword || typeof searchKeyword !== "string" || !searchableFields.length) {
      return {};
    }

    const keyword = searchKeyword.trim();
    if (!keyword) return {};

    const conditions = searchableFields.map((field) => ({
      [field]: { [Op.like]: `%${keyword}%` },
    }));

    return { [Op.or]: conditions };
  },

  "build-DateRangeFilter": (startDate = null, endDate = null, dateField = "created_at") => {
    if (!startDate && !endDate) return {};

    const dateCondition = {};
    if (startDate) {
      dateCondition[Op.gte] = new Date(startDate);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      dateCondition[Op.lte] = end;
    }

    return { [dateField]: dateCondition };
  },
};

module.exports = queryHelper;
