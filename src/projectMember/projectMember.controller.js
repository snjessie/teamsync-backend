const projectMemberService = require("./projectMember.service");

const addMember = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const { organizationId } = req.user;
    const { userId } = req.body;

    const membership = await projectMemberService.addMember({
      organizationId,
      projectId,
      userId,
    });

    res.status(201).json({
      message: "Member added successfully",
      membership,
    });
  } catch (error) {
    next(error);
  }
};

const removeMember = async (req, res, next) => {
  try {
    const { organizationId } = req.user;
    const { id: projectId, userId } = req.params;

    const userRemoved = await projectMemberService.removeMember({
      organizationId,
      projectId,
      userId,
    });

    res.status(200).json({
      message: "Member removed successfully",
      userRemoved,
    });
  } catch (error) {
    next(error);
  }
};

const getProjectMembers = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const { organizationId } = req.user;

    const members = await projectMemberService.getProjectMembers({
      organizationId,
      projectId,
    });
    res.status(200).json({
      members,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addMember,
  removeMember,
  getProjectMembers,
};
