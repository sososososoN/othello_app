# フロントエンド設計・開発規約

## 1. 目的

このドキュメントは、Othello AI Labのフロントエンド実装に関する設計方針と開発規約を定義する。

目的は以下のとおり。

- JSXの可読性を高める
- UIの見た目を統一する
- コンポーネントの再利用性を高める
- 状態管理と画面表示を分離する
- 機能追加時の変更範囲を小さくする
- テストしやすい構成を維持する

## 2. 使用技術

| 技術 | 役割 |
|---|---|
| React | UI構築 |
| TypeScript | 型安全性 |
| Vite | 開発・ビルド |
| React Router | クライアントサイドルーティング |
| shadcn/ui | 共通UIコンポーネント |
| Tailwind CSS v4 | ユーティリティスタイルとトークン |
| CSS Modules | コンポーネント固有のスタイル |
| Lucide React | アイコン |
| Vitest | ユニット・コンポーネントテスト |
| React Testing Library | UIの動作検証 |
| Playwright | E2Eテスト |
| Oxlint | 静的解析 |
| Prettier | コード整形 |

## 3. ディレクトリ構成

```text
frontend/
├── e2e/
├── public/
├── src/
│   ├── api/
│   ├── components/
│   │   ├── game/
│   │   ├── layout/
│   │   ├── learning/
│   │   └── ui/
│   ├── content/
│   ├── lib/
│   ├── pages/
│   ├── styles/
│   │   ├── themes.css
│   │   └── tokens.css
│   ├── test/
│   ├── types/
│   ├── App.tsx
│   ├── AppRouter.tsx
│   ├── index.css
│   └── main.tsx
├── components.json
├── package.json
├── playwright.config.ts
├── vite.config.ts
└── vitest.config.ts
```

### ディレクトリの責務

- `api/`：バックエンドとの通信、APIデータの取り扱い
- `components/game/`：ゲーム盤面、解析パネルなど
- `components/layout/`：ヘッダーや共通レイアウト
- `components/learning/`：アルゴリズム学習用のUI
- `components/ui/`：再利用可能な共通UI部品
- `content/`：学習記事などのコンテンツ
- `lib/`：共通ユーティリティ
- `pages/`：ルーティング単位の画面
- `styles/`：グローバルなデザイン定義
- `types/`：TypeScriptの型定義

## 4. コンポーネント設計

### 4.1 単一責任の原則

1つのコンポーネントが複数の責務を持ちすぎないようにする。

例えば、対局画面を以下の責務に分割することを目指す。

- ゲーム状態の取得・更新
- 対局設定の入力
- ゲーム盤面の表示
- CPU解析結果の表示
- エラーメッセージの表示

表示と処理が密結合にならないようにする。

### 4.2 共通コンポーネント

Button、Card、NativeSelectなど、共通UI部品は`components/ui/`で管理する。

同じ用途のボタンを画面ごとに独自実装しない。

既存のshadcn/uiコンポーネントを優先して使用する。

### 4.3 Propsと型

Propsの型は原則として明示する。

```tsx
type GameStatusProps = {
  message: string;
  isLoading: boolean;
};

export function GameStatus({
  message,
  isLoading,
}: GameStatusProps) {
  return (
    <p role="status" aria-busy={isLoading}>
      {message}
    </p>
  );
}
```

再利用を想定しない型は、そのコンポーネントと同じファイルに定義してよい。

複数のモジュールで使用する型は、適切な共通モジュールに切り出す。

### 4.4 対局画面の責務分離

対局画面では、状態管理と画面表示の責務を分離する。

- `App.tsx`：ゲーム状態、API通信、操作処理、子コンポーネントへのProps受け渡し
- `GamePanel.tsx`：盤面、手番、エラー、再読み込み操作の表示
- `GameSettings.tsx`：対局設定と開始・リセット操作の表示
- `GameBoard.tsx`：オセロ盤面と合法手の表示
- `AnalysisPanel.tsx`：CPU解析結果の表示

表示コンポーネントは、原則としてAPIを直接呼び出さず、親から渡されたPropsによって表示とイベント通知を行う。

イベント処理を子コンポーネントへ移動する場合は、単なる表示処理か、業務ロジックかを区別する。

状態管理をカスタムHookへ分離する場合は、既存の動作とエラー処理を維持する。


## 5. スタイリング方針

### 5.1 基本原則

スタイルには次の3つを使い分ける。

