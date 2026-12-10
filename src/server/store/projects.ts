import type { FeeType } from "@/features/money/convert";
import { all, get, run } from "@/server/db";
import { id, nowIso } from "@/server/format";
import { encryptSecret, decryptSecret } from "@/server/secrets";
import { logActivity, nextSequence } from "./common";
import { getQuote, quoteLines } from "./quotes";

export type ProjectRow = {
  id: string;
  number: string;
  customer_id: string;
  quotation_id: string | null;
  name: string;
  category: "consulting" | "testing" | "certification" | "registration";
  status: string;
  created_at: string;
  company_name?: string;
};

const CATEGORY_FROM_FEE: Record<FeeType, ProjectRow["category"]> = {
  professional: "consulting",
  government: "certification",
  testing: "testing",
  other: "consulting",
};

export function listProjects() {
  return all<ProjectRow>(
    `SELECT projects.*, customers.company_name
     FROM projects JOIN customers ON customers.id = projects.customer_id
     ORDER BY projects.created_at DESC`,
  );
}

export function projectsForCustomer(customerId: string) {
  return all<ProjectRow>("SELECT * FROM projects WHERE customer_id = ? ORDER BY created_at DESC", [customerId]);
}

export function getProject(projectId: string) {
  return get<ProjectRow>(
    `SELECT projects.*, customers.company_name
     FROM projects JOIN customers ON customers.id = projects.customer_id
     WHERE projects.id = ?`,
    [projectId],
  );
}

export function convertQuoteToProjects(quoteId: string, actorId: string, actorLabel: string) {
  const quote = getQuote(quoteId);
  if (!quote) throw new Error("Quotation not found.");
  if (quote.status !== "approved") throw new Error("Convert a quotation only after the customer approves it.");
  const existing = all<ProjectRow>("SELECT * FROM projects WHERE quotation_id = ?", [quoteId]);
  if (existing.length) return existing.map((project) => project.id);
  const lines = quoteLines(quoteId);
  const categories = new Set<ProjectRow["category"]>();
  for (const line of lines) categories.add(CATEGORY_FROM_FEE[line.fee_type]);
  if (!categories.size) categories.add("consulting");
  const labels: Record<ProjectRow["category"], string> = {
    consulting: "Consulting",
    testing: "Testing",
    certification: "Certification",
    registration: "Registration",
  };
  const ids: string[] = [];
  for (const category of categories) {
    const projectId = id();
    const number = nextSequence("project", "PRJ");
    const created = nowIso();
    run(
      `INSERT INTO projects (id, number, customer_id, quotation_id, name, category, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'open', ?)`,
      [projectId, number, quote.customer_id, quoteId, `${labels[category]} · ${quote.number}`, category, created],
    );
    run("INSERT INTO project_rooms (id, customer_id, project_id, title, created_at) VALUES (?, ?, ?, ?, ?)", [
      id(),
      quote.customer_id,
      projectId,
      `${labels[category]} room`,
      created,
    ]);
    ids.push(projectId);
  }
  logActivity({
    customerId: quote.customer_id,
    actorId,
    actorLabel,
    action: "projects.opened",
    entityType: "quotation",
    entityId: quoteId,
    summary: `Opened ${ids.length} project room${ids.length === 1 ? "" : "s"} from ${quote.number}.`,
  });
  return ids;
}

export function setProjectStatus(projectId: string, status: "open" | "in_progress" | "completed", actorId: string, actorLabel: string) {
  const project = getProject(projectId);
  if (!project) throw new Error("Project not found.");
  run("UPDATE projects SET status = ? WHERE id = ?", [status, projectId]);
  logActivity({
    customerId: project.customer_id,
    actorId,
    actorLabel,
    action: "project.status",
    entityType: "project",
    entityId: projectId,
    summary: `${project.number} is now ${status.replace("_", " ")}.`,
  });
}

export type RoomRow = { id: string; customer_id: string; project_id: string | null; title: string; created_at: string };

export function roomsForCustomer(customerId: string) {
  return all<RoomRow>("SELECT * FROM project_rooms WHERE customer_id = ? ORDER BY project_id IS NOT NULL, title", [customerId]);
}

