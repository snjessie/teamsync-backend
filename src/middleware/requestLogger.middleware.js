const logger = require("../utils/logger.js");
const { randomUUID } = require("crypto");

const requestLogger = (req, res, next) => {
  const requestId = randomUUID();

  req.requestId = requestId;

  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;

    logger.info("Request completed", {
      requestId,
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
    });
  });

  next();
};

module.exports = requestLogger;
