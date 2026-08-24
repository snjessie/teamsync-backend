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

const validateProjectMemberQuery = (req, res, next) => {
  const { search, page, limit } = req.query;

  if (search !== undefined) {
    const trimmedSearch = search.trim();

    if (!trimmedSearch) {
      throw new BadRequestError("Search cannot be empty");
    }

    req.query.search = trimmedSearch;
  }

  const parsedPage = page !== undefined ? Number(page) : 1;

  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    throw new BadRequestError("Page must be a positive integer");
  }

  const parsedLimit = limit !== undefined ? Number(limit) : 10;

  if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
    throw new BadRequestError("Limit must be between 1 and 100");
  }

  req.pagination = {
    page: parsedPage,
    limit: parsedLimit,
  };

  next();
};

module.exports = {
  validateAddMemberRequest,
  validateUserId,
  validateProjectMemberQuery,
};
