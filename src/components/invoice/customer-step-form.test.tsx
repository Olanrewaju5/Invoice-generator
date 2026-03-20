import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CustomerStepForm } from "@/components/invoice/customer-step-form";

describe("CustomerStepForm", () => {
  it("auto-saves customer changes and continues on submit", async () => {
    const user = userEvent.setup();
    const onAutoSave = vi.fn();
    const onContinue = vi.fn();

    render(
      <CustomerStepForm
        initialValues={{
          name: "",
          phone: "",
          email: "",
          address: "",
        }}
        onAutoSave={onAutoSave}
        onContinue={onContinue}
      />,
    );

    await user.type(screen.getByLabelText(/customer name/i), "Ada Textiles");

    await waitFor(() => expect(onAutoSave).toHaveBeenCalled(), { timeout: 1500 });

    await user.click(screen.getByRole("button", { name: /save and continue/i }));

    await waitFor(() => {
      expect(onContinue).toHaveBeenCalledWith({
        name: "Ada Textiles",
        phone: "",
        email: "",
        address: "",
      });
    });
  });
});
