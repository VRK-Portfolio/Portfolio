import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import LoginComponent from "../Login"; // Update import path as needed

// Mock next/navigation router
const pushMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
  }),
}));

describe("LoginComponent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", vi.fn());
  });
  afterEach(() => vi.unstubAllGlobals());

  it("should render the login component with fields and submit button", () => {
    const container = render(<LoginComponent />);
    expect(container.container).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("autocomplete", "username");
    expect(screen.getByLabelText("Password")).toHaveAttribute("autocomplete", "current-password");
    expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
  });

  it("should show validation errors when submitting empty form", async () => {
    const {container } = render(<LoginComponent />);

    const submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
    fireEvent.click(submitButton);

    expect(await screen.findByText("Email is required")).toBeInTheDocument();
    expect(await screen.findByText("Password is required")).toBeInTheDocument();
  });

  it("should navigate to /admin/dashboard on successful login", async () => {
    // Mock successful API response
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    } as Response);

    const {container } =render(<LoginComponent />);

    fireEvent.input(container.querySelector('input[name="email"]') as HTMLInputElement, {
      target: { value: "test@example.com" },
    });
    fireEvent.input(container.querySelector('input[name="password"]') as HTMLInputElement, {
      target: { value: "password123" },
    });

    fireEvent.click(container.querySelector('button[type="submit"]') as HTMLButtonElement);

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/admin/dashboard");
    });
  });

  it("should display error message when login API fails", async () => {
    // Mock failed API response
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: "Invalid credentials" }),
    } as Response);

    const {container } = render(<LoginComponent />);

    fireEvent.input(container.querySelector('input[name="email"]') as HTMLInputElement, {
      target: { value: "wrong@example.com" },
    });
    fireEvent.input(container.querySelector('input[name="password"]') as HTMLInputElement, {
      target: { value: "wrongpassword" },
    });

    fireEvent.click(container.querySelector('button[type="submit"]') as HTMLButtonElement);

    expect(await screen.findByText("Invalid credentials")).toBeInTheDocument();
  });

  it("prevents duplicate submissions while signing in and announces server errors", async () => {
    let finishRequest: ((response: Response) => void) | undefined;
    vi.mocked(fetch).mockReturnValueOnce(new Promise<Response>(resolve => { finishRequest = resolve; }));
    render(<LoginComponent />);
    fireEvent.input(screen.getByLabelText("Email"), { target: { value: "test@example.com" } });
    fireEvent.input(screen.getByLabelText("Password"), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    const pending = await screen.findByRole("button", { name: "Signing in\u2026" });
    expect(pending).toBeDisabled();
    fireEvent.click(pending);
    expect(fetch).toHaveBeenCalledOnce();
    if (!finishRequest) throw new Error("Expected the sign-in request to have started");
    finishRequest(new Response(JSON.stringify({ error: "Invalid credentials" }), { status: 401 }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid credentials");
    expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
    expect(pushMock).not.toHaveBeenCalled();
  });

  it("reports network failures without losing entered credentials or navigating", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError("Network unavailable"));
    render(<LoginComponent />);
    fireEvent.input(screen.getByLabelText("Email"), { target: { value: "test@example.com" } });
    fireEvent.input(screen.getByLabelText("Password"), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Please check your connection and try again.");
    expect(screen.getByLabelText("Email")).toHaveValue("test@example.com");
    expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
    expect(pushMock).not.toHaveBeenCalled();
  });
});