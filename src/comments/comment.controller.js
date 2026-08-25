const commentService = require("./comment.service");

const createComment = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const { id: userId, organizationId } = req.user;
    const { content } = req.body;

    const comment = await commentService.createComment({
      taskId,
      userId,
      organizationId,
      content,
    });

    res.status(201).json({
      message: "Comment created successfully",
      comment,
    });
  } catch (error) {
    next(error);
  }
};

const getCommentsByTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const { organizationId } = req.user;

    const { search } = req.query;
    const { page, limit } = req.pagination;

    const result = await commentService.getCommentsByTask({
      taskId,
      organizationId,
      search,
      page,
      limit,
    });

    res.status(200).json({
      comments: result.comments,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const updateComment = async (req, res, next) => {
  try {
    const { commentId } = req.params;
    const { id: userId, organizationId } = req.user;
    const { content } = req.body;

    const updatedComment = await commentService.updateComment({
      commentId,
      userId,
      organizationId,
      content,
    });

    res.status(201).json({
      messgae: "Comment updated successfully",
      comment: updatedComment,
    });
  } catch (error) {
    next(error);
  }
};

const deleteComment = async (req, res, next) => {
  try {
    const { commentId } = req.params;
    const { id: userId, role, organizationId } = req.user;

    const deletedComment = await commentService.deleteComment({
      commentId,
      userId,
      role,
      organizationId,
    });

    res.status(200).json({
      message: "Comment deleted successfully",
      comment: deletedComment,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComment,
  getCommentsByTask,
  updateComment,
  deleteComment,
};
