export type Role = "admin" | "operations";

export type StaffUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  canDownload: boolean;
  active: boolean;
};

export function canDownloadData(user: Pick<StaffUser, "role" | "canDownload">) {
  return user.role === "admin" || user.canDownload;
}

export function assertCanDownload(user: Pick<StaffUser, "role" | "canDownload">) {
  if (!canDownloadData(user)) {
    throw new Error("Download permission required. Ask an admin to grant it.");
  }
}

export function assertAdmin(user: Pick<StaffUser, "role">) {
  if (user.role !== "admin") throw new Error("Only an admin can do that.");
}
