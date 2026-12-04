import type { Metadata } from "next";
import "./admin.css";

// The admin area is for the team: keep it out of search results.
export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

/** The sign-in box and the top bar are drawn by AdminApp, as they differ before and after signing in. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
