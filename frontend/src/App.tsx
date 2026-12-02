import { useEffect, useRef, useState } from "react";

import {
  ApiError,
  getAnalysis,
  getGameState,
  playCpuMove,
  playHumanMove,
  resetGame,
  startGame,
} from "@/api/client";
import { AnalysisPanel } from "@/components/game/AnalysisPanel";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GamePanel } from "@/components/game/GamePanel";
import { GameSettings } from "@/components/game/GameSettings";

import type {
  AnalysisResult,
  Difficulty,
  GameMode,
  GameState,
  HumanOrder,
  Position,
} from "@/types/game";

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "予期しないエラーが発生しました";
}

function getTurnLabel(game: GameState): string {
  if (game.turn === 0) {
    return "対局終了";
  }

  if (game.mode === "pvc") {
    return game.turn === game.cpu_color ? "CPUの手番" : "あなたの手番";
  }

  return game.turn === 1 ? "黒の手番" : "白の手番";
}

function App() {
  const [game, setGame] = useState<GameState | null>(null);

  const [mode, setMode] = useState<GameMode>("pvp");
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [humanOrder, setHumanOrder] = useState<HumanOrder>("first");
  const [hasStarted, setHasStarted] = useState(false);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  const busyRef = useRef(false);

  function applyGameState(state: GameState): void {
    setGame(state);
    setMode(state.mode);
    setDifficulty(state.difficulty);
    setHumanOrder(state.human_color === 2 ? "second" : "first");
    setHasStarted(state.started);
    setAnalysis(null);
    setStatus(getTurnLabel(state));
  }

  useEffect(() => {
    let active = true;

    async function loadGame(): Promise<void> {
      try {
        const state = await getGameState();

        if (!active) return;

        setGame(state);
        setMode(state.mode);
        setDifficulty(state.difficulty);
        setHumanOrder(state.human_color === 2 ? "second" : "first");
        setHasStarted(state.started);

        setStatus(getTurnLabel(state));
      } catch (cause: unknown) {
        if (active) {
          setError(getErrorMessage(cause));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadGame();

    return () => {
      active = false;
    };
  }, []);

  async function runAction(action: () => Promise<void>): Promise<void> {
    if (busyRef.current || loading) return;

    busyRef.current = true;
    setBusy(true);
    setError(null);

    try {
      await action();
    } catch (cause: unknown) {
      if (cause instanceof ApiError && cause.status === 409) {
        setAnalysis(null);
        try {
          const latest = await getGameState();
          applyGameState(latest);
          setError(
            "別の操作によって対局状態が変わりました。最新の盤面を読み込みました。",
          );
        } catch (refreshError: unknown) {
          setGame(null);
          setStatus("対局状態を取得できませんでした。");
          setError(`状態の再取得に失敗しました: ${getErrorMessage(refreshError)}`);
        }
      } else {
        setStatus("操作に失敗しました。");
        setError(getErrorMessage(cause));
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function executeCpuTurn(): Promise<void> {
    setStatus("CPUが解析しています...");
    setAnalysis(null);

    const result = await getAnalysis();

    setStatus("CPUが着手しています...");

    const next = await playCpuMove(result.analysis_token ?? undefined);

    applyGameState(next);
    setAnalysis(result);
  }

  async function handleStart(): Promise<void> {
    // 追加：対局開始後の再開始は禁止
    if (hasStarted) return;

    await runAction(async () => {
      setStatus("対局を開始しています...");

      const next = await startGame({
        mode,
        difficulty,
        human_order: mode === "pvp" ? "first" : humanOrder,
      });

      applyGameState(next);
    });
  }

  async function handleMove([y, x]: Position): Promise<void> {
    if (!game || game.turn === 0) return;

    if (game.mode === "pvc" && game.turn !== game.human_color) {
      return;
    }

    await runAction(async () => {
      setStatus("着手しています...");

      const afterHuman = await playHumanMove({ y, x });
      applyGameState(afterHuman);

      if (
        afterHuman.mode === "pvc" &&
        afterHuman.turn !== 0 &&
        afterHuman.turn === afterHuman.cpu_color
      ) {
        await executeCpuTurn();
      }
    });
  }

  async function handleCpuMove(): Promise<void> {
    if (
      !game ||
      game.mode !== "pvc" ||
      game.turn === 0 ||
      game.turn !== game.cpu_color
    ) {
      return;
    }

    await runAction(async () => {
      await executeCpuTurn();
    });
  }

  async function handleReset(): Promise<void> {
    await runAction(async () => {
      setStatus("リセットしています...");

      const next = await resetGame();

      applyGameState(next);
      setStatus("リセットしました。設定を変更できます。");
    });
  }

  async function handleRetryLoad(): Promise<void> {
    await runAction(async () => {
      const latest = await getGameState();
      applyGameState(latest);
    });
  }

  const settingsLocked = loading || busy || hasStarted;

  const canPlay =
    game !== null &&
    !loading &&
    !busy &&
    game.turn !== 0 &&
    (game.mode === "pvp" || game.turn === game.human_color);

  const cpuPending =
    game !== null &&
    game.mode === "pvc" &&
    game.turn !== 0 &&
    game.turn === game.cpu_color;

  return (
    <AppLayout>
      <div className="w-full space-y-6">
        <div className="border-b border-border pb-4">
          <h1 className="text-xl font-semibold tracking-tight">オセロ</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            対局とコンピュータの思考解析
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <GamePanel
            game={game}
            loading={loading}
            busy={busy}
            canPlay={canPlay}
            cpuPending={cpuPending}
            turnLabel={game ? getTurnLabel(game) : "読み込み中"}
            status={status}
            error={error}
            onMove={(position) => void handleMove(position)}
            onCpuMove={() => void handleCpuMove()}
            onRetryLoad={() => void handleRetryLoad()}
          />

          <div className="min-w-0 space-y-5">
            <GameSettings
              mode={mode}
              difficulty={difficulty}
              humanOrder={humanOrder}
              hasStarted={hasStarted}
              settingsLocked={settingsLocked}
              resetDisabled={loading || busy || !game}
              onModeChange={setMode}
              onDifficultyChange={setDifficulty}
              onHumanOrderChange={setHumanOrder}
              onStart={() => void handleStart()}
              onReset={() => void handleReset()}
            />

            {analysis && game?.mode === "pvc" ? (
              <AnalysisPanel analysis={analysis} />
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>CPUの思考解析</CardTitle>
                  <CardDescription>AIが選んだ手の根拠を確認できます。</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                    CPUが着手すると、ここに解析結果を表示します。
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default App;
