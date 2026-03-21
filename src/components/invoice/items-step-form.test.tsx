import { useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ItemsStepForm } from "@/components/invoice/items-step-form";
import type { ItemsFormValues } from "@/lib/validation/invoice";

function cloneItemsFormValues(values: ItemsFormValues): ItemsFormValues {
  return {
    items: values.items.map((item) => ({ ...item })),
  };
}

describe("ItemsStepForm", () => {
  it(
    "keeps the item name editable while auto-save rerenders the form",
    async () => {
      const onContinue = vi.fn();
      const user = userEvent.setup({
        delay: 600,
      });

      function Harness() {
        const [initialValues, setInitialValues] = useState<ItemsFormValues>({
          items: [
            {
              id: "item-1",
              description: "",
              quantity: 1,
              unitPrice: 0,
            },
          ],
        });

        return (
          <ItemsStepForm
            initialValues={initialValues}
            onAutoSave={async (values) => {
              setInitialValues(cloneItemsFormValues(values));
            }}
            onContinue={onContinue}
          />
        );
      }

      render(<Harness />);

      await user.type(screen.getByLabelText(/item 1 name/i), "Soap");

      await waitFor(() => {
        expect(screen.getByLabelText(/item 1 name/i)).toHaveValue("Soap");
      });

      await user.click(screen.getByRole("button", { name: /save and continue/i }));

      await waitFor(() => {
        expect(onContinue).toHaveBeenCalledWith({
          items: [
            {
              id: "item-1",
              description: "Soap",
              quantity: 1,
              unitPrice: 0,
            },
          ],
        });
      });
    },
    15000,
  );
});
