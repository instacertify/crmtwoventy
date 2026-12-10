import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { listProjects } from "@/server/store";

export default function ProjectsPage() {
  const projects = listProjects();
  return (
    <>
      <PageHeader title="Project rooms" lede="Approved work is split into consulting, testing, certification or registration. The team writes what was done inside the room, and that room stays on the customer." />
      <article className="card">
        <table>
          <thead><tr><th>Project</th><th>Customer</th><th>Category</th><th>Status</th></tr></thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project.id}>
                <td><Link href={`/projects/${project.id}`}>{project.number}</Link><div className="muted">{project.name}</div></td>
                <td><Link href={`/customers/${project.customer_id}`}>{project.company_name}</Link></td>
                <td><span className="pill">{project.category}</span></td>
                <td>{project.status.replaceAll("_", " ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>
    </>
  );
}
