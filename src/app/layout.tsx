import type { Metadata } from "next";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Instacertify CRM",
  description: "Leads, quotations, projects and testing for Instacertify.",
  robots: { index: false, follow: false },
  icons: { icon: "/brand/logo.webp" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
