import { GameBoard } from "@/components/game/GameBoard";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type { GameState, Position } from "@/types/game";
import styles from "./GamePanel.module.css";

type GamePanelProps = {
  game: GameState | null;
  loading: boolean;
  busy: boolean;
  canPlay: boolean;
  cpuPending: boolean;
  turnLabel: string;
  status: string;
  error: string | null;

  onMove: (position: Position) => void;
  onCpuMove: () => void;
  onRetryLoad: () => void;
};

export function GamePanel({
  game,
  loading,
  busy,
  canPlay,
  cpuPending,
  turnLabel,
  status,
  error,
  onMove,
  onCpuMove,
  onRetryLoad,
}: GamePanelProps) {
  return (
    <Card className={styles.panel}>
      <CardHeader className={styles.header}>
        <CardTitle>盤面</CardTitle>
        <CardDescription>{game ? turnLabel : "読み込み中"}</CardDescription>
      </CardHeader>

      <CardContent className={styles.content}>
        {game ? (
          <>
            {/* ゲーム盤面の表示と着手イベントを接続する */}
            <GameBoard
              board={game.board}
              validMoves={game.valid_moves}
              onSelectMove={onMove}
              disabled={!canPlay}
            />

            {game.mode === "pvc" && (
              <p className={styles.playerInfo}>
                あなた：{game.human_color === 1 ? "黒" : "白"}
                {" / "}
                CPU：{game.cpu_color === 1 ? "黒" : "白"}
              </p>
            )}

            {/* CPUの手番で待機している場合だけ表示する */}
            {cpuPending && !busy && (
              <Button type="button" variant="secondary" onClick={onCpuMove}>
                CPUの着手を実行
              </Button>
            )}
          </>
        ) : (
          <p className={styles.emptyBoard}>
            {loading ? "盤面を読み込んでいます..." : "盤面を取得できませんでした"}
          </p>
        )}

        {/* スクリーンリーダーへ現在の状態を通知する */}
        <p role="status" aria-live="polite" className={styles.status}>
          {status || (game ? turnLabel : "読み込み中")}
        </p>

        {error && (
          <div className={styles.errorContainer}>
            <p role="alert" className={styles.error}>
              {error}
            </p>

            {!game && !loading && (
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={onRetryLoad}
              >
                再度読み込み
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
