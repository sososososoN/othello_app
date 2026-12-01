# Othello AI Lab

オセロをプレイしながら、Minimax法やαβ枝刈りなどのAI探索アルゴリズムを学べるWebアプリケーションです。

フロントエンドはReact・TypeScript、バックエンドはFastAPI・Pythonで構成されています。対局状態はSQLiteに保存され、CPUが選んだ手の評価値や探索統計を確認できます。

## 主な機能

### オセロ対戦

- PvP（2人対戦）とPvC（CPU対戦）
- Easy / Normal / Hardの難易度選択
- CPU対戦での先攻・後攻・ランダム選択
- 合法手の表示、石の反転、パス・終局判定
- 対局設定、盤面、CPU解析パネルのReact UI
- SQLiteによる対局状態と開始済みフラグの保存
- ブラウザ再読み込み時の対局状態の復元
- HTTP 409発生時の最新状態の再取得
- 通信エラー発生時のエラー表示と再読み込み機能

対局開始後は設定が固定され、リセットするまで変更できません。この開始状態はSQLiteで管理されるため、ブラウザを再読み込みしても維持されます。

### CPUの思考解析

- Minimax法とαβ枝刈りによる着手選択
- 最善手・候補手ごとの評価値とペナルティの表示
- 探索深さ、探索ノード数、枝刈り回数、解析時間の表示
- 署名付き解析トークンを使った解析結果の着手への再利用
- CPU解析APIの同時実行数制限
- 古い解析結果や競合時の解析結果の破棄

CPU解析は、PvCモードでCPUの手番のときに利用できます。

### アルゴリズム学習

- 学習コラムの一覧
- Markdown形式のMinimax法解説記事
- 固定された探索木を使ったインタラクティブなMinimaxデモ

学習ページは現在、ReactではなくFastAPI・Jinja2で配信しています。

## 技術スタック

| 分野 | 使用技術 |
|---|---|
| Frontend | React / TypeScript / Vite |
| UI | Tailwind CSS / shadcn/ui系コンポーネント |
| Backend | Python 3.13 / FastAPI / Pydantic |
| AI | Minimax法 / αβ枝刈り |
| Database | SQLite |
| 学習コンテンツ | Markdown / Jinja2 |
| Frontendテスト | Vitest / React Testing Library |
| Backendテスト | pytest |
| E2Eテスト | Playwright / Chromium |
| Lint・整形 | Oxlint / Prettier / Ruff |
| CI | GitHub Actions |
| コンテナ | Docker / Docker Compose |

## ディレクトリ構成

```text
othello_app/
├── backend/
│   ├── ai/
│   │   ├── analysis_token.py   # 解析結果の署名と検証
│   │   ├── engine.py           # CPUの着手選択・解析
│   │   ├── evaluation.py       # 局面評価関数
│   │   ├── models.py           # 解析結果と探索統計の型
│   │   └── search.py           # Minimax・αβ枝刈り
│   ├── learning/
│   │   └── articles.py         # 学習記事の管理
│   ├── app.py                  # FastAPIルーティング
│   ├── game.py                 # オセロのルール
│   ├── schemas.py              # API入出力スキーマ
│   ├── service.py              # 対局操作・状態遷移
│   └── storage.py              # SQLiteへの保存・読み込み
├── frontend/
│   ├── e2e/
│   │   └── game.spec.ts        # ブラウザE2Eテスト
│   ├── public/                 # 画像など
│   ├── src/
│   │   ├── api/                # FastAPIへのHTTP通信
│   │   ├── components/         # Reactコンポーネント
│   │   ├── lib/                # 共通ユーティリティ
│   │   ├── test/               # Vitest共通設定
│   │   ├── types/              # TypeScript型定義
│   │   ├── App.tsx             # オセロ画面
│   │   └── main.tsx            # React起動処理
│   ├── index.html
│   ├── package.json
│   ├── playwright.config.ts    # E2Eテスト設定
│   ├── vite.config.ts
│   └── vitest.config.ts
├── content/algorithms/         # 学習記事のMarkdown
├── static/                     # 学習ページ用CSS・JavaScript
├── templates/                  # 学習ページ用Jinja2テンプレート
├── tests/                      # Pythonテスト
├── .github/workflows/ci.yaml   # GitHub Actions
├── .env.example                # 環境変数の設定例
├── benchmark_cpu.py            # CPU探索の計測
├── compose.yaml
├── Dockerfile
├── pyproject.toml
├── requirements.txt
└── requirements-dev.txt
```

