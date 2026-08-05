const ForbiddenError = require("../errors/ForbiddenError");

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      throw new ForbiddenError("Insufficient permissions");
    }

    next();
  };
};

module.exports = {
  authorizeRoles,
};
