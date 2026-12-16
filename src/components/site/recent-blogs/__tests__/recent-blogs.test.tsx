import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from "vitest";
import { setupServer } from "msw/node";
import { http, HttpResponse } from "msw";
import { handlers, mockBlogListingData } from "@/mocks/recent-blogs";
import RecentBlogsComponent from "../recent-blogs";
import { renderWithQueryClient as render } from "@/tests/tan-query";

const server = setupServer(...handlers);

describe("Recent Blogs Component", () => {
    beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
    afterEach(() => {
        server.resetHandlers();
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });
    afterAll(() => server.close());

    test("keeps separate schema in the section, matching the current visible published cards", async () => {
        server.use(http.get("*/api/blogs", () => HttpResponse.json({
            success: true, data: [
                { ...mockBlogListingData[0], status: "draft" },
                ...mockBlogListingData.slice(1),
            ],
        })));
        const { container, rerender } = render(<RecentBlogsComponent maxCount={1} />);
        expect(container.querySelector('script[type="application/ld+json"]')).not.toBeInTheDocument();
        await screen.findByRole("heading", { name: "Blog 2" });
        const readSchema = () => JSON.parse(container.querySelector('#Blogs script[type="application/ld+json"]')!.textContent!);
        const first = readSchema();
        const list = first["@graph"].find((node: { "@type": string }) => node["@type"] === "ItemList");
        expect(list.numberOfItems).toBe(1);
        expect(first["@graph"].filter((node: { "@type": string }) => node["@type"] === "BlogPosting").map((node: { headline: string }) => node.headline)).toEqual(["Blog 2"]);
        rerender(<RecentBlogsComponent maxCount={2} />);
        expect(readSchema()["@graph"].filter((node: { "@type": string }) => node["@type"] === "BlogPosting")).toHaveLength(2);
        expect(container.querySelectorAll('script[type="application/ld+json"]')).toHaveLength(1);
        rerender(<RecentBlogsComponent type="admin" />);
        expect(container.querySelector('script[type="application/ld+json"]')).not.toBeInTheDocument();
    });

    test("renders its section heading and custom styling", async () => {
        const { container } = render(<RecentBlogsComponent className="custom-blogs" />);
        await screen.findByRole("heading", { name: "Recent Blogs", level: 2 });
        expect(container.querySelector("section")).toHaveClass("cmp-recent-blogs", "custom-blogs");
        expect(screen.getByRole("heading", { name: "Recent Blogs", level: 2 })).toBeInTheDocument();
    });

    test("shows blog card shimmers until the listing loads", async () => {
        const { container } = render(<RecentBlogsComponent maxCount={1} className="section" />);
        const loading = screen.getByRole("status", { name: "Loading blogs" });
        expect(loading).toHaveClass("section");
        expect(loading).toHaveAttribute("aria-busy", "true");
        expect(loading.querySelector(".shimmer")).toBeInTheDocument();
        expect(screen.queryByRole("link")).not.toBeInTheDocument();
        await screen.findByRole("heading", { name: "Blog 1" });
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
        expect(container.querySelector(".shimmer")).not.toBeInTheDocument();
    });

    test("renders updated content, images, populated skill names, dates and slug links", async () => {
        render(<RecentBlogsComponent />);
        await screen.findByRole("heading", { name: "Blog 1" });
        const cards = screen.getAllByRole("article");
        expect(cards).toHaveLength(mockBlogListingData.length);
        for (const [index, blog] of mockBlogListingData.entries()) {
            const card = within(cards[index]);
            expect(card.getByRole("heading", { name: blog.title, level: 3 })).toBeInTheDocument();
            expect(card.getByText(blog.content)).toBeInTheDocument();
            expect(card.getByRole("img")).toBeInTheDocument();
            for (const skill of blog.skills || []) {
                expect(card.getByText(skill.name)).toBeInTheDocument();
            }
            const link = card.getByRole("link");
            expect(link).toHaveAttribute("href", `/blogs/${blog.slug}`);
            expect(card.getByText("Read Article", { exact: true })).toBe(link);
            expect(link).toHaveTextContent(`Read Article: ${blog.title}`);
            expect(link).toHaveAccessibleName(`Read Article: ${blog.title}`);
            expect(card.getByRole("img", { name: blog.title })).toHaveAttribute("sizes", "(min-width: 1024px) 26vw, (min-width: 768px) 48vw, 100vw");
            expect(cards[index].querySelector("time")).toHaveAttribute("datetime", blog.createdAt?.toISOString());
        }
        expect(screen.queryByRole("link", { name: "View More" })).not.toBeInTheDocument();
    });

    test("handles optional cover images, skills, timestamps and document IDs", async () => {
        server.use(http.get("*/api/blogs", () => HttpResponse.json({
            success: true,
            data: [{ title: "Minimal Blog", slug: "minimal-blog", category: "Frontend", content: "A simple blog.", status: "published" }],
        })));
        render(<RecentBlogsComponent />);
        expect(await screen.findByRole("heading", { name: "Minimal Blog" })).toBeInTheDocument();
        expect(screen.queryByRole("img")).not.toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Read Article: Minimal Blog" })).toHaveAttribute("href", "/blogs/minimal-blog");
        expect(screen.getByRole("article").querySelector("time")).not.toBeInTheDocument();
    });

    test("truncates long content for the card preview", async () => {
        const content = "A long blog preview. ".repeat(30);
        server.use(http.get("*/api/blogs", () => HttpResponse.json({
            success: true, data: [{ ...mockBlogListingData[0], content }],
        })));
        render(<RecentBlogsComponent />);
        expect(await screen.findByText(`${content.slice(0, 150)}...`)).toBeInTheDocument();
    });

    test.each([
        { maxCount: 1, visible: 1, viewMore: true },
        { maxCount: 3, visible: 3, viewMore: true },
        { maxCount: 4, visible: 4, viewMore: false },
        { maxCount: 5, visible: 4, viewMore: false },
        { maxCount: undefined, visible: 4, viewMore: false },
    ])("shows $visible cards and correct View More state for maxCount=$maxCount", async ({ maxCount, visible, viewMore }) => {
        render(<RecentBlogsComponent maxCount={maxCount} />);
        await screen.findByRole("heading", { name: "Blog 1" });
        expect(screen.getAllByRole("article")).toHaveLength(visible);
        const viewMoreLink = screen.queryByRole("link", { name: "View More" });
        expect(!!viewMoreLink).toBe(viewMore);
        if (viewMore) {
            expect(viewMoreLink).toHaveAttribute("href", "/blogs");
        }
    });

    test("updates the display limit when maxCount changes", async () => {
        const { rerender } = render(<RecentBlogsComponent maxCount={1} />);
        await screen.findByRole("heading", { name: "Blog 1" });
        expect(screen.queryByRole("heading", { name: "Blog 2" })).not.toBeInTheDocument();
        rerender(<RecentBlogsComponent maxCount={3} />);
        expect(screen.getByRole("heading", { name: "Blog 3" })).toBeInTheDocument();
        expect(screen.getAllByRole("article")).toHaveLength(3);
    });

    test.each([
        { maxCount: 1, visible: 1, viewMore: true },
        { maxCount: 2, visible: 2, viewMore: false },
        { maxCount: undefined, visible: 2, viewMore: false },
    ])("filters unpublished blogs before applying maxCount=$maxCount", async ({ maxCount, visible, viewMore }) => {
        server.use(http.get("*/api/blogs", () => HttpResponse.json({
            success: true,
            data: [
                { ...mockBlogListingData[0], status: "draft" },
                mockBlogListingData[1],
                { ...mockBlogListingData[2], status: undefined },
                mockBlogListingData[3],
            ],
        })));
        render(<RecentBlogsComponent maxCount={maxCount} />);
        await screen.findByRole("heading", { name: "Blog 2" });
        expect(screen.getAllByRole("article")).toHaveLength(visible);
        expect(screen.queryByRole("heading", { name: "Blog 1" })).not.toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Blog 3" })).not.toBeInTheDocument();
        expect(!!screen.queryByRole("link", { name: "View More" })).toBe(viewMore);
    });

    test("shows no public cards or View More when all blogs are drafts", async () => {
        server.use(http.get("*/api/blogs", () => HttpResponse.json({
            success: true,
            data: mockBlogListingData.map(blog => ({ ...blog, status: "draft" })),
        })));
        render(<RecentBlogsComponent maxCount={1} />);
        await screen.findByRole("heading", { name: "Recent Blogs" });
        await waitFor(() => expect(screen.queryByRole("status", { name: "Loading blogs" })).not.toBeInTheDocument());
        expect(screen.queryByRole("article")).not.toBeInTheDocument();
        expect(screen.queryByRole("link", { name: "View More" })).not.toBeInTheDocument();
    });

    test("keeps drafts visible and editable in admin", async () => {
        const modalOpen = vi.fn();
        server.use(http.get("*/api/blogs", () => HttpResponse.json({
            success: true,
            data: [
                { ...mockBlogListingData[0], status: "draft" },
                mockBlogListingData[1],
            ],
        })));
        render(<RecentBlogsComponent type="admin" modalOpen={modalOpen} />);
        const draftHeading = await screen.findByRole("heading", { name: "Blog 1" });
        expect(screen.getAllByRole("article")).toHaveLength(2);
        const draftCard = within(draftHeading.closest("article")!);
        fireEvent.click(draftCard.getByRole("button", { name: "Edit Blog" }));
        expect(modalOpen).toHaveBeenCalledExactlyOnceWith(mockBlogListingData[0]._id);
    });

    test("accepts an empty successful listing without reporting an error", async () => {
        const fetched = vi.fn();
        server.use(http.get("*/api/blogs", () => {
            fetched();
            return HttpResponse.json({ success: true, data: [] });
        }));
        render(<RecentBlogsComponent maxCount={3} />);
        await waitFor(() => expect(fetched).toHaveBeenCalled());
        expect(screen.queryByRole("article")).not.toBeInTheDocument();
        expect(screen.queryByText("Failed to fetch blogs")).not.toBeInTheDocument();
        expect(screen.queryByRole("link", { name: "View More" })).not.toBeInTheDocument();
    });

    test.each([
        { name: "HTTP failure", response: () => HttpResponse.json({ success: false }, { status: 500 }) },
        { name: "API failure", response: () => HttpResponse.json({ success: false }, { status: 200 }) },
        { name: "malformed JSON", response: () => new HttpResponse("{") },
        { name: "invalid schema", response: () => HttpResponse.json({ success: true, data: [{ title: "Incomplete" }] }) },
    ])("reports $name", async ({ response }) => {
        server.use(http.get("*/api/blogs", response));
        render(<RecentBlogsComponent />);
        expect(await screen.findByRole("alert")).not.toBeEmptyDOMElement();
        expect(screen.queryByRole("status", { name: "Loading blogs" })).not.toBeInTheDocument();
        expect(screen.queryByRole("article")).not.toBeInTheDocument();
    });

    test("reports network rejections rather than leaving an unhandled promise", async () => {
        vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Offline")));
        render(<RecentBlogsComponent />);
        expect(await screen.findByRole("alert")).toHaveTextContent("Offline");
    });

    test("passes the selected blog ID to distinct edit and delete actions", async () => {
        const modalOpen = vi.fn();
        const onDelete = vi.fn();
        render(<RecentBlogsComponent type="admin" modalOpen={modalOpen} onDelete={onDelete} />);
        await screen.findByRole("heading", { name: "Blog 1" });
        fireEvent.click(screen.getByRole("button", { name: "New Blog" }));
        expect(modalOpen).toHaveBeenCalledExactlyOnceWith();
        const card = within(screen.getAllByRole("article")[1]);
        fireEvent.click(card.getByRole("button", { name: "Edit Blog" }));
        expect(modalOpen).toHaveBeenLastCalledWith(mockBlogListingData[1]._id);
        fireEvent.click(card.getByRole("button", { name: "Delete Blog" }));
        expect(onDelete).toHaveBeenCalledExactlyOnceWith(mockBlogListingData[1]._id);
        expect(modalOpen).toHaveBeenCalledTimes(2);
    });

    test("shows deletion progress and failures without losing the cards", async () => {
        render(<RecentBlogsComponent type="admin" isDeleting deletingId={mockBlogListingData[0]._id} onDelete={vi.fn()} deleteError="Could not delete blog" />);
        await screen.findByRole("heading", { name: "Blog 1" });
        expect(screen.getByRole("button", { name: "Deleting..." })).toBeDisabled();
        expect(screen.getAllByRole("button", { name: "Delete Blog" }).every(button => button.hasAttribute("disabled"))).toBe(true);
        expect(screen.getByRole("alert")).toHaveTextContent("Could not delete blog");
    });
});
