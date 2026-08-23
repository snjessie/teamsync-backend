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

const validateTaskQuery = (req, res, next) => {
  const {
    status,
    priority,
    assigneeId,
    unassigned,
    search,
    page,
    limit,
    sortBy,
    sortOrder,
  } = req.query;

  const allowedStatus = ["TODO", "IN_PROGRESS", "DONE"];
  const allowedPriority = ["LOW", "MEDIUM", "HIGH"];

  if (status !== undefined && !allowedStatus.includes(status)) {
    throw new BadRequestError("Invalid task status filter");
  }

  if (priority !== undefined && !allowedPriority.includes(priority)) {
    throw new BadRequestError("Invalid task priority filter");
  }

  if (assigneeId !== undefined && !validator.isUUID(assigneeId)) {
    throw new BadRequestError("Invalid assignee ID filter");
  }

  if (
    unassigned !== undefined &&
    unassigned !== "true" &&
    unassigned !== "false"
  ) {
    throw new BadRequestError("Unassigned must be true or false");
  }

  if (assigneeId !== undefined && unassigned === "true") {
    throw new BadRequestError("Cannot use assigneeId and unassigned together");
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

  if (search !== undefined) {
    const trimmedSearch = search.trim();

    if (!trimmedSearch) {
      throw new BadRequestError("Search cannot be empty");
    }

    req.query.search = trimmedSearch;
  }

  // Sorting
  const allowedSortFields = [
    "created_at",
    "updated_at",
    "due_date",
    "title",
    "priority",
  ];

  const allowedSortOrders = ["asc", "desc"];

  if (sortBy !== undefined && !allowedSortFields.includes(sortBy)) {
    throw new BadRequestError("Invalid task sort field");
  }

  if (sortOrder !== undefined && !allowedSortOrders.includes(sortOrder)) {
    throw new BadRequestError("Sort order must be asc or desc");
  }

  // Normalize
  req.sorting = {
    sortBy: sortBy || "created_at",
    sortOrder: sortOrder || "desc",
  };

  next();
};

module.exports = {
  validateTaskCreationRequest,
  validateTaskId,
  validateTaskUpdateRequest,
  validateTaskQuery,
};
