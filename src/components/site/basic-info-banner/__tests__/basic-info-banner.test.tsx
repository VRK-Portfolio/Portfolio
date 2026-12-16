import { screen, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, test } from "vitest";
import BasicInfoBanner from "../Basic-Info-Banner";
import { setupServer } from "msw/node";
import { http, HttpResponse } from "msw";
import { ApiGetResponse } from "@/@types/ApiResponse.types";
import { BasicInfoType } from "@/@types/BasicInfo.types";
import { basicInfoMock } from "@/mocks/basic-info";
import { renderWithQueryClient } from "@/tests/tan-query";
import basicInfoHandlers from "@/mocks/basic-info";

const server = setupServer(...basicInfoHandlers);
describe("BasicInfoBanner", () => {

    beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
    afterEach(() => server.resetHandlers());
    afterAll(() => server.close());
    const renderBasicInfoBanner = () => renderWithQueryClient(<BasicInfoBanner />);

    test("should show a loading placeholder until basic info loads", async () => {
        const { container } = renderBasicInfoBanner();
        expect(container.querySelector(".animate-pulse")).toBeInTheDocument();
        expect(container.querySelector('script[type="application/ld+json"]')).not.toBeInTheDocument();
        expect(screen.queryByRole("img")).not.toBeInTheDocument();

        await screen.findByText(basicInfoMock[0].name);
        expect(container.querySelector(".animate-pulse")).not.toBeInTheDocument();
        const script = container.querySelector('.cmp-basic-info-banner script[type="application/ld+json"]')!;
        const data = JSON.parse(script.textContent!);
        expect(data["@graph"]).toContainEqual(expect.objectContaining({
            "@type": "Person", name: basicInfoMock[0].name,
            "@id": "https://www.vijayrameshkumar.dev/#person",
        }));
        expect(script.textContent).not.toContain(basicInfoMock[0].email);
        expect(script.textContent).not.toContain(basicInfoMock[0].address);
    });

    test("should display the basic info banner content", async () => {
        renderBasicInfoBanner();
        expect(await screen.findByText(basicInfoMock[0].name)).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: basicInfoMock[0].bio })).not.toBeInTheDocument();
        expect(screen.queryByRole("navigation", { name: "Share this page" })).not.toBeInTheDocument();
        expect(screen.queryByText(basicInfoMock[0].about_me)).not.toBeInTheDocument();
        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(basicInfoMock[0].name);
        expect(screen.getByText(basicInfoMock[0].bio)).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "About me" })).toHaveAttribute("href", "/about");
        expect(screen.getByRole("link", { name: "Read my writing" })).toHaveAttribute("href", "/blogs");
    });

    test("should display the avatar image", async () => {
        renderBasicInfoBanner();
        const image = await screen.findByRole("img", { name: `${basicInfoMock[0].name}, frontend engineer` });
        expect(image).toHaveAttribute("loading", "eager");
        expect(image).toHaveAttribute("fetchpriority", "high");
    });

    test("shows saved social profiles as accessible icon-only links in new tabs", async () => {
        renderBasicInfoBanner();
        expect(screen.queryByRole("navigation", { name: "Social profiles" })).not.toBeInTheDocument();
        const github = await screen.findByRole("link", { name: "GitHub profile (opens in a new tab)" });
        const linkedin = screen.getByRole("link", { name: "LinkedIn profile (opens in a new tab)" });
        expect(github).toHaveAttribute("href", basicInfoMock[0].github_url);
        expect(linkedin).toHaveAttribute("href", basicInfoMock[0].linked_in_url);
        for (const link of [github, linkedin]) {
            expect(link).toHaveAttribute("target", "_blank");
            expect(link).toHaveAttribute("rel", "noopener noreferrer");
            expect(link.textContent).toBe("");
            expect(link.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
        }
    });


    test.each([200, 500])("should finish loading when the API returns an error with status %i", async (status) => {
        server.use(
            http.get("*/api/basic-info", () => HttpResponse.json<ApiGetResponse<BasicInfoType[]>>({
                success: false,
                error: "Failed to fetch basic info",
            }, { status }))
        );

        const { container, queryClient } = renderBasicInfoBanner();
        await waitFor(() => {
            expect(queryClient.getQueryState(["basicInfo"])?.status).toBe("error");
            expect(container.querySelector(".animate-pulse")).not.toBeInTheDocument();
        });
        expect(screen.queryByText(basicInfoMock[0].name)).not.toBeInTheDocument();
        expect(screen.getByRole("img", { name: "Portfolio portrait" })).toBeInTheDocument();
        expect(screen.queryByRole("navigation", { name: "Social profiles" })).not.toBeInTheDocument();
        expect(screen.getByRole("alert")).toHaveTextContent("Profile could not be loaded.");
        expect(screen.getByRole("button", { name: "Retry profile" })).toBeInTheDocument();
    });
});