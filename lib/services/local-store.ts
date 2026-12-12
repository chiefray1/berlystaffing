import { promises as fs } from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), ".data");

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

function fileFor(collection: string) {
  // sanitize collection name
  const safe = collection.replace(/[^a-z0-9_-]/gi, "_");
  return path.join(DATA_DIR, `${safe}.json`);
}

export async function readCollection(collection: string): Promise<Record<string, unknown>[]> {
  await ensureDir();
  const file = fileFor(collection);
  try {
    const raw = await fs.readFile(file, "utf8");
    const items = JSON.parse(raw);
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

async function writeCollection(collection: string, items: Record<string, unknown>[]) {
  await ensureDir();
  const file = fileFor(collection);
  await fs.writeFile(file, JSON.stringify(items, null, 2), "utf8");
}

export async function appendRecord(collection: string, record: Record<string, unknown>) {
  const items = await readCollection(collection);
  items.push(record);
  await writeCollection(collection, items);
  return record;
}

export async function updateRecord(collection: string, id: string, patch: Record<string, unknown>) {
  const items = await readCollection(collection);
  const idx = items.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  items[idx] = { ...items[idx], ...patch, updatedAt: new Date().toISOString() };
  await writeCollection(collection, items);
  return items[idx];
}

export async function getRecord(collection: string, id: string) {
  const items = await readCollection(collection);
  return items.find((r) => r.id === id) ?? null;
}

export async function deleteRecord(collection: string, id: string) {
  const items = await readCollection(collection);
  const idx = items.findIndex((r) => r.id === id);
  if (idx === -1) return false;
  items.splice(idx, 1);
  await writeCollection(collection, items);
  return true;
}


export function makeRef(prefix: string) {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${prefix}-${y}${m}${day}-${rand}`;
}
