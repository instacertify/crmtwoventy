import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner, PageHeader, readQuery } from "@/components/ui";
import { editCustomer, saveNote } from "@/server/actions/capture";
import { requestDocuments, freezeDocuments, removeSubmission, saveDrive } from "@/server/actions/delivery";
import { appUrl } from "@/server/env";
import { formatDay, formatWhen, inr } from "@/server/format";
import { stageLabel } from "@/features/testing/tracking";
import {
  documentRequestsForCustomer,
  driveForCustomer,
  getCustomer,
  getDocumentRequest,
  leadsForCustomer,
  listActivities,
  listContacts,
  listCustomerNotes,
  listServices,
  projectsForCustomer,
  quotesForCustomer,
  receivablesForCustomer,
  reportsForCustomer,
  roomsForCustomer,
  submissions,
  testRequestsForCustomer,
  workLogs,
} from "@/server/store";

export default async function CustomerPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const customer = getCustomer(id);
  if (!customer) notFound();
  const query = await readQuery(searchParams);
  const contacts = listContacts(id);
  const leads = leadsForCustomer(id);
  const quotes = quotesForCustomer(id);
  const projects = projectsForCustomer(id);
  const rooms = roomsForCustomer(id);
  const drive = driveForCustomer(id);
  const tests = testRequestsForCustomer(id);
  const reports = reportsForCustomer(id);
  const documents = documentRequestsForCustomer(id);
  const receivables = receivablesForCustomer(id);
  const notes = listCustomerNotes(id);
  const activity = listActivities(id, 30);
  const services = listServices();
  const primary = contacts[0];
  return (
    <>
      <PageHeader title={customer.company_name} lede={[customer.city, customer.country].filter(Boolean).join(", ")}>
        <Link className="btn secondary" href={`/quotations/new?customerId=${customer.id}`}>New quotation</Link>
      </PageHeader>
      <Banner error={query.error} ok={query.ok} extra={query.doc ? `Document link: ${query.doc}` : undefined} />
      <nav className="subnav">
        <a href="#profile">Profile</a>
        <a href="#quotes">Quotations</a>
        <a href="#rooms">Rooms</a>
        <a href="#testing">Testing</a>
        <a href="#documents">Documents</a>
        <a href="#drive">Drive</a>
        <a href="#billing">Billing</a>
        <a href="#activity">Activity</a>
      </nav>
      <section id="profile" className="card" style={{ marginBottom: 14 }}>
        <h2>Profile</h2>
        <form action={editCustomer} className="fields" style={{ marginTop: 10 }}>
          <input type="hidden" name="customerId" value={customer.id} />
          <label>Contact name<input name="contactName" defaultValue={primary?.name ?? ""} required /></label>
          <label>Company<input name="companyName" defaultValue={customer.company_name} required /></label>
          <label>Phone<input name="phone" defaultValue={customer.phone ?? ""} required /></label>
          <label>Email<input name="email" defaultValue={customer.email ?? ""} /></label>
          <label>Country<input name="country" defaultValue={customer.country} required /></label>
          <label>City<input name="city" defaultValue={customer.city ?? ""} /></label>
          <label>GSTIN<input name="gstin" defaultValue={customer.gstin ?? ""} /></label>
          <label>Zoho contact id<input name="zohoContactId" defaultValue={customer.zoho_contact_id ?? ""} /></label>
          <label className="wide">Billing address<textarea name="billingAddress" defaultValue={customer.billing_address ?? ""} /></label>
          <button className="secondary" type="submit">Save profile</button>
        </form>
        {leads.length ? <p className="muted" style={{ marginTop: 8 }}>Opened from a {leads.map((lead) => lead.status).join(", ")} lead.</p> : null}
      </section>
      <section id="quotes" className="card" style={{ marginBottom: 14 }}>
        <h2>Quotations</h2>
        <table>
          <tbody>
            {quotes.map((quote) => (
              <tr key={quote.id}>
                <td><Link href={`/quotations/${quote.id}`}>{quote.number}</Link></td>
                <td>{quote.title}</td>
                <td><span className="pill">{quote.status}</span></td>
                <td className="num">{inr(quote.inr_total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section id="rooms" className="card" style={{ marginBottom: 14 }}>
        <h2>Project rooms</h2>
        {rooms.map((room) => (
          <div key={room.id} style={{ marginTop: 10 }}>
            <strong>{room.project_id ? <Link href={`/projects/${room.project_id}`}>{room.title}</Link> : room.title}</strong>
            <ul>
              {workLogs(room.id).map((log) => <li key={log.id}>{log.body} <span className="muted">{log.user_name} · {formatWhen(log.created_at)}</span></li>)}
            </ul>
          </div>
        ))}
        {projects.length === 0 ? <p className="muted">Projects appear here after an approved quotation is converted.</p> : null}
      </section>
      <section id="testing" className="card" style={{ marginBottom: 14 }}>
        <h2>Testing and reports</h2>
        <table>
          <tbody>
            {tests.map((request) => (
              <tr key={request.id}>
                <td><Link href={`/testing/requests/${request.id}`}>{request.number}</Link></td>
                <td>{request.test_name}</td>
                <td>{stageLabel(request.status)}</td>
                <td className="num">Sold {inr(request.sold_inr ?? 0)} · Lab {inr(request.purchase_inr ?? 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {reports.map((report) => (
          <p key={report.id}>Report {report.report_number} on {report.trf_number}
            {report.file_path ? <> · <a href={`/api/files/${report.file_path}`}>Open file</a></> : null}
          </p>
        ))}
      </section>
      <section id="documents" className="card" style={{ marginBottom: 14 }}>
        <h2>Certification documents</h2>
        <p className="muted">The customer link shows only the document list. Purchase prices and internal notes stay here.</p>
        <form action={requestDocuments} className="fields" style={{ marginTop: 10 }}>
          <input type="hidden" name="customerId" value={customer.id} />
          <label>Title<input name="title" defaultValue={`${customer.company_name} documents`} required /></label>
          <label>Service
            <select name="serviceId" defaultValue="">
              <option value="">All library items</option>
              {services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
            </select>
          </label>
          <label>Project
            <select name="projectId" defaultValue="">
              <option value="">Customer level</option>
              {projects.map((project) => <option key={project.id} value={project.id}>{project.number}</option>)}
            </select>
          </label>
          <button type="submit">Create customer link</button>
        </form>
        {documents.map((request) => {
          const full = getDocumentRequest(request.id);
          const files = submissions(request.id);
          return (
            <div key={request.id} style={{ marginTop: 12 }}>
              <strong>{request.number}</strong> <span className="pill">{request.status}</span>
              <div className="muted">{appUrl()}/docs/{full?.share_token}</div>
              <ul>
                {files.map((file) => (
                  <li key={file.id}>
                    {file.label} · {file.original_name}
                    {file.file_path ? <> · <a href={`/api/files/${file.file_path}`}>Open</a></> : null}
                    {request.status === "open" ? (
                      <form action={removeSubmission} style={{ display: "inline" }}>
                        <input type="hidden" name="customerId" value={customer.id} />
                        <input type="hidden" name="submissionId" value={file.id} />
                        <button className="ghost" type="submit">Delete and ask again</button>
                      </form>
                    ) : null}
                  </li>
                ))}
              </ul>
              {request.status === "open" ? (
                <form action={freezeDocuments}>
                  <input type="hidden" name="customerId" value={customer.id} />
                  <input type="hidden" name="requestId" value={request.id} />
                  <button className="secondary" type="submit">Freeze on this profile</button>
                </form>
              ) : <p className="muted">Frozen {formatWhen(request.frozen_at)}. This set stays on the profile.</p>}
            </div>
          );
        })}
      </section>
      <section id="drive" className="card" style={{ marginBottom: 14 }}>
        <h2>Drive</h2>
        <p className="muted">Credentials are encrypted at rest and are not shown on any customer link.</p>
        <table>
          <tbody>
            {drive.map((item) => (
              <tr key={item.id}>
                <td><span className="pill">{item.kind}</span> {item.name}</td>
                <td>{item.secret ? <span className="num">{item.secret}</span> : item.notes}</td>
                <td>{item.file_path ? <a href={`/api/files/${item.file_path}`}>File</a> : null}</td>
                <td>{item.renewal_on ? `Renew ${formatDay(item.renewal_on)}` : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <form action={saveDrive} className="fields" style={{ marginTop: 12 }}>
          <input type="hidden" name="customerId" value={customer.id} />
          <label>Kind
            <select name="kind">
              <option value="document">document</option>
              <option value="file">file</option>
              <option value="credential">credential</option>
            </select>
          </label>
          <label>Name<input name="name" required /></label>
          <label>Notes<input name="notes" /></label>
          <label>Credential secret<input name="secret" /></label>
          <label>Renewal date<input name="renewalOn" type="date" /></label>
          <label>File<input name="file" type="file" /></label>
          <button type="submit">Save to drive</button>
        </form>
      </section>
      <section id="billing" className="card" style={{ marginBottom: 14 }}>
        <h2>Billing</h2>
        <table>
          <tbody>
            {receivables.map((row) => (
              <tr key={row.id}>
                <td className="num">{row.invoice_number}</td>
                <td>{row.status}</td>
                <td className="num">{inr(row.balance_inr)} open of {inr(row.amount_inr)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section id="activity" className="card">
        <h2>Activity and extra records</h2>
        <form action={saveNote} className="stack">
          <input type="hidden" name="customerId" value={customer.id} />
          <label>Add a record<textarea name="body" required /></label>
          <button className="secondary" type="submit">Attach to this customer</button>
        </form>
        <ul>
          {notes.map((note) => <li key={note.id}>{note.body} <span className="muted">{note.user_name} · {formatWhen(note.created_at)}</span></li>)}
          {activity.map((item) => <li key={item.id}>{item.summary} <span className="muted">{item.actor_label} · {formatWhen(item.created_at)}</span></li>)}
        </ul>
      </section>
    </>
  );
}
