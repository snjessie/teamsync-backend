const validator = require("validator");
const BadRequestError = require("../errors/BadRequestError");

//Registration validation middleware
const validateRegisterRequest = (req, res, next) => {
  const organizationId = req.body.organizationId?.trim();
  const name = req.body.name?.trim();
  const email = req.body.email?.trim();
  const password = req.body.password;

  // Required fields
  if (!organizationId) {
    throw new BadRequestError("Organization ID is required");
  }

  if (!name) {
    throw new BadRequestError("Name is required");
  }

  if (!email) {
    throw new BadRequestError("Email is required");
  }

  if (!password) {
    throw new BadRequestError("Password is required");
  }

  // Format validation
  if (!validator.isUUID(organizationId)) {
    throw new BadRequestError("Invalid organization ID");
  }

  if (!validator.isEmail(email)) {
    throw new BadRequestError("Invalid email address");
  }

  if (password.length < 8) {
    throw new BadRequestError("Password must be at least 8 characters long");
  }

  // Normalize request body
  req.body.organizationId = organizationId;
  req.body.name = name;
  req.body.email = email;

  next();
};

// Login validation middleware
const validateLoginRequest = (req, res, next) => {
  const email = req.body.email?.trim();
  const password = req.body.password;

  // Required fields
  if (!email) {
    throw new BadRequestError("Email is required");
  }

  if (!password) {
    throw new BadRequestError("Password is required");
  }

  // Format validation
  if (!validator.isEmail(email)) {
    throw new BadRequestError("Invalid email address");
  }

  // Normalize request body
  req.body = {
    email,
    password,
  };

  next();
};

module.exports = {
  validateRegisterRequest,
  validateLoginRequest,
};
