const projectRepository = require("./project.repository");
const NotFoundError = require("../errors/NotFoundError");

const createProject = async (projectData) => {
  const project = await projectRepository.createProject(projectData);
  return project;
};

const getAllProjects = async ({
  organizationId,
  status,
  page,
  limit,
  search,
  sortBy,
  sortOrder,
}) => {
  console.log("service:", page, limit);
  // Offset calculation
  const offset = (page - 1) * limit;

  const result = await projectRepository.getAllProjects({
    organizationId,
    status,
    page,
    limit,
    offset,
    search,
    sortBy,
    sortOrder,
  });
  return {
    projects: result.projects,
    pagination: {
      page,
      limit,
      total: result.total,
      totalPages: Math.ceil(result.total / limit),
    },
  };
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
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
};
