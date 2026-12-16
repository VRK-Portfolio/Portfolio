"use client";

import { Chip, Skeleton } from "@heroui/react";
import { Award, BookOpen, BriefcaseBusiness, Code, ExternalLink, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Badge, Button, Card } from "@/components/admin/ui/AdminUI";
import { useDeleteSkills, useSkills } from "@/hooks/useSkills";
import { useCertifications, useDeleteCertifications } from "@/hooks/useCertifications";
import { useDeleteExperience, useGetExpericence } from "@/hooks/useExperience";
import { useBlogListing } from "@/hooks/useBlogListing";
import { formatDate, htmlToPlainText, truncateText } from "@/libs/utils";

type ListProps = { modalOpen: (id?: string) => void };

function ContentPage({ title, description, action, onAdd, actionHref, isLoading, error, empty, children, onRetry, isRetrying }: {
    title: string; description: string; action: string; onAdd?: () => void; actionHref?: string;
    isLoading: boolean; error?: string; empty: boolean; children: ReactNode; onRetry?: () => void; isRetrying?: boolean;
}) {
    return (
        <section className="admin-content-page">
            <header className="admin-page-heading">
                <div><p className="admin-eyebrow">Content management</p><h1>{title}</h1><p>{description}</p></div>
                {actionHref ? <Link href={actionHref} className="button button--primary"><Plus size={16} aria-hidden />{action}</Link> : <Button variant="primary" onClick={onAdd}><Plus size={16} aria-hidden />{action}</Button>}
            </header>
            {isLoading ? (
                <div role="status" aria-label={`Loading ${title.toLowerCase()}`} className="admin-content-grid">
                    {[0, 1, 2].map(key => <Skeleton key={key} className="h-64 rounded-2xl" />)}
                    <span className="sr-only">Loading...</span>
                </div>
            ) : error ? <div role="alert" className="admin-feedback admin-feedback--error"><p>{error}</p>{onRetry && <Button variant="secondary" className="mt-3" disabled={isRetrying} onClick={onRetry}>Retry {title.toLowerCase()}</Button>}</div>
                : empty ? <Card><Card.Body><div className="admin-empty"><BookOpen size={28} aria-hidden /><h2>No {title.toLowerCase()} yet</h2><p>Use &ldquo;{action}&rdquo; to add your first entry.</p></div></Card.Body></Card>
                    : children}
        </section>
    );
}

function Actions({ id, onEdit, onDelete, isDeleting }: {
    id?: string; onEdit: (id?: string) => void; onDelete: (id: string) => void; isDeleting?: boolean;
}) {
    return (
        <Card.Footer>
            <Button variant="secondary" size="small" disabled={!id} onClick={() => onEdit(id)}>Edit</Button>
            <Button variant="danger" outline size="small" disabled={!id || isDeleting} onClick={() => { if (id) onDelete(id); }}>
                {isDeleting ? "Deleting..." : "Delete"}
            </Button>
        </Card.Footer>
    );
}

export function SkillsList({ modalOpen }: ListProps) {
    const { skills, isSkillsLoading, isSkillsError, skillsError, refetch } = useSkills();
    const { deleteSkill, isDeleting, deleteError } = useDeleteSkills();
    return (
        <ContentPage title="Skills" description="Manage your tools and their categories." action="Add Skill" onAdd={() => modalOpen()}
            isLoading={isSkillsLoading} error={isSkillsError ? skillsError?.message || "Failed to load skills." : undefined} empty={skills.length === 0} onRetry={() => refetch()}>
            {deleteError && <p role="alert" className="admin-feedback admin-feedback--error">{deleteError.message}</p>}
            <ul className="admin-content-grid">
                {skills.map(skill => <li key={skill._id ?? skill.name}>
                    <Card className="h-full">
                        <Card.Body>
                            <div className="admin-item-heading">
                                <span className="admin-item-icon">{typeof skill.icon === "string" && skill.icon ? <Image src={skill.icon} alt="" width={28} height={28} /> : <Code size={22} />}</span>
                                <div><h2>{skill.name}</h2><p>{skill.category}</p></div>
                            </div>
                        </Card.Body>
                        <Actions id={skill._id} onEdit={modalOpen} onDelete={deleteSkill} isDeleting={isDeleting} />
                    </Card>
                </li>)}
            </ul>
        </ContentPage>
    );
}

