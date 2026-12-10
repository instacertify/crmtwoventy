import { assertAdmin, type Role, type StaffUser } from "@/features/auth/permissions";
import { all, get, run, transaction } from "@/server/db";
import { id, nowIso } from "@/server/format";
import { hashPassword } from "@/server/passwords";

type UserRow = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
  can_download: number;
  active: number;
  created_at: string;
};

export function mapUser(row: UserRow): StaffUser & { passwordHash: string; createdAt: string } {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    canDownload: row.can_download === 1,
    active: row.active === 1,
    passwordHash: row.password_hash,
    createdAt: row.created_at,
  };
}

export function nextSequence(name: string, prefix: string) {
  return transaction(() => {
    const year = new Date().getFullYear();
    const key = `${name}-${year}`;
    const row = get<{ value: number }>("SELECT value FROM sequences WHERE name = ?", [key]);
    const value = (row?.value ?? 0) + 1;
    if (row) run("UPDATE sequences SET value = ? WHERE name = ?", [value, key]);
    else run("INSERT INTO sequences (name, value) VALUES (?, ?)", [key, value]);
    return `${prefix}-${year}-${String(value).padStart(4, "0")}`;
  });
}

export function logActivity(input: {
  customerId?: string | null;
  actorId?: string | null;
  actorLabel: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
}) {
  run(
    `INSERT INTO activities (id, customer_id, actor_id, actor_label, action, entity_type, entity_id, summary, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id(),
      input.customerId ?? null,
      input.actorId ?? null,
      input.actorLabel,
      input.action,
      input.entityType,
      input.entityId ?? null,
      input.summary,
      nowIso(),
    ],
  );
}

export function listActivities(customerId?: string, limit = 40) {
  if (customerId) {
    return all<ActivityRow>(
      "SELECT * FROM activities WHERE customer_id = ? ORDER BY created_at DESC LIMIT ?",
      [customerId, limit],
    );
  }
  return all<ActivityRow>("SELECT * FROM activities ORDER BY created_at DESC LIMIT ?", [limit]);
}

export type ActivityRow = {
  id: string;
  customer_id: string | null;
  actor_id: string | null;
  actor_label: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  summary: string;
  created_at: string;
};

export function createUser(input: { name: string; email: string; password: string; role: Role; canDownload: boolean }) {
  if (!input.name.trim()) throw new Error("Name is required.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) throw new Error("Email looks invalid.");
  if (input.password.length < 8) throw new Error("Password must be at least 8 characters.");
  const existing = get("SELECT id FROM users WHERE email = ?", [input.email.trim().toLowerCase()]);
  if (existing) throw new Error("A user with that email already exists.");
  const userId = id();
  run(
    `INSERT INTO users (id, name, email, password_hash, role, can_download, active, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?)`,
    [
      userId,
      input.name.trim(),
      input.email.trim().toLowerCase(),
      hashPassword(input.password),
      input.role,
      input.canDownload || input.role === "admin" ? 1 : 0,
      nowIso(),
    ],
  );
  return userId;
}

export function listUsers() {
  return all<UserRow>("SELECT * FROM users ORDER BY name").map(mapUser);
}

export function findUserByEmail(email: string) {
  const row = get<UserRow>("SELECT * FROM users WHERE email = ?", [email.trim().toLowerCase()]);
  return row ? mapUser(row) : undefined;
}

export function findUserById(userId: string) {
  const row = get<UserRow>("SELECT * FROM users WHERE id = ?", [userId]);
  return row ? mapUser(row) : undefined;
}

export function setUserDownload(actor: StaffUser, userId: string, canDownload: boolean) {
  assertAdmin(actor);
  const user = findUserById(userId);
  if (!user) throw new Error("User not found.");
  run("UPDATE users SET can_download = ? WHERE id = ?", [canDownload ? 1 : 0, userId]);
}

export function setUserActive(actor: StaffUser, userId: string, active: boolean) {
  assertAdmin(actor);
  const user = findUserById(userId);
  if (!user) throw new Error("User not found.");
  if (!active && user.role === "admin") {
    const admins = get<{ n: number }>("SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND active = 1");
    if ((admins?.n ?? 0) <= 1) throw new Error("Keep at least one active admin.");
  }
  run("UPDATE users SET active = ? WHERE id = ?", [active ? 1 : 0, userId]);
}
