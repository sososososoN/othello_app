import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { AppHeader } from "./AppHeader";

describe("AppHeader", () => {
  it.each([
    ["/", "対局"],
    ["/learn", "学ぶ"],
    ["/learn/minimax", "学ぶ"],
  ])("%sでは%sが現在のページになる", (path, activeName) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <AppHeader />
      </MemoryRouter>,
    );

    const currentLink = screen.getByRole("link", {
      name: activeName,
      current: "page",
    });

    expect(currentLink).toHaveAttribute("aria-current", "page");

    const otherName = activeName === "対局" ? "学ぶ" : "対局";

    expect(screen.getByRole("link", { name: otherName })).not.toHaveAttribute(
      "aria-current",
    );
  });
});
