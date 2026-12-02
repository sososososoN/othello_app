import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { GameSettings } from "./GameSettings";

function renderSettings(locked = false) {
  const onModeChange = vi.fn();
  const onStart = vi.fn();
  const onReset = vi.fn();

  render(
    <GameSettings
      mode="pvp"
      difficulty="normal"
      humanOrder="first"
      hasStarted={locked}
      settingsLocked={locked}
      resetDisabled={false}
      onModeChange={onModeChange}
      onDifficultyChange={vi.fn()}
      onHumanOrderChange={vi.fn()}
      onStart={onStart}
      onReset={onReset}
    />,
  );

  return { onModeChange, onStart, onReset };
}

describe("GameSettings", () => {
  it("対戦モードの変更を親へ通知する", async () => {
    const user = userEvent.setup();
    const { onModeChange } = renderSettings();

    await user.selectOptions(screen.getByLabelText("対戦モード"), "pvc");

    expect(onModeChange).toHaveBeenCalledWith("pvc");
  });

  it("開始ボタンのクリックを親へ通知する", async () => {
    const user = userEvent.setup();
    const { onStart } = renderSettings();

    await user.click(screen.getByRole("button", { name: "対局を開始する" }));

    expect(onStart).toHaveBeenCalledOnce();
  });

  it("対局開始後は設定が固定される", () => {
    renderSettings(true);

    expect(screen.getByLabelText("対戦モード")).toBeDisabled();

    expect(screen.getByRole("button", { name: "対局を開始する" })).toBeDisabled();

    expect(screen.getByText("対局中・設定固定")).toBeInTheDocument();
  });

  it("リセット操作を親へ通知する", async () => {
    const user = userEvent.setup();
    const { onReset } = renderSettings();

    await user.click(screen.getByRole("button", { name: "リセット" }));

    expect(onReset).toHaveBeenCalledOnce();
  });
});
