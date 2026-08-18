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

const getAllProjects = async (organizationId) => {
  const query = `
    SELECT *
    FROM projects
    WHERE organization_id = $1
    ORDER BY created_at DESC
    `;

  const values = [organizationId];
  const result = await pool.query(query, values);

  return result.rows;
};

const getProjectById = async (organizationId, projectId) => {
  const query = `
    SELECT
      id,
      organization_id,
      manager_id,
      name,
      description,
      status,
      start_date::text AS start_date,
      due_date::text AS due_date,
      created_at,
      updated_at
    FROM projects
    WHERE organization_id = $1
    AND id = $2 
    `;

  const values = [organizationId, projectId];
  const result = await pool.query(query, values);

  return result.rows[0] || null;
};

const updateProject = async (projectData) => {
  const {
    organizationId,
    projectId,
    name,
    description,
    startDate,
    dueDate,
    status,
  } = projectData;

  const updates = [];
  const values = [];

  if (name !== undefined) {
    updates.push(`name = $${values.length + 1}`);
    values.push(name);
  }

  if (description !== undefined) {
    updates.push(`description = $${values.length + 1}`);
    values.push(description);
  }

  if (startDate !== undefined) {
    updates.push(`start_date = $${values.length + 1}`);
    values.push(startDate);
  }

  if (dueDate !== undefined) {
    updates.push(`due_date = $${values.length + 1}`);
    values.push(dueDate);
  }

  if (status !== undefined) {
    updates.push(`status = $${values.length + 1}`);
    values.push(status);
  }

  const projectIdPlaceholder = values.length + 1;
  values.push(projectId);

  const organizationIdPlaceholder = values.length + 1;
  values.push(organizationId);

  const query = `
    UPDATE projects
    SET ${updates.join(", ")}
    WHERE id = $${projectIdPlaceholder}
      AND organization_id = $${organizationIdPlaceholder}
    RETURNING *
    `;

  const result = await pool.query(query, values);

  return result.rows[0];
};

module.exports = {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
};
