const loggerMiddleware = {
  "log-ApiRequest": (req, res, next) => {
    const start = Date.now();
    res.on("finish", () => {
      const duration = Date.now() - start;
      const status = res.statusCode;
      const method = req.method;
      const url = req.originalUrl || req.url;

      if (process.env.NODE_ENV === "development") {
        console.log(`[HTTP] ${method} ${url} ${status} - ${duration}ms`);
      }
    });
    next();
  },
};

module.exports = loggerMiddleware;
