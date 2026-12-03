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
import styles from "./App.module.css";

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
      <div className={styles.page}>
        <header className={styles.heading}>
          <h1 className={styles.title}>オセロ</h1>
          <p className={styles.subtitle}>対局とコンピュータの思考解析</p>
        </header>

        <div className={styles.gameLayout}>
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

          <div className={styles.sidebar}>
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
                  <p className={styles.analysisPlaceHolder}>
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
