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

module.exports = {
  createProject,
};
