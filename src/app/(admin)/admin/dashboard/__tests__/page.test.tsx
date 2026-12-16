import { screen, within } from "@testing-library/react";
import type { BlogListingType } from "@/@types/Blogs.types";
import { renderWithQueryClient } from "@/tests/tan-query";
import Dashboard from "../page";
import { beforeEach, describe, expect, test, vi } from "vitest";

const state = vi.hoisted(() => {
    const articles: BlogListingType[] = [];
    return { loading: false, error: false, articles };
});
vi.mock("@/hooks/useSkills", () => ({
    useSkills: () => ({ skillsCount: 12, isSkillsLoading: state.loading, isSkillsError: state.error }),
}));
vi.mock("@/hooks/useCertifications", () => ({
    useCertifications: () => ({ certificationCount: 4, isLoading: state.loading, isError: state.error }),
}));
vi.mock("@/hooks/useExperience", () => ({
    useGetExpericence: () => ({ experienceList: [{ _id: "company" }], isLoading: state.loading, isError: state.error }),
}));
vi.mock("@/hooks/useBlogListing", () => ({
    useBlogListing: () => ({ blogCount: state.articles.length, blogs: state.articles, isLoading: state.loading, isError: state.error }),
}));

describe("Admin Dashboard Page", () => {
    beforeEach(() => {
        state.loading = false;
        state.error = false;
        state.articles = [
            { _id: "post-1", title: "Published article", slug: "published", category: "Engineering", content: "<p>Example</p>", status: "published" },
            { _id: "post-2", title: "Work in progress", slug: "draft", category: "Design", content: "<p>Draft</p>", status: "draft" },
        ];
    });

    test("shows live content counts and links to the editors", () => {
        renderWithQueryClient(<Dashboard />);
        expect(screen.getByRole("heading", { name: "Overview", level: 1 })).toBeInTheDocument();
        const totals = within(screen.getByRole("region", { name: "Content totals" }));
        for (const count of ["12", "4", "1", "2"]) expect(totals.getByText(count)).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Manage Skills" })).toHaveAttribute("href", "/admin/skills");
        expect(screen.getByRole("link", { name: /Configure your assistant/ })).toHaveAttribute("href", "/admin/chat-settings");
        expect(screen.getByRole("link", { name: /Published article.*Published/ })).toHaveAttribute("href", "/admin/blogs");
        expect(screen.getByRole("link", { name: /Work in progress.*Draft/ })).toHaveAttribute("href", "/admin/blogs");
    });

    test("does not display successful counts while data is loading or has failed", () => {
        state.loading = true;
        const { rerender } = renderWithQueryClient(<Dashboard />);
        expect(screen.getByLabelText("Loading skills")).toBeInTheDocument();
        expect(screen.queryByText("12")).not.toBeInTheDocument();
        state.loading = false;
        state.error = true;
        rerender(<Dashboard />);
        expect(within(screen.getByRole("region", { name: "Content totals" })).getAllByRole("alert")).toHaveLength(4);
        expect(screen.getByText(/Could not load articles/)).toBeInTheDocument();
        expect(screen.queryByText("12")).not.toBeInTheDocument();
    });

    test("provides an article creation link when the library is empty", () => {
        state.articles = [];
        renderWithQueryClient(<Dashboard />);
        expect(screen.getByRole("heading", { name: "No articles yet" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Create your first article" })).toHaveAttribute("href", "/admin/blogs");
        expect(screen.getByRole("meter", { name: "Published articles" })).toHaveAttribute("value", "0");
        expect(screen.getByText("No articles yet. Your next idea starts with a draft.")).toBeInTheDocument();
    });

    test("derives publishing progress from saved article statuses", () => {
        state.articles.push({ ...state.articles[1], _id: "post-3", slug: "another-draft" });
        renderWithQueryClient(<Dashboard />);
        expect(screen.getByText("1 of 3 articles published")).toBeInTheDocument();
        const meter = screen.getByRole("meter", { name: "Published articles" });
        expect(meter).toHaveAttribute("value", "1");
        expect(meter).toHaveAttribute("max", "3");
        const summary = screen.getByText("Drafts").closest("div");
        expect(summary).toHaveTextContent("2");
    });
});
