import { screen, waitFor, within } from "@testing-library/react";
import { renderWithQueryClient as render } from "@/tests/tan-query";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import AdminShell from "../AdminShell";

const navigation = vi.hoisted(() => ({ pathname: "/admin/skills", replace: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname: () => navigation.pathname, useRouter: () => navigation }));
vi.mock("@/components/admin/sidebar/Sidebar", () => ({
    default: () => <aside aria-label="Desktop sidebar" />,
}));

describe("Admin workspace shell", () => {
    beforeEach(() => {
        navigation.pathname = "/admin/skills";
        vi.clearAllMocks();
    });

    test("keeps the active page and its content accessible in the new shell", () => {
        render(<AdminShell><h1>Skills editor</h1></AdminShell>);
        expect(screen.getByRole("main")).toContainElement(screen.getByRole("heading", { name: "Skills editor" }));
        expect(screen.getByRole("link", { name: "Portfolio admin home" })).toHaveAttribute("href", "/admin/dashboard");
        const mobileNav = within(screen.getByRole("navigation", { name: "Mobile navigation" }));
        expect(mobileNav.getByRole("link", { name: "Skills" })).toHaveAttribute("aria-current", "page");
        expect(mobileNav.getByRole("link", { name: "Overview" })).not.toHaveAttribute("aria-current");
    });

    test("keeps article navigation active and breadcrumbs linked in the writing studio", () => {
        navigation.pathname = "/admin/blogs/new";
        render(<AdminShell><h1>Writing studio</h1></AdminShell>);
        const breadcrumb = within(screen.getByRole("navigation", { name: "Breadcrumb" }));
        expect(breadcrumb.getByRole("link", { name: "Blog articles" })).toHaveAttribute("href", "/admin/blogs");
        expect(breadcrumb.getByText("New article")).toHaveAttribute("aria-current", "page");
        expect(within(screen.getByRole("navigation", { name: "Mobile navigation" })).getByRole("link", { name: "Articles" })).toHaveAttribute("aria-current", "page");
    });

    test("makes the remaining editors available from the keyboard-accessible More menu", async () => {
        navigation.pathname = "/admin/certifications";
        const user = userEvent.setup();
        render(<AdminShell><h1>Certifications editor</h1></AdminShell>);
        const trigger = screen.getByRole("button", { name: "More sections" });
        expect(trigger).toHaveClass("admin-mobile-more--active");
        await user.click(trigger);
        expect(screen.getByRole("menuitemradio", { name: "Basic Information" })).toHaveAttribute("href", "/admin/basic-info");
        expect(screen.getByRole("menuitemradio", { name: "Certifications" })).toHaveAttribute("aria-checked", "true");
        expect(screen.getByRole("menuitemradio", { name: "Chatbot Settings" })).toHaveAttribute("href", "/admin/chat-settings");
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("menu")).not.toBeInTheDocument();
        await waitFor(() => expect(trigger).toHaveFocus());
    });

    test("clears cached admin data and replaces the route after logging out", async () => {
        let completeLogout!: (response: Response) => void;
        const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementationOnce(() => new Promise(resolve => { completeLogout = resolve; }));
        const user = userEvent.setup();
        const { queryClient } = render(<AdminShell><h1>Skills editor</h1></AdminShell>);
        queryClient.setQueryData(["private-admin-data"], { value: "cached" });
        await user.click(screen.getByRole("button", { name: "Log out" }));
        expect(screen.getByRole("button", { name: "Logging out" })).toBeDisabled();
        expect(navigation.replace).not.toHaveBeenCalled();
        expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/auth/logout", { method: "POST", credentials: "same-origin" });
        completeLogout(new Response(JSON.stringify({ success: true })));
        await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith("/login"));
        expect(queryClient.getQueryData(["private-admin-data"])).toBeUndefined();
        expect(navigation.refresh).toHaveBeenCalledOnce();
    });

    test.each(["server", "network"])("keeps the session UI available and allows retry after a %s logout failure", async failure => {
        const fetchMock = vi.spyOn(globalThis, "fetch");
        if (failure === "server") fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
        else fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
        const user = userEvent.setup();
        const { queryClient } = render(<AdminShell><h1>Skills editor</h1></AdminShell>);
        queryClient.setQueryData(["private-admin-data"], "cached");
        await user.click(screen.getByRole("button", { name: "Log out" }));
        expect(await screen.findByRole("alert")).toHaveTextContent("Unable to log out");
        expect(screen.getByRole("button", { name: "Log out" })).toBeEnabled();
        expect(navigation.replace).not.toHaveBeenCalled();
        expect(queryClient.getQueryData(["private-admin-data"])).toBe("cached");
        fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ success: true })));
        await user.click(screen.getByRole("button", { name: "Log out" }));
        await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith("/login"));
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
});
