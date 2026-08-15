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

const getProjectMembers = async ({ organizationId, projectId }) => {
  const project = await projectRepository.getProjectById(
    organizationId,
    projectId,
  );

  if (!project) {
    throw new NotFoundError("Project not found!");
  }

  const members = await projectMemberRepository.getProjectMembers(
    organizationId,
    projectId,
  );

  return members;
};

module.exports = {
  addMember,
  removeMember,
  getProjectMembers,
};
