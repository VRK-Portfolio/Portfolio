import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import Sidebar from "../Sidebar";

const counts = vi.hoisted(() => ({ skillsCount: 3, certificationCount: 2, totalExperience: 9 }));
vi.mock("@/hooks/useSkills", () => ({ useSkills: () => counts }));
vi.mock("@/hooks/useCertifications", () => ({ useCertifications: () => counts }));
vi.mock("@/hooks/useExperience", () => ({ useGetExpericence: () => counts }));
vi.mock("@/hooks/useBlogListing", () => ({ useBlogListing: () => ({ blogCount: 0 }) }));
vi.mock("next/navigation", () => ({ usePathname: () => "/admin/skills" }));

describe("Sidebar component", () => {
    beforeEach(() => {
        counts.skillsCount = 3;
        counts.certificationCount = 2;
        counts.totalExperience = 9;
    });

    const renderSidebar = (className = '') => {
        const { container } = render(<Sidebar className={className} />);

        return container;
    };
    test("should render the sidebar component", () => {
        const container = renderSidebar();
        expect(container).toBeInTheDocument();
    });

    test("should contain the correct class name", () => {
        const container = renderSidebar();
        expect(container.firstChild).toHaveClass("cmp-sidebar");
    });

    test("should show the custom classname", () => {
        const customClass = "my-custom-class";
        const container = renderSidebar(customClass);
        expect(container.firstChild).toHaveClass(customClass);
    });


    test("should toggle the sidebar collapse state", () => {
        const container = renderSidebar();
        const button = container.querySelector(".cmp-sidebar--footer-button");
        expect(container.firstChild).not.toHaveClass("cmp-sidebar--collapse");
        fireEvent.click(button!);
        expect(container.firstChild).toHaveClass("cmp-sidebar--collapse");
        fireEvent.click(button!);
        expect(container.firstChild).not.toHaveClass("cmp-sidebar--collapse");
    });

    test("links to experience management and displays live query counts", () => {
        renderSidebar();
        expect(screen.getByRole("link", { name: "Chatbot Settings" })).toHaveAttribute("href", "/admin/chat-settings");
        expect(screen.getByRole("link", { name: /Experience/ })).toHaveAttribute("href", "/admin/experience");
        expect(screen.getByText("3 Skills")).toBeInTheDocument();
        expect(screen.getByText("2 Certs")).toBeInTheDocument();
        expect(screen.getByText("Exper 9 Yrs")).toBeInTheDocument();
    });

    test("updates all badges when query results change, including zero counts", () => {
        const { rerender } = render(<Sidebar />);
        counts.skillsCount = 0;
        counts.certificationCount = 0;
        counts.totalExperience = 0;
        rerender(<Sidebar />);
        expect(screen.getByText("0 Skills")).toBeInTheDocument();
        expect(screen.getByText("0 Certs")).toBeInTheDocument();
        expect(screen.getByText("Exper 0 Yrs")).toBeInTheDocument();
        expect(screen.getAllByText("Soon")).toHaveLength(3);
        expect(screen.queryByRole("link", { name: /Projects & Works/ })).not.toBeInTheDocument();
    });

    test("marks the current page and retains accessible names when collapsed", () => {
        renderSidebar();
        expect(screen.getByRole("link", { name: /Skills/ })).toHaveAttribute("aria-current", "page");
        fireEvent.click(screen.getByRole("button", { name: "Collapse Sidebar" }));
        expect(screen.getByRole("link", { name: "Skills" })).toHaveAttribute("href", "/admin/skills");
        expect(screen.getByRole("button", { name: "Expand Sidebar" })).toHaveAttribute("aria-expanded", "false");
    });
});