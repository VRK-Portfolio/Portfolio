import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { BlogListingType } from "@/@types/Blogs.types";
import { TransitionLink as Link } from "@/components/site/page-transition/PageTransition";
import { formatDate, htmlToPlainText, truncateText } from "@/libs/utils";
import "./recent-blogs.css";

export default function BlogCard({ blog, headingTag: Heading = "h3" }: { blog: BlogListingType; headingTag?: "h2" | "h3" }) {
    return (
        <article className={`studio-blog-card ${blog.coverImage ? "" : "studio-blog-card--text"}`}>
            {blog.coverImage && (
                <div className="studio-blog-card__image">
                    <Image src={blog.coverImage} alt={blog.title} fill sizes="(min-width: 1024px) 26vw, (min-width: 768px) 48vw, 100vw" loading="lazy" />
                </div>
            )}
            <div className="studio-blog-card__body">
                <div className="studio-blog-card__meta">
                    <span>{blog.category}</span>
                    {blog.createdAt && <time dateTime={blog.createdAt.toISOString()}>{formatDate(blog.createdAt)}</time>}
                </div>
                <Heading>{blog.title}</Heading>
                <p className="studio-blog-card__excerpt">{truncateText(htmlToPlainText(blog.content), 150)}</p>
                {!!blog.skills?.length && <div className="studio-chip-group">{blog.skills.map(skill => <span className="studio-chip" key={skill._id}>{skill.name}</span>)}</div>}
                <Link className="studio-blog-card__link" href={`/blogs/${blog.slug}`} aria-label={`Read Article: ${blog.title}`}>
                    Read Article<span className="sr-only">: {blog.title}</span><ArrowUpRight size={18} aria-hidden="true" />
                </Link>
            </div>
        </article>
    );
}

export function BlogCardLoading() {
    return (
        <div className="studio-blog-card studio-blog-card--loading animate-pulse motion-reduce:animate-none" aria-hidden="true">
            <div className="studio-blog-card__image shimmer" />
            <div className="studio-blog-card__body">
                <div className="shimmer h-3 w-1/3" />
                <div className="shimmer h-6 w-full" />
                <div className="shimmer h-6 w-3/4" />
                <div className="shimmer h-4 w-full" />
                <div className="shimmer h-4 w-2/3" />
            </div>
        </div>
    );
}
