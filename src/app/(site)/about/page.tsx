import type { Metadata } from "next";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import AboutPage from "@/screens/about/AboutPage";
import { getHomepageData } from "@/libs/public-data";
import { SITE_ORIGIN } from "@/libs/site-url";

export const metadata: Metadata = {
    title: "About",
    description: "Professional background, engineering skills, and certifications.",
    alternates: { canonical: `${SITE_ORIGIN}/about` },
};

export default async function About() {
    const data = await getHomepageData();
    const queryClient = new QueryClient();
    queryClient.setQueryData(["skills"], data.skills);
    queryClient.setQueryData(["experience"], data.experiences);
    queryClient.setQueryData(["certifications"], data.certifications);
    return <HydrationBoundary state={dehydrate(queryClient)}><AboutPage /></HydrationBoundary>;
}
