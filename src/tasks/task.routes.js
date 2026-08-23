const express = require("express");
const router = express.Router();

const { authenticateToken } = require("../middleware/auth.middleware");
const { authorizeRoles } = require("../middleware/authorize.middleware");
const taskController = require("./task.controller");
const { validateProjectId } = require("../projects/project.validator");
const {
  validateTaskCreationRequest,
  validateTaskId,
  validateTaskUpdateRequest,
  validateTaskQuery,
} = require("./task.validator");

router.post(
  "/projects/:id/tasks",
  authenticateToken,
  authorizeRoles("MANAGER", "ADMIN"),
  validateProjectId,
  validateTaskCreationRequest,
  taskController.createTask,
);

router.get(
  "/projects/:id/tasks",
  authenticateToken,
  validateProjectId,
  validateTaskQuery,
  taskController.getAllTasks,
);

router.patch(
  "/tasks/:taskId",
  authenticateToken,
  validateTaskId,
  validateTaskUpdateRequest,
  taskController.updateTask,
);

router.delete(
  "/tasks/:taskId",
  authenticateToken,
  authorizeRoles("MANAGER", "ADMIN"),
  validateTaskId,
  taskController.deleteTask,
);

module.exports = router;
