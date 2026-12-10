import path from "path";

export type AppEnv = "development" | "staging" | "production";

export function appEnv(): AppEnv {
  const value = process.env.APP_ENV ?? "development";
  if (value !== "development" && value !== "staging" && value !== "production") {
    throw new Error(`APP_ENV must be development, staging, or production. Received ${value}.`);
  }
  return value;
}

export function appUrl() {
  return (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export function databasePath() {
  if (process.env.DATABASE_PATH) return path.resolve(process.env.DATABASE_PATH);
  return path.join(process.cwd(), "data", appEnv(), "crm.sqlite");
}

export function uploadsDir() {
  return path.join(path.dirname(databasePath()), "uploads");
}

function requiredOutsideDevelopment(name: string, fallback: string) {
  const value = process.env[name];
  if (value) return value;
  if (appEnv() !== "development") {
    throw new Error(`${name} is required when APP_ENV is ${appEnv()}.`);
  }
  return fallback;
}

export function sessionSecret() {
  return requiredOutsideDevelopment("SESSION_SECRET", "dev-only-session-secret-change-me");
}

export function credentialsKey() {
  return requiredOutsideDevelopment("CREDENTIALS_KEY", "dev-only-credentials-key-change-me");
}

export function zohoConfigured() {
  return Boolean(
    process.env.ZOHO_CLIENT_ID &&
      process.env.ZOHO_CLIENT_SECRET &&
      process.env.ZOHO_REFRESH_TOKEN &&
      process.env.ZOHO_ORG_ID,
  );
}

export function instacertifyConfigured() {
  return Boolean(process.env.INSTACERTIFY_API_BASE_URL);
}
