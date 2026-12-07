import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const install = vi.hoisted(() => ({ status: "unavailable", install: vi.fn() }));
vi.mock("@/hooks/use-install-prompt", () => ({ useInstallPrompt: () => install }));

import { InstallAppCard } from "./install-app-card";

describe("InstallAppCard", () => {
  beforeEach(() => {
    install.status = "unavailable";
    install.install.mockReset();
  });

  it("offers a button that installs where the browser can", async () => {
    install.status = "promptable";
    const user = userEvent.setup();
    render(<InstallAppCard />);

    expect(screen.getByRole("heading", { name: "Instalar Yupi!" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Instalar" }));

    expect(install.install).toHaveBeenCalledTimes(1);
  });

  it("explains the steps on an iPhone, without a button", () => {
    install.status = "ios";
    render(<InstallAppCard />);

    expect(screen.getByText(/Agregar a pantalla de inicio/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Instalar" })).not.toBeInTheDocument();
  });

  it.each(["installed", "unavailable"])("is absent when the app is %s", (status) => {
    install.status = status;
    const { container } = render(<InstallAppCard />);

    expect(container).toBeEmptyDOMElement();
  });
});
