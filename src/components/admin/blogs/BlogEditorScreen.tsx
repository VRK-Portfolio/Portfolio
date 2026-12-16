"use client";

import { useRouter } from "next/navigation";
import AddEditBlogs from "./AddEditBlogs";

export default function BlogEditorScreen({ blogId }: { blogId?: string }) {
    const router = useRouter();
    return <AddEditBlogs blogId={blogId} onClose={() => router.push("/admin/blogs")} />;
}