`frontend/dist/` はViteのビルド時に生成されるディレクトリです。Gitには登録しません。

Playwrightが生成するテスト結果やスクリーンショットも、通常はGitの管理対象外です。

## ローカルセットアップ

Windows PowerShellでのセットアップ例です。

### 1. リポジトリを取得

```powershell
git clone https://github.com/sososososoN/othello_app.git
cd othello_app
```

### 2. Python環境を作成

Python 3.13を使用します。

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
```

### 3. 環境変数を設定

プロジェクトのルートに`.env`を作成します。

```powershell
Copy-Item .env.example .env
```

署名鍵を生成します。

```powershell
python -c "import secrets; print(secrets.token_hex(32))"
```

生成した文字列を`.env`の`SESSION_SECRET_KEY`に設定してください。

ローカル開発用の設定例：

```dotenv
SESSION_SECRET_KEY=ここに生成したランダム文字列を設定
OTHELLO_DB_PATH=data/othello.db
SESSION_COOKIE_SECURE=false
ANALYSIS_MAX_CONCURRENT=1
```

`SESSION_SECRET_KEY`には32文字以上の鍵が必要です。`.env`はGitにコミットしないでください。

各環境変数の役割は次のとおりです。

| 環境変数 | 説明 |
|---|---|
| `SESSION_SECRET_KEY` | セッションCookieとCPU解析トークンの署名に使用する秘密鍵 |
| `OTHELLO_DB_PATH` | SQLiteデータベースの保存先 |
| `SESSION_COOKIE_SECURE` | `true`の場合、セッションCookieにSecure属性を付与 |
| `ANALYSIS_MAX_CONCURRENT` | 1ワーカー内で同時に実行できるCPU解析の最大数 |

`SESSION_COOKIE_SECURE`は、ローカルHTTP環境では`false`、HTTPSで公開する本番環境では`true`を設定してください。

`ANALYSIS_MAX_CONCURRENT`の初期値は`1`です。

### 4. Reactの依存関係をインストール

Node.jsとnpmを用意し、`frontend/`で実行します。

```powershell
cd frontend
npm ci
cd ..
```

### 5. Playwrightのブラウザをインストール

E2Eテストを実行する場合に必要です。

```powershell
cd frontend
npx playwright install chromium
cd ..
```

## 起動方法

### 方法A：開発モード（推奨）

FastAPIとViteを別々のターミナルで起動します。

**ターミナル1：FastAPI**

リポジトリのルートから実行します。

```powershell
.\.venv\Scripts\Activate.ps1
python -m uvicorn backend.app:app --reload --port 5001 --env-file .env
```

**ターミナル2：React**

```powershell
cd frontend
npm run dev
```

ブラウザで次のURLにアクセスします。

- React開発画面：`http://127.0.0.1:5173/`
- FastAPIドキュメント：`http://127.0.0.1:5001/docs`

ViteはゲームAPIへのリクエストをFastAPIの5001番ポートに転送します。

### 方法B：FastAPIからReactを配信

Viteの開発サーバーを使わず、Reactのビルド成果物をFastAPIから配信します。

**最初にReactをビルド**

```powershell
cd frontend
npm run build
cd ..
```

**FastAPIを起動**

```powershell
python -m uvicorn backend.app:app --reload --port 5001 --env-file .env
```

アクセス先：`http://127.0.0.1:5001/`

Reactのコードを変更した場合は、再度`npm run build`する必要があります。

ビルド済みファイルが存在しない場合、トップページはHTTP 503を返します。

### 方法C：Docker Compose

Docker Desktopなどの実行環境と`.env`を用意してください。

```powershell
docker compose up --build -d
```

Docker内でReactをビルドし、FastAPIから配信します。

アクセス先：`http://127.0.0.1:5001/`

状態確認：

```powershell
docker compose ps
docker compose logs -f web
```

停止：

```powershell
docker compose down
```

SQLiteデータはDocker Volumeに保存されるため、通常のコンテナ再作成では維持されます。

## 主なURL

| URL | 内容 |
|---|---|
| `/` | オセロ画面（React本番ビルド） |
| `/learn` | 学習コラム一覧 |
| `/learn/minimax` | Minimax法の解説とデモ |
| `/docs` | FastAPIのSwagger UI |
| `/openapi.json` | OpenAPI仕様 |

### 主なゲームAPI

