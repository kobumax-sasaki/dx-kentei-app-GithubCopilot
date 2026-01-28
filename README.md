# DX検定学習アプリ

DX（デジタルトランスフォーメーション）検定の学習と試験対策用PWAアプリケーション

## 🚀 機能

- **学習モード**: ランダム5問で即時フィードバック付き学習
- **本番モード**: 120問・60分の本番試験形式
- **学習統計**: スコア履歴、カテゴリ別正答率
- **シラバス**: キーワード検索・学習状況の可視化
- **PWA対応**: iOS/Androidでインストール可能

## 🛠️ 技術スタック

- **Framework**: React 18 + Vite
- **Language**: TypeScript
- **Styling**: TailwindCSS v4
- **Icons**: @phosphor-icons/react
- **Charts**: Recharts
- **PWA**: vite-plugin-pwa
- **Routing**: React Router v6
- **Storage**: LocalStorage

## 📦 セットアップ

### 前提条件

- Node.js 18以上
- npm または yarn

### インストール

```bash
# 依存関係のインストール
npm install

# 開発サーバーの起動
npm run dev

# ビルド
npm run build

# プレビュー
npm run preview
```

## 🎨 デザインシステム

- **テーマカラー**: Deep Indigo (#4f46e5)、Violet、Slate
- **スタイル**: プレミアムグラスモーフィズム
- **アニメーション**: ページ遷移、スタガーリスト、マイクロインタラクション

## 📱 PWA機能

アプリはPWA（Progressive Web App）として動作し、以下の機能を提供します：

### インストール方法

**デスクトップ（Chrome/Edge）**
1. アプリを開く
2. アドレスバー右側の「インストール」アイコンをクリック
3. 「インストール」ボタンをクリック
4. アプリがスタンドアロンウィンドウで開きます

**Android（Chrome）**
1. アプリを開く
2. メニュー（︙）→「ホーム画面に追加」
3. アイコンがホーム画面に追加されます
4. アプリアイコンをタップして起動

**iOS（Safari）**
1. アプリを開く
2. 共有ボタン（□↑）をタップ
3. 「ホーム画面に追加」をタップ
4. 「追加」をタップ
5. ホーム画面のアイコンから起動

### PWA機能一覧

- ✅ オフラインアクセス（キャッシュ済みページ）
- ✅ ホーム画面へのインストール
- ✅ スタンドアロンモードで動作
- ✅ 自動更新（新バージョンが利用可能な時）
- ✅ LocalStorageで学習進捗を保存
- 🔄 プッシュ通知（今後実装予定）

### アイコンの更新

アプリアイコンをカスタマイズする場合：

1. **オンラインツールを使用**
   - https://realfavicongenerator.net/ にアクセス
   - `public/icon.svg` をアップロード
   - 生成されたファイルを `public/pwa-192x192.png` と `public/pwa-512x512.png` として保存

2. **デザインツールで作成**
   - 512x512pxのPNG画像を作成
   - `public/pwa-512x512.png` として保存
   - 192x192pxにリサイズして `public/pwa-192x192.png` として保存

3. **再ビルド**
   ```bash
   npm run build
   npm run preview
   ```

## 📄 ライセンス

MIT License

## 🤝 貢献

プルリクエストを歓迎します。大きな変更の場合は、まずissueを開いて変更内容を議論してください。
