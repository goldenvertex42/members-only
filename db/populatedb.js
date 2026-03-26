const { Client } = require("pg");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  isMember BOOLEAN DEFAULT false,
  isAdmin BOOLEAN DEFAULT false
  CONSTRAINT admin_must_be_member CHECK (NOT (isAdmin IS TRUE AND isMember IS FALSE))
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  title VARCHAR(255) NOT NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  message TEXT
);
`;

async function main() {
  const connectionString = process.argv[2] || process.env.DATABASE_URL;
  const client = new Client({ connectionString: connectionString });
  await client.connect();
  const res = await client.query("SELECT current_database(), current_user, inet_server_addr(), inet_server_port();");
  console.log("Connected to:", res.rows[0]);

  try {
    await client.query(SCHEMA);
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