| メソッド | パス | 機能 |
|---|---|---|
| GET | `/state` | 現在の対局状態を取得 |
| POST | `/games/start` | 対戦モード・難易度・先後を指定して対局開始 |
| POST | `/moves/player` | 人間の着手 |
| GET | `/analysis` | CPUの手を解析 |
| POST | `/moves/cpu` | CPUの着手 |
| POST | `/reset` | 盤面をリセット |
| PATCH | `/mode` | 対戦モードの変更 |
| PATCH | `/difficulty` | CPU難易度の変更 |

`POST /moves`も互換用の対局APIとして利用できます。最新のReact画面では、主に`/moves/player`と`/moves/cpu`を使用しています。

`GET /analysis`の`depth`は0〜5を指定できます。省略すると選択されたCPU難易度に応じた探索深さを使用します。

リクエスト・レスポンスの詳細は`/docs`を参照してください。

### APIのエラーと復旧

ゲーム状態の更新競合などではHTTP 409を返します。

React側では、409を受け取った際に`GET /state`で最新のゲーム状態を再取得し、盤面・対局設定・開始状態を同期します。

競合が発生した操作を自動で再送信することはありません。

CPU解析の同時実行数が上限に達した場合、`GET /analysis`はHTTP 429を返します。

レスポンスには`Retry-After`ヘッダーが設定されます。ただし、現在のReact画面は429に対する自動再試行を行いません。

## テスト・コード品質

### Backend：pytest

リポジトリのルートで実行します。

```powershell
python -m ruff check .
python -m ruff format --check .
python -m pytest -v
```

主に以下を検証します。

- オセロのルールと状態遷移
- CPUの探索アルゴリズム
- FastAPIのリクエスト・レスポンス
- SQLiteへの保存と復元
- セッション分離
- 同時更新の競合検出
- CPU解析トークンの検証
- セキュリティ設定と解析制限

### Frontend：Vitest

`frontend/`で実行します。

```powershell
cd frontend

npm run lint
npm run format:check
npm test
npm run build
```

VitestとReact Testing Libraryを使用し、主に次の動作を検証します。

- コンポーネントの表示
- 合法手の操作
- 対局開始とリセット
- CPU解析結果の表示
- API通信エラーの処理
- HTTP 409発生時の状態再同期
- 初回読み込み失敗からの復旧

整形を適用するときは次を実行します。

```powershell
npm run format
```

### E2Eテスト：Playwright

Playwrightを使用し、実際のChromiumブラウザでReact・FastAPI・SQLiteの連携をテストします。

実行前にPythonの仮想環境を有効化してください。

初回のみブラウザをインストールします。

```powershell
cd frontend
npx playwright install chromium
```

E2Eテストの実行：

```powershell
npm run test:e2e
```

テスト内容：

1. 対局を開始すると設定が固定され、再読み込み後も維持される
2. 石を置いた状態がSQLiteに保存され、再読み込み後も復元される
3. リセットすると盤面が初期化され、設定を再び変更できる
4. EasyのCPU対戦で着手と解析結果の表示が正常に動作する

現在のE2Eテストは3つのテストケースで構成されています。

#### E2Eテスト用のサーバー

`frontend/playwright.config.ts`で、Playwrightが次のサーバーを自動起動します。

| サーバー | ポート |
|---|---|
| FastAPI | 5011 |
| Vite | 5174 |

FastAPIはE2E専用のSQLiteファイル`data/othello-e2e.db`を使用します。

普段の開発で使用する`data/othello.db`とは分離されています。

ポート5011・5174をほかのプロセスが使用していないことを確認してください。

#### UIモード

Playwrightの専用画面でテストを操作できます。

```powershell
npm run test:e2e:ui
```

テストが失敗した場合、スクリーンショットやトレースを利用して原因を調査できます。

## CI：GitHub Actions

`.github/workflows/ci.yaml`で、コードの品質と動作を自動検証します。

主に以下の3ジョブを実行します。

| ジョブ | 実行内容 |
|---|---|
| `python-tests` | Ruff、pytest |
| `frontend-build` | Oxlint、Prettier、Vitest、TypeScriptチェック、Viteビルド |
| `e2e-tests` | PlaywrightによるChromium E2Eテスト |

`main`向けのPull Requestなどを契機に実行されます。

E2Eテストが失敗した場合は、GitHub Actionsの成果物としてPlaywrightのテスト結果を保存する設定になっています。

## データ保存とセッション管理

### SQLiteによる永続化

対局状態はSQLiteに保存されます。

主に以下の情報を管理します。

- 盤面
- 手番
- 対戦モード
- CPUの難易度
- 人間の石の色
- 対局開始済みかどうか
- 状態更新のバージョン番号

