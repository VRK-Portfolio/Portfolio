'use client';

import { BlogsList } from "@/components/admin/content/ContentLists";
import { useDeleteBlog } from "@/hooks/useBlogListing";

const BlogListingScreen = () => {
    const { deleteBlog, isDeleting, deletingId, deleteError } = useDeleteBlog();
    return (
        <div>
            <BlogsList
                onDelete={id => deleteBlog(id)}
                isDeleting={isDeleting}
                deletingId={deletingId}
                deleteError={deleteError?.message}
            />
        </div>
    );
};

export default BlogListingScreen;