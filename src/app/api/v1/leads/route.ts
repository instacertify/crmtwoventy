import { z } from "zod";
import { hashApiKey } from "@/server/secrets";
import { createLead, findActiveApiKey, resolveLeadRefs } from "@/server/store";

const bodySchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  companyName: z.string().min(1),
  country: z.string().min(1),
  city: z.string().optional(),
  email: z.string().optional(),
  source: z.string().optional(),
  service: z.string().optional(),
  message: z.string().optional(),
});

function cors() {
  return {
    "Access-Control-Allow-Origin": process.env.LEAD_CORS_ORIGIN ?? "*",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: cors() });
}

export async function POST(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const token = header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
  const key = token ? findActiveApiKey(hashApiKey(token)) : undefined;
  if (!key) return Response.json({ error: "Invalid API key." }, { status: 401, headers: cors() });
  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "Name, phone, companyName and country are required." }, { status: 400, headers: cors() });
  }
  try {
    const refs = resolveLeadRefs(parsed.data.source, key.source_id, parsed.data.service);
    const id = createLead({
      source: refs.source,
      service: refs.service,
      contactName: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email,
      companyName: parsed.data.companyName,
      country: parsed.data.country,
      city: parsed.data.city,
      message: parsed.data.message,
    });
    return Response.json({ id, status: "new" }, { status: 201, headers: cors() });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not capture the lead.";
    return Response.json({ error: message }, { status: 400, headers: cors() });
  }
}
