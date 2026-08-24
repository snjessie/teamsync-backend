const express = require("express");
const router = express.Router();

const { authenticateToken } = require("../middleware/auth.middleware");
const { authorizeRoles } = require("../middleware/authorize.middleware");

const projectMemberController = require("./projectMember.controller");
const { validateProjectId } = require("../projects/project.validator");
const {
  validateAddMemberRequest,
  validateUserId,
  validateProjectMemberQuery,
} = require("./projectMember.validator");

// Adding members
router.post(
  "/:id/members",
  authenticateToken,
  authorizeRoles("MANAGER", "ADMIN"),
  validateProjectId,
  validateAddMemberRequest,
  projectMemberController.addMember,
);

// Remove the member
router.patch(
  "/:id/members/:userId",
  authenticateToken,
  authorizeRoles("MANAGER", "ADMIN"),
  validateProjectId,
  validateUserId,
  projectMemberController.removeMember,
);

// Get all members of a project
router.get(
  "/:id/members",
  authenticateToken,
  authorizeRoles("MANAGER", "ADMIN"),
  validateProjectId,
  validateProjectMemberQuery,
  projectMemberController.getProjectMembers,
);

module.exports = router;
