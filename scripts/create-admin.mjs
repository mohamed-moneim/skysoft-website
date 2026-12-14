// Create an admin user or reset an existing admin's password.
// Usage: npm run create-admin -- you@example.com "StrongPassword" "Your Name"
import "dotenv/config";
import { existsSync } from "node:fs";
import { config } from "dotenv";
import pg from "pg";
import bcrypt from "bcryptjs";

if (existsSync(".env.local")) config({ path: ".env.local", override: true });

const [email, password, name = "Admin"] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.error('Usage: npm run create-admin -- email@example.com "password (8+ chars)" "Name"');
  process.exit(1);
}
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query(
  `INSERT INTO admin_users (email, name, password_hash) VALUES ($1, $2, $3)
   ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, name = EXCLUDED.name`,
  [email.toLowerCase(), name, await bcrypt.hash(password, 12)]
);
await client.end();
console.log(`✓ Admin ${email} is ready`);
