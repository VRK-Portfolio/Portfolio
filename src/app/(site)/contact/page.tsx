import type { Metadata } from "next";
import { ArrowUpRight, Braces, MessageCircle } from "lucide-react";
import { getPublicProfile } from "@/libs/public-data";
import { SITE_ORIGIN } from "@/libs/site-url";

export async function generateMetadata(): Promise<Metadata> {
    const profile = await getPublicProfile();
    const images = profile ? [{ url: profile.avatar_url, alt: profile.name }] : [];
    return {
        title: "Contact",
        description: "Find my professional profiles on LinkedIn and GitHub.",
        alternates: { canonical: `${SITE_ORIGIN}/contact` },
        openGraph: {
            type: "website", title: "Contact", url: `${SITE_ORIGIN}/contact`, images,
            description: "Find my professional profiles on LinkedIn and GitHub.",
        },
        twitter: {
            card: "summary", title: "Contact", images,
            description: "Find my professional profiles on LinkedIn and GitHub.",
        },
    };
}

export default async function ContactPage() {
    const profile = await getPublicProfile();
    return (
        <div className="studio-shell studio-contact-page">
            <header className="studio-page-intro">
                <p className="studio-eyebrow">Find me online</p>
                <h1>Professional<br /><em>profiles.</em></h1>
            </header>
            {profile ? (
                <section className="studio-contact-links" aria-label="Professional profiles">
                    <a href={profile.linked_in_url} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" /><span><strong>Follow on LinkedIn</strong></span><span className="sr-only">(opens in a new tab)</span><ArrowUpRight aria-hidden="true" /></a>
                    <a href={profile.github_url} target="_blank" rel="noopener noreferrer"><Braces aria-hidden="true" /><span><strong>Explore GitHub</strong></span><span className="sr-only">(opens in a new tab)</span><ArrowUpRight aria-hidden="true" /></a>
                </section>
            ) : <p role="status">Contact details have not been added yet. Please check back soon.</p>}
        </div>
    );
}
