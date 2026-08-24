const projectMemberRepository = require("./projectMember.repository");
const projectRepository = require("../projects/project.repository");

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
  if (!user) {
    throw new NotFoundError("User not found!");
  }

  if (user.organization_id !== organizationId) {
    throw new ForbiddenError("User does not belong to this organization");
  }

  const active = await projectMemberRepository.activeMember(projectId, userId);

  if (!active) {
    throw new ConflictError("User is not an active member of this project");
  }

  const userRemoved = await projectMemberRepository.removeMember(
    projectId,
    userId,
  );
  return userRemoved;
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
      totalPage: Math.ceil(result.total / limit),
    },
  };
};

module.exports = {
  addMember,
  removeMember,
  getProjectMembers,
};
