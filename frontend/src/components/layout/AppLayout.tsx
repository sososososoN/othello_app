import type { ReactNode } from "react";
import { AppHeader } from "./AppHeader";
import styles from "./AppLayout.module.css";

type AppLayoutProps = {
  children: ReactNode;
};

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className={styles.layout}>
      <AppHeader />

      {/* 縦中央配置をやめ、ヘッダー直下からコンテンツを表示 */}
      <main className={styles.main}>{children}</main>
    </div>
  );
}
