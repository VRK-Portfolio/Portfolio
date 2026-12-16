import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from "vitest";
import { certificationHandlers, mockCertifications } from "@/mocks/certifications";
import { renderWithQueryClient } from "@/tests/tan-query";
import CertificationComponent from "../Certification";

const server = setupServer(...certificationHandlers);

describe("CertificationComponent", () => {
    beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
    afterEach(() => server.resetHandlers());
    afterAll(() => server.close());

    test("should render site headings, certification details, skills and safe credential links", async () => {
        const { container } = renderWithQueryClient(<CertificationComponent />);
        await screen.findByRole("heading", { name: mockCertifications[0].title });

        expect(screen.getByRole("heading", { name: "Certifications", level: 2 })).toBeInTheDocument();
        for (const [index, certification] of mockCertifications.entries()) {
            expect(screen.getByRole("heading", { name: certification.title })).toBeInTheDocument();
            expect(screen.getByText(`Issuer : ${certification.issuer}`)).toBeInTheDocument();
            const issued = screen.getByText(index === 0 ? "1 January 2025" : "1 February 2025");
            expect(issued).toHaveAttribute("datetime", certification.issueDate.toISOString());
            expect(issued.parentElement).toHaveTextContent(`Issued: ${issued.textContent}`);
            expect(screen.getByText(`Credential ID: ${certification.credentialID}`)).toBeInTheDocument();
            for (const skill of certification.skillsCoverd) {
                expect(screen.getByText(skill)).toBeInTheDocument();
            }
            const link = screen.getByRole("link", { name: `View Credential: ${certification.title}` });
            expect(link).toHaveAttribute("href", certification.credentialURL);
            expect(link).toHaveAttribute("target", "_blank");
            expect(link).toHaveAttribute("rel", "noopener noreferrer");
        }
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
        const script = container.querySelector('#Certifications script[type="application/ld+json"]')!;
        const person = JSON.parse(script.textContent!)["@graph"][0];
        expect(person.hasCredential).toHaveLength(mockCertifications.length);
        expect(person.hasCredential[0]).toMatchObject({
            name: mockCertifications[0].title, identifier: mockCertifications[0].credentialID,
            recognizedBy: { name: mockCertifications[0].issuer },
        });
    });

    test("should apply custom and admin classes and invoke Add and Edit callbacks", async () => {
        const user = userEvent.setup();
        const modalOpen = vi.fn();
        const { container } = renderWithQueryClient(<CertificationComponent type="admin" className="custom-certifications" modalOpen={modalOpen} />);
        await screen.findByRole("heading", { name: mockCertifications[0].title });

        expect(container.querySelector(".cmp-certification")).toHaveClass("custom-certifications", "cmp-admin__type");
        expect(container.querySelector('script[type="application/ld+json"]')).not.toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Admin View of Certifications", level: 4 })).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Add Certification" }));
        expect(modalOpen).toHaveBeenNthCalledWith(1);
        await user.click(screen.getAllByRole("button", { name: "Edit" })[1]);
        expect(modalOpen).toHaveBeenNthCalledWith(2, mockCertifications[1]._id);
    });

    test("should allow admin actions when the optional modal callback is absent", async () => {
        const user = userEvent.setup();
        renderWithQueryClient(<CertificationComponent type="admin" />);
        await screen.findByRole("heading", { name: mockCertifications[0].title });

        await user.click(screen.getByRole("button", { name: "Add Certification" }));
        await user.click(screen.getAllByRole("button", { name: "Edit" })[0]);

        expect(screen.getAllByRole("link", { name: /^View Credential/ })).toHaveLength(mockCertifications.length);
    });

    test("should delete the selected certification and refetch the remaining cards", async () => {
        const user = userEvent.setup();
        let certifications = [...mockCertifications];
        const deleteRequest = vi.fn();
        server.use(
            http.get("*/api/certifications", () => HttpResponse.json({ success: true, data: certifications })),
            http.delete("*/api/certifications/:id", ({ params }) => {
                deleteRequest(params.id);
                certifications = certifications.filter((certification) => certification._id !== params.id);
                return HttpResponse.json({ success: true, message: "Deleted" });
            })
        );
        renderWithQueryClient(<CertificationComponent type="admin" />);
        await screen.findByRole("heading", { name: mockCertifications[0].title });

        await user.click(screen.getAllByRole("button", { name: "Delete" })[1]);

        await waitFor(() => {
            expect(screen.queryByRole("heading", { name: mockCertifications[1].title })).not.toBeInTheDocument();
        });
        expect(deleteRequest).toHaveBeenCalledExactlyOnceWith(mockCertifications[1]._id);
        expect(screen.getByRole("heading", { name: mockCertifications[0].title })).toBeInTheDocument();
        expect(screen.getAllByRole("link", { name: /^View Credential/ })).toHaveLength(1);
    });

    test.each([200, 500])("should leave the list empty after an unsuccessful response with status %i", async (status) => {
        server.use(http.get("*/api/certifications", () => HttpResponse.json({ success: false, error: "Unavailable" }, { status })));
        const { queryClient } = renderWithQueryClient(<CertificationComponent />);

        await waitFor(() => expect(queryClient.getQueryState(["certifications"])?.status).toBe("error"));
        expect(screen.getByRole("heading", { name: "Certifications" })).toBeInTheDocument();
        expect(screen.queryByRole("link")).not.toBeInTheDocument();
        expect(screen.getByRole("alert")).toHaveTextContent("Certifications could not be loaded.");
        expect(screen.getByRole("button", { name: "Retry certifications" })).toBeEnabled();
        expect(screen.queryByRole("status", { name: "Loading certifications" })).not.toBeInTheDocument();
    });

    test.each(["site", "admin"] as const)("recovers from a 500 with the retry button in the %s view", async type => {
        const user = userEvent.setup();
        let requests = 0;
        server.use(http.get("*/api/certifications", () => {
            requests++;
            return requests === 1
                ? HttpResponse.json({ success: false, error: "Unavailable" }, { status: 500 })
                : HttpResponse.json({ success: true, data: mockCertifications });
        }));
        const { container } = renderWithQueryClient(<CertificationComponent type={type} />);
        expect(screen.getByRole("status", { name: "Loading certifications" })).toBeInTheDocument();
        if (type === "admin") expect(container.querySelector(".cmp-admin__type")).toBeInTheDocument();
        await screen.findByRole("alert");
        expect(container.querySelector(".shimmer")).not.toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Retry certifications" }));
        await screen.findByRole("heading", { name: mockCertifications[0].title });
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
        expect(screen.queryByRole("status", { name: "Loading certifications" })).not.toBeInTheDocument();
        expect(requests).toBe(2);
    });

    test("retains existing cards when a background refresh fails", async () => {
        const { queryClient } = renderWithQueryClient(<CertificationComponent />);
        await screen.findByRole("heading", { name: mockCertifications[0].title });
        server.use(http.get("*/api/certifications", () => HttpResponse.json({ success: false }, { status: 500 })));
        await queryClient.invalidateQueries({ queryKey: ["certifications"] });
        await screen.findByRole("alert");
        expect(screen.getByRole("heading", { name: mockCertifications[0].title })).toBeInTheDocument();
        expect(screen.queryByRole("status", { name: "Loading certifications" })).not.toBeInTheDocument();
    });

    test("should render an empty admin list while keeping Add Certification available", async () => {
        server.use(http.get("*/api/certifications", () => HttpResponse.json({ success: true, data: [] })));
        const { queryClient } = renderWithQueryClient(<CertificationComponent type="admin" />);

        await waitFor(() => expect(queryClient.getQueryState(["certifications"])?.status).toBe("success"));
        expect(screen.getByRole("button", { name: "Add Certification" })).toBeEnabled();
        expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
        expect(screen.getByText("No certifications available yet.")).toBeInTheDocument();
    });
});
