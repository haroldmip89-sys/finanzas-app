import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const acc = vi.hoisted(() => ({ deleteAccountAction: vi.fn() }));
vi.mock("../actions/account-deletion.actions", () => acc);

const signOut = vi.hoisted(() => vi.fn());
vi.mock("@clerk/nextjs", () => ({ useClerk: () => ({ signOut }) }));

import { DeleteAccountSection } from "./delete-account-section";

function renderSection() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <DeleteAccountSection />
    </QueryClientProvider>,
  );
}

async function openDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Eliminar mi cuenta" }));
  return screen.findByRole("dialog");
}

describe("DeleteAccountSection and dialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    signOut.mockResolvedValue(undefined);
    window.localStorage.clear();
  });

  it("is a danger zone with a button that opens the confirmation", async () => {
    const user = userEvent.setup();
    renderSection();

    expect(screen.getByRole("heading", { name: "Zona de peligro" })).toBeInTheDocument();
    const dialog = await openDialog(user);
    expect(dialog).toHaveTextContent("No se puede deshacer");
    expect(dialog).toHaveTextContent("empezarás de cero");
  });

  it("keeps the final button disabled until the exact word is typed", async () => {
    const user = userEvent.setup();
    renderSection();
    await openDialog(user);
    const confirm = screen.getByRole("button", { name: "Eliminar para siempre" });
    const field = screen.getByLabelText(/Escribe ELIMINAR para confirmar/);

    expect(confirm).toBeDisabled();
    await user.type(field, "eliminar");
    expect(confirm).toBeDisabled();
    await user.clear(field);
    await user.type(field, "ELIMINAR");
    expect(confirm).toBeEnabled();
  });

  it("deletes, clears the preferences of the device and signs out to the welcome page", async () => {
    acc.deleteAccountAction.mockResolvedValue({ ok: true, data: null });
    window.localStorage.setItem("yupi:hide-balance", "1");
    const user = userEvent.setup();
    renderSection();
    await openDialog(user);

    await user.type(screen.getByLabelText(/Escribe ELIMINAR para confirmar/), "ELIMINAR");
    await user.click(screen.getByRole("button", { name: "Eliminar para siempre" }));

    await waitFor(() => expect(acc.deleteAccountAction).toHaveBeenCalledWith({ confirmation: "ELIMINAR" }));
    await waitFor(() => expect(signOut).toHaveBeenCalledWith({ redirectUrl: "/?cuenta=eliminada" }));
    expect(window.localStorage.getItem("yupi:hide-balance")).toBeNull();
  });

  it("shows the error and lets the person try again, without signing out", async () => {
    acc.deleteAccountAction.mockResolvedValueOnce({
      ok: false,
      error: { code: "INTERNAL", message: "Borramos tus datos, pero no pudimos cerrar tu cuenta. Inténtalo de nuevo." },
    });
    const user = userEvent.setup();
    renderSection();
    await openDialog(user);

    await user.type(screen.getByLabelText(/Escribe ELIMINAR para confirmar/), "ELIMINAR");
    await user.click(screen.getByRole("button", { name: "Eliminar para siempre" }));

    expect(await screen.findByText(/no pudimos cerrar tu cuenta/)).toBeInTheDocument();
    expect(signOut).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Eliminar para siempre" })).toBeEnabled();
  });

  it("does not delete when it is cancelled", async () => {
    const user = userEvent.setup();
    renderSection();
    await openDialog(user);

    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(acc.deleteAccountAction).not.toHaveBeenCalled();
  });
});
