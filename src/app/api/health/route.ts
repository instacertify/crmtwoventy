import { appEnv } from "@/server/env";
import { appliedMigrations } from "@/server/db";

export function GET() {
  return Response.json({
    ok: true,
    env: appEnv(),
    migrations: appliedMigrations().map((row) => row.id),
  });
}