ブラウザを再読み込みした場合も、セッションが維持されていれば保存済みの対局を復元できます。

### セッション

Starletteの`SessionMiddleware`を使用して、ブラウザのセッションと対局を関連付けています。

セッションCookieの署名には`SESSION_SECRET_KEY`を使用します。

`SESSION_COOKIE_SECURE=true`の場合、セッションCookieにSecure属性が付きます。

本番環境ではHTTPSを使用し、この設定を有効にしてください。

### 同時更新の競合

SQLiteに保存する対局状態にはバージョン番号があります。

別のリクエストが先に状態を更新した場合、古い状態に基づく更新は競合として検出され、HTTP 409を返します。

Reactはこのエラーを受け取ると最新状態を再取得します。

ただし、複数タブの変更を常時リアルタイムに同期する機能はありません。

## セキュリティと負荷対策

### セッションCookie

- セッションCookieには署名を使用
- `SameSite=Lax`を設定
- HTTPS環境向けにSecure属性を設定可能
- 秘密鍵が未設定、または短すぎる場合はアプリの起動を拒否

### CPU解析トークン

CPU解析の結果は署名付きトークンで着手APIに渡します。

トークンには対局ID、盤面のハッシュ、状態バージョン、難易度、探索深さ、着手位置、CPUの石の色などが含まれます。

着手時にはこれらの情報を現在の対局状態と照合します。

トークンの有効期限は10分です。

### CPU解析の負荷制限

`ANALYSIS_MAX_CONCURRENT`によって、同時に実行できるCPU解析数を制限します。

上限に達した場合はHTTP 429を返します。

この制限はPythonプロセス単位です。複数ワーカーで起動した場合、全ワーカーを横断した上限にはなりません。

また、この仕組みは一定時間内のアクセス回数制限や、CPU解析の実行時間制限を保証しません。

公開規模に応じて、リバースプロキシでのレート制限やCPU計算のプロセス分離を検討してください。

## 開発上の注意事項

- ゲーム状態と開始済みフラグはSQLiteに保存されます。
- 初回表示時とHTTP 409発生時には、サーバーのゲーム状態を取得します。
- CPU解析の処理時間は難易度と局面によって変化します。
- CPU解析の同時実行制限はワーカー単位です。
- 学習ページのMinimaxデモは固定データを使用し、実際のCPU探索とは連動していません。
- E2Eテストでは専用ポートと専用SQLiteデータベースを使用します。
- 本番公開時はHTTPSと適切な秘密鍵を設定してください。
- `.env`や実際のSQLiteデータベースをGitにコミットしないでください。

## 今後の予定

### 探索アルゴリズムの可視化

- Minimaxの探索木を実際のCPU解析から生成
- αβ枝刈りによって省略されたノードの可視化
- 評価関数と候補手の比較表示
- 探索深さごとの計算量の比較

### ゲーム機能の拡張

- 対局履歴の保存
- 過去の対局の再生
- 対局結果の統計表示
- CPUアルゴリズムの比較

### 品質と運用の改善
# Othello AI Lab

オセロをプレイしながら、Minimax法やαβ枝刈りなどのAI探索アルゴリズムを学べるWebアプリケーションです。

React・TypeScriptによるフロントエンドと、FastAPI・Pythonによるバックエンドで構成されています。対局状態はSQLiteに保存され、CPUの着手評価や探索統計を確認できます。

## 主な機能

### オセロ対戦

- PvP（2人対戦）とPvC（CPU対戦）
- Easy / Normal / Hardの難易度選択
- CPU対戦での先攻・後攻・ランダム選択
- 合法手の表示、石の反転、パス・終局判定
- 対局状態のSQLiteへの保存と復元
- 対局開始後の設定ロック
- HTTP 409による更新競合時の状態再取得
- 通信エラーの表示と再読み込み機能

対局開始後は設定が固定され、リセットするまで変更できません。開始済み状態はSQLiteに保存されるため、ブラウザを再読み込みしても維持されます。

### CPUの思考解析

- Minimax法とαβ枝刈りによる着手選択
- 最善手と候補手ごとの評価値
- 探索深さ、探索ノード数、枝刈り回数、解析時間の表示
- 署名付き解析トークンによる解析結果の再利用
- 古い解析結果や更新競合の検出
- CPU解析の同時実行数制限

CPU解析は、PvCモードでCPUの手番のときに使用できます。

### アルゴリズム学習

