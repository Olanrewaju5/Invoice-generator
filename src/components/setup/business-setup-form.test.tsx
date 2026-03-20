import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BusinessSetupForm } from "@/components/setup/business-setup-form";

describe("BusinessSetupForm", () => {
  it("shows a validation message when business name is empty", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    render(
      <BusinessSetupForm
        initialValues={{
          businessName: "",
          contactName: "",
          phone: "",
          email: "",
          address: "",
          defaultCurrency: "NGN",
          logoDataUrl: undefined,
        }}
        onSave={onSave}
      />,
    );

    await user.click(screen.getByRole("button", { name: /save business details/i }));

    expect(await screen.findByText("Add your business name.")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });
});
