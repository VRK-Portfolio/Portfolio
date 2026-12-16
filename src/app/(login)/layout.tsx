import type { Metadata } from "next";
import "./../styles/globals.css";
import "./../styles/portfolio.css";


export const metadata: Metadata = {
  title: "Sign in | Vijay Rameshkumar",
  description: "Sign in to manage your professional profile and technical writing.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="portfolio-document h-full antialiased"
    >
      <body className="studio-auth">
        <main className="studio-auth__main">
          {children}
        </main>
      </body>
    </html>
  );
}
