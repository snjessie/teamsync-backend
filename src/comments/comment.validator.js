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

module.exports = {
  validateCommentCreationRequest,
  validateCommentId,
  validateCommentUpdateRequest,
};
