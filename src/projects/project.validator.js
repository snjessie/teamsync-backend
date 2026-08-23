const validator = require("validator");
const BadRequestError = require("../errors/BadRequestError");

const validateProjectCreationRequest = (req, res, next) => {
  const name = req.body.name?.trim();
  const description = req.body.description?.trim();
  const startDate = req.body.startDate?.trim();
  const dueDate = req.body.dueDate?.trim();

  // Required fields
  if (!name) {
    throw new BadRequestError("Project name is required");
  }
  if (!startDate) {
    throw new BadRequestError("Project start date is required");
  }
  if (!dueDate) {
    throw new BadRequestError("Project due date is required");
  }

  // Format validation
  if (name.length > 150) {
    throw new BadRequestError("Project name must not exceed 150 characters");
  }

  if (!validator.isDate(startDate)) {
    throw new BadRequestError("Invalid project start date");
  }

  if (!validator.isDate(dueDate)) {
    throw new BadRequestError("Invalid project due date");
  }

  if (new Date(startDate) > new Date(dueDate)) {
    throw new BadRequestError(
      "Project due date cannot be earlier than start date",
    );
  }

  // Normalize request body
  req.body = {
    name,
    description,
    startDate,
    dueDate,
  };

  next();
};

const validateProjectId = (req, res, next) => {
  const projectId = req.params.id?.trim();

  if (!validator.isUUID(projectId)) {
    throw new BadRequestError("Invalid project ID");
  }

  // Normalize
  req.params.id = projectId;

  next();
};

const validateProjectUpdateRequest = (req, res, next) => {
  const { name, description, startDate, dueDate, status } = req.body;

  if (Object.keys(req.body).length === 0) {
    throw new BadRequestError("At least one field must be provided");
  }

  if (name !== undefined) {
    const updatedName = name.trim();

    if (!updatedName) {
      throw new BadRequestError("Project name cannot be empty");
    }
    req.body.name = updatedName;
  }

  if (description !== undefined) {
    const updatedDescription = description.trim();
    req.body.description = updatedDescription;
  }

  if (startDate !== undefined && !validator.isDate(startDate)) {
    throw new BadRequestError("Invalid project start date");
  }

  if (dueDate !== undefined && !validator.isDate(dueDate)) {
    throw new BadRequestError("Invalid project start date");
  }

  if (
    startDate !== undefined &&
    dueDate !== undefined &&
    new Date(startDate) > new Date(dueDate)
  ) {
    throw new BadRequestError(
      "Project due date cannot be earlier than start date",
    );
  }

  const allowedStatus = ["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED"];

  if (status !== undefined && !allowedStatus.includes(status)) {
    throw new BadRequestError("Invalid project status");
  }

  next();
};

const validateProjectQuery = (req, res, next) => {
  const { status, search, limit, page, sortBy, sortOrder } = req.query;

  const allowedProjectStatus = ["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED"];

  if (status !== undefined && !allowedProjectStatus.includes(status)) {
    throw new BadRequestError("Invalid project status filter");
  }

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
    "name",
    "start_date",
    "due_date",
  ];
  const allowedSortOrders = ["asc", "desc"];

  if (sortBy !== undefined && !allowedSortFields.includes(sortBy)) {
    throw new BadRequestError("Invalid project sort field");
  }

  if (sortOrder !== undefined && !allowedSortOrders.includes(sortOrder)) {
    throw new BadRequestError("Sort order must be asc or desc");
  }

  // Normalize
  req.sorting = {
    sortBy: sortBy || "created_at",
    sortOrder: sortOrder || "desc",
  };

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

  console.log("PROJECT PAGINATION:", req.pagination);
};
module.exports = {
  validateProjectCreationRequest,
  validateProjectId,
  validateProjectUpdateRequest,
  validateProjectQuery,
};
