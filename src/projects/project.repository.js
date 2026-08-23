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

const getAllProjects = async ({
  organizationId,
  status,
  offset,
  limit,
  search,
  sortBy,
  sortOrder,
}) => {
  console.log("offset, limit", { offset, limit });
  const conditions = ["organization_id = $1"];
  const values = [organizationId];

  if (status !== undefined) {
    conditions.push(`status = $${values.length + 1}`);
    values.push(status);
  }

  if (search !== undefined) {
    conditions.push(`
        (
          name ILIKE $${values.length + 1}
          OR description ILIKE $${values.length + 1}
        )
      `);

    values.push(`%${search}%`);
  }

  const whereClause = conditions.join(" AND ");

  const projectQuery = `
    SELECT *
    FROM projects
    WHERE ${whereClause}
    ORDER BY ${sortBy} ${sortOrder}
    LIMIT $${values.length + 1}
    OFFSET $${values.length + 2}
    `;

  values.push(limit, offset);

  const projectResult = await pool.query(projectQuery, values);

  const countQuery = `
    SELECT COUNT(*) AS total
    FROM projects
    WHERE ${whereClause}
    `;

  const countResult = await pool.query(
    countQuery,
    values.slice(0, values.length - 2),
  );

  return {
    projects: projectResult.rows,
    total: Number(countResult.rows[0].total),
  };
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