- 学習記事の一覧
- Markdown形式のMinimax法解説
- インタラクティブなMinimax探索木デモ
- React Routerによるページ遷移
- ページ単位の遅延読み込み

学習ページはReactで実装しています。

開発時はViteから配信し、本番用ビルドではFastAPIがReactアプリケーションを配信します。

Minimaxデモには固定された探索木を使用しており、実際のCPU探索とは連動していません。

## 技術スタック

| 分野 | 使用技術 |
|---|---|
| Frontend | React / TypeScript / Vite |
| Routing | React Router |
| UI | shadcn/ui / Tailwind CSS v4 |
| Styling | CSS Modules / CSS Variables |
| Icons | Lucide React |
| Markdown | react-markdown / remark-gfm |
| Backend | Python 3.13 / FastAPI / Pydantic |
| AI | Minimax法 / αβ枝刈り |
| Database | SQLite |
| Backend Test | pytest |
| Frontend Test | Vitest / React Testing Library |
| E2E Test | Playwright / Chromium |
| Lint / Format | Ruff / Oxlint / Prettier |
| CI | GitHub Actions |
| Container | Docker / Docker Compose |

## アーキテクチャ

```text
Browser
  │
  ▼
React + TypeScript
  ├── 対局画面
  ├── CPU解析結果
  └── アルゴリズム学習
  │
  │ HTTP / JSON
  ▼
FastAPI
  ├── APIルーティング
  ├── ゲームサービス
  ├── ゲームルール
  └── CPU探索
       │
       ▼
     SQLite
```

フロントエンドは画面表示とユーザー操作を担当し、バックエンドはゲームルール、状態変更、CPU解析、データ保存を担当します。

ゲーム状態はバックエンドを正とし、React側ではAPIから返された状態を画面へ反映します。

### 設計原則

- UIとゲームロジックの責務を分離する
- 共通UIコンポーネントを再利用する
- TypeScriptとPydanticによって型安全性を確保する
- データの永続化をバックエンドに集約する
- 機能変更時は関連するテストを更新する
- 大規模な変更は小さなPull Requestに分割する
- アーキテクチャ変更時はドキュメントも更新する

詳細は[アーキテクチャ設計](docs/architecture.md)を参照してください。

## ディレクトリ構成

```text
othello_app/
├── .github/
│   └── workflows/
│       └── ci.yaml
│
├── backend/
│   ├── ai/
│   │   ├── analysis_token.py
│   │   ├── engine.py
│   │   ├── evaluation.py
│   │   ├── models.py
│   │   └── search.py
│   ├── app.py
│   ├── game.py
│   ├── schemas.py
│   ├── service.py
│   └── storage.py
│
├── frontend/
│   ├── e2e/
│   │   ├── game.spec.ts
│   │   └── learning.spec.ts
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   │   ├── game/
│   │   │   ├── layout/
│   │   │   ├── learning/
│   │   │   └── ui/
│   │   ├── content/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── styles/
│   │   │   ├── themes.css
│   │   │   └── tokens.css
│   │   ├── test/
│   │   ├── types/
│   │   ├── App.tsx
│   │   ├── AppRouter.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── components.json
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── playwright.config.ts
│   ├── vite.config.ts
│   └── vitest.config.ts
│
├── docs/
│   ├── architecture.md
│   └── frontend.md
│
├── tests/
├── .env.example
├── benchmark_cpu.py
├── compose.yaml
├── Dockerfile
├── pyproject.toml
├── requirements.txt
└── requirements-dev.txt
```

`frontend/dist/`はViteの本番ビルド時に生成されるため、Gitでは管理しません。

`docs/`は設計資料を管理するディレクトリです。

## 開発ドキュメント

| ドキュメント | 内容 |
|---|---|
| [アーキテクチャ設計](docs/architecture.md) | システム構成、API、CPU探索、SQLite、セッション、テスト |
| [フロントエンド設計・開発規約](docs/frontend.md) | React、コンポーネント、CSS Modules、shadcn/ui、ルーティング |
| [フロントエンドREADME](frontend/README.md) | フロントエンドの開発コマンドと概要 |

設計変更や機能追加の際は、必要に応じて関連ドキュメントを更新してください。

## ローカルセットアップ

以下はWindows PowerShellでのセットアップ例です。

### 1. 必要な環境

- Python 3.13
- Node.js 24
- npm
- Git
- Docker Desktop（Dockerを利用する場合）

### 2. リポジトリを取得

```powershell
git clone https://github.com/sososososoN/othello_app.git
cd othello_app
```

