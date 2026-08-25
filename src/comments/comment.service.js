const commentRepository = require("./comment.repository");
const taskRepository = require("../tasks/task.repository");
const projectRepository = require("../projects/project.repository");

const NotFoundError = require("../errors/NotFoundError");
const ForbiddenError = require("../errors/ForbiddenError");

const createComment = async ({ taskId, userId, organizationId, content }) => {
  const task = await taskRepository.getTaskById(taskId);

  if (!task) {
    throw new NotFoundError("Task not found!");
  }

  const projectId = task.project_id;

  const project = await projectRepository.getProjectById(
    organizationId,
    projectId,
  );

  if (!project) {
    throw new NotFoundError("Task not found!");
  }

  const comment = await commentRepository.createComment({
    taskId,
    userId,
    content,
  });

  return comment;
};

const getCommentsByTask = async ({
  taskId,
  organizationId,
  search,
  page,
  limit,
}) => {
  const task = await taskRepository.getTaskById(taskId);

  if (!task) {
    throw new NotFoundError("Task not found!");
  }
  const projectId = task.project_id;
  const project = await projectRepository.getProjectById(
    organizationId,
    projectId,
  );

  if (!project) {
    throw new NotFoundError("Task not found!");
  }

  // Offset calculation
  const offset = (page - 1) * limit;

  const result = await commentRepository.getCommentsByTask({
    taskId,
    search,
    limit,
    offset,
  });

  return {
    comments: result.comments,
    pagination: {
      page,
      limit,
      total: result.total,
      totalPage: Math.ceil(result.total / limit),
    },
  };
};

const updateComment = async ({
  commentId,
  userId,
  organizationId,
  content,
}) => {
  const comment = await commentRepository.getCommentById(commentId);

  if (!comment) {
    throw new NotFoundError("Comment not found!");
  }

  const task = await taskRepository.getTaskById(comment.task_id);

  if (!task) {
    throw new NotFoundError("Task not found!");
  }

  const project = await projectRepository.getProjectById(
    organizationId,
    task.project_id,
  );

  if (!project) {
    throw new NotFoundError("Comment not found1!");
  }

  if (comment.user_id !== userId) {
    throw new ForbiddenError("You are not allowed to edit this comment");
  }

  const updatedComment = await commentRepository.updateComment({
    commentId,
    content,
  });

  return updatedComment;
};

const deleteComment = async ({ commentId, userId, role, organizationId }) => {
  const comment = await commentRepository.getCommentById(commentId);

  if (!comment) {
    throw new NotFoundError("Comment not found!");
  }

  const task = await taskRepository.getTaskById(comment.task_id);

  if (!task) {
    throw new NotFoundError("Task not found!");
  }

  const project = await projectRepository.getProjectById(
    organizationId,
    task.project_id,
  );

  if (!project) {
    throw new NotFoundError("Project not found!");
  }

  if (role === "MEMBER" && comment.user_id !== userId) {
    throw new ForbiddenError("Member can only delete their own comments");
  }

  const deletedComment = await commentRepository.deleteComment(commentId);

  return deletedComment;
};

module.exports = {
  createComment,
  getCommentsByTask,
  updateComment,
  deleteComment,
};
