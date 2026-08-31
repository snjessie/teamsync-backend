const pool = require("../config/database");
const ConflictError = require("../errors/ConflictError");

const getUserById = async (userId) => {
  const query = `
        SELECT id, organization_id
        FROM users
        WHERE id = $1
        `;

  const values = [userId];
  const result = await pool.query(query, values);

  return result.rows[0] || null;
};

const activeMember = async (projectId, userId, db = pool, lock = false) => {
  const query = `
        SELECT  id
        FROM project_members
        WHERE project_id = $1 
            AND user_id = $2
            AND left_at is NULL
        ${lock ? "FOR UPDATE" : ""}    
        `;

  const values = [projectId, userId];
  const result = await db.query(query, values);

  return result.rows[0] || null;
};

const addMember = async (projectId, userId) => {
  const query = `
        INSERT INTO project_members (project_id, user_id)
        VALUES ($1, $2)
        RETURNING *
        `;

  const values = [projectId, userId];
  const result = await pool.query(query, values);

  return result.rows[0];
};

const removeMember = async ({ projectId, userId, db = pool }) => {
  const query = `
    UPDATE project_members
    SET left_at = CURRENT_DATE
    WHERE project_id = $1
      AND user_id = $2
      AND left_at IS NULL
    RETURNING *  
    `;

  const values = [projectId, userId];
  const result = await db.query(query, values);

  return result.rows[0];
};

const getProjectMembers = async ({
  organizationId,
  projectId,
  search,
  limit,
  offset,
}) => {
  const conditions = [
    "p.id = $1",
    "p.organization_id = $2",
    "pm.left_at IS NULL",
  ];

  const values = [projectId, organizationId];

  if (search !== undefined) {
    conditions.push(`
      (
        u.name ILIKE $${values.length + 1}
        OR u.email ILIKE $${values.length + 1}
      )
      `);
    values.push(`%${search}%`);
  }

  const whereClause = conditions.join(" AND ");

  const membersQuery = `
    SELECT u.id, u.name, u.email, u.role, pm.joined_at
    FROM project_members pm
    JOIN projects p
      ON p.id = pm.project_id
    JOIN users u
      ON u.id = pm.user_id

    WHERE ${whereClause}
    ORDER BY pm.joined_at ASC
    LIMIT $${values.length + 1}
    OFFSET $${values.length + 2}
    `;

  values.push(limit, offset);

  const membersResult = await pool.query(membersQuery, values);

  const countQuery = `
    SELECT COUNT(*) AS total
    FROM project_members pm
    JOIN projects p
      ON p.id = pm.project_id
    JOIN users u
      ON u.id = pm.user_id
    WHERE ${whereClause}    
  `;

  const countResult = await pool.query(
    countQuery,
    values.slice(0, values.length - 2),
  );

  return {
    members: membersResult.rows,
    total: Number(countResult.rows[0].total),
  };
};

module.exports = {
  getUserById,
  activeMember,
  addMember,
  removeMember,
  getProjectMembers,
};
