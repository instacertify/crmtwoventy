import { Banner, readQuery } from "@/components/ui";
import { login } from "@/server/actions/session";
import { getSessionUser } from "@/server/auth";
import { appEnv } from "@/server/env";
import { redirect } from "next/navigation";

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (await getSessionUser()) redirect("/");
  const query = await readQuery(searchParams);
  return (
    <div className="portal">
      <div className="portal-top">
        <img src="/brand/logo.webp" alt="Instacertify" />
        <span className={`env ${appEnv()}`}>{appEnv()}</span>
      </div>
      <article className="sheet">
        <div className="kicker">Instacertify CRM</div>
        <h1 style={{ marginTop: 8 }}>Sign in</h1>
        <p className="lede">Leads, quotations, project rooms and testing live here. Development, staging and production each keep their own database.</p>
        <Banner error={query.error} />
        <form className="stack" action={login} style={{ marginTop: 16 }}>
          <label>Email<input name="email" type="email" autoComplete="username" required /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
          <button type="submit">Sign in</button>
        </form>
      </article>
    </div>
  );
}
