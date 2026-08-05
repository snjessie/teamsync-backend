const projectRepository = require("./project.repository");
const ConflictError = require("../errors/ConflictError");

const createProject = async (projectData) => {
  const project = await projectRepository.createProject(projectData);
  return project;
};

module.exports = {
  createProject,
};
