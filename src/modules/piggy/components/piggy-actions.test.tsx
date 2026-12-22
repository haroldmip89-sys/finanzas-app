import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { PiggyActions } from "./piggy-actions";

describe("PiggyActions", () => {
  it("shows only Reservar when it cannot release, centred", async () => {
    const onReserve = vi.fn();
    render(<PiggyActions onReserve={onReserve} />);

    const reserve = screen.getByRole("button", { name: "Reservar" });
    expect(screen.queryByRole("button", { name: "Liberar" })).not.toBeInTheDocument();
    expect(reserve.parentElement).toHaveClass("justify-center");

    await userEvent.click(reserve);
    expect(onReserve).toHaveBeenCalledOnce();
  });

  it("shows Liberar too, and can disable it", async () => {
    const onRelease = vi.fn();
    const { rerender } = render(<PiggyActions onReserve={vi.fn()} onRelease={onRelease} />);

    await userEvent.click(screen.getByRole("button", { name: "Liberar" }));
    expect(onRelease).toHaveBeenCalledOnce();

    rerender(<PiggyActions onReserve={vi.fn()} onRelease={onRelease} releaseDisabled />);
    expect(screen.getByRole("button", { name: "Liberar" })).toBeDisabled();
  });
});
