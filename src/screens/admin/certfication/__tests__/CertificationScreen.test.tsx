import { afterAll, afterEach, beforeAll, describe, expect, test } from "vitest";
import CertificationScreen from "../CertificationScreen";
import { renderWithQueryClient } from "@/tests/tan-query";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { setupServer } from "msw/node";
import { certificationHandlers, mockCertifications } from "@/mocks/certifications";

const server = setupServer(...certificationHandlers);

describe("CertificationScreen", () => {
    beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
    afterEach(() => {
        server.resetHandlers();
    });
    afterAll(() => server.close());

    const renderCertificationScreen = async () => {
        const result = renderWithQueryClient(<CertificationScreen />);
        await screen.findByRole("heading", { name: mockCertifications[0].title });
        return result;
    };

    test("should render the admin list without an initial modal", async () => {
        await renderCertificationScreen();
        expect(screen.getByRole("heading", { name: "Certifications", level: 1 })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Add Certification" })).toBeEnabled();
        expect(screen.queryByRole("dialog", { hidden: true })).not.toBeInTheDocument();
    });

    test("should open an empty add form", async () => {
        const user = userEvent.setup();
        await renderCertificationScreen();

        await user.click(screen.getByRole("button", { name: "Add Certification" }));

        const dialog = within(screen.getByRole("dialog"));
        expect(dialog.getByRole("heading", { name: "Add Certification" })).toBeInTheDocument();
        expect(dialog.getByPlaceholderText("Certification Name")).toHaveValue("");
        expect(dialog.getByRole("button", { name: "Submit" })).toBeInTheDocument();
        expect(dialog.getByRole("textbox", { name: "Certification Name" })).toBe(dialog.getByPlaceholderText("Certification Name"));
    });

    test.each([0, 1])("should open an edit form with the certification at index %i", async (index) => {
        const user = userEvent.setup();
        await renderCertificationScreen();
        await user.click(screen.getAllByRole("button", { name: "Edit" })[index]);

        const dialog = within(screen.getByRole("dialog"));
        expect(dialog.getByRole("heading", { name: "Edit Certification" })).toBeInTheDocument();
        await waitFor(() => {
            expect(dialog.getByPlaceholderText("Certification Name")).toHaveValue(mockCertifications[index].title);
        });
        expect(dialog.getByPlaceholderText("Credential ID")).toHaveValue(mockCertifications[index].credentialID);
        expect(dialog.getByRole("button", { name: "Update Certification" })).toBeInTheDocument();
    });

    test.each(["Cancel", "Close dialog"])("should close the form with %s and reset the next modal to add mode", async (button) => {
        const user = userEvent.setup();
        await renderCertificationScreen();
        await user.click(screen.getAllByRole("button", { name: "Edit" })[0]);

        await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: button }));

        expect(screen.queryByRole("dialog", { hidden: true })).not.toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Add Certification" }));
        const dialog = within(screen.getByRole("dialog"));
        expect(dialog.getByRole("heading", { name: "Add Certification" })).toBeInTheDocument();
        expect(dialog.getByPlaceholderText("Certification Name")).toHaveValue("");
    });

    test("should unmount the form when Escape dismisses the dialog", async () => {
        const user = userEvent.setup();
        await renderCertificationScreen();
        await user.click(screen.getByRole("button", { name: "Add Certification" }));

        await user.keyboard("{Escape}");

        expect(screen.queryByRole("dialog", { hidden: true })).not.toBeInTheDocument();
        expect(screen.queryByPlaceholderText("Certification Name")).not.toBeInTheDocument();
    });
});