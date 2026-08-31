const projectMemberRepository = require("./projectMember.repository");
const projectRepository = require("../projects/project.repository");
const taskRepository = require("../tasks/task.repository");

const pool = require("../config/database");

const NotFoundError = require("../errors/NotFoundError");
const ForbiddenError = require("../errors/ForbiddenError");
const ConflictError = require("../errors/ConflictError");

const addMember = async ({ organizationId, projectId, userId }) => {
  const project = await projectRepository.getProjectById(
    organizationId,
    projectId,
  );

  if (!project) {
    throw new NotFoundError("Project not found!");
  }

  const user = await projectMemberRepository.getUserById(userId);

  if (!user) {
    throw new NotFoundError("User not found!");
  }
  // checking userId availability on organizationId
  if (user.organization_id !== organizationId) {
    throw new ForbiddenError("User does not belong to this organization");
  }

  const active = await projectMemberRepository.activeMember(projectId, userId);

  if (active) {
    throw new ConflictError("User already in this project");
  }

  const membership = await projectMemberRepository.addMember(projectId, userId);

  return membership;
};

const removeMember = async ({ organizationId, projectId, userId }) => {
  const project = await projectRepository.getProjectById(
    organizationId,
    projectId,
  );

  if (!project) {
    throw new NotFoundError("Project not found!");
  }

  const user = await projectMemberRepository.getUserById(userId);

  console.log("USER ID:", userId);
  console.log("USER FROM DB:", user);
  if (!user) {
    throw new NotFoundError("User not found!");
  }

  if (user.organization_id !== organizationId) {
    throw new ForbiddenError("User does not belong to this organization");
  }

  // Start transaction
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the membership row
    const active = await projectMemberRepository.activeMember(
      projectId,
      userId,
      client,
      true,
    );

    console.log("LOCK ACQUIRED:", userId);

    await new Promise((resolve) => setTimeout(resolve, 10000));

    if (!active) {
      throw new ConflictError("User is not an active member of this project");
    }

    // Remove member from project
    const userRemoved = await projectMemberRepository.removeMember({
      projectId,
      userId,
      db: client,
    });

    // Unassign their tasks
    await taskRepository.unassignTasksFromMember({
      projectId,
      userId,
      db: client,
    });

    // Everything succeeded
    await client.query("COMMIT");

    return userRemoved;
  } catch (error) {
    // Something failed -> undo everything
    await client.query("ROLLBACK");

    throw error;
  } finally {
    // Give connection back to pool
    client.release();
  }
};

const getProjectMembers = async ({
  organizationId,
  projectId,
  search,
  page,
  limit,
}) => {
  const project = await projectRepository.getProjectById(
    organizationId,
    projectId,
  );

  if (!project) {
    throw new NotFoundError("Project not found!");
  }

  // Offset calculation
  const offset = (page - 1) * limit;

  const result = await projectMemberRepository.getProjectMembers({
    organizationId,
    projectId,
    search,
    limit,
    offset,
  });

  return {
    members: result.members,
    pagination: {
      page,
      limit,
      total: result.total,
      totalPages: Math.ceil(result.total / limit),
    },
  };
};

module.exports = {
  addMember,
  removeMember,
  getProjectMembers,
};
