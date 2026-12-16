'use client';

import { useParams } from "next/navigation";
import { useBlogById, useBlogListing } from "@/hooks/useBlogListing";
import Image from "next/image";
import { formatDate } from "@/libs/utils";
import './blog-screen.css';
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { TransitionLink as Link } from "@/components/site/page-transition/PageTransition";
import BlogCard, { BlogCardLoading } from "@/components/site/recent-blogs/BlogCard";
import BlogDetailLoading from "./BlogDetailLoading";
import StructuredData from "@/components/site/structured-data/StructuredData";
import { blogDetailStructuredData } from "@/libs/structured-data";
import ShareLinks from "@/components/site/share-links/ShareLinks";
import { SITE_ORIGIN } from "@/libs/site-url";

const BlogDetailScreen = () => {
    const { id } = useParams();
    const { blogDetail, isLoading, isError, error } = useBlogById(id);
    const { blogs, isLoading: isBlogsLoading, isError: isBlogsError, error: blogsError } = useBlogListing(id);

    if (isLoading) return <BlogDetailLoading />;

    if (isError) {
        return <div className="cmp-blog-detail studio-article-page"><div className="container"><p role="alert">{error?.message}</p></div></div>;
    }

    return (
        <div className="cmp-blog-detail studio-article-page">
            {blogDetail && (
                <div className="container">
                    {blogDetail.status === 'published' && <StructuredData data={blogDetailStructuredData(blogDetail)} />}
                    <header className="studio-article-header">
                        <Link className="studio-text-link" href="/blogs"><ArrowLeft size={16} aria-hidden="true" /> All writing</Link>
                        <p className="studio-eyebrow">{blogDetail.category} / Field notes</p>
                        <h1>{blogDetail.title}</h1>
                        <div className="studio-article-header__meta">
                            {blogDetail.author && <span>By {blogDetail.author}</span>}
                            {blogDetail.createdAt && <p>Published on: <time dateTime={blogDetail.createdAt.toISOString()}>{formatDate(blogDetail.createdAt)}</time></p>}
                        </div>
                        <div className="studio-chip-group">{blogDetail.skills?.map(skill => <span className="studio-chip" key={skill._id}>{skill.name}</span>)}</div>
                    </header>
                    <article className="studio-article" aria-label={blogDetail.title}>
                        {blogDetail.coverImage && <Image className="cmp-blog-detail__cover-image" src={blogDetail.coverImage} alt={blogDetail.title} width={1200} height={600} sizes="(min-width: 1280px) 1152px, 100vw" loading="eager" fetchPriority="high" />}
                        <div className="rich-text studio-article__prose" dangerouslySetInnerHTML={{ __html: blogDetail.content }} />
                        {blogDetail.status === 'published' && <ShareLinks title={blogDetail.title} url={`${SITE_ORIGIN}/blogs/${blogDetail.slug}`} />}
                    </article>
                    <section className="studio-related" aria-labelledby="related-writing-heading">
                        <div className="studio-section-heading">
                            <div><p className="studio-eyebrow">Keep exploring</p><h2 id="related-writing-heading">Similar Blogs</h2></div>
                            <Link className="studio-text-link" href="/blogs">All writing <ArrowUpRight size={16} aria-hidden="true" /></Link>
                        </div>
                        {isBlogsError && <p role="alert">{blogsError?.message}</p>}
                        {isBlogsLoading ? (
                            <div role="status" aria-label="Loading similar blogs" aria-busy="true" className="studio-blog-grid">
                                {Array.from({ length: 3 }, (_, index) => <BlogCardLoading key={index} />)}
                            </div>
                        ) : <div className="studio-blog-grid">{blogs?.filter(blog => blog.status === 'published').map(blog => <BlogCard key={blog._id ?? blog.slug} blog={blog} />)}</div>}
                    </section>
                </div>
            )}
        </div>
    );
};

export default BlogDetailScreen;
