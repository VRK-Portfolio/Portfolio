import type { MetadataRoute } from "next";
import { BlogWriteSchema } from "@/@types/Blogs.types";
import { SITE_ORIGIN } from "@/libs/site-url";
import { getPublishedBlogs } from "@/libs/public-data";
import { siteNavigation } from "@/libs/site-navigation";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const blogs = await getPublishedBlogs();

    return [
        ...siteNavigation.map(({ href }) => ({ url: new URL(href, SITE_ORIGIN).href })),
        ...[...blogs].sort((a, b) => a.slug.localeCompare(b.slug)).map(blog => {
            const slug = BlogWriteSchema.shape.slug.parse(blog.slug);
            return {
                url: new URL(`/blogs/${slug}`, SITE_ORIGIN).href,
                lastModified: blog.updatedAt ?? blog.createdAt,
            };
        }),
    ];
}
