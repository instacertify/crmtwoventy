import fs from "fs";
import { getSessionUser } from "@/server/auth";
import { resolveUpload } from "@/server/files";

export async function GET(_request: Request, context: { params: Promise<{ name: string }> }) {
  const user = await getSessionUser();
  if (!user) return new Response("Sign in required", { status: 401 });
  try {
    const { name } = await context.params;
    const full = resolveUpload(name);
    const data = fs.readFileSync(full);
    return new Response(data, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${name}"`,
      },
    });
  } catch {
    return new Response("File not found", { status: 404 });
  }
}
