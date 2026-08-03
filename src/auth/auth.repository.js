const pool = require("../config/database");

const findByEmail = async (email) => {
  const query = `SELECT * 
  FROM users
   WHERE email = $1`;

  const values = [email];
  const result = await pool.query(query, values);
  return result.rows[0] || null;
};

const createUser = async (newUserData) => {
  const query = `INSERT INTO users (organization_id, name, email, password_hash) 
    VALUES ($1, $2, $3, $4) 
    RETURNING *`;
  const values = [
    newUserData.organizationId,
    newUserData.name,
    newUserData.email,
    newUserData.passwordHash,
  ];
  const result = await pool.query(query, values);
  return result.rows[0] || null;
};

module.exports = {
  findByEmail,
  createUser,
};
