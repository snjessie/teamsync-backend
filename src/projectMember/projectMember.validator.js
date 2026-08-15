const validator = require("validator");
const BadRequestError = require("../errors/BadRequestError");

const validateAddMemberRequest = (req, res, next) => {
  const { userId } = req.body;

  if (Object.keys(req.body).length === 0) {
    throw new BadRequestError("Request body cannot be empty");
  }

  if (!userId) {
    throw new BadRequestError("User ID is required");
  }

  if (!validator.isUUID(userId)) {
    throw new BadRequestError("Invalid user ID");
  }

  next();
};

const validateUserId = (req, res, next) => {
  const userId = req.params.userId?.trim();

  if (!validator.isUUID(userId)) {
    throw new BadRequestError("Invalid user ID");
  }

  req.params.userId = userId;

  next();
};

module.exports = {
  validateAddMemberRequest,
  validateUserId,
};
