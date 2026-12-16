import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import LoginScreen from "../LoginScreen";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

vi.mock('next/navigation');


describe("LoginScreen", () => {
    beforeEach(() => {
        vi.stubGlobal("localStorage", { getItem: vi.fn(() => "dark"), setItem: vi.fn() });
        document.documentElement.removeAttribute("data-theme");
    });
    afterEach(() => {
        vi.unstubAllGlobals();
        document.documentElement.removeAttribute("data-theme");
    });
    const renderLoginScreen = () => {
        const {container} = render(<LoginScreen />);
        return container;
    }
   test("should render login screen", () => {
       // Test implementation goes here
       const container = renderLoginScreen();
       expect(container.querySelector(".cmp-login-page")).toBeInTheDocument();
       expect(container).toBeTruthy();
   });
   test("restores the portfolio theme and offers the same toggle and a return link", async () => {
       renderLoginScreen();
       await waitFor(() => expect(document.documentElement).toHaveAttribute("data-theme", "dark"));
       fireEvent.click(await screen.findByRole("button", { name: "Switch to light mode" }));
       await waitFor(() => expect(document.documentElement).toHaveAttribute("data-theme", "light"));
       expect(localStorage.setItem).toHaveBeenCalledWith("theme", "light");
       expect(screen.getByRole("link", { name: "Back to portfolio" })).toHaveAttribute("href", "/");
   });
});