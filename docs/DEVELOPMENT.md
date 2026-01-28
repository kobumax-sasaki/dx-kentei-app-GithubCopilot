# 開発者向けガイド

DX検定学習アプリの開発環境セットアップと開発手順について説明します。

## 📋 目次

- [プロジェクト概要](#プロジェクト概要)
- [必要な環境](#必要な環境)
- [セットアップ手順](#セットアップ手順)
- [フォルダ構造](#フォルダ構造)
- [開発コマンド](#開発コマンド)
- [開発の流れ](#開発の流れ)

---

## プロジェクト概要

### 目的
DX（デジタルトランスフォーメーション）検定の学習と試験対策を支援するPWA（Progressive Web App）

### 主な機能
- **学習モード**: 5問ランダム出題、即時フィードバック
- **本番モード**: 30問出題、60分タイマー
- **結果分析**: スコア表示、カテゴリ別正答率
- **シラバス学習**: キーワード検索、カスタム解説編集
- **進捗管理**: LocalStorageで学習履歴を保存
- **PWA対応**: オフライン動作、ホーム画面追加

---

## 必要な環境

### ソフトウェア
- **Node.js**: v18以上（推奨: v20）
- **npm**: v9以上（Node.jsに同梱）
- **Git**: バージョン管理用
- **VS Code**: 推奨エディタ（他のエディタでも可）

### VS Code 推奨拡張機能
- ESLint
- Prettier
- TypeScript Vue Plugin (Volar)
- Tailwind CSS IntelliSense

### ブラウザ
- Chrome/Edge: 開発ツール使用
- Firefox: クロスブラウザテスト用
- Safari: iOS動作確認用（macOSの場合）

---

## セットアップ手順

### 1. リポジトリのクローン

```bash
# GitHubからクローン（リポジトリがある場合）
git clone https://github.com/your-org/dx-certification-app.git
cd dx-certification-app

# または、フォルダを直接開く
cd c:\Users\masar\code
```

### 2. 依存関係のインストール

```bash
npm install
```

**インストールされるパッケージ:**
- React 18
- React Router v6
- TailwindCSS v4
- @phosphor-icons/react
- Recharts
- vite-plugin-pwa

### 3. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで http://localhost:5173 にアクセス

### 4. 動作確認

以下を確認してください：
- ✅ ホーム画面が表示される
- ✅ 学習モードで問題が表示される
- ✅ 本番モードで問題が表示される
- ✅ シラバスページが表示される

---

## フォルダ構造

```
c:\Users\masar\code\
│
├── public/                 # 静的ファイル（アイコン等）
│   └── vite.svg
│
├── src/                    # ソースコード
│   ├── data/              # データファイル
│   │   ├── questions.json # 試験問題（30問）
│   │   └── syllabus.json  # シラバスキーワード
│   │
│   ├── hooks/             # カスタムフック
│   │   ├── useQuiz.ts     # クイズロジック
│   │   └── useStorage.ts  # LocalStorage管理
│   │
│   ├── pages/             # ページコンポーネント
│   │   ├── Home.tsx       # ホーム画面（ダッシュボード）
│   │   ├── Quiz.tsx       # クイズ画面
│   │   ├── Result.tsx     # 結果画面
│   │   └── Syllabus.tsx   # シラバス画面
│   │
│   ├── types/             # TypeScript型定義
│   │   └── index.ts       # 共通型定義
│   │
│   ├── App.tsx            # ルーティング設定
│   ├── main.tsx           # エントリーポイント
│   └── index.css          # グローバルスタイル
│
├── docs/                   # ドキュメント（このフォルダ）
│   ├── DEVELOPMENT.md     # 開発者向けガイド
│   ├── ADD_QUESTIONS.md   # 問題追加ガイド
│   └── ...
│
├── scripts/               # 補助スクリプト
│   └── parse-syllabus.js  # CSV変換スクリプト
│
├── index.html             # HTMLテンプレート
├── package.json           # 依存関係とスクリプト
├── tsconfig.json          # TypeScript設定
├── tailwind.config.ts     # TailwindCSS設定
├── vite.config.ts         # Vite設定（PWA含む）
└── README.md              # プロジェクト概要
```

---

## 開発コマンド

### 基本コマンド

```bash
# 開発サーバー起動（ホットリロード有効）
npm run dev

# 本番ビルド
npm run build

# ビルドしたアプリをプレビュー
npm run preview
```

### ビルド出力

```bash
npm run build
```

- 出力先: `dist/` フォルダ
- 最適化された静的ファイルが生成される
- Service Workerが自動生成される（PWA用）

### ポートの変更

デフォルトは5173ですが、変更する場合：

```bash
npm run dev -- --port 3000
```

---

## 開発の流れ

### 1. 新機能の開発

#### ブランチを切る（Gitを使用している場合）

```bash
git checkout -b feature/新機能名
```

#### コードを編集

VS Codeで該当ファイルを開いて編集

#### 動作確認

```bash
npm run dev
```

ブラウザで動作を確認

### 2. 問題・シラバスの追加

詳細は [`ADD_QUESTIONS.md`](./ADD_QUESTIONS.md) を参照

**クイックステップ:**
1. `src/data/questions.json` を開く
2. 既存の形式に従って問題を追加
3. `id` は連番で設定
4. 保存すると自動的に反映される

### 3. スタイルの変更

#### TailwindCSSのカスタマイズ

`tailwind.config.ts` でカラー、フォント等を設定

```typescript
export default {
  theme: {
    extend: {
      colors: {
        primary: '#4f46e5', // 変更可能
      },
    },
  },
}
```

#### カスタムCSSの追加

`src/index.css` にグローバルスタイルを追加

### 4. コミット（Gitを使用している場合）

```bash
git add .
git commit -m "feat: 新機能の説明"
git push origin feature/新機能名
```

---

## よくある作業

### LocalStorageのクリア

開発中にデータをリセットしたい場合：

1. ブラウザの開発者ツールを開く（F12）
2. Application タブ → Local Storage
3. `dx-cert-app-*` のキーを全て削除

または、コンソールで：

```javascript
localStorage.clear();
location.reload();
```

### PWAのテスト

1. 本番ビルドを作成: `npm run build`
2. プレビュー: `npm run preview`
3. Chrome DevTools → Application → Service Workers で確認
4. "Add to Home screen" をテスト

### エラーのデバッグ

#### コンパイルエラー

```bash
# TypeScriptのエラーチェック
npx tsc --noEmit
```

#### ランタイムエラー

- ブラウザの開発者ツール（F12）→ Console タブ
- エラーメッセージとスタックトレースを確認

---

## トラブルシューティング

詳細は [`TROUBLESHOOTING.md`](./TROUBLESHOOTING.md) を参照

### よくある問題

#### `npm install` が失敗する

```bash
# キャッシュをクリア
npm cache clean --force

# node_modules と package-lock.json を削除
rm -rf node_modules package-lock.json

# 再インストール
npm install
```

#### ホットリロードが動作しない

- ファイルを保存しているか確認
- VS Codeの自動保存を有効化: File → Auto Save

#### スタイルが反映されない

- TailwindCSSのクラス名が正しいか確認
- ブラウザのキャッシュをクリア（Ctrl+Shift+R）

---

## デプロイ

### Vercel（推奨）

```bash
# Vercel CLIをインストール
npm install -g vercel

# デプロイ
vercel
```

### Netlify

1. `npm run build` でビルド
2. `dist/` フォルダをNetlifyにドラッグ&ドロップ

### GitHub Pages

```bash
# ビルド
npm run build

# distフォルダをgh-pagesブランチにプッシュ
```

---

## 参考リンク

- [React公式ドキュメント](https://react.dev/)
- [Vite公式ドキュメント](https://vitejs.dev/)
- [TailwindCSS公式ドキュメント](https://tailwindcss.com/)
- [TypeScript公式ドキュメント](https://www.typescriptlang.org/)
- [PWA公式ガイド](https://web.dev/progressive-web-apps/)

---

## サポート

質問や問題がある場合：
1. [`TROUBLESHOOTING.md`](./TROUBLESHOOTING.md) を確認
2. チームのSlack/Teamsチャンネルで質問
3. GitHubでIssueを作成（リポジトリがある場合）

---

**最終更新**: 2026年1月28日
