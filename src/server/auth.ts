import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { StaffUser } from "@/features/auth/permissions";
import { findUserById } from "@/server/store";
import { sessionSecret } from "./env";
import { readSession, signSession } from "./session";

const COOKIE = "ic_session";

export async function getSessionUser(): Promise<StaffUser | null> {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) return null;
  const userId = readSession(raw, sessionSecret());
  if (!userId) return null;
  const user = findUserById(userId);
  if (!user || !user.active) return null;
  return user;
}

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function startSession(userId: string) {
  const jar = await cookies();
  jar.set(COOKIE, signSession(userId, sessionSecret()), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.APP_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function setFlash(name: string, value: string) {
  const jar = await cookies();
  jar.set(name, value, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 120 });
}

export async function takeFlash(name: string) {
  const jar = await cookies();
  const value = jar.get(name)?.value;
  if (value) jar.delete(name);
  return value;
}
