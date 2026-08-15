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

  if (new Date(startDate) < new Date(dueDate)) {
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
    const updatedName = name?.trim();

    if (!updatedName) {
      throw new BadRequestError("Project name cannot be empty");
    }
    req.body.name = updatedName;
  }

  if (description !== undefined) {
    const updatedDescription = description?.trim();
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
    new Date(startDate) < new Date(dueDate)
  ) {
    throw new BadRequestError(
      "Project due date cannot be earlier than start date",
    );
  }

  const allowedStatus = ["PLANNING", "ACTIVE", "COMPLETED", "ARCHIVED"];

  if (status !== undefined && !allowedStatus.includes(status)) {
    throw new BadRequestError("Invalid project status");
  }

  next();
};

module.exports = {
  validateProjectCreationRequest,
  validateProjectId,
  validateProjectUpdateRequest,
};
