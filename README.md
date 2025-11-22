# Laravel + Inertia.js + React + MUI ToDo アプリ

Docker環境でLaravel 11 + Inertia.js + React + MUIを使用したシンプルなToDoアプリケーションです。

## 技術スタック

- **Backend**: Laravel 11
- **Frontend**: Inertia.js + React 18
- **UI Library**: Material-UI (MUI)
- **Build Tool**: Vite
- **Database**: PostgreSQL 15
- **Container**: Docker + docker-compose
- **Route Helper**: Ziggy (Laravel routes in JavaScript)

## プロジェクト構成

```
.
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Controller.php
│   │   │   ├── HealthController.php
│   │   │   └── TodoController.php
│   │   └── Middleware/
│   │       └── HandleInertiaRequests.php
│   └── Models/
│       └── Todo.php
├── database/
│   └── migrations/
│       └── 2024_01_01_000000_create_todos_table.php
├── docker/
│   ├── nginx/
│   │   └── default.conf
│   └── php/
│       └── local.ini
├── resources/
│   ├── css/
│   │   └── app.css
│   ├── js/
│   │   ├── Pages/
│   │   │   └── Todos/
│   │   │       └── Index.jsx
│   │   ├── app.jsx
│   │   └── bootstrap.js
│   └── views/
│       └── app.blade.php
├── routes/
│   └── web.php
├── docker-compose.yml
├── Dockerfile
└── vite.config.js
```

## セットアップ手順

### 1. リポジトリのクローンと初期設定

```bash
# .envファイルの作成
cp .env.example .env
```

### 2. Dockerコンテナの起動

```bash
# コンテナのビルドと起動
docker compose up -d --build

# コンテナが正常に起動していることを確認
docker compose ps
```

**注意**: 
- ポート5432が既に使用されている場合、PostgreSQLコンテナはポート54320で起動します
- 初回ビルドには5-10分程度かかる場合があります（Node.js、Composer依存関係のダウンロード）

### 3. Laravel初期設定

```bash
# appコンテナ内で必要なディレクトリを作成
docker compose exec app bash -c "mkdir -p bootstrap/cache storage/framework/{sessions,views,cache/data} storage/logs"

# 権限設定
docker compose exec app chmod -R 777 storage bootstrap/cache

# Composerパッケージのインストール
docker compose exec app composer install

# アプリケーションキーの生成
docker compose exec app php artisan key:generate

# データベースマイグレーション
docker compose exec app php artisan migrate
```

### 4. フロントエンド設定

```bash
# Node.jsパッケージのインストール
docker compose exec app npm install

# 本番用ビルド（1回のみ）
docker compose exec app npm run build
```

### 5. 開発時のVite起動（オプション）

別のターミナルで実行:

```bash
# Vite開発サーバーを起動（ホットリロード有効）
docker compose exec app npm run dev
```

### 5. アプリケーションへのアクセス

ブラウザで以下のURLにアクセス:

- **アプリケーション**: http://localhost:8080
- **ヘルスチェック**: http://localhost:8080/health

## 開発時のコマンド

### Docker関連

```bash
# コンテナの起動
docker compose up -d

# コンテナの停止
docker compose down

# ログの確認
docker compose logs -f

# appコンテナに入る
docker compose exec app bash

# データベースコンテナに入る
docker compose exec db psql -U laravel -d laravel
```

### Laravel関連（appコンテナ内で実行）

```bash
# マイグレーション
php artisan migrate

# マイグレーションのロールバック
php artisan migrate:rollback

# キャッシュクリア
php artisan cache:clear
php artisan config:clear
php artisan route:clear

# Tinkerの起動
php artisan tinker
```

### フロントエンド関連（appコンテナ内で実行）

```bash
# 開発サーバー起動
npm run dev

# 本番ビルド
npm run build
```

## 機能一覧

### ToDoアプリ機能

- ✅ ToDoの作成
- ✅ ToDoの一覧表示
- ✅ ToDoの完了/未完了切り替え
- ✅ ToDoの削除
- ✅ バリデーション（タイトル必須、最大255文字）
- ✅ リアルタイム更新（Inertia.js）
- ✅ レスポンシブデザイン（MUI）

### API エンドポイント

| メソッド | エンドポイント | 説明 |
|---------|---------------|------|
| GET | `/health` | ヘルスチェック |
| GET | `/todos` | ToDo一覧表示 |
| POST | `/todos` | ToDo作成 |
| PUT | `/todos/{id}` | ToDo更新 |
| DELETE | `/todos/{id}` | ToDo削除 |

