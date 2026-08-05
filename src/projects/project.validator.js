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

module.exports = {
  validateProjectCreationRequest,
};
