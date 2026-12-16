import "./../styles/globals.css";
import './../styles/site.css';
import './../styles/portfolio.css';
import HeaderComponent from "@/components/site/header/Header";
import PublicFooter from "@/components/site/footer/PublicFooter";
import PageTransition from "@/components/site/page-transition/PageTransition";
import { QueryProvider } from "@/providers/QueryProvider";
import type { Metadata } from "next";
import { BasicInfoSchema } from "@/@types/BasicInfo.types";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { getPublicProfile, getPublicProfileRecord } from "@/libs/public-data";
import { SITE_ORIGIN } from "@/libs/site-url";
export const dynamic = 'force-dynamic';

const siteMetadataSchema = BasicInfoSchema.pick({
  name: true,
  bio: true,
  website_url: true,
  avatar_url: true,
});

export async function generateMetadata(): Promise<Metadata> {
  const record = await getPublicProfileRecord();
  if (!record) {
    console.warn("Basic info is not configured; using the default portfolio metadata.");
    return { title: "Portfolio" };
  }
  const info = siteMetadataSchema.parse(record);
  const metadataBase = new URL(SITE_ORIGIN);
  const title = `${info.name} | Mastra AI & EDS Frontend Engineer`;
  const description = info.bio.trim();

  return {
    metadataBase,
    title: { default: title, template: `%s | ${info.name}` },
    description,
    authors: [{ name: info.name, url: SITE_ORIGIN }],
    creator: info.name,
    openGraph: {
      type: "website",
      title,
      description,
      siteName: title,
      url: SITE_ORIGIN,
      images: [{ url: info.avatar_url, alt: info.name }],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: [{ url: info.avatar_url, alt: info.name }],
    },
  };
}


export default async function RootLayout({ children }: LayoutProps<"/">) {
  const profile = await getPublicProfile();
  const queryClient = new QueryClient();
  if (profile) queryClient.setQueryData(["basicInfo"], profile);
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className="portfolio-document h-full antialiased"
    >
      <body className="portfolio-site min-h-full flex flex-col">
        <a className="studio-skip-link" href="#main-content">Skip to content</a>
        <QueryProvider>
          <HydrationBoundary state={dehydrate(queryClient)}>
          <PageTransition>
          <HeaderComponent />
          <main id="main-content" tabIndex={-1} className="flex-1">
            {children}
          </main>
          <PublicFooter year={new Date().getFullYear()} />
          </PageTransition>
          </HydrationBoundary>
        </QueryProvider>
      </body>
    </html>
  );
}
