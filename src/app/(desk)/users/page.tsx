import { Banner, PageHeader, readQuery } from "@/components/ui";
import { saveUser, toggleActive, toggleDownload } from "@/server/actions/delivery";
import { requireUser } from "@/server/auth";
import { listUsers } from "@/server/store";

export default async function UsersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  const query = await readQuery(searchParams);
  const users = listUsers();
  return (
    <>
      <PageHeader title="Users" lede="Operations covers sales and delivery. Admins add people and decide who may download the full data." />
      <Banner error={query.error} ok={query.ok} />
      <article className="card">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Download</th><th>Active</th></tr></thead>
          <tbody>
            {users.map((row) => (
              <tr key={row.id}>
                <td>{row.name}</td>
                <td>{row.email}</td>
                <td>{row.role}</td>
                <td>
                  {user.role === "admin" ? (
                    <form action={toggleDownload}>
                      <input type="hidden" name="userId" value={row.id} />
                      <input type="hidden" name="canDownload" value={row.canDownload ? "" : "on"} />
                      <button className="ghost" type="submit">{row.canDownload || row.role === "admin" ? "Allowed" : "Grant"}</button>
                    </form>
                  ) : row.canDownload || row.role === "admin" ? "Allowed" : "Needs permission"}
                </td>
                <td>
                  {user.role === "admin" ? (
                    <form action={toggleActive}>
                      <input type="hidden" name="userId" value={row.id} />
                      <input type="hidden" name="active" value={row.active ? "" : "on"} />
                      <button className="ghost" type="submit">{row.active ? "Active" : "Inactive"}</button>
                    </form>
                  ) : row.active ? "Active" : "Inactive"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>
      {user.role === "admin" ? (
        <form className="card stack" action={saveUser} style={{ marginTop: 14 }}>
          <h2>Add a user</h2>
          <div className="fields">
            <label>Name<input name="name" required /></label>
            <label>Email<input name="email" type="email" required /></label>
            <label>Password<input name="password" type="text" required minLength={8} /></label>
            <label>Role
              <select name="role">
                <option value="operations">Operations</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <label>Can download full data<input name="canDownload" type="checkbox" /></label>
          </div>
          <button type="submit">Add user</button>
        </form>
      ) : <p className="muted" style={{ marginTop: 12 }}>Ask an admin when a new person needs an account.</p>}
    </>
  );
}
