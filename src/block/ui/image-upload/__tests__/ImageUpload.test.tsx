import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import ImageUpload from "../ImageUpload";

describe("ImageUpload", () => {
    test("does not read unsupported files as image previews", () => {
        const read = vi.spyOn(FileReader.prototype, "readAsDataURL");
        try {
            render(<ImageUpload label="Cover" file={new File(["text"], "notes.txt", { type: "text/plain" })} />);
            expect(read).not.toHaveBeenCalled();
            expect(screen.queryByRole("img")).not.toBeInTheDocument();
        } finally {
            read.mockRestore();
        }
    });

    test("restores the saved preview when the selected file resets", async () => {
        const file = new File(["image"], "replacement.png", { type: "image/png" });
        const props = { label: "Profile", previewUrl: "https://example.com/saved.png" };
        const { rerender } = render(<ImageUpload {...props} file={file} />);
        await waitFor(() => expect(screen.getByRole("img")).toHaveAttribute("src", expect.stringMatching(/^data:image\/png/)));
        expect(screen.getByText("replacement.png")).toBeInTheDocument();
        rerender(<ImageUpload {...props} />);
        expect(screen.getByRole("img")).toHaveAttribute("src", props.previewUrl);
        expect(screen.queryByText("replacement.png")).not.toBeInTheDocument();
    });

    test("announces upload progress and prevents replacement or removal while pending", () => {
        const remove = vi.fn();
        const { rerender } = render(<ImageUpload label="Cover" previewUrl="https://example.com/cover.png" uploading onRemove={remove} />);
        expect(screen.getByLabelText("Cover")).toBeDisabled();
        expect(screen.getByRole("status")).toHaveTextContent("Uploading image...");
        expect(screen.getByRole("button", { name: "Remove cover" })).toBeDisabled();
        rerender(<ImageUpload label="Cover" previewUrl="https://example.com/cover.png" onRemove={remove} />);
        fireEvent.click(screen.getByRole("button", { name: "Remove cover" }));
        expect(remove).toHaveBeenCalledOnce();
    });

    test("shows a replacement action and an accessible error instead of a broken preview", () => {
        render(<ImageUpload label="Skill icon" previewUrl="https://example.com/missing.png" />);
        fireEvent.error(screen.getByRole("img"));
        expect(screen.queryByRole("img")).not.toBeInTheDocument();
        expect(screen.getByRole("alert")).toHaveTextContent("Image preview unavailable");
        expect(screen.getByLabelText("Skill icon")).toHaveAttribute("aria-invalid", "true");
        expect(screen.getByLabelText("Skill icon")).toHaveAccessibleDescription(expect.stringContaining("Choose a replacement image"));
        expect(screen.getByText("Replace image")).toBeInTheDocument();
    });
});
