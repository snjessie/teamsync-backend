const validator = require("validator");
const BadRequestError = require("../errors/BadRequestError");

const validateTaskCreationRequest = (req, res, next) => {
  const title = req.body.title?.trim();
  const description = req.body.description?.trim();
  const assigneeId = req.body.assigneeId?.trim();
  const priority = req.body.priority?.trim();
  const dueDate = req.body.dueDate?.trim();

  //Required field
  if (!title) {
    throw new BadRequestError("Task title is required");
  }

  // Format Validation
  if (title.length > 200) {
    throw new BadRequestError("Task title must not exceed 200 characters");
  }

  if (description != undefined && typeof description !== "string") {
    throw new BadRequestError("Description must be a string");
  }

  if (assigneeId != undefined && !validator.isUUID(assigneeId)) {
    throw new BadRequestError("Invalid assginee ID");
  }

  const allowedPriority = ["LOW", "MEDIUM", "HIGH"];

  if (priority !== undefined && !allowedPriority.includes(priority)) {
    throw new BadRequestError("Invalid task priority");
  }

  if (dueDate != undefined && !validator.isDate(dueDate)) {
    throw new BadRequestError("Invalid task due date");
  }

  // Normalize request body
  req.body = {
    title,
    description,
    assigneeId,
    priority,
    dueDate,
  };

  next();
};

const validateTaskId = (req, res, next) => {
  const taskId = req.params.taskId?.trim();

  if (!validator.isUUID(taskId)) {
    throw new BadRequestError("Invalid task ID");
  }

  // Normalize
  req.params.taskId = taskId;

  next();
};

const validateTaskUpdateRequest = (req, res, next) => {
  const { title, description, assigneeId, status, priority, dueDate } =
    req.body;

  if (Object.keys(req.body).length === 0) {
    throw new BadRequestError("At least one field must be provided");
  }

  if (title !== undefined) {
    const updatedTitle = title.trim();

    if (!updatedTitle) {
      throw new BadRequestError("Task title cannot be empty");
    }

    if (updatedTitle.length > 200) {
      throw new BadRequestError("Task title must not exceed 200 characters");
    }

    req.body.title = updatedTitle;
  }

  if (description !== undefined) {
    const updatedDescription = description.trim();
    req.body.description = updatedDescription;
  }

  if (assigneeId !== undefined && !validator.isUUID(assigneeId)) {
    throw new BadRequestError("Invalid assignee ID");
  }

  const allowedStatus = ["TODO", "IN_PROGRESS", "DONE"];

  if (status !== undefined && !allowedStatus.includes(status)) {
    throw new BadRequestError("Invalid task status");
  }

  const allowedPriority = ["LOW", "MEDIUM", "HIGH"];

  if (priority !== undefined && !allowedPriority.includes(priority)) {
    throw new BadRequestError("Invalid task priority");
  }

  if (dueDate !== undefined && !validator.isDate(dueDate)) {
    throw new BadRequestError("Invalid due date");
  }

  next();
};

module.exports = {
  validateTaskCreationRequest,
  validateTaskId,
  validateTaskUpdateRequest,
};
