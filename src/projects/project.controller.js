const projectService = require("./project.service");

const createProject = async (req, res, next) => {
  try {
    const { organizationId, id: managerId } = req.user;

    const project = await projectService.createProject({
      organizationId,
      managerId,
      ...req.body,
    });

    res.status(201).json({
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    next(error);
  }
};

const getAllProjects = async (req, res, next) => {
  try {
    const { organizationId } = req.user;
    const { status, search } = req.query;
    const { page, limit } = req.pagination;
    const { sortBy, sortOrder } = req.sorting;

    console.log("CONTROLLER:", page, limit);

    const result = await projectService.getAllProjects({
      organizationId,
      status,
      page,
      limit,
      search,
      sortBy,
      sortOrder,
    });

    res.status(200).json({
      projects: result.projects,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getProjectById = async (req, res, next) => {
  try {
    const { organizationId } = req.user;

    const { id: projectId } = req.params;

    const project = await projectService.getProjectById(
      organizationId,
      projectId,
    );

    res.status(200).json({
      project,
    });
  } catch (error) {
    next(error);
  }
};

const updateProject = async (req, res, next) => {
  try {
    const { organizationId } = req.user;

    const { id: projectId } = req.params;

    const project = await projectService.updateProject({
      organizationId,
      projectId,
      ...req.body,
    });
    res.status(200).json({
      message: "Project updated successfully",
      project,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
};
