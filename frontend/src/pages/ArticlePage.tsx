import { Link, useParams } from "react-router";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { AppLayout } from "@/components/layout/AppLayout";
import { MinimaxDemo } from "@/components/learning/MinimaxDemo";
import { getArticle } from "@/content/articles";
import styles from "./ArticlePage.module.css";

export function ArticlePage() {
  // URLの /learn/:slug から記事IDを取得
  const { slug } = useParams<{ slug: string }>();
  const article = slug ? getArticle(slug) : undefined;

  // 存在しない記事を開いた場合
  if (!article) {
    return (
      <AppLayout>
        <div className={styles.notFound}>
          <h1 className={styles.notFoundTitle}>記事が見つかりません</h1>
          <Link to="/learn" className={styles.notFoundLink}>
            記事一覧へ戻る
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className={styles.page}>
        <Link to="/learn" className={styles.backLink}>
          ← 記事一覧へ戻る
        </Link>

        <p className={styles.level}>{article.level}</p>

        {/* Markdown内の見出しや本文をReactとして描画 */}
        <article className={styles.markdown}>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{article.content}</ReactMarkdown>
        </article>

        {/* Minimaxの記事だけに探索木デモを表示 */}
        {article.slug === "minimax" && (
          <section className={styles.demo}>
            <MinimaxDemo />
          </section>
        )}
      </div>
    </AppLayout>
  );
}
