const pool = require("../config/database");

const createTask = async ({
  projectId,
  assigneeId,
  createdBy,
  title,
  description,
  priority,
  dueDate,
}) => {
  const query = `
        INSERT INTO tasks (
            project_id,
            assignee_id,
            created_by,
            title,
            description,
            priority,
            due_date
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
        `;

  const values = [
    projectId,
    assigneeId,
    createdBy,
    title,
    description,
    priority,
    dueDate,
  ];
  console.log("REPOSITORY VALUES:", values);

  const result = await pool.query(query, values);

  return result.rows[0];
};

const getAllTasks = async ({
  projectId,
  limit,
  offset,
  status,
  priority,
  assigneeId,
  unassigned,
  search,
  sortBy,
  sortOrder,
}) => {
  const conditions = ["project_id = $1"];
  const values = [projectId];

  if (status !== undefined) {
    conditions.push(`status = $${values.length + 1}`);
    values.push(status);
  }

  if (priority !== undefined) {
    conditions.push(`priority = $${values.length + 1}`);
    values.push(priority);
  }

  if (assigneeId !== undefined) {
    conditions.push(`assignee_id = $${values.length + 1}`);
    values.push(assigneeId);
  }

  if (unassigned === "true") {
    conditions.push("assignee_id IS NULL");
  }

  if (unassigned === "false") {
    conditions.push("assignee_id IS NOT NULL");
  }

  if (search !== undefined) {
    conditions.push(`
      (
        title ILIKE $${values.length + 1}
        OR description ILIKE $${values.length + 1}
      )
    `);
    values.push(`%${search}%`);
  }

  const whereClause = conditions.join(" AND ");

  const tasksQuery = `
      SELECT *
      FROM tasks
      WHERE ${whereClause}
      ORDER BY ${sortBy} ${sortOrder}
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
      `;

  values.push(limit, offset);

  const tasksResult = await pool.query(tasksQuery, values);

  const countQuery = `
    SELECT COUNT(*) AS total
    FROM tasks
    WHERE ${whereClause}
    `;

  const countResult = await pool.query(
    countQuery,
    values.slice(0, values.length - 2), // discarding last two of them (limit and offset)
  );

  return {
    tasks: tasksResult.rows,
    total: Number(countResult.rows[0].total),
  };
};

const getTaskById = async (taskId) => {
  const query = `
    SELECT *
    FROM tasks
    WHERE task_id = $1
    `;

  const values = [taskId];
  const result = await pool.query(query, values);

  return result.rows[0] || null;
};

const updateTask = async ({
  taskId,
  title,
  description,
  assigneeId,
  status,
  priority,
  dueDate,
}) => {
  const updates = [];
  const values = [];

  if (assigneeId !== undefined) {
    updates.push(`assignee_id = $${values.length + 1}`);
    values.push(assigneeId);
  }

  if (title !== undefined) {
    updates.push(`title = $${values.length + 1}`);
    values.push(title);
  }

  if (description !== undefined) {
    updates.push(`description = $${values.length + 1}`);
    values.push(description);
  }

  if (status !== undefined) {
    updates.push(`status = $${values.length + 1}`);
    values.push(status);
  }

  if (priority !== undefined) {
    updates.push(`priority = $${values.length + 1}`);
    values.push(priority);
  }

  if (dueDate !== undefined) {
    updates.push(`due_date = $${values.length + 1}`);
    values.push(dueDate);
  }

  values.push(taskId);

  const query = `
    UPDATE tasks 
    SET ${updates.join(", ")},
      updated_at = NOW()
    WHERE task_id = $${values.length}
    RETURNING *
    `;

  const result = await pool.query(query, values);

  return result.rows[0] || null;
};

const deleteTask = async (taskId) => {
  const query = `
    DELETE FROM tasks
    WHERE task_id = $1
    RETURNING *
    `;

  const values = [taskId];
  const result = await pool.query(query, values);

  return result.rows[0] || null;
};

const unassignTasksFromMember = async ({ projectId, userId, db = pool }) => {
  const query = `
    UPDATE tasks
    SET
      assignee_id = NULL,
      updated_at = NOW()
    WHERE project_id = $1
     AND assignee_id = $2
    RETURNING *   
  `;

  const values = [projectId, userId];

  const result = await db.query(query, values);

  return result.rows;
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  unassignTasksFromMember,
};
