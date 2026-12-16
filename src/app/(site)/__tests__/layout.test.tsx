import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { generateMetadata } from "../layout";

const mocks = vi.hoisted(() => ({ connectDB: vi.fn(), findOne: vi.fn() }));
vi.mock("@/libs/db", () => ({ connectDB: mocks.connectDB }));
vi.mock("@/models/basic-info.model", () => ({ BasicInfoModel: { findOne: mocks.findOne } }));

const info = {
    name: "Portfolio Author",
    bio: "Building accessible web applications.",
    website_url: "https://portfolio.example",
    avatar_url: "/images/avatar.png",
    favicon_url: "/images/favicon.svg",
};

function queryResult(record: unknown) {
    const query = { select: vi.fn(), lean: vi.fn(), exec: vi.fn().mockResolvedValue(record) };
    query.select.mockReturnValue(query);
    query.lean.mockReturnValue(query);
    return query;
}

beforeEach(() => {
    vi.resetAllMocks();
    mocks.findOne.mockReturnValue(queryResult(info));
    vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe("Public layout metadata from basic info", () => {
    test("uses saved profile fields for SEO and sharing without overriding file-based app icons", async () => {
        expect(await generateMetadata()).toEqual({
            metadataBase: new URL("https://www.vijayrameshkumar.dev"),
            title: { default: "Portfolio Author | Mastra AI & EDS Frontend Engineer", template: "%s | Portfolio Author" },
            description: info.bio,
            authors: [{ name: info.name, url: "https://www.vijayrameshkumar.dev" }],
            creator: info.name,
            openGraph: {
                type: "website", title: "Portfolio Author | Mastra AI & EDS Frontend Engineer", description: info.bio,
                siteName: "Portfolio Author | Mastra AI & EDS Frontend Engineer", images: [{ url: info.avatar_url, alt: info.name }],
                url: "https://www.vijayrameshkumar.dev",
            },
            twitter: {
                card: "summary", title: "Portfolio Author | Mastra AI & EDS Frontend Engineer", description: info.bio,
                images: [{ url: info.avatar_url, alt: info.name }],
            },
        });
        expect(mocks.connectDB).toHaveBeenCalledOnce();
        expect(mocks.findOne).toHaveBeenCalledWith();
    });

    test("highlights Mastra AI and EDS within 50-60 characters and preserves child title templates", async () => {
        mocks.findOne.mockReturnValue(queryResult({ ...info, name: "Vijay Rameshkumar" }));
        const metadata = await generateMetadata();
        expect(metadata.title).toEqual({
            default: "Vijay Rameshkumar | Mastra AI & EDS Frontend Engineer",
            template: "%s | Vijay Rameshkumar",
        });
        const title = metadata.title;
        if (!title || typeof title === "string" || !("default" in title) || !title.default) {
            throw new Error("Expected a default portfolio title.");
        }
        expect(title.default.length).toBeGreaterThanOrEqual(50);
        expect(title.default.length).toBeLessThanOrEqual(60);
        expect(metadata.openGraph).toMatchObject({ title: title.default });
        expect(metadata.twitter).toMatchObject({ title: title.default });
    });

    test("exposes only the public fields required for metadata from the shared profile read", async () => {
        const query = queryResult({ ...info, email: "private@example.test", phone: "1234567890", address: "Private address" });
        mocks.findOne.mockReturnValue(query);
        const metadata = await generateMetadata();
        expect(query.lean).toHaveBeenCalledOnce();
        expect(JSON.stringify(metadata)).not.toContain("private@example.test");
        expect(JSON.stringify(metadata)).not.toContain("Private address");
        expect(metadata.alternates).toBeUndefined();
    });

    test("uses the professional bio for search and sharing instead of legacy project-oriented SEO copy", async () => {
        const description = "Explore this developer portfolio featuring React, Next.js, TypeScript, and MongoDB projects, enterprise frontend experience, AI-powered applications, technical blogs, and certifications.";
        mocks.findOne.mockReturnValue(queryResult({ ...info, meta_description: `  ${description}  ` }));
        const metadata = await generateMetadata();
        expect(metadata.description).toBe(info.bio);
        expect(metadata.openGraph).toMatchObject({ description: info.bio });
        expect(metadata.twitter).toMatchObject({ description: info.bio });
    });

    test("uses fresh saved values and absolute portraits while ignoring legacy favicon overrides", async () => {
        await generateMetadata();
        mocks.findOne.mockReturnValue(queryResult({
            ...info, name: "Updated Author", bio: "Updated biography.",
            avatar_url: "https://images.example/avatar.png", favicon_url: "https://images.example/favicon.png",
        }));
        const metadata = await generateMetadata();
        expect(metadata.title).toEqual({ default: "Updated Author | Mastra AI & EDS Frontend Engineer", template: "%s | Updated Author" });
        expect(metadata.description).toBe("Updated biography.");
        expect(metadata.icons).toBeUndefined();
        expect(metadata.openGraph).toMatchObject({ images: [{ url: "https://images.example/avatar.png", alt: "Updated Author" }] });
    });

    test("explicitly reports missing setup without inventing personal information", async () => {
        mocks.findOne.mockReturnValue(queryResult(null));
        expect(await generateMetadata()).toEqual({ title: "Portfolio" });
        expect(console.warn).toHaveBeenCalledOnce();
    });

    test("uses the canonical deployment origin instead of an outdated saved website URL", async () => {
        mocks.findOne.mockReturnValue(queryResult({ ...info, website_url: "http://vjyramesh.github.io" }));
        const metadata = await generateMetadata();
        expect(metadata.metadataBase).toEqual(new URL("https://www.vijayrameshkumar.dev"));
        expect(metadata.authors).toEqual([{ name: info.name, url: "https://www.vijayrameshkumar.dev" }]);
    });

    test("propagates database failures instead of returning success-shaped metadata", async () => {
        mocks.connectDB.mockRejectedValue(new Error("Database unavailable"));
        await expect(generateMetadata()).rejects.toThrow("Database unavailable");
        expect(mocks.findOne).not.toHaveBeenCalled();
    });
});
