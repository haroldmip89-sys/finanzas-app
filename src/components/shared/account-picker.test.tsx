import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AccountPicker } from "./account-picker";

const options = [
  { id: "1", name: "BCP", color: "blue" },
  { id: "2", name: "Yape", color: "pink" },
  { id: "3", name: "Una cuenta con un nombre muy largo que no cabe", color: undefined },
];

describe("AccountPicker", () => {
  it("shows every account as a button, in the order it receives them", () => {
    render(<AccountPicker label="Cuenta" value="" options={options} onChange={vi.fn()} />);

    const radios = screen.getAllByRole("radio");
    expect(radios.map((r) => r.textContent)).toEqual(options.map((o) => o.name));
    expect(screen.getByRole("radiogroup", { name: "Cuenta" })).toBeInTheDocument();
  });

  it("paints the chosen account with its own colour and shows the others with a small dot", () => {
    const { container } = render(<AccountPicker label="Cuenta" value="2" options={options} onChange={vi.fn()} />);

    const yape = screen.getByRole("radio", { name: "Yape" });
    expect(yape).toHaveAttribute("aria-checked", "true");
    expect(yape).toHaveClass("bg-account-pink", "text-account-pink-foreground");
    expect(yape.querySelector("span[aria-hidden]")).toBeNull();

    const bcp = screen.getByRole("radio", { name: "BCP" });
    expect(bcp).toHaveAttribute("aria-checked", "false");
    expect(bcp).not.toHaveClass("bg-account-blue");
    expect(bcp.querySelector("span.bg-account-blue")).toBeInTheDocument();
    expect(container.querySelectorAll('[aria-checked="true"]')).toHaveLength(1);
  });

  it("uses violet for an account without a colour", () => {
    render(<AccountPicker label="Cuenta" value="3" options={options} onChange={vi.fn()} />);

    expect(screen.getByRole("radio", { name: /Una cuenta con/ })).toHaveClass("bg-account-violet");
  });

  it("calls onChange with the id of the account that is tapped", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<AccountPicker label="Cuenta" value="1" options={options} onChange={onChange} />);

    await user.click(screen.getByRole("radio", { name: "Yape" }));

    expect(onChange).toHaveBeenCalledWith("2");
  });

  it("lets a long name shrink instead of breaking the layout", () => {
    render(<AccountPicker label="Cuenta" value="" options={options} onChange={vi.fn()} />);

    const long = screen.getByRole("radio", { name: /Una cuenta con/ });
    expect(long).toHaveClass("min-w-0");
    expect(long.querySelector("span.truncate")).toBeInTheDocument();
  });
});
