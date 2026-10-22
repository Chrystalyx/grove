const responseHelper = {
  "format-SuccessResponse": (data = null, message = "Operation completed successfully", meta = null) => {
    const response = {
      success: true,
      message,
      data,
    };
    if (meta) {
      response.meta = meta;
    }
    return response;
  },

  "format-ErrorResponse": (message = "An unexpected error occurred", statusCode = 500, errors = null) => {
    const response = {
      success: false,
      statusCode,
      message,
    };
    if (errors) {
      response.errors = errors;
    }
    return response;
  },

  "format-PaginatedResponse": (data = [], page = 1, limit = 10, total = 0, message = "Data retrieved successfully") => {
    const totalPages = Math.ceil(total / limit) || 1;
    return {
      success: true,
      message,
      data,
      meta: {
        page: Number(page),
        limit: Number(limit),
        total: Number(total),
        totalPages,
        hasNextPage: Number(page) < totalPages,
        hasPrevPage: Number(page) > 1,
      },
    };
  },
};

module.exports = responseHelper;
