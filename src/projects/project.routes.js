const express = require("express");
const router = express.Router();
const { authenticateToken } = require("../middleware/auth.middleware");
const { authorizeRoles } = require("../middleware/authorize.middleware");
const projectController = require("./project.controller");
const {
  validateProjectCreationRequest,
  validateProjectId,
  validateProjectUpdateRequest,
  validateProjectQuery,
} = require("./project.validator");

router.post(
  "/",
  authenticateToken,
  authorizeRoles("MANAGER", "ADMIN"),
  validateProjectCreationRequest,
  projectController.createProject,
);

router.get(
  "/",
  authenticateToken,
  validateProjectQuery,
  projectController.getAllProjects,
);

router.get(
  "/:id",
  authenticateToken,
  validateProjectId,
  projectController.getProjectById,
);

router.patch(
  "/:id",
  authenticateToken,
  authorizeRoles("MANAGER", "ADMIN"),
  validateProjectId,
  validateProjectUpdateRequest,
  projectController.updateProject,
);

module.exports = router;
