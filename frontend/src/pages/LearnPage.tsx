import { Link } from "react-router";

import { AppLayout } from "@/components/layout/AppLayout";
import { articles } from "@/content/articles";
import styles from "./LearnPage.module.css";

export function LearnPage() {
  return (
    <AppLayout>
      <div className={styles.page}>
        <header className={styles.header}>
          <h1 className={styles.title}>アルゴリズムを学ぶ</h1>
          <p className={styles.description}>
            オセロのCPUが次の一手を決める仕組みを、解説とデモから学びます。
          </p>
        </header>

        <section aria-labelledby="articles-heading" className={styles.section}>
          <h2 id="articles-heading" className={styles.sectionTitle}>
            学習コラム
          </h2>

          <div className={styles.articleGrid}>
            {articles.map((article) => (
              <Link
                key={article.slug}
                to={`/learn/${article.slug}`}
                className={styles.articleCard}
              >
                <span className={styles.level}>{article.level}</span>
                <h3 className={styles.articleTitle}>{article.title}</h3>
                <p className={styles.articleDescription}>{article.description}</p>
                <span className={styles.readMove}>記事を読む →</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