1. shadcn/ui：共通UI部品
2. CSS Modules：画面やコンポーネント固有のスタイル
3. Tailwind CSS：簡潔なレイアウトや既存コンポーネントの補助

すべてのTailwindクラスを廃止するわけではない。

目的は、JSXから不要なスタイル詳細を減らし、画面構造を読みやすくすることである。

### 5.2 Tailwind CSSの使用基準

少数のユーティリティクラスで意図が明確になる場合は、Tailwindを使用してよい。

```tsx
<div className="flex items-center gap-2">
  <span>黒</span>
  <span>白</span>
</div>
```

一方、長い文字列や繰り返し使用するスタイルはCSS Modulesへの分離を検討する。

### 5.3 CSS Modules

コンポーネント専用のCSSは、`ComponentName.module.css`というファイル名で管理する。

例：

```text
components/layout/
├── AppHeader.tsx
└── AppHeader.module.css
```

React側：

```tsx
import styles from "./AppHeader.module.css";

export function Example() {
  return <header className={styles.header}>OTHELLO</header>;
}
```

CSS側：

```css
.header {
  display: flex;
  align-items: center;
  background: var(--background);
}
```

CSS Modulesはクラス名の衝突を避ける仕組みであり、ブラウザのCSSそのものを置き換えるものではない。

### 5.4 CSS Modulesを使う場面

以下の場合に採用する。

- classNameが長くなっている
- 同じスタイルを複数箇所で使っている
- レスポンシブ対応が複雑
- hover、focusなどの状態ごとのスタイルが多い
- デザイン上の意味を持つ領域を表現する

ただし、短いTailwindクラスまで機械的に置き換えない。

### 5.5 デザイントークン

共通の色やテーマは次のファイルで管理する。

- `src/styles/themes.css`
- `src/styles/tokens.css`

色を画面ごとに直接指定することを避ける。

推奨：

```css
.panel {
  background: var(--card);
  color: var(--card-foreground);
  border-color: var(--border);
}
```

原則として避ける：

```css
.panel {
  background: #ffffff;
  color: #222222;
  border-color: #cccccc;
}
```

アプリケーション固有の色が必要になった場合は、共通トークンへの追加を検討する。

### 5.6 デザインの方向性

Othello AI Labは、落ち着いたボードゲームらしいUIを目指す。

- 白を基本とした背景
- 茶色と緑色を中心とした配色
- 過度なグラデーションや装飾を避ける
- 小さめの角丸
- 控えめな境界線
- 読みやすい文字サイズ
- 十分な操作領域
- レスポンシブなレイアウト

shadcn/uiの標準デザインをそのまま使用するのではなく、既存のトークンとの整合性を保つ。

### 5.7 ページ固有スタイルの管理

ページ固有のスタイルは、原則として同じディレクトリに配置したCSS Modulesで管理する。

例：

```text
pages/
├── LearnPage.tsx
├── LearnPage.module.css
├── ArticlePage.tsx
└── ArticlePage.module.css
```

共通レイアウトのスタイルは`components/layout/`で管理する。

CSS Modulesでは、`styles.page`や`styles.articleCard`など、役割を表す名前を使用する。

共通の色は`themes.css`に定義されたデザイントークンを参照し、画面ごとに独自の色を重複定義しない。

Reactコンポーネントは画面構造と動作を担当し、CSS Modulesは見た目を担当する。

ただし、すべてのTailwindクラスを機械的に移行することは目的としない。


## 6. shadcn/uiの運用ルール

### 6.1 導入方法

既存の`components.json`を利用する。

コンポーネントを追加する場合は`frontend/`から実行する。

```powershell
npx shadcn@latest add <component-name>
```

既存のコンポーネントを無条件に上書きしない。

### 6.2 使用方針

以下の部品は、既存のshadcn/uiコンポーネントを優先する。

- ボタン
- カード
- セレクトボックス
- 今後追加する汎用UI

画面ごとに独自のButtonやCardを増やさない。

### 6.3 カスタマイズ

shadcn/uiのコンポーネントソースはプロジェクト内で管理する。

必要に応じて見た目を調整できるが、変更理由を明確にする。

共有コンポーネントの変更は複数画面に影響するため、関連テストを確認する。

## 7. ルーティング

### 7.1 React Router

`AppRouter.tsx`でルートを管理する。

現在の主なルート：

- `/`
- `/learn`
- `/learn/:slug`

画面の遅延読み込みには`React.lazy()`と`Suspense`を使用する。

### 7.2 画面遷移

