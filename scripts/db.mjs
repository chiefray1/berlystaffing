// Small helper to run SQL against the configured Postgres database.
// Usage: node scripts/db.mjs <file.sql> [more files...]
//        node scripts/db.mjs --query "select 1"
import fs from "node:fs";
import path from "node:path";
import { Client } from "pg";

const envFile = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

let connectionString = process.env.DATABASE_URL || process.env.SUPABASE_DB_URL;
if (!connectionString) {
  const password = process.env.SUPABASE_DB_PASSWORD;
  if (password) {
    connectionString = `postgresql://postgres:${encodeURIComponent(password)}@db.inznjdjgywbfkjqxxcee.supabase.co:5432/postgres`;
  }
}

if (!connectionString) {
  console.error("No DATABASE_URL / SUPABASE_DB_PASSWORD configured");
  process.exit(1);
}

const args = process.argv.slice(2);
const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 20000,
});

await client.connect();
console.log("Connected.");

if (args[0] === "--query") {
  const res = await client.query(args.slice(1).join(" "));
  console.log(JSON.stringify(res.rows, null, 2));
} else {
  for (const file of args) {
    const sql = fs.readFileSync(file, "utf8");
    process.stdout.write(`Running ${file} ... `);
    await client.query(sql);
    console.log("ok");
  }
}

await client.end();
