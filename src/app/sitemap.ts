import type { MetadataRoute } from "next";
import { BlogsTypeSchema, BlogWriteSchema } from "@/@types/Blogs.types";
import { SITE_ORIGIN } from "@/libs/site-url";
import { connectDB } from "@/libs/db";
import { BlogModel } from "@/models/blogs.model";
import { siteNavigation } from "@/libs/site-navigation";

export const dynamic = "force-dynamic";

const sitemapBlogSchema = BlogsTypeSchema.pick({
    slug: true,
    createdAt: true,
    updatedAt: true,
}).extend({ slug: BlogWriteSchema.shape.slug });

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    await connectDB();
    const blogs = await BlogModel.find({ status: "published" })
        .select("slug createdAt updatedAt").sort({ slug: 1 }).lean().exec();

    return [
        ...siteNavigation.map(({ href }) => ({ url: new URL(href, SITE_ORIGIN).href })),
        ...blogs.map(record => {
            const blog = sitemapBlogSchema.parse(record);
            return {
                url: new URL(`/blogs/${blog.slug}`, SITE_ORIGIN).href,
                lastModified: blog.updatedAt ?? blog.createdAt,
            };
        }),
    ];
}
