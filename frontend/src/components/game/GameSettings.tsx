import { LockKeyhole } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

import type { Difficulty, GameMode, HumanOrder } from "@/types/game";

// 親コンポーネントから受け取る値と操作関数を定義する
type GameSettingsProps = {
  mode: GameMode;
  difficulty: Difficulty;
  humanOrder: HumanOrder;
  hasStarted: boolean;
  settingsLocked: boolean;
  resetDisabled: boolean;

  onModeChange: (mode: GameMode) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onHumanOrderChange: (order: HumanOrder) => void;
  onStart: () => void;
  onReset: () => void;
};

export function GameSettings({
  mode,
  difficulty,
  humanOrder,
  hasStarted,
  settingsLocked,
  resetDisabled,
  onModeChange,
  onDifficultyChange,
  onHumanOrderChange,
  onStart,
  onReset,
}: GameSettingsProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>対局設定</CardTitle>

          {/* 開始後は設定が固定されたことを表示する */}
          {hasStarted && (
            <span
              role="status"
              className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground"
            >
              <LockKeyhole className="size-3.5" />
              対局中・設定固定
            </span>
          )}
        </div>

        <CardDescription>
          {hasStarted
            ? "設定を変更するにはリセットしてください。"
            : "モード・難易度・先攻後攻を選択してください。"}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <label htmlFor="game-mode" className="block text-sm font-medium">
              対戦モード
            </label>

            <NativeSelect
              id="game-mode"
              value={mode}
              disabled={settingsLocked}
              onChange={(event) => onModeChange(event.target.value as GameMode)}
            >
              <NativeSelectOption value="pvp">二人で遊ぶ</NativeSelectOption>
              <NativeSelectOption value="pvc">一人で遊ぶ（CPU戦）</NativeSelectOption>
            </NativeSelect>
          </div>

          {/* CPU対戦の場合にだけ表示する設定 */}
          {mode === "pvc" && (
            <>
              <div className="space-y-2">
                <label htmlFor="difficulty" className="block text-sm font-medium">
                  CPUの難易度
                </label>

                <NativeSelect
                  id="difficulty"
                  value={difficulty}
                  disabled={settingsLocked}
                  onChange={(event) =>
                    onDifficultyChange(event.target.value as Difficulty)
                  }
                >
                  <NativeSelectOption value="easy">easy</NativeSelectOption>
                  <NativeSelectOption value="normal">normal</NativeSelectOption>
                  <NativeSelectOption value="hard">hard</NativeSelectOption>
                </NativeSelect>
              </div>

              <div className="space-y-2">
                <label htmlFor="human-order" className="block text-sm font-medium">
                  自分の手番
                </label>

                <NativeSelect
                  id="human-order"
                  value={humanOrder}
                  disabled={settingsLocked}
                  onChange={(event) =>
                    onHumanOrderChange(event.target.value as HumanOrder)
                  }
                >
                  <NativeSelectOption value="first">先攻（黒）</NativeSelectOption>
                  <NativeSelectOption value="second">後攻（白）</NativeSelectOption>
                  <NativeSelectOption value="random">ランダム</NativeSelectOption>
                </NativeSelect>
              </div>
            </>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" disabled={settingsLocked} onClick={onStart}>
            対局を開始する
          </Button>

          <Button
            type="button"
            variant="outline"
            disabled={resetDisabled}
            onClick={onReset}
          >
            リセット
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
