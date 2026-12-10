import { Shell } from "@/components/shell";
import { requireUser } from "@/server/auth";
import { appEnv } from "@/server/env";

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <Shell env={appEnv()} name={user.name} role={user.role}>
      {children}
    </Shell>
  );
}