export function CertificationsList({ modalOpen }: ListProps) {
    const { certifications, isLoading, isError, error, refetch, isFetching } = useCertifications();
    const { deleteCertification, isLoading: isDeleting, error: deleteError } = useDeleteCertifications();
    return (
        <ContentPage title="Certifications" description="Keep your credentials and professional achievements up to date." action="Add Certification" onAdd={() => modalOpen()}
            isLoading={isLoading} error={isError ? error?.message || "Failed to load certifications." : undefined} empty={certifications.length === 0} onRetry={() => refetch()} isRetrying={isFetching}>
            {deleteError && <p role="alert" className="admin-feedback admin-feedback--error">{deleteError.message}</p>}
            <ul className="admin-content-grid">
                {certifications.map(item => <li key={item._id}>
                    <Card className="h-full">
                        <Card.Body>
                            <div className="admin-item-heading"><span className="admin-item-icon"><Award size={22} /></span><div><h2>{item.title}</h2><p>{item.issuer}</p></div></div>
                            <p className="admin-item-meta">Issued {formatDate(item.issueDate)}</p>
                            <p className="admin-item-meta">Credential ID: {item.credentialID}</p>
                            <div className="admin-tags">{item.skillsCoverd.map(value => <Badge key={value}>{value}</Badge>)}</div>
                            <a className="admin-text-link" href={item.credentialURL} target="_blank" rel="noopener noreferrer">View Credential<span className="sr-only">: {item.title}</span><ExternalLink size={14} /></a>
                        </Card.Body>
                        <Actions id={item._id} onEdit={modalOpen} onDelete={deleteCertification} isDeleting={isDeleting} />
                    </Card>
                </li>)}
            </ul>
        </ContentPage>
    );
}

export function ExperienceList({ modalOpen }: ListProps) {
    const { experienceList, isLoading, isError, error } = useGetExpericence();
    const { deleteExperience, isLoading: isDeleting, error: deleteError } = useDeleteExperience();
    return (
        <ContentPage title="Experience" description="Tell your career story, one role and achievement at a time." action="Add Experience" onAdd={() => modalOpen()}
            isLoading={isLoading} error={isError ? error?.message || "Failed to load experience." : undefined} empty={experienceList.length === 0}>
            {deleteError && <p role="alert" className="admin-feedback admin-feedback--error">{deleteError.message}</p>}
            <ul className="admin-experience-list">
                {experienceList.map(item => <li key={item._id}>
                    <Card>
                        <Card.Body>
                            <div className="admin-item-heading"><span className="admin-item-icon"><BriefcaseBusiness size={22} /></span><div><h2>{item.company}</h2><p>{item.location}</p></div></div>
                            <div className="admin-positions">{item.positions.map((position, index) => <div key={index}>
                                <h3>{position.role}</h3>
                                <p className="admin-item-meta">{formatDate(position.startDate)} - {position.isCurrentPosition || !position.endDate ? "Present" : formatDate(position.endDate)}</p>
                            </div>)}</div>
                        </Card.Body>
                        <Actions id={item._id} onEdit={modalOpen} onDelete={deleteExperience} isDeleting={isDeleting} />
                    </Card>
                </li>)}
            </ul>
        </ContentPage>
    );
}

export function BlogsList({ onDelete, isDeleting, deletingId, deleteError }: {
    onDelete: (id: string) => void; isDeleting: boolean; deletingId?: string; deleteError?: string;
}) {
    const { blogs, isLoading, isError, error } = useBlogListing(undefined, true);
    return (
        <ContentPage title="Blog articles" description="Create thoughtful content and manage your drafts and published articles." action="New Blog" actionHref="/admin/blogs/new"
            isLoading={isLoading} error={isError ? error?.message || "Failed to load blogs." : undefined} empty={!blogs?.length}>
            {deleteError && <p role="alert" className="admin-feedback admin-feedback--error">{deleteError}</p>}
            <ul className="admin-content-grid">
                {blogs?.map(blog => <li key={blog._id ?? blog.slug}>
                    <Card Tag="article" className="h-full">
                        {blog.coverImage && <div className="admin-blog-cover"><Image src={blog.coverImage} alt="" fill sizes="(min-width: 1280px) 25vw, (min-width: 768px) 40vw, 100vw" /></div>}
                        <Card.Body>
                            <div className="flex flex-wrap items-center gap-2"><Chip size="sm" color={blog.status === "published" ? "success" : "default"} variant="soft">{blog.status === "published" ? "Published" : "Draft"}</Chip><span className="admin-item-meta">{blog.category}</span></div>
                            <h2 className="mt-4">{blog.title}</h2>
                            <p className="admin-item-meta mt-3">{truncateText(htmlToPlainText(blog.content), 150)}</p>
                            <div className="admin-tags">{blog.skills?.map(skill => <Badge key={skill._id}>{skill.name}</Badge>)}</div>
                            {blog.status === "published" && <Link className="admin-text-link" href={`/blogs/${blog.slug}`} target="_blank" rel="noopener noreferrer">View article<span className="sr-only">: {blog.title}</span><ExternalLink size={14} /></Link>}
                        </Card.Body>
                        <Card.Footer>
                            {blog._id && <Link href={`/admin/blogs/${blog._id}/edit`} className="button button--secondary button--sm">Edit Blog</Link>}
                            <Button variant="danger" outline size="small" disabled={!blog._id || isDeleting} onClick={() => { if (blog._id) onDelete(blog._id); }}>{isDeleting ? "Deleting..." : "Delete Blog"}</Button>
                        </Card.Footer>
                        {isDeleting && deletingId === blog._id && <span className="sr-only" role="status">Deleting {blog.title}</span>}
                    </Card>
                </li>)}
            </ul>
        </ContentPage>
    );
}
