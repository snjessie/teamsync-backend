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

const getCommentsByTask = async ({ taskId, search, limit, offset }) => {
  const conditions = ["task_id = $1"];
  const values = [taskId];

  if (search !== undefined) {
    conditions.push(`content ILIKE $${values.length + 1}`);
    values.push(`%${search}%`);
  }

  const whereClause = conditions.join(" AND ");

  const commentsQuery = `
        SELECT *
        FROM comments
        WHERE ${whereClause}
        ORDER BY created_at ASC
        LIMIT $${values.length + 1}
        OFFSET $${values.length + 2}
     `;

  values.push(limit, offset);

  const commentsResult = await pool.query(commentsQuery, values);

  const countQuery = `
    SELECT COUNT(*) AS total
    FROM comments
    WHERE ${whereClause}
    `;

  const countResult = await pool.query(
    countQuery,
    values.slice(0, values.length - 2),
  );

  return {
    comments: commentsResult.rows,
    total: countResult.rows[0].total,
  };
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
