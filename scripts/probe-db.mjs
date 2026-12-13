import { Client } from "pg";

const ref = "inznjdjgywbfkjqxxcee";
const password = decodeURIComponent("Hrmanagement2026%24");
const prefixes = ["aws-1", "aws-0"];
const regions = ["eu-west-1", "eu-west-2", "eu-central-1", "us-east-1", "us-west-1", "ap-southeast-1", "ap-south-1"];

const targets = [];
for (const p of prefixes) for (const r of regions) targets.push({ host: `${p}-${r}.pooler.supabase.com`, port: 5432, label: `${p}-${r}` });
targets.push({ host: "aws-0-eu-west-1.pooler.supabase.com", port: 6543, label: "aws-0-eu-west-1:6543" });

for (const t of targets) {
  const client = new Client({
    host: t.host, port: t.port, user: `postgres.${ref}`, password,
    database: "postgres", ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 8000,
  });
  try {
    await client.connect();
    const res = await client.query("select current_database() db");
    console.log("SUCCESS", t.label, JSON.stringify(res.rows));
    await client.end();
    process.exit(0);
  } catch (err) {
    console.log("fail", t.label, String(err.message).slice(0, 70));
    try { await client.end(); } catch {}
  }
}
process.exit(1);
