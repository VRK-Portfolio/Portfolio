import type { Metadata } from "next";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import AboutPage from "@/screens/about/AboutPage";
import { getHomepageData, getPublicProfile } from "@/libs/public-data";
import { SITE_ORIGIN } from "@/libs/site-url";

export async function generateMetadata(): Promise<Metadata> {
    const profile = await getPublicProfile();
    const images = profile ? [{ url: profile.avatar_url, alt: profile.name }] : [];
    return {
        title: "About",
        description: "Professional background, engineering skills, and certifications.",
        alternates: { canonical: `${SITE_ORIGIN}/about` },
        openGraph: {
            type: "website", title: "About", url: `${SITE_ORIGIN}/about`, images,
            description: "Professional background, engineering skills, and certifications.",
        },
        twitter: {
            card: "summary", title: "About", images,
            description: "Professional background, engineering skills, and certifications.",
        },
    };
}

export default async function About() {
    const data = await getHomepageData();
    const queryClient = new QueryClient();
    queryClient.setQueryData(["skills"], data.skills);
    queryClient.setQueryData(["experience"], data.experiences);
    queryClient.setQueryData(["certifications"], data.certifications);
    return <HydrationBoundary state={dehydrate(queryClient)}><AboutPage /></HydrationBoundary>;
}
