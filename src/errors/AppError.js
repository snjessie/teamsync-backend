class AppError extends Error {
  constructor(message, statusCode) {
    super(message);

    this.statusCode = statusCode;
    // this.isOperational = true;

    // Error.captureStackTrace(this, this.constructor); // it went over my head
  }
}

module.exports = AppError;