アプリケーション内のページ移動には`Link`または`NavLink`を使用する。

```tsx
import { NavLink } from "react-router";

<NavLink to="/learn">学ぶ</NavLink>
```

通常の`<a href>`は、ページ全体の再読み込みが必要な場合や外部サイトへのリンクなどに使用する。

### 7.3 ナビゲーション

現在のページを示すナビゲーションには`NavLink`を使用する。

`NavLink`が設定する`aria-current="page"`を活用し、現在位置をアクセシブルに伝える。

親ルートが子ルートでもアクティブになる場合があるため、必要に応じて`end`を設定する。

## 8. 状態管理

### 8.1 基本方針

局所的なUI状態にはReactの`useState`を使用する。

API通信や副作用には`useEffect`などを使用する。

ゲーム状態はサーバーを正とする。

### 8.2 状態とUIの分離

複雑な状態変更処理をJSX内に直接記述しない。

状態管理が肥大化した場合は、カスタムHookや専用モジュールへの分離を検討する。

### 8.3 非同期処理

API呼び出しでは、必要に応じて以下を管理する。

- 読み込み中
- 操作中
- エラー
- 正常終了
- 状態の再取得

同じ操作の二重実行を防ぐ。

失敗を無視せず、ユーザーに適切なフィードバックを返す。

## 9. アクセシビリティ

以下を基本ルールとする。

- 操作には適切なHTML要素を使用する
- ボタンには`button`を使用する
- 画面遷移にはリンクを使用する
- 入力欄には`label`を設定する
- キーボードから操作できるようにする
- フォーカスの表示を維持する
- 装飾アイコンには必要に応じて`aria-hidden="true"`を設定する
- 状態やエラーは適切なARIA属性で通知する
- 色だけで状態を表現しない

## 10. テスト方針

### 10.1 コンポーネントテスト

VitestとReact Testing Libraryを使用する。

CSSの細かな実装よりも、ユーザーが確認できる振る舞いを検証する。

例：

- ボタンの有効・無効
- 入力値の変更
- 表示内容の切り替え
- エラー表示
- ナビゲーションの現在位置

### 10.2 React Routerのテスト

`Link`や`NavLink`を含むコンポーネントはRouterコンテキストを必要とする。

テストでは`MemoryRouter`を使用する。

```tsx
import { MemoryRouter } from "react-router";
import { render } from "@testing-library/react";

render(
  <MemoryRouter initialEntries={["/"]}>
    <App />
  </MemoryRouter>,
);
```

共通して使用する場合は、テスト用の描画ヘルパーにまとめる。

### 10.3 E2Eテスト

Playwrightを使用し、ブラウザで実際に操作する。

画面遷移、対局操作、再読み込み、CPU対戦など、主要なユーザーフローを対象とする。

### 10.4 テスト時の注意

実装を変更した結果テストが失敗した場合は、原因を確認する。

仕様が変わったためにテストを更新する場合と、実装が壊れたために修正が必要な場合を区別する。

テストを成功させるためだけに検証内容を削除しない。

## 11. 開発コマンド

`frontend/`ディレクトリで実行する。

依存関係のインストール：

```powershell
npm ci
```

開発サーバー：

```powershell
npm run dev
```

Lint：

```powershell
npm run lint
```

フォーマット確認：

```powershell
npm run format:check
```

フォーマット実行：

```powershell
npm run format
```

コンポーネントテスト：

```powershell
npm test
```

本番ビルド：

```powershell
npm run build
```

E2Eテスト：

```powershell
npm run test:e2e
```

## 12. PR作成時のチェック

- [ ] 変更の目的が明確である
- [ ] コンポーネントの責務が適切である
- [ ] 既存の共通UIを再利用している
- [ ] 不要な長いclassNameを増やしていない
- [ ] デザイントークンを使用している
- [ ] キーボード操作とアクセシビリティを考慮している
- [ ] 型チェック・Lint・フォーマット確認が成功する
- [ ] 関連するテストが成功する
- [ ] 必要なE2Eテストが成功する
- [ ] 設計変更に応じてREADMEとdocsを更新した

## 13. 今後のリファクタリング

推奨する順序：

1. ヘッダーのReact Router対応とCSS Modules化
2. 共通レイアウトと学習ページのスタイル整理
3. 対局画面の機能別コンポーネント分割
4. 状態管理とAPI処理の分離
5. 解析パネルなどのコンポーネント整理

UIの見た目と既存機能を維持しながら、段階的に変更する。
