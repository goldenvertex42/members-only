const pool = require("./pool");

async function insertUser(first, last, email, password) {
  const query = `
    INSERT INTO categories (first_name, last_name, email, password) 
    VALUES ($1, $2, $3 $4)
  `;
  await pool.query(query, [first, last, email, password]);
}

module.exports = {
  insertUser,
}
