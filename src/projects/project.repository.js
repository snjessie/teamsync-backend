const pool = require("../config/database");
const ConflictError = require("../errors/ConflictError");

const createProject = async (projectData) => {
  try {
    const { organizationId, managerId, name, description, startDate, dueDate } =
      projectData;

    const query = `INSERT INTO projects (organization_id, manager_id, name, description, start_date, due_date)
    VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`;

    const values = [
      organizationId,
      managerId,
      name,
      description,
      startDate,
      dueDate,
    ];
    const result = await pool.query(query, values);

    return result.rows[0];
  } catch (error) {
    if (error.code === "23505") {
      throw new ConflictError("Project with the same name already exists");
    }
    throw error;
  }
};

module.exports = {
  createProject,
};
