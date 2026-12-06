import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AccountsHelp } from "./accounts-help";

describe("AccountsHelp", () => {
  it("explains the three states of an account", () => {
    render(<AccountsHelp />);

    const help = screen.getByRole("region", { name: "¿Cómo usar cada estado de una cuenta?" });
    expect(help).toHaveTextContent("Encendida: Dinero que puedes gastar");
    expect(help).toHaveTextContent("Apagada: Dinero que sigues usando pero quieres apartar");
    expect(help).toHaveTextContent("Archivada: Cuenta que ya no usas");
    expect(help).toHaveTextContent("conserva su historial");
  });
});
