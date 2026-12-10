"use server";

import { redirect } from "next/navigation";
import { clearSession, startSession } from "@/server/auth";
import { verifyPassword } from "@/server/passwords";
import { findUserByEmail } from "@/server/store";

export async function login(form: FormData) {
  const email = String(form.get("email") ?? "");
  const password = String(form.get("password") ?? "");
  const user = findUserByEmail(email);
  if (!user || !user.active || !verifyPassword(password, user.passwordHash)) {
    redirect(`/login?error=${encodeURIComponent("Those sign-in details do not match.")}`);
  }
  await startSession(user.id);
  redirect("/");
}

export async function logout() {
  await clearSession();
  redirect("/login");
}
