import BlogEditorScreen from "@/components/admin/blogs/BlogEditorScreen";

export default async function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    return <BlogEditorScreen blogId={id} />;
}
