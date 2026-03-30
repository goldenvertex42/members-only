const { Client } = require("pg");
const bcrypt = require('bcryptjs');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  is_member BOOLEAN DEFAULT false,
  is_admin BOOLEAN DEFAULT false
  CONSTRAINT admin_must_be_member CHECK (NOT (is_admin IS TRUE AND is_member IS FALSE))
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  title VARCHAR(255) NOT NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  message TEXT
);
`;

async function seedUsers(client) { // Pass client to the function
  const hashedPassword = await bcrypt.hash("password123", 10);
  
  const query = `
    INSERT INTO users (first_name, last_name, email, password)
    VALUES ($1, $2, $3, $4)
  `;
  
  await client.query(query, ["John", "Doe", "test@member.com", hashedPassword]);
  await client.query(query, ["Denver", "Clark", "fabled93@gmail.com", hashedPassword]);
  await client.query(query, ["Joe", "Dirt", "jdirt@gmail.com", hashedPassword]);

  console.log("Users seeded!");
}

async function seedMessages(client) { // Pass client to the function
  const messages = [
    { title: "Hello", body: "First Message!", userId: 1 },
    { title: "New Guy", body: "Happy to be here!", userId: 2 },
    { title: "Excited", body: "Can't wait to contribute!", userId: 3 }
  ];

  const query = `
    INSERT INTO messages (title, message, user_id)
    VALUES ($1, $2, $3)
  `;

  for (const m of messages) {
    await client.query(query, [m.title, m.body, m.userId]);
  }

  console.log("Messages seeded!");
}

async function main() {
  const connectionString = process.argv[2] || process.env.DATABASE_URL;
  const client = new Client({ connectionString: connectionString });
  await client.connect();
  const res = await client.query("SELECT current_database(), current_user, inet_server_addr(), inet_server_port();");
  console.log("Connected to:", res.rows[0]);

  try {
    await client.query('BEGIN'); // Start a transaction
    await client.query(SCHEMA);
    await seedUsers(client); // Pass client to seedUsers
    await seedMessages(client); // Pass client to seedMessages
    await client.query('COMMIT'); // Commit the transaction
    console.log("✅ Database populated successfully!");
  } catch (err) {
    await client.query('ROLLBACK');
    console.error("❌ Error during seeding:");
    console.error(err.message);
  } finally {
    await client.end();
    console.log("Done.");
  }
}

main();