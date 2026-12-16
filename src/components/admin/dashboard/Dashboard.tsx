"use client";

import { Chip, Meter, Skeleton } from "@heroui/react";
import { ArrowUpRight, Award, BookOpen, BriefcaseBusiness, ChevronRight, Code, FileText, FileUser, MessageCircle, Plus } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/admin/ui/AdminUI";
import { useSkills } from "@/hooks/useSkills";
import { useCertifications } from "@/hooks/useCertifications";
import { useGetExpericence } from "@/hooks/useExperience";
import { useBlogListing } from "@/hooks/useBlogListing";

export default function Dashboard() {
    const skills = useSkills();
    const certifications = useCertifications();
    const experience = useGetExpericence();
    const blogs = useBlogListing(undefined, true);
    const publishedCount = blogs.blogs?.filter(blog => blog.status === "published").length ?? 0;
    const draftCount = blogs.blogs?.filter(blog => blog.status === "draft").length ?? 0;
    const stats = [
        { title: "Skills", value: skills.skillsCount, loading: skills.isSkillsLoading, error: skills.isSkillsError, href: "/admin/skills", icon: Code, tone: "blue", detail: "Tools and categories" },
        { title: "Certifications", value: certifications.certificationCount, loading: certifications.isLoading, error: certifications.isError, href: "/admin/certifications", icon: Award, tone: "amber", detail: "Professional credentials" },
        { title: "Companies", value: experience.experienceList.length, loading: experience.isLoading, error: experience.isError, href: "/admin/experience", icon: BriefcaseBusiness, tone: "emerald", detail: "Career experience" },
        { title: "Blog articles", value: blogs.blogCount, loading: blogs.isLoading, error: blogs.isError, href: "/admin/blogs", icon: BookOpen, tone: "violet", detail: "Drafts and published posts" },
    ];
    return (
        <section>
            <header className="admin-page-heading admin-dashboard-heading">
                <div><p className="admin-eyebrow">Portfolio workspace</p><h1>Overview</h1><p>A clear view of your content. Everything you need to keep your portfolio current.</p></div>
                <div className="admin-heading-actions"><Link href="/admin/basic-info" className="button button--secondary">Edit profile</Link><Link href="/admin/blogs" className="button button--primary"><Plus size={16} aria-hidden />Manage articles</Link></div>
            </header>
            <div className="admin-section-heading"><h2>Content inventory</h2><span>Your portfolio at a glance</span></div>
            <section className="admin-stats-grid" aria-label="Content totals">
                {stats.map(stat => <Card key={stat.title} className={`admin-stat admin-stat--${stat.tone}`}>
                    <Card.Body>
                        <div className="admin-stat-label"><span>{stat.title}</span><span className="admin-stat-icon"><stat.icon size={18} aria-hidden /></span></div>
                        {stat.loading ? <Skeleton className="my-4 h-10 w-16 rounded-lg" aria-label={`Loading ${stat.title.toLowerCase()}`} />
                            : stat.error ? <p role="alert" className="admin-field__error">Could not load {stat.title.toLowerCase()}.</p>
                                : <p className="admin-stat-value">{stat.value}</p>}
                        <div className="admin-stat-footer"><p>{stat.detail}</p><Link className="admin-text-link" href={stat.href} aria-label={`Manage ${stat.title}`}><ArrowUpRight size={16} aria-hidden /></Link></div>
                    </Card.Body>
                </Card>)}
            </section>
            <div className="admin-dashboard-grid">
                <Card>
                    <Card.Heading Tag="h2"><span className="admin-panel-title"><BookOpen size={18} aria-hidden />Article library</span></Card.Heading>
                    <Card.Body>
                        <div className="admin-panel-description"><p>Review drafts and published posts in your blog studio.</p><Link href="/admin/blogs" className="admin-text-link">View all<ChevronRight size={14} aria-hidden /></Link></div>
                        {blogs.isLoading ? <div role="status" aria-label="Loading article library" className="admin-article-list">{[0, 1, 2].map(key => <Skeleton key={key} className="h-16 rounded-lg" />)}</div>
                            : blogs.isError ? <p role="alert" className="admin-feedback admin-feedback--error">Could not load articles. Open the blog editor to try again.</p>
                                : blogs.blogs?.length ? <ul className="admin-article-list">
                                    {blogs.blogs.slice(0, 5).map(blog => <li key={blog._id ?? blog.slug}>
                                        <Link href="/admin/blogs" className="admin-article-row">
                                            <span className="admin-item-icon"><BookOpen size={18} aria-hidden /></span>
                                            <span className="admin-article-info"><strong>{blog.title}</strong><small>{blog.category}</small></span>
                                            <Chip size="sm" variant="soft" color={blog.status === "published" ? "success" : "default"}>{blog.status === "published" ? "Published" : "Draft"}</Chip>
                                            <ChevronRight size={16} aria-hidden />
                                        </Link>
                                    </li>)}
                                </ul> : <div className="admin-empty"><BookOpen size={24} aria-hidden /><h3>No articles yet</h3><p>Create a draft to start building your article library.</p><Link href="/admin/blogs" className="button button--secondary button--sm">Create your first article</Link></div>}
                    </Card.Body>
                </Card>
                <aside className="admin-dashboard-aside" aria-label="Workspace tools">
                <Card className="admin-publishing">
                    <Card.Heading Tag="h2"><span className="admin-panel-title"><FileText size={18} aria-hidden />Publishing overview</span></Card.Heading>
                    <Card.Body>
                        {blogs.isLoading ? <Skeleton className="h-24 rounded-lg" aria-label="Loading publishing overview" />
                            : blogs.isError ? <p role="alert" className="admin-field__error">Could not load publishing overview.</p>
                                : <><p className="admin-item-meta">Track what is public and what is still taking shape.</p>
                                    <dl className="admin-publishing-counts"><div><dt><span className="admin-status-dot" />Published</dt><dd>{publishedCount}</dd></div><div><dt><span className="admin-status-dot admin-status-dot--draft" />Drafts</dt><dd>{draftCount}</dd></div></dl>
                                    <Meter className="admin-publishing-meter" minValue={0} maxValue={Math.max(blogs.blogCount, 1)} value={publishedCount} aria-label="Published articles" color="success" size="sm">
                                        <Meter.Track><Meter.Fill /></Meter.Track>
                                    </Meter>
                                    <p className="admin-publishing-note">{blogs.blogCount ? `${publishedCount} of ${blogs.blogCount} articles published` : "No articles yet. Your next idea starts with a draft."}</p>
                                </>}
                        <Link className="admin-text-link" href="/admin/blogs">Open article manager<ArrowUpRight size={14} aria-hidden /></Link>
                    </Card.Body>
                </Card>
                <Card>
                    <Card.Heading Tag="h2"><span className="admin-panel-title"><FileUser size={18} aria-hidden />Workspace settings</span></Card.Heading>
                    <Card.Body>
                        <p className="admin-item-meta mb-3">Keep your public profile and site preferences up to date.</p>
                        <div className="admin-quick-links">
                            <Link href="/admin/basic-info"><span className="admin-item-icon"><FileUser size={18} aria-hidden /></span><span><strong>Profile &amp; identity</strong><small>Personal details, social links, and SEO</small></span><ChevronRight size={16} aria-hidden /></Link>
                            <Link href="/admin/experience"><span className="admin-item-icon"><BriefcaseBusiness size={18} aria-hidden /></span><span><strong>Career experience</strong><small>Companies, positions, and responsibilities</small></span><ChevronRight size={16} aria-hidden /></Link>
                            <Link href="/admin/chat-settings"><span className="admin-item-icon"><MessageCircle size={18} aria-hidden /></span><span><strong>Configure your assistant</strong><small>Models, limits, and chat visibility</small></span><ChevronRight size={16} aria-hidden /></Link>
                        </div>
                    </Card.Body>
                </Card>
                </aside>
            </div>
        </section>
    );
}
