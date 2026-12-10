"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { logout } from "@/server/actions/session";

const groups = [
  {
    label: "Capture",
    links: [
      ["/", "Desk"],
      ["/leads", "Leads"],
      ["/sources", "Sources and services"],
    ],
  },
  {
    label: "Sales",
    links: [
      ["/library", "Quotation library"],
      ["/quotations", "Quotations"],
      ["/rates", "Exchange rates"],
    ],
  },
  {
    label: "Delivery",
    links: [
      ["/customers", "Customers"],
      ["/projects", "Project rooms"],
      ["/renewals", "Renewals"],
      ["/documents", "Document library"],
    ],
  },
  {
    label: "Testing",
    links: [
      ["/testing", "Lab library"],
      ["/testing/requests", "Test requests"],
    ],
  },
  {
    label: "Books",
    links: [
      ["/finance", "Sales and receivables"],
      ["/integrations", "Instacertify and Zoho"],
      ["/users", "Users"],
    ],
  },
];

export function Shell({
  env,
  name,
  role,
  children,
}: {
  env: string;
  name: string;
  role: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const hrefs = groups.flatMap((group) => group.links.map(([href]) => href));
  const current = hrefs
    .filter((href) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`)))
    .sort((a, b) => b.length - a.length)[0];
  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">
          <img src="/brand/logo.webp" alt="Instacertify" />
          <small>CRM</small>
        </div>
        <nav className="nav">
          {groups.map((group) => (
            <div key={group.label}>
              <p>{group.label}</p>
              {group.links.map(([href, label]) => {
                const active = href === current;
                return (
                  <Link key={href} href={href} className={active ? "active" : undefined}>
                    {label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="side-foot">
          <span className={`env ${env}`}>{env}</span>
          <div className="who">
            {name}
            <span>{role === "admin" ? "Admin" : "Operations"}</span>
          </div>
          <form action={logout}>
            <button className="ghost" type="submit">Sign out</button>
          </form>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
