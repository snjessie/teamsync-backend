const taskRepository = require("./task.repository");
const projectRepository = require("../projects/project.repository");
const projectMemberRepository = require("../projectMember/projectMember.repository");

const NotFoundError = require("../errors/NotFoundError");
const ForbiddenError = require("../errors/ForbiddenError");
const BadRequestError = require("../errors/BadRequestError");

const createTask = async ({
  projectId,
  organizationId,
  createdBy,
  title,
  description,
  assigneeId,
  priority,
  dueDate,
}) => {
  const project = await projectRepository.getProjectById(
    organizationId,
    projectId,
  );

  if (!project) {
    throw new NotFoundError("Project not found!");
  }

  // Check task due date
  if (dueDate !== undefined) {
    const today = new Date().toISOString().split("T")[0];

    if (dueDate < today) {
      throw new BadRequestError("Task due date cannot be before today");
    }

    if (dueDate > project.due_date) {
      throw new BadRequestError(
        "Task due date cannot be after project due date",
      );
    }
  }

  if (assigneeId != undefined) {
    const user = await projectMemberRepository.getUserById(assigneeId);

    if (!user) {
      throw new NotFoundError("User not found!");
    }

    if (user.organization_id !== organizationId) {
      throw new ForbiddenError("User does not belong to this organization");
    }

    const active = await projectMemberRepository.activeMember(
      projectId,
      userId,
    );

    console.log({
      projectId,
      assigneeId,
      active,
    });

    if (!active) {
      throw new ForbiddenError(
        "Assignee Id is not an active member of this project",
      );
    }
  }

  const task = await taskRepository.createTask({
    projectId,
    createdBy,
    title,
    description,
    assigneeId,
    priority: priority ?? "MEDIUM",
    dueDate,
  });

  return task;
};

const getAllTasks = async ({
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
}) => {
  const project = await projectRepository.getProjectById(
    organizationId,
    projectId,
  );

  if (!project) {
    throw new NotFoundError("Project not found");
  }

  // Offset calculation
  const offset = (page - 1) * limit;

  const result = await taskRepository.getAllTasks({
    projectId,
    limit,
    offset,
    status,
    priority,
    assigneeId,
    unassigned,
    search,
    sortBy,
    sortOrder,
  });

  return {
    tasks: result.tasks,
    pagination: {
      page,
      limit,
      total: result.total,
      totalPages: Math.ceil(result.total / limit),
    },
  };
};

const updateTask = async ({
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
}) => {
  // Get existing task
  const task = await taskRepository.getTaskById(taskId);

  if (!task) {
    throw new NotFoundError("Task not found!");
  }

  // Check organization
  const projectId = task.project_id;

  const project = await projectRepository.getProjectById(
    organizationId,
    projectId,
  );

  if (!project) {
    throw new NotFoundError("Project not found!");
  }

  // Check due_date
  if (dueDate !== undefined) {
    const taskCreatedDate = new Date(task.created_at)
      .toISOString()
      .split("T")[0];

    if (dueDate < taskCreatedDate) {
      throw new BadRequestError(
        "Task due date cannot be before task creation date",
      );
    }

    if (dueDate > project.due_date) {
      throw new BadRequestError(
        "Task due date cannot be after project due date",
      );
    }
  }

  // Check permission
  if (role === "MEMBER" && task.assignee_id !== userId) {
    throw new ForbiddenError("You can only update tasks assigned to you");
  }

  if (role === "MEMBER" && assigneeId !== undefined) {
    throw new ForbiddenError("Members cannot change task assignees");
  }

  // If assignee is being changed, validate the new assignee
  if (assigneeId !== undefined) {
    const user = await projectMemberRepository.getUserById(assigneeId);

    if (!user) {
      throw new NotFoundError("User not found!");
    }

    if (user.organization_id !== organizationId) {
      throw new ForbiddenError("User does not belong to this organization");
    }

    const active = await projectMemberRepository.activeMember(
      projectId,
      userId,
    );

    console.log({
      projectId,
      assigneeId,
      active,
    });

    if (!active) {
      throw new ForbiddenError(
        "Assignee is not an active member of this project",
      );
    }
  }

  // Repository update
  const updatedTask = await taskRepository.updateTask({
    taskId,
    title,
    description,
    assigneeId,
    status,
    priority,
    dueDate,
  });

  return updatedTask;
};

const deleteTask = async ({ organizationId, taskId }) => {
  const task = await taskRepository.getTaskById(taskId);

  if (!task) {
    throw new NotFoundError("Task not found!");
  }

  const projectId = task.project_id;

  const project = await projectRepository.getProjectById(
    organizationId,
    projectId,
  );

  if (!project) {
    throw new NotFoundError("Project not found!");
  }

  const deletedTask = await taskRepository.deleteTask(taskId);

  return deletedTask;
};

module.exports = {
  createTask,
  getAllTasks,
  updateTask,
  deleteTask,
};
