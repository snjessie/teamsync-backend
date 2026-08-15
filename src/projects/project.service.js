const projectRepository = require("./project.repository");
const NotFoundError = require("../errors/NotFoundError");

const createProjects = async (projectData) => {
  const project = await projectRepository.createProjects(projectData);
  return project;
};

const getAllProjects = async (organizationId) => {
  const project = await projectRepository.getAllProjects(organizationId);
  return project;
};

const getProjectById = async (organizationId, projectId) => {
  const project = await projectRepository.getProjectById(
    organizationId,
    projectId,
  );
  if (!project) {
    throw new NotFoundError("Project in this ID not found");
  }
  return project;
};

const updateProject = async (projectData) => {
  const { organizationId, projectId } = projectData;

  const project = await projectRepository.getProjectById(
    organizationId,
    projectId,
  );
  if (!project) {
    throw new NotFoundError("Project Not Found");
  }
  const updatedProject = await projectRepository.updateProject(projectData);
  return updatedProject;
};

module.exports = {
  createProjects,
  getAllProjects,
  getProjectById,
  updateProject,
};