## データベース構造

### todos テーブル

| カラム | 型 | 説明 |
|--------|-----|------|
| id | bigint | 主キー（自動採番） |
| title | varchar(255) | ToDoタイトル（必須） |
| completed | boolean | 完了フラグ（デフォルト: false） |
| created_at | timestamp | 作成日時（自動） |
| updated_at | timestamp | 更新日時（自動） |

### データベース接続情報

- **ホスト**: `localhost`（ホストから）/ `db`（コンテナ間）
- **ポート**: `54320`（ホストから）/ `5432`（コンテナ内）
- **データベース名**: `laravel`
- **ユーザー名**: `laravel`
- **パスワード**: `laravel`

### データベースへのアクセス方法

```bash
# psqlコマンドでアクセス
docker compose exec db psql -U laravel -d laravel

# SQLを実行
docker compose exec db psql -U laravel -d laravel -c "SELECT * FROM todos;"

# テーブル一覧を表示
docker compose exec db psql -U laravel -d laravel -c "\dt"
```

GUI クライアント（TablePlus、DBeaver等）からの接続:
- Host: `localhost`
- Port: `54320`
- Database: `laravel`
- User: `laravel`
- Password: `laravel`

## トラブルシューティング

### 「Class "App\Http\Controllers\Controller" not found」エラー

基底Controllerクラスが作成されています。キャッシュをクリアしてください:

```bash
docker compose exec app php artisan config:clear
docker compose exec app php artisan route:clear
```

### 「route is not defined」または「route()」が動作しない

現在のプロジェクトでは直接URLパスを使用しています（例: `/todos`）。
Ziggyパッケージはインストール済みですが、JavaScriptでは使用していません。

### 追加ボタンを押してもToDoが追加されない

1. ブラウザの開発者ツール（F12）でコンソールエラーを確認
2. CSRFトークンが設定されているか確認
3. キャッシュをクリア:
```bash
docker compose exec app php artisan config:clear
docker compose exec app npm run build
```

### パーミッションエラーが発生する場合

```bash
docker compose exec app chmod -R 777 storage bootstrap/cache
```

### データベース接続エラーが発生する場合

1. `.env`ファイルのDB設定を確認
2. dbコンテナが起動していることを確認: `docker compose ps`
3. コンテナを再起動: `docker compose restart`

**注意**: PostgreSQLのポートが競合する場合は、`docker-compose.yml`の`db`サービスのポートを変更してください（例: `54320:5432`）

### Viteが動作しない場合

1. アセットを再ビルド:
```bash
docker compose exec app npm run build
```

2. `node_modules`を削除して再インストール:
```bash
docker compose exec app bash
rm -rf node_modules package-lock.json
npm install
npm run build
exit
```

### Docker関連のエラー

**ポート競合エラー（port is already allocated）**:
- `docker-compose.yml`の該当ポートを変更してください
- 現在の設定: web(8080), db(54320)

**コンテナが起動しない場合**:
```bash
# コンテナとボリュームをすべて削除して再構築
docker compose down -v
docker compose up -d --build
```

## 開発のヒント

### ホットリロード開発

開発時はVite開発サーバーを起動するとホットリロードが有効になります:

```bash
# 別ターミナルで実行
docker compose exec app npm run dev
```

その後、`vite.config.js`で設定されたHMR（Hot Module Replacement）が動作します。

### デバッグ

Laravelログの確認:
```bash
docker compose exec app tail -f storage/logs/laravel.log
```

アプリケーションログの確認:
```bash
docker compose logs -f app
```

### テストデータの作成

```bash
docker compose exec app php artisan tinker

# Tinkerで実行
>>> App\Models\Todo::create(['title' => 'テストToDo1', 'completed' => false]);
>>> App\Models\Todo::create(['title' => 'テストToDo2', 'completed' => true]);
>>> App\Models\Todo::all();
```

## プロジェクトの特徴

- **SPA体験**: Inertia.jsによりページ遷移なしでスムーズなUI更新
- **型安全**: React + JSXによる開発
- **美しいUI**: Material-UI (MUI)コンポーネント使用
- **完全なDocker化**: 開発環境の統一、簡単なセットアップ
- **本番対応**: Viteによる最適化されたビルド
- **PostgreSQL**: 本格的なRDBMS使用

## ライセンス

MIT License

## 作者

Senior Full Stack Engineer
