import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import Home from "../page";
import { render, screen } from "@testing-library/react";
import { setupServer } from "msw/node";
import { QueryProvider } from "@/providers/QueryProvider";
import { getPublishedBlogs } from "@/libs/public-data";
import basicInfoHandlers, { basicInfoMock } from "@/mocks/basic-info";
import { handlers as blogHandlers, mockBlogListingData } from "@/mocks/recent-blogs";

vi.mock("@/libs/public-data", () => ({ getPublishedBlogs: vi.fn() }));
const server = setupServer(...basicInfoHandlers, ...blogHandlers);

describe("Site Page", () => {
    beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
    beforeEach(() => {
        vi.mocked(getPublishedBlogs).mockResolvedValue(mockBlogListingData);
    });
    afterEach(() => server.resetHandlers());
    afterAll(() => server.close());

    test("renders server-preloaded writing and loads the shared profile", async () => {
        render(<QueryProvider>{await Home()}</QueryProvider>);
        expect(screen.getByText("Blog 1")).toBeInTheDocument();
        expect(await screen.findByText(basicInfoMock[0].name)).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Ideas, made tangible." })).toBeInTheDocument();
        expect(screen.queryByRole("status", { name: "Loading blogs" })).not.toBeInTheDocument();
    });
});
