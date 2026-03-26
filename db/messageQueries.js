const pool = require("./pool");

async function getAllMessages(isMember) {
  const query = `
    SELECT 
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

module.exports = {
  getAllMessages
}