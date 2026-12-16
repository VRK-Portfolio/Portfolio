import { afterAll, afterEach, beforeAll, describe, test, expect } from "vitest";
import { screen } from "@testing-library/react";
import { setupServer } from "msw/node";
import HomePage from "..";
import { renderWithQueryClient } from "@/tests/tan-query";
import basicInfoHandlers, { basicInfoMock } from "@/mocks/basic-info";
import { handlers as blogHandlers } from "@/mocks/recent-blogs";

const server = setupServer(...basicInfoHandlers, ...blogHandlers);

describe("HomePage", () => {
    beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
    afterEach(() => server.resetHandlers());
    afterAll(() => server.close());

    test("introduces the professional profile without projects, demos, or engagement pitches", async () => {
        renderWithQueryClient(<HomePage />);
        expect(await screen.findByText(basicInfoMock[0].name)).toBeInTheDocument();
        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(basicInfoMock[0].name);
        expect(screen.getByRole("link", { name: "About me" })).toHaveAttribute("href", "/about");
        expect(screen.getByRole("link", { name: "Experience & skills" })).toHaveAttribute("href", "/about#Experience");
        expect(screen.getByRole("link", { name: "Read my writing" })).toHaveAttribute("href", "/blogs");
        expect(screen.getByRole("heading", { name: "Engineering focus." })).toBeInTheDocument();
        expect(screen.queryByRole("link", { name: /case study|Explore My Work|Get in touch/i })).not.toBeInTheDocument();
        expect(screen.queryByText(/Have something|A product idea|Concept demo|Personal project/)).not.toBeInTheDocument();
        expect(await screen.findByText("Blog 1")).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "My Skills" })).not.toBeInTheDocument();
        expect(screen.queryByText(basicInfoMock[0].about_me)).not.toBeInTheDocument();
    });
});
