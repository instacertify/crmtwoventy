import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner, PageHeader, readQuery } from "@/components/ui";
import { saveProjectStatus, saveWork } from "@/server/actions/delivery";
import { formatWhen } from "@/server/format";
import { getProject, roomForProject, workLogs } from "@/server/store";

export default async function ProjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const project = getProject(id);
  if (!project) notFound();
  const room = roomForProject(id);
  const query = await readQuery(searchParams);
  const logs = room ? workLogs(room.id) : [];
  return (
    <>
      <PageHeader title={project.name} lede={`${project.number} · ${project.category}`}>
        <Link className="btn ghost" href={`/customers/${project.customer_id}`}>Customer profile</Link>
        {project.category === "testing" ? <Link className="btn" href={`/testing/requests/new?customerId=${project.customer_id}&projectId=${project.id}`}>New test request</Link> : null}
      </PageHeader>
      <Banner error={query.error} ok={query.ok} />
      <section className="grid two">
        <article className="card">
          <h2>{room?.title ?? "Room"}</h2>
          <ul>
            {logs.map((log) => <li key={log.id}>{log.body}<div className="muted">{log.user_name} · {formatWhen(log.created_at)}</div></li>)}
          </ul>
          {logs.length === 0 ? <p className="muted">No work recorded yet.</p> : null}
        </article>
        <div className="stack">
          {room ? (
            <form className="card stack" action={saveWork}>
              <h2>What was done</h2>
              <input type="hidden" name="projectId" value={project.id} />
              <input type="hidden" name="roomId" value={room.id} />
              <label>Update<textarea name="body" required placeholder="Called the customer, filed the form, booked the sample..." /></label>
              <button type="submit">Save in this room</button>
            </form>
          ) : null}
          <form className="card stack" action={saveProjectStatus}>
            <input type="hidden" name="projectId" value={project.id} />
            <label>Status
              <select name="status" defaultValue={project.status}>
                <option value="open">open</option>
                <option value="in_progress">in progress</option>
                <option value="completed">completed</option>
              </select>
            </label>
            <button className="secondary" type="submit">Update status</button>
          </form>
        </div>
      </section>
    </>
  );
}