### 3. Python仮想環境を作成

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
```

### 4. 環境変数を設定

ルートディレクトリに`.env`を作成します。

```powershell
Copy-Item .env.example .env
```

署名用の秘密鍵を生成します。

```powershell
python -c "import secrets; print(secrets.token_hex(32))"
```

生成された文字列を`.env`の`SESSION_SECRET_KEY`に設定してください。

ローカル開発用の設定例：

```dotenv
SESSION_SECRET_KEY=生成したランダム文字列
OTHELLO_DB_PATH=data/othello.db
SESSION_COOKIE_SECURE=false
ANALYSIS_MAX_CONCURRENT=1
```

| 環境変数 | 説明 |
|---|---|
| `SESSION_SECRET_KEY` | セッションCookieと解析トークンの署名鍵 |
| `OTHELLO_DB_PATH` | SQLiteデータベースの保存先 |
| `SESSION_COOKIE_SECURE` | CookieのSecure属性の設定 |
| `ANALYSIS_MAX_CONCURRENT` | 1プロセスあたりのCPU解析同時実行数 |

`SESSION_SECRET_KEY`には32文字以上の値が必要です。

`.env`はGitにコミットしないでください。

### 5. フロントエンドの依存関係をインストール

```powershell
cd frontend
npm ci
cd ..
```

`npm ci`は`package-lock.json`に基づいてパッケージをインストールします。

### 6. Playwrightをセットアップ

E2Eテストを実行する場合に必要です。

```powershell
cd frontend
npx playwright install chromium
cd ..
```

## 起動方法

### 方法A：開発モード

FastAPIとViteを別々のターミナルで起動します。

**ターミナル1：FastAPI**

リポジトリのルートで実行します。

```powershell
.\.venv\Scripts\Activate.ps1
python -m uvicorn backend.app:app --reload --port 5001 --env-file .env
```

**ターミナル2：React**

```powershell
cd frontend
npm run dev
```

アクセス先：

| URL | 内容 |
|---|---|
| `http://127.0.0.1:5173/` | Reactの開発画面 |
| `http://127.0.0.1:5173/learn` | 学習記事一覧 |
| `http://127.0.0.1:5001/docs` | FastAPIのAPIドキュメント |

ViteはゲームAPIへのリクエストをFastAPIへプロキシします。

Reactの変更は開発サーバーへ反映されます。

### 方法B：FastAPIからReactを配信

本番に近い配信構成をローカルで確認する方法です。

まずReactをビルドします。

```powershell
cd frontend
npm run build
cd ..
```

次にFastAPIを起動します。

```powershell
python -m uvicorn backend.app:app --port 5001 --env-file .env
```

アクセス先：

- `http://127.0.0.1:5001/`
- `http://127.0.0.1:5001/learn`
- `http://127.0.0.1:5001/learn/minimax`

FastAPIが`frontend/dist/`内のReactアプリケーションを配信します。

Reactのソースコードを変更した場合は、再度`npm run build`してください。

ビルド成果物が存在しない場合、ReactページはHTTP 503を返します。

### 方法C：Docker Compose

Docker Desktopと`.env`を用意してください。

```powershell
docker compose up --build -d
```

アクセス先：

`http://127.0.0.1:5001/`

状態確認：

```powershell
docker compose ps
docker compose logs -f web
```

停止：

```powershell
docker compose down
```

Dockerではマルチステージビルドを使用します。

1. Node.js環境でReactをビルド
2. Python環境にビルド成果物をコピー
3. FastAPIからReactとAPIを配信

SQLiteデータはDocker Volumeに保存します。

通常のコンテナ再作成では維持されますが、`docker compose down -v`を実行するとVolumeが削除されるため注意してください。

## 画面とルーティング

React Routerでページを管理します。

| パス | 画面 |
|---|---|
| `/` | オセロ対局 |
| `/learn` | 学習記事一覧 |
| `/learn/:slug` | 学習記事詳細 |

例：

`/learn/minimax`

画面単位で`React.lazy()`を使用し、必要なページのJavaScriptを遅延読み込みします。

ヘッダーの内部遷移にはReact Routerの`Link`と`NavLink`を使用します。

これにより、ブラウザ全体の再読み込みを伴わずにページを切り替えられます。

`NavLink`は現在のページに対応するナビゲーション項目を識別します。

## API

FastAPIのSwagger UIでAPIの詳細を確認できます。

`http://127.0.0.1:5001/docs`

### 主なエンドポイント

