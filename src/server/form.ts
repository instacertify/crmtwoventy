import { redirect, unstable_rethrow } from "next/navigation";
import { requireUser } from "./auth";

export async function staff() {
  return requireUser();
}

export function done(path: string, message?: string): never {
  if (!message) redirect(path);
  const join = path.includes("?") ? "&" : "?";
  redirect(`${path}${join}ok=${encodeURIComponent(message)}`);
}

export async function act(path: string, fn: () => Promise<void> | void) {
  try {
    await fn();
  } catch (error) {
    unstable_rethrow(error);
    const message = error instanceof Error ? error.message : "Something went wrong.";
    const join = path.includes("?") ? "&" : "?";
    redirect(`${path}${join}error=${encodeURIComponent(message)}`);
  }
}

export function field(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

export function optional(form: FormData, key: string) {
  const value = field(form, key);
  return value || null;
}

export function numberField(form: FormData, key: string) {
  const value = Number(form.get(key));
  if (Number.isNaN(value)) throw new Error("Enter a valid number.");
  return value;
}
