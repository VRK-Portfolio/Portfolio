import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import type { ExperienceType } from "@/@types/Experience.types";
import { MyExperienceComponent } from "../MyExperience";

const hooks = vi.hoisted(() => ({
    experienceList: [] as ExperienceType[],
    totalExperience: 9,
    isLoading: false,
    isError: false,
    error: null as Error | null,
    deleteExperience: vi.fn(),
}));
vi.mock("@/hooks/useExperience", () => ({
    useGetExpericence: () => hooks,
    useDeleteExperience: () => hooks,
}));

const experience: ExperienceType = {
    _id: "507f1f77bcf86cd799439011",
    company: "Example Company",
    location: "Bengaluru",
    positions: [
        { role: "Engineer", startDate: new Date("2020-01-01"), endDate: new Date("2022-12-31"), isCurrentPosition: false },
        { role: "Lead Engineer", startDate: new Date("2023-01-01"), isCurrentPosition: true },
    ],
};

describe("MyExperienceComponent", () => {
    beforeEach(() => {
        hooks.experienceList = [experience];
        hooks.totalExperience = 9;
        hooks.isLoading = false;
        hooks.isError = false;
        hooks.error = null;
        hooks.deleteExperience.mockReset();
    });

    test("keeps experience schema inside the public component and omits it in admin", () => {
        const { container, rerender } = render(<MyExperienceComponent />);
        const script = container.querySelector('#Experience script[type="application/ld+json"]')!;
        const person = JSON.parse(script.textContent!)["@graph"][0];
        expect(person["@id"]).toBe("https://www.vijayrameshkumar.dev/#person");
        expect(person.memberOf).toEqual([
            expect.objectContaining({ roleName: "Engineer", startDate: "2020-01-01", endDate: "2022-12-31", memberOf: { "@type": "Organization", name: experience.company } }),
            expect.objectContaining({ roleName: "Lead Engineer", startDate: "2023-01-01" }),
        ]);
        expect(person.memberOf[1].endDate).toBeUndefined();
        rerender(<MyExperienceComponent type="admin" />);
        expect(container.querySelector('script[type="application/ld+json"]')).not.toBeInTheDocument();
    });

    test("shows a timeline shimmer until experience loads while preserving section styling", () => {
        hooks.isLoading = true;
        hooks.experienceList = [];
        const { rerender } = render(<MyExperienceComponent className="section" />);
        const loading = screen.getByRole("status", { name: "Loading experience" });
        expect(loading).toHaveClass("cmp-my-experience", "section");
        expect(loading).toHaveAttribute("aria-busy", "true");
        expect(loading.querySelector(".shimmer")).toBeInTheDocument();
        expect(screen.queryByText(/0\+ years/)).not.toBeInTheDocument();

        hooks.isLoading = false;
        hooks.experienceList = [experience];
        rerender(<MyExperienceComponent className="section" />);
        expect(screen.getByRole("heading", { name: "Example Company" })).toBeInTheDocument();
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    test("replaces the experience shimmer with an error when loading fails", () => {
        hooks.isLoading = true;
        const { rerender } = render(<MyExperienceComponent />);
        hooks.isLoading = false;
        hooks.isError = true;
        hooks.error = new Error("Experience unavailable");
        rerender(<MyExperienceComponent />);
        expect(screen.getByRole("alert")).toHaveTextContent("Experience unavailable");
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    test("leaves the admin loading view unchanged", () => {
        hooks.isLoading = true;
        render(<MyExperienceComponent type="admin" />);
        expect(screen.getByRole("button", { name: "Add Experience" })).toBeInTheDocument();
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    test("renders a concise public heading without admin controls", () => {
        const { container } = render(<MyExperienceComponent />);
        expect(screen.getByRole("heading", { name: "My Experience", level: 2 })).toBeInTheDocument();
        expect(screen.getByText("9+ years of building for the web.")).toBeInTheDocument();
        expect(container.querySelector("section")).toHaveClass("cmp-my-experience");
        expect(container.querySelector("section")).not.toHaveClass("cmp-admin__type");
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    test("updates the experience subtitle when the query total changes", () => {
        const { rerender } = render(<MyExperienceComponent />);
        hooks.totalExperience = 12;
        rerender(<MyExperienceComponent />);
        expect(screen.getByText("12+ years of building for the web.")).toBeInTheDocument();
    });

    test("shows companies and every role with compact semantic year ranges instead of descriptions", () => {
        render(<MyExperienceComponent />);
        const entry = within(screen.getByRole("listitem"));
        expect(entry.getByRole("heading", { name: "Example Company" })).toBeInTheDocument();
        expect(entry.getByText("Bengaluru")).toBeInTheDocument();
        expect(entry.getByText("Present")).toBeInTheDocument();
        const dates = screen.getByRole("listitem").querySelectorAll("time");
        expect([...dates].map(date => date.textContent)).toEqual(["2023", "2020", "2022"]);
        expect(dates[0]).toHaveAttribute("datetime", "2023-01-01T00:00:00.000Z");
        for (const position of experience.positions) {
            expect(entry.getByText(position.role)).toBeInTheDocument();
        }
    });

    test("shows completed roles without a Present label", () => {
        hooks.experienceList = [{ ...experience, positions: [experience.positions[0]] }];
        render(<MyExperienceComponent />);
        expect(screen.getByText("2020")).toBeInTheDocument();
        expect(screen.getByText("2022")).toBeInTheDocument();
        expect(screen.queryByText("Present")).not.toBeInTheDocument();
    });

    test("keeps all company roles in both public and admin views", () => {
        hooks.experienceList = [
            experience,
            { ...experience, _id: "507f1f77bcf86cd799439012", company: "Second Company", positions: [
                experience.positions[0],
            ] },
        ];
        const { container, rerender } = render(<MyExperienceComponent />);
        expect(container.querySelectorAll(".cmp-my-experience__description")).toHaveLength(0);
        expect(screen.queryByText("Shared responsibilities across roles")).not.toBeInTheDocument();
        expect(screen.queryByText("Led development.")).not.toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Engineer" })).not.toBeInTheDocument();
        rerender(<MyExperienceComponent type="admin" />);
        expect(container.querySelectorAll(".cmp-my-experience__description")).toHaveLength(0);
        expect(screen.queryByText("Shared responsibilities across roles")).not.toBeInTheDocument();
        expect(screen.getAllByRole("heading", { name: "Engineer" })).toHaveLength(2);
    });

    test("orders roles newest first without mutating saved positions and supports an empty role history", () => {
        const { container, rerender } = render(<MyExperienceComponent />);
        expect([...container.querySelectorAll(".studio-career__role > p:first-child")].map(role => role.textContent)).toEqual(["Lead Engineer", "Engineer"]);
        expect(experience.positions[0].role).toBe("Engineer");
        hooks.experienceList = [{ ...experience, positions: [] }];
        rerender(<MyExperienceComponent />);
        expect(screen.getByRole("heading", { name: experience.company })).toBeInTheDocument();
        expect(container.querySelector(".studio-career__roles")).toBeEmptyDOMElement();
    });

    test("supports custom classes for explicit site and admin views", () => {
        const { container, rerender } = render(<MyExperienceComponent type="site" className="custom-experience" />);
        expect(container.querySelector("section")).toHaveClass("custom-experience");
        rerender(<MyExperienceComponent type="admin" className="custom-experience" />);
        expect(container.querySelector("section")).toHaveClass("custom-experience", "cmp-admin__type");
        expect(screen.getByRole("heading", { name: "Admin Experience" })).toBeInTheDocument();
        expect(screen.getByText("Manage your site effectively")).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "My Experience" })).not.toBeInTheDocument();
    });

    test("opens add and edit modals and deletes the selected entry", async () => {
        const user = userEvent.setup();
        const modalOpen = vi.fn();
        render(<MyExperienceComponent type="admin" modalOpen={modalOpen} />);
        await user.click(screen.getByRole("button", { name: "Add Experience" }));
        expect(modalOpen).toHaveBeenNthCalledWith(1);
        await user.click(screen.getByRole("button", { name: "Edit" }));
        expect(modalOpen).toHaveBeenNthCalledWith(2, experience._id);
        await user.click(screen.getByRole("button", { name: "Delete" }));
        expect(hooks.deleteExperience).toHaveBeenCalledExactlyOnceWith(experience._id);
    });

    test("allows admin actions when the optional modal callback is absent", async () => {
        const user = userEvent.setup();
        render(<MyExperienceComponent type="admin" />);
        await user.click(screen.getByRole("button", { name: "Add Experience" }));
        await user.click(screen.getByRole("button", { name: "Edit" }));
        expect(screen.getByRole("heading", { name: "Example Company" })).toBeInTheDocument();
    });

    test("renders an empty list when no experiences exist", () => {
        hooks.experienceList = [];
        render(<MyExperienceComponent />);
        expect(screen.getByRole("list")).toBeEmptyDOMElement();
        expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
    });
});