| メソッド | パス | 機能 |
|---|---|---|
| GET | `/state` | 対局状態を取得 |
| POST | `/games/start` | 対局を開始 |
| POST | `/moves` | 互換用の着手API |
| POST | `/moves/player` | プレイヤーの着手 |
| POST | `/moves/cpu` | CPUの着手 |
| GET | `/analysis` | CPUの解析 |
| PATCH | `/mode` | 対戦モード変更 |
| PATCH | `/difficulty` | 難易度変更 |
| POST | `/reset` | 対局リセット |

現在のReact画面では、主に`/moves/player`と`/moves/cpu`を使用します。

`GET /analysis`の`depth`には0〜5を指定できます。省略時は選択中の難易度に対応する探索深さを使用します。

### APIエラー

| HTTPステータス | 意味 |
|---|---|
| 400 | 不正な操作 |
| 404 | 存在しないリソース |
| 409 | 状態競合・不正な状態遷移 |
| 422 | 入力値の検証エラー |
| 429 | CPU解析の同時実行数超過 |
| 503 | Reactのビルド成果物が存在しない場合など |

HTTP 409を受け取った場合、Reactは`GET /state`で最新の対局状態を再取得します。

競合が発生した操作の自動再送信は行いません。

## フロントエンド設計

### コンポーネント構成

主な責務を以下のディレクトリに分離します。

| ディレクトリ | 責務 |
|---|---|
| `components/game/` | 盤面・解析パネル |
| `components/layout/` | ヘッダー・共通レイアウト |
| `components/learning/` | 学習コンテンツ用UI |
| `components/ui/` | shadcn/uiを基盤とした共通部品 |
| `pages/` | ページ単位の画面 |
| `api/` | FastAPIとの通信 |
| `content/` | Markdown記事など |
| `styles/` | テーマとデザイントークン |

### UIコンポーネント

Button、Card、NativeSelectなどの共通UIにはshadcn/uiを使用します。

コンポーネントのソースコードは`src/components/ui/`で管理します。

既存のコンポーネントを無条件に再生成・上書きしないことを原則とします。

### スタイリング

以下を用途に応じて使い分けます。

- shadcn/ui：共通UI部品
- CSS Modules：コンポーネント固有の複雑なスタイル
- Tailwind CSS：簡潔なレイアウト指定
- CSS変数：色・余白などの共通デザイン値

色やテーマは主に以下のファイルで管理します。

- `src/styles/themes.css`
- `src/styles/tokens.css`

長いTailwindクラスをJSXへ直接記述することを減らし、見た目とコンポーネント構造の責務を整理します。

ただし、すべての`className`を廃止することは目的としません。

詳細は[フロントエンド設計・開発規約](docs/frontend.md)を参照してください。

## テスト・コード品質

### Backend：pytest / Ruff

リポジトリのルートで実行します。

```powershell
python -m ruff check .
python -m ruff format --check .
python -m pytest -v
```

主な検証対象：

- オセロのゲームルール
- ゲームサービスの状態遷移
- CPU探索アルゴリズム
- FastAPIの入出力
- SQLiteの永続化
- セッション分離
- 同時更新の競合処理
- CPU解析トークン
- セキュリティ設定

### Frontend：Vitest / React Testing Library

`frontend/`で実行します。

```powershell
cd frontend

npm run lint
npm run format:check
npm test
npm run build
```

主な検証対象：

- 盤面の表示
- 合法手の操作
- 対局開始とリセット
- 対局設定の入力
- CPU解析結果の表示
- APIエラーの表示
- 状態の再取得
- React Routerのナビゲーション

React Routerの`Link`や`NavLink`を使用するコンポーネントをテストする場合は、`MemoryRouter`を使用してルーターのコンテキストを提供します。

フォーマットを適用する場合：

```powershell
npm run format
```

### E2E：Playwright

PlaywrightはChromiumを使用してブラウザ上の動作を検証します。

```powershell
cd frontend
npm run test:e2e
```

主な検証対象：

- 対局開始後の設定固定
- 着手後の盤面復元
- リセット
- CPU対戦と解析結果
- 学習記事の表示
- React Routerによるページ移動
- ページ再読み込み

Playwrightはテスト実行時に専用サーバーを起動します。

| サーバー | ポート |
|---|---|
| FastAPI | 5011 |
| Vite | 5174 |

E2E専用のSQLiteデータベースには`data/othello-e2e.db`を使用します。

通常の開発用データベースとは分離されています。

PlaywrightのUIモード：

```powershell
npm run test:e2e:ui
```

失敗したテストでは、スクリーンショットやトレースを利用して原因を調査できます。

