const express = require("express");
const errorHandler = require("./middleware/errorHandler.middleware");
const authRoutes = require("./auth/auth.routes");
const projectRoutes = require("./projects/project.routes");

const app = express();

app.use(express.json());

app.use("/auth", authRoutes);
app.use("/projects", projectRoutes);

app.use(errorHandler);

module.exports = app;
