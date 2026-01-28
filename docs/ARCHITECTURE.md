# アーキテクチャ設計書

DX検定学習アプリのシステム構成、技術スタック、データフローについて説明します。

## 📋 目次

- [システム概要](#システム概要)
- [技術スタック](#技術スタック)
- [アーキテクチャ概要](#アーキテクチャ概要)
- [ページ構成](#ページ構成)
- [データフロー](#データフロー)
- [状態管理](#状態管理)
- [PWA機能](#pwa機能)

---

## システム概要

### アプリケーションタイプ
**SPA (Single Page Application) + PWA**

- フロントエンドのみで完結（バックエンド不要）
- クライアントサイドレンダリング
- LocalStorageでデータ永続化
- Service Workerでオフライン対応

### 主な特徴

```
┌─────────────────────────────────────┐
│     DX検定学習アプリ (PWA)          │
├─────────────────────────────────────┤
│  ✓ モバイルファースト設計           │
│  ✓ オフライン動作                   │
│  ✓ ホーム画面にインストール可能     │
│  ✓ 学習進捗の自動保存               │
│  ✓ レスポンシブデザイン             │
└─────────────────────────────────────┘
```

---

## 技術スタック

### フレームワーク・ライブラリ

```
┌───────────────────────────────────────┐
│  フロントエンド                       │
├───────────────────────────────────────┤
│  React 18              UIライブラリ   │
│  TypeScript            型安全性       │
│  Vite                  ビルドツール   │
│  React Router v6       ルーティング   │
└───────────────────────────────────────┘

┌───────────────────────────────────────┐
│  スタイリング                         │
├───────────────────────────────────────┤
│  TailwindCSS v4       CSSフレーム     │
│  Vanilla CSS          カスタムCSS     │
│  @phosphor-icons      アイコン        │
└───────────────────────────────────────┘

┌───────────────────────────────────────┐
│  その他                               │
├───────────────────────────────────────┤
│  Recharts             グラフ描画      │
│  vite-plugin-pwa      PWA対応         │
│  LocalStorage         データ保存      │
└───────────────────────────────────────┘
```

### 開発環境

- **Node.js**: v18+
- **npm**: v9+
- **TypeScript**: v5.5+
- **ES Modules**: ESM形式

---

## アーキテクチャ概要

### レイヤー構成

```
┌─────────────────────────────────────────────┐
│              UI Layer (Pages)               │
│  Home / Quiz / Result / Syllabus            │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│         Business Logic (Hooks)              │
│  useQuiz / useStorage / useQuizSession      │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│         Data Layer (JSON + LocalStorage)    │
│  questions.json / syllabus.json / LS API    │
└─────────────────────────────────────────────┘
```

### コンポーネント構成

```
App.tsx (Router)
  │
  ├─ Home.tsx (/)
  │   └─ 学習モード/本番モード選択
  │   └─ 統計表示
  │   └─ 再開ボタン
  │
  ├─ Quiz.tsx (/quiz/:mode)
  │   └─ 問題表示
  │   └─ タイマー
  │   └─ 進捗バー
  │   └─ 問題一覧マップ
  │
  ├─ Result.tsx (/result)
  │   └─ スコア表示
  │   └─ カテゴリ別分析
  │   └─ 問題レビュー
  │
  └─ Syllabus.tsx (/syllabus)
      └─ キーワード検索
      └─ キーワード詳細
      └─ カスタム編集
```

---

## ページ構成

### 1. Home（ホーム画面）

**パス**: `/`

**役割**:
- アプリのエントリーポイント
- 学習モード/本番モード選択
- 学習統計の表示
- 中断した試験の再開

**データ取得**:
```typescript
const [currentQuiz] = useQuizSession();      // 現在の試験状態
const [stats] = useUserStats();              // ユーザー統計
```

**主要機能**:
- モード選択（Practice / Exam）
- 統計KPI表示（前回スコア、受験回数等）
- 再開ボタン（進行中の試験がある場合）

---

### 2. Quiz（クイズ画面）

**パス**: `/quiz/:mode`（mode = `practice` | `exam` | `resume`）

**役割**:
- 問題の表示と回答
- タイマー管理（本番モードのみ）
- 進捗管理
- 即時フィードバック（学習モードのみ）

**データフロー**:
```typescript
useQuiz(mode, savedState)
  ↓
{
  state: QuizState,           // 現在の状態
  timeRemaining: number,      // 残り時間
  answerQuestion: (idx) => void,
  nextQuestion: () => void,
  calculateResult: () => QuizResult
}
```

**主要機能**:
- 問題の表示（1問ずつ）
- 選択肢の選択
- タイマーカウントダウン（本番モード）
- 問題一覧マップ
- 中断・再開機能

**状態の自動保存**:
```typescript
useEffect(() => {
  if (!state.isCompleted) {
    setCurrentQuiz(state);  // LocalStorageに保存
  }
}, [state]);
```

---

### 3. Result（結果画面）

**パス**: `/result`

**役割**:
- 試験結果の表示
- スコア分析
- 問題の復習

**データ受け渡し**:
```typescript
// Quiz画面から
navigate('/result', { state: { result } });

// Result画面で
const result = location.state?.result as QuizResult;
```

**主要機能**:
- 合格/不合格判定（600点以上で合格）
- スコア表示（1000点満点）
- カテゴリ別正答率（テクノロジー/ビジネス）
- 全問題の詳細レビュー
- 問題詳細モーダル

---

### 4. Syllabus（シラバス画面）

**パス**: `/syllabus`

**役割**:
- キーワードの学習
- カスタム解説の編集

**データ取得**:
```typescript
const [customDescriptions, setCustomDescriptions] = 
  useSyllabusCustomization();
```

**主要機能**:
- キーワード検索・フィルタ
- キーワード詳細表示（4つの観点）
- カスタム解説の編集・保存
- カテゴリ階層表示

---

## データフロー

### 試験フロー

```
┌─────────┐
│  Home   │ モード選択
└────┬────┘
     │
     ↓
┌─────────┐
│  Quiz   │ 問題に回答
│         │ ← 状態をLocalStorageに自動保存
└────┬────┘
     │
     ↓ 終了
┌─────────┐
│ Result  │ 結果を計算・表示
│         │ → 統計を更新
└─────────┘   → 履歴に保存
```

### データの永続化フロー

```
┌──────────────────┐
│  React Component │
└────────┬─────────┘
         │
         ↓ useStorage Hook
┌──────────────────┐
│  Custom Hook     │
│  ・useQuizSession │
│  ・useUserStats   │
│  ・useHistory     │
└────────┬─────────┘
         │
         ↓
┌──────────────────┐
│  LocalStorage    │
│  Key-Value Store │
└──────────────────┘
```

### LocalStorageのキー構造

```
dx-cert-app-current-quiz     → 現在の試験状態
dx-cert-app-user-stats       → ユーザー統計
dx-cert-app-quiz-history     → 試験履歴の配列
dx-cert-app-syllabus-custom  → カスタム解説
```

---

## 状態管理

### 状態管理の方針

**グローバル状態管理ライブラリは不使用**
- LocalStorageとReact Hooksで十分
- シンプルさを重視
- 学習コストの削減

### カスタムフックによる状態管理

#### 1. useStorage（汎用ストレージフック）

```typescript
function useStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    // LocalStorageから読み込み
    const item = localStorage.getItem(`dx-cert-app-${key}`);
    return item ? JSON.parse(item) : initialValue;
  });

  const setValue = (value: T) => {
    setStoredValue(value);
    localStorage.setItem(key, JSON.stringify(value));
  };

  return [storedValue, setValue, removeValue];
}
```

#### 2. useQuiz（クイズロジック）

```typescript
function useQuiz(mode, savedState?) {
  const [state, setState] = useState<QuizState>(() => {
    // 初期化ロジック
  });
  
  const [timeRemaining, setTimeRemaining] = useState<number>();
  
  // タイマー管理
  useEffect(() => {
    if (mode === 'exam') {
      // カウントダウン処理
    }
  }, []);
  
  return {
    state,
    timeRemaining,
    answerQuestion,
    nextQuestion,
    calculateResult,
  };
}
```

### 状態の種類

| 状態 | スコープ | 永続化 | 管理方法 |
|-----|---------|--------|---------|
| クイズ状態 | Quiz画面 | ✅ LS | useQuizSession |
| ユーザー統計 | アプリ全体 | ✅ LS | useUserStats |
| 試験履歴 | アプリ全体 | ✅ LS | useQuizHistory |
| カスタム解説 | Syllabus | ✅ LS | useSyllabusCustomization |
| 画面内状態 | 各画面 | ❌ | useState |

---

## PWA機能

### Service Worker

**設定ファイル**: `vite.config.ts`

```typescript
VitePWA({
  registerType: 'autoUpdate',
  manifest: {
    name: 'DX検定学習アプリ',
    short_name: 'DX検定',
    theme_color: '#4f46e5',
    display: 'standalone',
    // ...
  }
})
```

### マニフェスト

**生成されるファイル**: `dist/manifest.webmanifest`

```json
{
  "name": "DX検定学習アプリ",
  "short_name": "DX検定",
  "description": "DX検定試験の学習と練習用PWAアプリ",
  "theme_color": "#4f46e5",
  "background_color": "#0f172a",
  "display": "standalone",
  "icons": [...]
}
```

### キャッシュ戦略

- **HTML/JS/CSS**: Cache First（高速起動）
- **画像**: Cache First
- **データ（JSON）**: Network First（最新データ優先）

### オフライン対応

```
オンライン時:
  ユーザー → Service Worker → ネットワーク
                    ↓
                 キャッシュ保存

オフライン時:
  ユーザー → Service Worker → キャッシュ
```

---

## ルーティング

### ルート定義

```typescript
// App.tsx
<Router>
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/quiz/:mode" element={<Quiz />} />
    <Route path="/result" element={<Result />} />
    <Route path="/syllabus" element={<Syllabus />} />
  </Routes>
</Router>
```

### パラメータ

| ルート | パラメータ | 説明 |
|-------|-----------|------|
| `/quiz/practice` | mode=practice | 学習モード（5問） |
| `/quiz/exam` | mode=exam | 本番モード（30問） |
| `/quiz/resume` | mode=resume | 再開モード |

### 画面遷移

```
     ┌─────────┐
     │  Home   │
     └────┬────┘
          │
     ┌────┴────┬────────────┐
     │         │            │
     ↓         ↓            ↓
┌─────────┐ ┌─────────┐ ┌─────────┐
│Practice │ │  Exam   │ │Syllabus │
└────┬────┘ └────┬────┘ └─────────┘
     │           │
     └─────┬─────┘
           ↓
     ┌─────────┐
     │ Result  │
     └─────────┘
```

---

## パフォーマンス最適化

### コード分割

Viteが自動的に実施:
- ページごとにチャンク分割
- 遅延ロード（Lazy Loading）

### 画像最適化

- SVGアイコンを使用（@phosphor-icons）
- 軽量な画像フォーマット

### バンドルサイズ

```
現在のバンドルサイズ（概算）:
- JS: ~200KB (gzip後)
- CSS: ~50KB (gzip後)
- 合計: ~250KB
```

---

## セキュリティ

### XSS対策

- Reactのデフォルトエスケープ機能
- `dangerouslySetInnerHTML` は不使用

### データ保護

- LocalStorageのみ使用（サーバー送信なし）
- 個人情報は保存しない

### HTTPS

- 本番環境では必須（PWA要件）
- 開発環境はlocalhostで動作

---

## スケーラビリティ

### 現在の制限

- 問題数: 30問（拡張可能）
- クライアントサイドのみ
- 複数デバイス間の同期なし

### 将来の拡張可能性

1. **バックエンド統合**
   - 問題のサーバー管理
   - ユーザー認証
   - クラウド同期

2. **機能追加**
   - 問題のお気に入り機能
   - 弱点分析AI
   - ソーシャル機能

3. **データ分析**
   - 学習データの可視化
   - レコメンデーション機能

---

## デプロイアーキテクチャ

### 推奨ホスティング

```
┌──────────────────────────────────┐
│  Vercel / Netlify                │
│  ・自動ビルド・デプロイ          │
│  ・CDN配信                       │
│  ・HTTPS自動設定                 │
│  ・プレビューデプロイ            │
└──────────────────────────────────┘
```

### ビルドプロセス

```bash
1. npm run build
   ↓
2. TypeScript → JavaScript
   ↓
3. Vite bundling
   ↓
4. TailwindCSS purge
   ↓
5. Service Worker生成
   ↓
6. dist/ に出力
```

---

**最終更新**: 2026年1月28日
