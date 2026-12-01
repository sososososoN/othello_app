import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router";

const GamePage = lazy(() => import("./App"));

const LearnPage = lazy(() =>
  import("./pages/LearnPage").then((module) => ({
    default: module.LearnPage,
  })),
);

const ArticlePage = lazy(() =>
  import("./pages/ArticlePage").then((module) => ({
    default: module.ArticlePage,
  })),
);

export function AppRouter() {
  return (
    <Suspense
      fallback={
        <main
          role="status"
          aria-live="polite"
          className="mx-auto max-w-7xl px-5 py-10 text-sm text-muted-foreground"
        >
          ページを読み込んでいます...
        </main>
      }
    >
      <Routes>
        <Route path="/" element={<GamePage />} />
        <Route path="/learn" element={<LearnPage />} />
        <Route path="/learn/:slug" element={<ArticlePage />} />
        <Route path="*" element={<p>ページが見つかりません</p>} />
      </Routes>
    </Suspense>
  );
}
