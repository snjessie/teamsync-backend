const express = require("express");
const errorHandler = require("./middleware/error.middleware");
const authRoutes = require("./auth/auth.routes");

const app = express();

app.use(express.json());

app.use("/auth", authRoutes);

app.use(errorHandler);

module.exports = app;
