const express = require("express");
const router = express.Router();
const authController = require("./auth.controller");
const { validateRegisterRequest } = require("./auth.validator");

router.post(
  "/register",
  validateRegisterRequest,
  authController.handleRegisterRequest,
);

module.exports = router;
