import { ApiGetResponse, ApiPostResponse } from "@/@types/ApiResponse.types";
import { BlogWriteSchema, BlogListingType } from "@/@types/Blogs.types";
import mongoose from "mongoose";
import { withAuth } from "@/libs/auth-wrapper";
import { connectDB } from "@/libs/db";
import { BlogModel } from "@/models/blogs.model";
import { invalidatePublicData } from "@/libs/public-cache";
import { NextResponse } from "next/server";
import { getPublishedBlogs } from "@/libs/public-data";

export const POST = withAuth(async (req: Request):Promise<NextResponse<ApiPostResponse>> => {
    try {
        const isValid = BlogWriteSchema.safeParse(await req.json());
        if (!isValid.success) {
            return NextResponse.json({ success: false, error: 'Invalid request body', errors: isValid.error.issues.map(issue => ({ field: issue.path.join('.'), message: issue.message })) }, { status: 400 });
        }
        await connectDB();
        const now = new Date().toISOString();
        await BlogModel.create({ ...isValid.data, createdAt: now, updatedAt: now });
        invalidatePublicData("blogs");
        return NextResponse.json({ success: true, message: 'Blog created successfully' }, { status: 200 });
    } catch (error) {
        return NextResponse.json({
            success: false,
            error: error instanceof SyntaxError ? 'Invalid request body' : error instanceof Error ? error.message : 'Failed to create blog',
        }, { status: error instanceof SyntaxError ? 400 : 500 });
    }
});


const getAdminBlogs = withAuth(async (): Promise<NextResponse<ApiGetResponse<BlogListingType[]>>> => {
    try {
        await connectDB();
        const blogs = await BlogModel.find().sort({ createdAt: -1 }).populate<{
            skills: { _id: mongoose.Types.ObjectId; name: string }[];
        }>({ path: 'skills', select: 'name' }).lean();
        const data: BlogListingType[] = blogs.map(blog => ({
            ...blog,
            _id: String(blog._id),
            skills: blog.skills?.map(skill => ({ _id: String(skill._id), name: skill.name })),
        }));
        return NextResponse.json({ success: true, data, message: 'Blogs fetched successfully' });
    } catch (error: Error | unknown) {
        const err = error instanceof Error ? error.message : new Error(String("Unknown error")).message;
        return NextResponse.json({ success: false, error: err }, { status: 500 });
    }
});

export const GET = async (req: Request): Promise<NextResponse> => {
    if (new URL(req.url).searchParams.get("scope") === "admin") {
        const response = await getAdminBlogs(req, { params: Promise.resolve({}) });
        response.headers.set("Cache-Control", "private, no-store");
        return response;
    }
    try {
        const blogs = await getPublishedBlogs();
        const recentSlug = req.headers.get("X-Recent")?.trim();
        const data = recentSlug ? blogs.filter(blog => blog.slug !== recentSlug).slice(0, 3) : blogs;
        return NextResponse.json({
            success: true, data,
            message: recentSlug ? "Recent blogs fetched successfully" : "Blogs fetched successfully",
        }, { headers: { "Cache-Control": "public, max-age=0, must-revalidate", Vary: "X-Recent" } });
    } catch (error) {
        return NextResponse.json({
            success: false, error: error instanceof Error ? error.message : "Failed to fetch blogs",
        }, { status: 500, headers: { "Cache-Control": "no-store" } });
    }
};