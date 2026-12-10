import type { ReactNode } from "react";

export function PageHeader({ title, lede, children }: { title: string; lede?: string; children?: ReactNode }) {
  return (
    <header className="page-head">
      <div>
        <h1>{title}</h1>
        {lede ? <p>{lede}</p> : null}
      </div>
      {children ? <div className="page-actions">{children}</div> : null}
    </header>
  );
}

export function Banner({ error, ok, extra }: { error?: string; ok?: string; extra?: string }) {
  return (
    <>
      {error ? <p className="banner bad">{error}</p> : null}
      {ok ? <p className="banner good">{ok}</p> : null}
      {extra ? <p className="banner warn">{extra}</p> : null}
    </>
  );
}

export async function readQuery(searchParams: Promise<Record<string, string | string[] | undefined>>) {
  const params = await searchParams;
  const one = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };
  return {
    error: one("error"),
    ok: one("ok"),
    link: one("link"),
    doc: one("doc"),
    q: one("q") ?? "",
    standardId: one("standardId") ?? "",
    testName: one("testName") ?? "",
    customerId: one("customerId") ?? "",
    projectId: one("projectId") ?? "",
    soldPrice: one("soldPrice") ?? "",
    soldCurrency: one("soldCurrency") ?? "INR",
  };
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="muted">{children}</p>;
}
