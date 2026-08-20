const pool = require("../config/database");

const createComment = async ({ taskId, userId, content }) => {
  const query = `
        INSERT INTO comments(
            task_id,
            user_id,
            content
        )
        VALUES ($1, $2, $3) 
        RETURNING *   
        `;

  const values = [taskId, userId, content];
  const result = await pool.query(query, values);

  return result.rows[0];
};

const getCommentsByTask = async (taskId) => {
  const query = `
        SELECT *
        FROM comments
        WHERE task_id = $1
        ORDER BY created_at ASC
     `;

  const values = [taskId];
  const result = await pool.query(query, values);

  return result.rows;
};

const getCommentById = async (commentId) => {
  const query = `
        SELECT *
        FROM comments
        WHERE id = $1
        `;
  const values = [commentId];
  const result = await pool.query(query, values);

  return result.rows[0] || null;
};

const updateComment = async ({ commentId, content }) => {
  const query = `
        UPDATE comments
        SET 
            content = $1,
            updated_at = NOW()
        WHERE id = $2
        RETURNING *    
        `;

  const values = [content, commentId];
  const result = await pool.query(query, values);

  return result.rows[0] || null;
};

const deleteComment = async (commentId) => {
  const query = `
    DELETE FROM comments
    WHERE id = $1
    RETURNING *
    `;

  const values = [commentId];
  const result = await pool.query(query, values);

  return result.rows[0] || null;
};

module.exports = {
  createComment,
  getCommentsByTask,
  getCommentById,
  updateComment,
  deleteComment,
};
