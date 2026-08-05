const express = require("express");
const router = express.Router();
const { authenticateToken } = require("../middleware/auth.middleware");
const { authorizeRoles } = require("../middleware/authorize.middleware");
const projectController = require("./project.controller");
const { validateProjectCreationRequest } = require("./project.validator");

router.post(
  "/",
  authenticateToken,
  authorizeRoles("MANAGER", "ADMIN"),
  validateProjectCreationRequest,
  projectController.createProject,
);

module.exports = router;
