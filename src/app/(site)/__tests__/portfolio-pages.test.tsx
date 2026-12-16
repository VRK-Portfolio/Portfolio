import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";
import ContactPage from "../contact/page";
import { getPublicProfile } from "@/libs/public-data";
import { basicInfoMock } from "@/mocks/basic-info";

vi.mock("@/libs/public-data", () => ({ getPublicProfile: vi.fn() }));

beforeEach(() => {
    vi.mocked(getPublicProfile).mockResolvedValue(basicInfoMock[0]);
});

describe("Portfolio routes", () => {
    test("shows only saved LinkedIn and GitHub links without email or introductory copy", async () => {
        render(await ContactPage());
        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Professionalprofiles.");
        expect(screen.getAllByRole("link")).toHaveLength(2);
        expect(screen.getByRole("link", { name: /Follow on LinkedIn/ })).toHaveAttribute("href", basicInfoMock[0].linked_in_url);
        expect(screen.getByRole("link", { name: /Explore GitHub/ })).toHaveAttribute("href", basicInfoMock[0].github_url);
        expect(screen.queryByText(basicInfoMock[0].email)).not.toBeInTheDocument();
        expect(screen.queryByText(/Have an interesting problem/)).not.toBeInTheDocument();
        expect(screen.queryByText(/Prefer email/)).not.toBeInTheDocument();
        expect(screen.queryByText(/Great work starts|A conversation, not|code behind the ideas/)).not.toBeInTheDocument();
    });

    test("reports missing contact setup and propagates data failures", async () => {
        vi.mocked(getPublicProfile).mockResolvedValue(null);
        const html = renderToStaticMarkup(await ContactPage());
        expect(html).toContain("Contact details have not been added yet.");
        expect(html).not.toContain("mailto:");
        vi.mocked(getPublicProfile).mockRejectedValue(new Error("Database unavailable"));
        await expect(ContactPage()).rejects.toThrow("Database unavailable");
    });
});
