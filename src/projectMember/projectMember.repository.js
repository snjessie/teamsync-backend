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

const activeMember = async (projectId, userId) => {
  const query = `
        SELECT  id
        FROM project_members
        WHERE project_id = $1 
            AND user_id = $2
            AND left_at is NULL
        `;

  const values = [projectId, userId];
  const result = await pool.query(query, values);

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

const removeMember = async (projectId, userId) => {
  const query = `
    UPDATE project_members
    SET left_at = CURRENT_DATE
    WHERE project_id = $1
      AND user_id = $2
      AND left_at IS NULL
    RETURNING *  
    `;

  const values = [projectId, userId];
  const result = await pool.query(query, values);

  return result.rows[0];
};

const getProjectMembers = async (organizationId, projectId) => {
  const query = `
    SELECT u.id, u.name, u.email, u.role, pm.joined_at
    FROM project_members pm
    JOIN projects p
      ON p.id = pm.project_id
    JOIN users u
      ON u.id = pm.user_id 
      
    WHERE p.id = $1
      AND p.organization_id = $2
      AND pm.left_at IS NULL
    ORDER BY pm.joined_at ASC  
    `;

  const values = [projectId, organizationId];
  const result = await pool.query(query, values);

  return result.rows;
};

module.exports = {
  getUserById,
  activeMember,
  addMember,
  removeMember,
  getProjectMembers,
};
