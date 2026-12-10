import { notFound } from "next/navigation";
import { Banner, readQuery } from "@/components/ui";
import { uploadCustomerDocument } from "@/server/actions/delivery";
import { documentPortal, getDocumentRequestByToken } from "@/server/store";

export default async function DocsPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { token } = await params;
  const request = getDocumentRequestByToken(token);
  if (!request) notFound();
  const view = documentPortal(request);
  const query = await readQuery(searchParams);
  return (
    <div className="portal">
      <div className="portal-top"><img src="/brand/logo.webp" alt="Instacertify" /></div>
      <article className="sheet">
        <div className="kicker">{view.number}</div>
        <h1 style={{ marginTop: 8 }}>{view.title}</h1>
        <p className="lede">{view.companyName}. Upload only the documents listed here.</p>
        <Banner error={query.error} ok={query.ok} />
        {view.status === "frozen" ? <p className="banner good">This file is complete. Contact Instacertify if something must change.</p> : null}
        {view.items.map((item) => (
          <section key={item.id} style={{ marginTop: 16 }}>
            <h2>{item.label} {item.required ? "" : <span className="muted">(optional)</span>}</h2>
            <p className="muted">{item.description}</p>
            {item.fileName ? <p>Received: {item.fileName}</p> : <p>Not received yet.</p>}
            {view.status === "open" && item.requirementId ? (
              <form action={uploadCustomerDocument} className="fields">
                <input type="hidden" name="token" value={token} />
                <input type="hidden" name="requirementId" value={item.requirementId ?? ""} />
                <input type="hidden" name="label" value={item.label} />
                <label>File<input name="file" type="file" required /></label>
                <button type="submit">Upload</button>
              </form>
            ) : null}
          </section>
        ))}
      </article>
    </div>
  );
}
