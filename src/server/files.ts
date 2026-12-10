import fs from "fs";
import path from "path";
import { uploadsDir } from "./env";

export async function saveUpload(file: File, prefix: string) {
  if (!file || file.size === 0) throw new Error("Choose a file to upload.");
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
  const stored = `${prefix}-${crypto.randomUUID()}-${safe}`;
  const dir = uploadsDir();
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, stored), Buffer.from(await file.arrayBuffer()));
  return { stored, originalName: file.name };
}

export function resolveUpload(stored: string) {
  if (!stored || stored.includes("..") || stored.includes("/") || stored.includes("\\")) {
    throw new Error("File not found.");
  }
  const full = path.join(uploadsDir(), stored);
  if (!fs.existsSync(full)) throw new Error("File not found.");
  return full;
}

export function removeUpload(stored: string | null) {
  if (!stored) return;
  try {
    fs.unlinkSync(resolveUpload(stored));
  } catch {
    // The database row is the record that matters if the file is already gone.
  }
}
