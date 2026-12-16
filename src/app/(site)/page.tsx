import HomePage from "@/screens/home-page";
import type { Metadata } from "next";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { getPublishedBlogs } from "@/libs/public-data";
import { SITE_ORIGIN } from "@/libs/site-url";

export const metadata: Metadata = { alternates: { canonical: `${SITE_ORIGIN}/` } };

export default async function Home() {
  const blogs = await getPublishedBlogs();
  const queryClient = new QueryClient();
  queryClient.setQueryData(["blogListing", undefined], blogs);
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomePage />
    </HydrationBoundary>
  );
}
