const express = require("express");
const router = express.Router();

const { authenticateToken } = require("../middleware/auth.middleware");
const { authorizeRoles } = require("../middleware/authorize.middleware");
const commentController = require("./comment.controller");
const { validateTaskId } = require("../tasks/task.validator");
const {
  validateCommentCreationRequest,
  validateCommentUpdateRequest,
  validateCommentId,
  validateCommentQuery,
} = require("./comment.validator");

router.post(
  "/tasks/:taskId",
  authenticateToken,
  validateTaskId,
  validateCommentCreationRequest,
  commentController.createComment,
);

router.get(
  "/tasks/:taskId",
  authenticateToken,
  validateTaskId,
  validateCommentQuery,
  commentController.getCommentsByTask,
);

router.patch(
  "/:commentId",
  authenticateToken,
  validateCommentId,
  validateCommentUpdateRequest,
  commentController.updateComment,
);

router.delete(
  "/:commentId",
  authenticateToken,
  validateCommentId,
  commentController.deleteComment,
);

module.exports = router;