## CI：GitHub Actions

`.github/workflows/ci.yaml`で自動検証を行います。

| ジョブ | 内容 |
|---|---|
| `python-tests` | Ruff / pytest |
| `frontend-build` | Oxlint / Prettier / Vitest / TypeScript / Vite |
| `e2e-tests` | Playwright / Chromium |
| `docker-build` | Dockerイメージのビルド |

`main`向けPull Requestなどを契機にCIを実行します。

テスト失敗時はGitHub Actionsのログを確認します。

E2Eテストが失敗した場合は、Playwrightの結果をGitHub Actionsの成果物として保存します。

## セッションとデータ保存

### SQLite

対局状態はSQLiteに保存します。

主な保存情報：

- 盤面
- 手番
- 対戦モード
- CPU難易度
- 人間とCPUの石の色
- 対局開始済み状態
- 状態更新のバージョン

ブラウザのセッションが維持されていれば、再読み込み後も対局を復元できます。

### セッションCookie

Starletteの`SessionMiddleware`を使用します。

セッションCookieには署名が付与されます。

`SESSION_COOKIE_SECURE=true`を設定するとSecure属性が有効になります。

HTTPSで公開する本番環境ではこの設定を有効にしてください。

### 同時更新の競合

対局状態にバージョン番号を持たせ、更新競合を検出します。

競合時はHTTP 409を返し、React側で最新状態を再取得します。

複数タブ間のリアルタイム同期は実装していません。

## セキュリティと負荷対策

### セッション保護

- セッションCookieに署名を使用
- SameSite属性はLax
- HTTPS向けにSecure属性を設定可能
- 不正な秘密鍵設定ではアプリケーションの起動を拒否

### CPU解析トークン

解析結果を再利用する場合は、署名付きトークンを使用します。

着手時に次の情報などを照合します。

- 対局ID
- 盤面のハッシュ
- 状態バージョン
- 難易度
- 探索深さ
- 着手位置
- CPUの石の色

トークンの有効期限は10分です。

### CPU解析の同時実行制限

`ANALYSIS_MAX_CONCURRENT`によって同時解析数を制限します。

上限を超えた場合はHTTP 429を返します。

この制限はPythonプロセス単位です。

複数ワーカーを使用した場合、全体の同時解析数を一元管理するものではありません。

また、アクセス頻度制限や解析時間制限を保証するものでもありません。

公開規模に応じて、リバースプロキシでのレート制限などを検討します。

## 開発・リファクタリング方針

本プロジェクトでは、既存機能を維持しながら段階的にリファクタリングを進めます。

基本方針：

1. PRごとに目的を明確にする
2. ゲームロジックとUI変更を不要に混在させない
3. 変更内容に対応するテストを追加・更新する
4. 共通コンポーネントを再利用する
5. 型チェック・Lint・テスト・ビルドを確認する
6. DockerやCIへの影響を確認する
7. 設計変更時はREADMEとdocsを更新する
8. CI成功後にmainへマージする

### Pull Request前の確認

- [ ] 変更の目的が明確である
- [ ] 不要なファイルが残っていない
- [ ] 関連テストが成功する
- [ ] 型チェックが成功する
- [ ] Lint・フォーマット確認が成功する
- [ ] E2Eテストが成功する
- [ ] Dockerへの影響を確認した
- [ ] README・docsが実装と整合している

## 今後の改善予定

### フロントエンド

- 共通レイアウトのCSS Modules化
- 学習ページのスタイル整理
- 対局設定フォームのコンポーネント分割
- `App.tsx`の責務分離
- ゲーム状態管理のカスタムHook化
- UIコンポーネントの再利用性向上

### CPU探索と学習機能

- 実際のCPU探索木の可視化
- αβ枝刈りの可視化
- 評価関数の比較
- 探索深さによる計算量の比較

### ゲーム機能

- 対局履歴の保存
- 過去の対局の再生
- 対局結果の統計表示
- CPUアルゴリズムの比較

### 品質・運用

- Firefox・WebKitでのE2Eテスト
- 複数タブ間の状態同期
- CPU解析の実行時間制限
- プロセス間で共有可能なレート制限
- 本番デプロイ設定の整備

## ライセンス

[MIT License](LICENSE)

- Firefox・WebKitを含むブラウザテスト
- 複数タブの状態同期
- CPU解析の実行時間制限
- プロセス間で共有できるレート制限
- 本番環境向けのデプロイ設定

## ライセンス

[MIT License](LICENSE)
