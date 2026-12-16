import type { Metadata } from "next";
import './../../styles/admin.css';
import { QueryProvider } from "@/providers/QueryProvider";
import AdminShell from "@/components/admin/layout/AdminShell";

export const metadata: Metadata = {
  title: "Vijay Rameshkumar | Admin Panel | Portfolio",
  description: "Full Stack Software Engineer with expertise in building scalable web applications",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="admin-theme h-full antialiased"
      data-theme="light"
    >
      <body className="admin-body">
        <QueryProvider>
          <a href="#admin-main" className="admin-skip-link">Skip to content</a>
          <AdminShell>{children}</AdminShell>
        </QueryProvider>
      </body>
    </html>
  );
}