export function roomForProject(projectId: string) {
  return get<RoomRow>("SELECT * FROM project_rooms WHERE project_id = ?", [projectId]);
}

export function addWorkLog(roomId: string, userId: string, actorLabel: string, body: string) {
  const text = body.trim();
  if (!text) throw new Error("Write what was done before saving.");
  const room = get<RoomRow>("SELECT * FROM project_rooms WHERE id = ?", [roomId]);
  if (!room) throw new Error("Project room not found.");
  run("INSERT INTO work_logs (id, room_id, user_id, body, created_at) VALUES (?, ?, ?, ?, ?)", [id(), roomId, userId, text, nowIso()]);
  if (room.project_id) run("UPDATE projects SET status = 'in_progress' WHERE id = ? AND status = 'open'", [room.project_id]);
  logActivity({
    customerId: room.customer_id,
    actorId: userId,
    actorLabel,
    action: "work.logged",
    entityType: "room",
    entityId: roomId,
    summary: text.slice(0, 180),
  });
}

export function workLogs(roomId: string) {
  return all<{ id: string; body: string; created_at: string; user_name: string | null }>(
    `SELECT work_logs.id, work_logs.body, work_logs.created_at, users.name AS user_name
     FROM work_logs LEFT JOIN users ON users.id = work_logs.user_id
     WHERE work_logs.room_id = ? ORDER BY work_logs.created_at DESC`,
    [roomId],
  );
}

export type DriveRow = {
  id: string;
  customer_id: string;
  project_id: string | null;
  kind: "file" | "credential" | "document";
  name: string;
  notes: string | null;
  secret_cipher: string | null;
  file_path: string | null;
  renewal_on: string | null;
  created_by: string | null;
  created_at: string;
};

export function addDriveItem(input: {
  customerId: string;
  projectId?: string | null;
  kind: DriveRow["kind"];
  name: string;
  notes?: string | null;
  secret?: string | null;
  filePath?: string | null;
  renewalOn?: string | null;
  actorId: string;
  actorLabel: string;
}) {
  if (!input.name.trim()) throw new Error("Name the file or credential.");
  if (input.kind === "credential" && !input.secret?.trim()) throw new Error("Enter the credential to store.");
  const itemId = id();
  run(
    `INSERT INTO drive_items (
      id, customer_id, project_id, kind, name, notes, secret_cipher, file_path, renewal_on, created_by, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      itemId,
      input.customerId,
      input.projectId ?? null,
      input.kind,
      input.name.trim(),
      input.notes?.trim() || null,
      input.secret?.trim() ? encryptSecret(input.secret.trim()) : null,
      input.filePath ?? null,
      input.renewalOn || null,
      input.actorId,
      nowIso(),
    ],
  );
  logActivity({
    customerId: input.customerId,
    actorId: input.actorId,
    actorLabel: input.actorLabel,
    action: "drive.added",
    entityType: "drive",
    entityId: itemId,
    summary: `Saved ${input.kind} “${input.name.trim()}” on the customer drive.`,
  });
  return itemId;
}

export function driveForCustomer(customerId: string) {
  return all<DriveRow>("SELECT * FROM drive_items WHERE customer_id = ? ORDER BY created_at DESC", [customerId]).map((item) => ({
    ...item,
    secret: item.secret_cipher ? decryptSecret(item.secret_cipher) : null,
  }));
}

export function listRenewals(withinDays = 45) {
  const today = new Date();
  const until = new Date(today.getTime() + withinDays * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return all<DriveRow & { company_name: string }>(
    `SELECT drive_items.*, customers.company_name
     FROM drive_items JOIN customers ON customers.id = drive_items.customer_id
     WHERE drive_items.renewal_on IS NOT NULL AND drive_items.renewal_on <= ?
     ORDER BY drive_items.renewal_on`,
    [until],
  );
}

export function getDriveItem(itemId: string) {
  return get<DriveRow>("SELECT * FROM drive_items WHERE id = ?", [itemId]);
}
