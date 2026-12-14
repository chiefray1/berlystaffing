/**
 * End-to-end API smoke test against the running dev server.
 * Signs in with the super admin account, then exercises dashboard APIs.
 * Usage: node scripts/api-test.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { createServerClient } from "@supabase/ssr";

const envFile = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

const BASE = process.env.API_BASE || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const jar = new Map();

const supabase = createServerClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  {
    cookies: {
      getAll: () => [...jar.entries()].map(([name, value]) => ({ name, value })),
      setAll: (list) => list.forEach(({ name, value }) => jar.set(name, value)),
    },
  },
);

const email = process.argv[2] || "beryldomestics@gmail.com";
const password = process.argv[3] || process.env.TEST_ADMIN_PASSWORD;
if (!password) {
  console.error("Provide password: node scripts/api-test.mjs <email> <password>");
  process.exit(1);
}

const { data: auth, error: authError } = await supabase.auth.signInWithPassword({ email, password });
if (authError) {
  console.error("sign-in failed:", authError.message);
  process.exit(1);
}
console.log("signed in as", auth.user.email);

const cookieHeader = [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ");

async function call(method, pathname, body) {
  const res = await fetch(`${BASE}${pathname}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Cookie: cookieHeader,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = text.slice(0, 200); }
  return { status: res.status, json };
}

function report(label, result, ok) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}  [${result.status}]`);
  if (!ok) console.log("      ", JSON.stringify(result.json).slice(0, 300));
}

// 1. users list
const users = await call("GET", "/api/admin/users");
report("GET /api/admin/users", users, users.status === 200 && Array.isArray(users.json.users));

// 2. settings get + save
const settingsGet = await call("GET", "/api/admin/settings");
report("GET /api/admin/settings", settingsGet, settingsGet.status === 200 && typeof settingsGet.json.settings === "object");
const settingsSave = await call("POST", "/api/admin/settings", { settings: { companyName: "Beryl Technology Ltd.", testFlag: "ok" } });
report("POST /api/admin/settings", settingsSave, settingsSave.status === 200);
const settingsVerify = await call("GET", "/api/admin/settings");
report("settings persisted", settingsVerify, settingsVerify.json.settings?.testFlag === "ok");

// 3. create + patch + delete a task
const created = await call("POST", "/api/admin/tasks", {
  title: "Smoke test task",
  description: "Created by api-test.mjs",
  priority: "medium",
  status: "pending",
});
report("POST /api/admin/tasks", created, created.status === 200 && created.json.item?.id);
const taskId = created.json.item?.id;

if (taskId) {
  const patched = await call("PATCH", "/api/admin/tasks", { id: taskId, status: "in_progress" });
  report("PATCH /api/admin/tasks", patched, patched.status === 200 && patched.json.item?.status === "in_progress");

  const list = await call("GET", "/api/admin/tasks");
  report("GET /api/admin/tasks contains row", list, list.json.items?.some((r) => r.id === taskId));

  const removed = await call("DELETE", `/api/admin/tasks?id=${taskId}`);
  report("DELETE /api/admin/tasks", removed, removed.status === 200);
}

// 4. create a job position then confirm it appears on the public jobs payload
const job = await call("POST", "/api/admin/job_positions", {
  title: "Smoke Test Coordinator",
  status: "published",
  employment_type: "full_time",
  location: "Lagos",
  summary: "Temporary role created by the smoke test.",
});
report("POST /api/admin/job_positions", job, job.status === 200 && job.json.item?.id);
const jobId = job.json.item?.id;

const publicJobs = await fetch(`${BASE}/jobs`);
const html = await publicJobs.text();
report("published job on /jobs", { status: publicJobs.status, json: {} }, html.includes("Smoke Test Coordinator"));

if (jobId) {
  const removedJob = await call("DELETE", `/api/admin/job_positions?id=${jobId}`);
  report("DELETE /api/admin/job_positions", removedJob, removedJob.status === 200);
}

// 5. dashboard HTML loads with session
const dash = await fetch(`${BASE}/dashboard`, { headers: { Cookie: cookieHeader }, redirect: "manual" });
report("GET /dashboard (authenticated)", { status: dash.status, json: {} }, dash.status === 200);

// 6. document upload + register + verify + delete
const pdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0x25, 0x45, 0x4f, 0x46]);
const uploadForm = new FormData();
uploadForm.set("file", new Blob([pdfBytes], { type: "application/pdf" }), "smoke-test.pdf");
uploadForm.set("bucket", "employee-documents");
uploadForm.set("folder", "smoke-tests");
uploadForm.set("signedDays", "30");
const uploadRes = await fetch(`${BASE}/api/admin/upload`, {
  method: "POST",
  headers: { Cookie: cookieHeader },
  body: uploadForm,
});
const uploaded = await uploadRes.json();
report("POST /api/admin/upload", { status: uploadRes.status, json: uploaded }, uploadRes.status === 200 && Boolean(uploaded.url));

let documentId = null;
if (uploaded.url) {
  const doc = await call("POST", "/api/admin/employee_documents", {
    employeeName: "Smoke Test Employee",
    name: "Smoke test document",
    category: "ID document",
    expiresAt: new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10),
    fileUrl: uploaded.url,
    status: "pending_verification",
  });
  report("POST /api/admin/employee_documents", doc, doc.status === 200 && doc.json.item?.id);
  documentId = doc.json.item?.id;
}

if (documentId) {
  const verify = await call("PATCH", "/api/admin/employee_documents", { id: documentId, status: "verified" });
  report("PATCH /api/admin/employee_documents verify", verify, verify.status === 200 && verify.json.item?.status === "verified");

  const stats = await call("GET", "/api/admin/stats");
  report("stats expose document expiry counts", stats, stats.status === 200 && typeof stats.json.totals?.documentsExpiring === "number");

  const removedDoc = await call("DELETE", `/api/admin/employee_documents?id=${documentId}`);
  report("DELETE /api/admin/employee_documents", removedDoc, removedDoc.status === 200);
}

// 7. payslip page renders for a payroll record
const payroll = await call("POST", "/api/admin/payroll_records", {
  employeeName: "Smoke Test Employee",
  period: "Smoke Test Period",
  grossPay: 100000,
  deductions: 10000,
  netPay: 90000,
  currency: "NGN",
  status: "draft",
});
report("POST /api/admin/payroll_records", payroll, payroll.status === 200 && payroll.json.item?.id);
const payrollId = payroll.json.item?.id;
if (payrollId) {
  const payslip = await fetch(`${BASE}/dashboard/payroll/${payrollId}`, { headers: { Cookie: cookieHeader } });
  const html = await payslip.text();
  report("GET payslip page", { status: payslip.status, json: {} }, payslip.status === 200 && html.includes("Smoke Test Employee"));
  const removedPayroll = await call("DELETE", `/api/admin/payroll_records?id=${payrollId}`);
  report("DELETE /api/admin/payroll_records", removedPayroll, removedPayroll.status === 200);
}

// 8. unauthenticated API is rejected
const anon = await fetch(`${BASE}/api/admin/tasks`);
report("GET /api/admin/tasks unauthenticated", { status: anon.status, json: {} }, anon.status === 401);
