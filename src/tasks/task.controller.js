const taskService = require("./task.service");

const createTask = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const { id: createdBy, organizationId } = req.user;
    const { title, description, assigneeId, priority, dueDate } = req.body;

    const task = await taskService.createTask({
      projectId,
      organizationId,
      createdBy,
      title,
      description,
      assigneeId,
      priority,
      dueDate,
    });

    res.status(201).json({
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    next(error);
  }
};

const getAllTasks = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const { organizationId } = req.user;
    const { status, priority, assigneeId, unassigned, search } = req.query;
    const { page, limit } = req.pagination;
    const { sortBy, sortOrder } = req.sorting;

    const result = await taskService.getAllTasks({
      organizationId,
      projectId,
      page,
      limit,
      status,
      priority,
      assigneeId,
      unassigned,
      search,
      sortBy,
      sortOrder,
    });

    res.status(200).json({
      tasks: result.tasks,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const { id: userId, role, organizationId } = req.user;

    const { title, description, assigneeId, status, priority, dueDate } =
      req.body;

    const task = await taskService.updateTask({
      taskId,
      userId,
      role,
      organizationId,
      title,
      description,
      assigneeId,
      status,
      priority,
      dueDate,
    });

    res.status(200).json({
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const { organizationId } = req.user;

    const deletedTask = await taskService.deleteTask({
      organizationId,
      taskId,
    });

    res.status(200).json({
      message: "Task deleted successfully",
      task: deletedTask,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getAllTasks,
  updateTask,
  deleteTask,
};
