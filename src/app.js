const express = require("express");
const errorHandler = require("./middleware/errorHandler.middleware");
const authRoutes = require("./auth/auth.routes");
const projectRoutes = require("./projects/project.routes");
const projectMemberRoutes = require("./projectMember/projectMember.routes");
const taskRoutes = require("./tasks/task.routes");
const commentRoutes = require("./comments/comment.routes");
const requestLogger = require("./middleware/requestLogger.middleware");

const app = express();

app.use(express.json());

app.use(requestLogger);

app.use("/auth", authRoutes);
app.use("/projects", projectRoutes);
app.use("/projects", projectMemberRoutes);
app.use("/", taskRoutes);
app.use("/comments", commentRoutes);

app.use(errorHandler);

module.exports = app;
