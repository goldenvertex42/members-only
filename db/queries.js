const pool = require("./pool");

async function insertUser(first, last, email, password) {
  const query = `
    INSERT INTO users (first_name, last_name, email, password) 
    VALUES ($1, $2, $3, $4)
    RETURNING *;
  `;
  const results = await pool.query(query, [first, last, email, password]);
  return results.rows[0];
}

async function getUserByEmail(email) {
  const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  return rows[0];
}

async function getUserById(id) {
  const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
  return rows[0];
}

async function updateUserMembership(id) {
  const query = `
    UPDATE users 
    SET is_member = true
    WHERE id = $1
  `;
  await pool.query(query, [id]);
}

async function getAllMessages(isMember) {
  const query = `
    SELECT 
      m.id,
      m.title, 
      m.message, 
      m.created_at,
      CASE 
          WHEN $1 = true THEN u.first_name || ' ' || u.last_name 
          ELSE 'Anonymous' 
      END AS author_name
    FROM messages m
    JOIN users u ON m.user_id = u.id
    ORDER BY m.created_at DESC;
    `
  const { rows } = await pool.query(query, [isMember]);
  return rows;
}

async function updateUserAdminStatus(id) {
  const query = `
    UPDATE users 
    SET is_admin = true, is_member = true 
    WHERE id = $1
  `;
  await pool.query(query, [id]);
}

async function createMessage(title, message, userId) {
  const query = `
    INSERT INTO messages (title, message, user_id, created_at) 
    VALUES ($1, $2, $3, now())
  `;
  await pool.query(query, [title, message, userId]);
}

async function deleteMessage(messageId) {
  await pool.query("DELETE FROM messages WHERE id = $1", [messageId]); 
}

module.exports = {
  insertUser,
  getUserByEmail,
  getUserById,
  updateUserMembership,
  getAllMessages,
  updateUserAdminStatus,
  createMessage,
  deleteMessage
}
