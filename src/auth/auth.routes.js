const express = require("express");
const router = express.Router();
const authController = require("./auth.controller");
const { authenticateToken } = require("../middleware/auth.middleware");
const { authorizeRoles } = require("../middleware/authorize.middleware");
const {
  validateRegisterRequest,
  validateLoginRequest,
} = require("./auth.validator");

router.post(
  "/register",
  validateRegisterRequest,
  authController.handleRegisterRequest,
);

router.post("/login", validateLoginRequest, authController.handleLoginRequest);

module.exports = router;
