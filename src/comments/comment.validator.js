const validator = require("validator");
const BadRequestError = require("../errors/BadRequestError");

const validateCommentCreationRequest = (req, res, next) => {
  const content = req.body.content?.trim();

  if (!content) {
    throw new BadRequestError("Comment content is required");
  }

  req.body = {
    content,
  };

  next();
};

const validateCommentId = (req, res, next) => {
  const commentId = req.params.commentId?.trim();

  if (!validator.isUUID(commentId)) {
    throw new BadRequestError("Invalid comment ID");
  }

  // Normalize
  req.params.commentId = commentId;

  next();
};

const validateCommentUpdateRequest = (req, res, next) => {
  const { content } = req.body;

  if (Object.keys(req.body).length === 0) {
    throw new BadRequestError("At least one field must be provided");
  }

  if (content !== undefined) {
    const updatedContent = content.trim();

    if (!updatedContent) {
      throw new BadRequestError("Comment content cannot be empty");
    }

    req.body.content = updatedContent;
  }

  next();
};

const validateCommentQuery = (req, res, next) => {
  const { search, page, limit } = req.query;

  if (search !== undefined) {
    const trimmedSearch = search.trim();

    if (!trimmedSearch) {
      throw new BadRequestError("Search cannot be empty");
    }
    req.query.search = trimmedSearch;
  }

  // Page
  const parsedPage = page !== undefined ? Number(page) : 1;

  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    throw new BadRequestError("Page must be a positive integer");
  }

  // Limit
  const parsedLimit = limit !== undefined ? Number(limit) : 10;

  if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
    throw new BadRequestError("Limit must be between 1 and 100");
  }

  // Normalize query
  req.pagination = {
    page: parsedPage,
    limit: parsedLimit,
  };

  next();
};

module.exports = {
  validateCommentCreationRequest,
  validateCommentId,
  validateCommentUpdateRequest,
  validateCommentQuery,
};
