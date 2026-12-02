import { AnalysisPanel } from "@/components/game/AnalysisPanel";
import { GamePanel } from "@/components/game/GamePanel";
import { GameSettings } from "@/components/game/GameSettings";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useGame } from "@/hooks/useGame";

function App() {
  const {
    game,
    mode,
    difficulty,
    humanOrder,
    hasStarted,
    loading,
    busy,
    status,
    error,
    analysis,
    settingsLocked,
    canPlay,
    cpuPending,
    turnLabel,
    setMode,
    setDifficulty,
    setHumanOrder,
    handleStart,
    handleMove,
    handleCpuMove,
    handleReset,
    handleRetryLoad,
  } = useGame();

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
            turnLabel={turnLabel}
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
