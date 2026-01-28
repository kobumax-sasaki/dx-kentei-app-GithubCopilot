# コーディング規約

チーム開発における TypeScript/React のコーディングスタイルガイドです。

## 📋 目次

- [基本方針](#基本方針)
- [命名規則](#命名規則)
- [TypeScript](#typescript)
- [React コンポーネント](#react-コンポーネント)
- [Hooks](#hooks)
- [スタイリング](#スタイリング)
- [コメント](#コメント)
- [ファイル構成](#ファイル構成)
- [Git コミット](#git-コミット)

---

## 基本方針

### 読みやすさを最優先

```typescript
// ❌ 悪い例：短いが意味不明
const h = (d: any) => d.map(x => x.v);

// ✅ 良い例：冗長だが明確
const extractValues = (dataList: DataItem[]) => {
  return dataList.map(item => item.value);
};
```

### 一貫性を保つ

- 既存のコードスタイルに従う
- 新しいパターンを導入する場合はチームで相談

### TypeScript の型安全性を活用

- `any` は極力使わない
- 型推論を活用しつつ、複雑な型は明示する

---

## 命名規則

### 変数・関数

**キャメルケース（camelCase）**

```typescript
// ✅ 良い例
const userName = 'John';
const isLoggedIn = true;
const totalScore = 100;

function calculateScore() { }
function handleClick() { }
function getUserData() { }

// ❌ 悪い例
const UserName = 'John';  // パスカルケースは型・コンポーネント用
const is_logged_in = true;  // スネークケースは使わない
const score = 100;  // 具体性が足りない
```

### 型・インターフェース・コンポーネント

**パスカルケース（PascalCase）**

```typescript
// ✅ 良い例
interface UserProfile { }
type QuizResult = { };
class DataManager { }
function HomePage() { }

// ❌ 悪い例
interface userProfile { }  // キャメルケースは変数用
type quiz_result = { };  // スネークケースは使わない
```

### 定数

**アッパーケース（UPPER_CASE）**

```typescript
// ✅ 良い例
const API_BASE_URL = 'https://api.example.com';
const MAX_RETRY_COUNT = 3;
const DEFAULT_TIMEOUT = 5000;

// ❌ 悪い例
const apiBaseUrl = 'https://api.example.com';  // 定数なら大文字
const maxRetryCount = 3;
```

### Boolean 変数

**is/has/should で始める**

```typescript
// ✅ 良い例
const isVisible = true;
const hasError = false;
const shouldUpdate = true;
const canSubmit = false;

// ❌ 悪い例
const visible = true;  // 型が不明確
const error = false;
const update = true;
```

### イベントハンドラ

**handle で始める**

```typescript
// ✅ 良い例
const handleClick = () => { };
const handleSubmit = () => { };
const handleInputChange = () => { };

// ❌ 悪い例
const onClick = () => { };  // Props では onClick、関数名では handleClick
const submit = () => { };
const change = () => { };
```

### 配列・リスト

**複数形にする**

```typescript
// ✅ 良い例
const users = ['Alice', 'Bob'];
const questions = [{ id: 1 }, { id: 2 }];
const items = [];

// ❌ 悪い例
const user = ['Alice', 'Bob'];  // 単数形は単一要素用
const questionList = [];  // List は冗長
const itemArray = [];  // Array も冗長
```

---

## TypeScript

### 型定義

**インターフェース vs 型エイリアス**

```typescript
// ✅ オブジェクトの形状 → interface
interface User {
  id: number;
  name: string;
  email: string;
}

// ✅ ユニオン・交差型 → type
type Status = 'pending' | 'success' | 'error';
type Result = SuccessResult | ErrorResult;

// ✅ 関数の型 → type
type EventHandler = (event: MouseEvent) => void;
```

**明示的な型アノテーション**

```typescript
// ✅ 引数と戻り値には型を明示
function calculateScore(
  correctAnswers: number,
  totalQuestions: number
): number {
  return Math.round((correctAnswers / totalQuestions) * 1000);
}

// ✅ 複雑な変数には型を明示
const result: QuizResult = {
  score: 800,
  totalQuestions: 30,
  correctAnswers: 24,
  // ...
};

// ✅ 単純な変数は型推論に任せる
const name = 'John';  // string と推論される
const count = 10;  // number と推論される
```

**any を避ける**

```typescript
// ❌ 悪い例
function processData(data: any) {
  return data.value;  // 型安全でない
}

// ✅ 良い例
function processData(data: { value: string }) {
  return data.value;
}

// ✅ ジェネリクスを使う
function processData<T extends { value: string }>(data: T) {
  return data.value;
}

// ✅ どうしても型が不明な場合は unknown
function processData(data: unknown) {
  if (typeof data === 'object' && data !== null && 'value' in data) {
    return (data as { value: string }).value;
  }
  throw new Error('Invalid data');
}
```

**Non-null アサーション（!）は慎重に**

```typescript
// ❌ 悪い例
const user = users.find(u => u.id === 1)!;  // undefined の可能性

// ✅ 良い例
const user = users.find(u => u.id === 1);
if (user) {
  // user を使用
}

// または
const user = users.find(u => u.id === 1) ?? defaultUser;
```

---

## React コンポーネント

### 関数コンポーネント

**アロー関数 vs 関数宣言**

このプロジェクトでは**関数宣言**を推奨

```typescript
// ✅ 推奨
export default function Home() {
  return <div>Home</div>;
}

// ✅ OK（export default の場合）
function Home() {
  return <div>Home</div>;
}

export default Home;

// ❌ 避ける（アロー関数）
const Home = () => {
  return <div>Home</div>;
};

export default Home;
```

**理由**:
- 関数名がスタックトレースに表示される
- ホイスティングで柔軟性が上がる

### Props の型定義

**インターフェースを使う**

```typescript
// ✅ 良い例
interface ButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
}

function Button({ label, onClick, disabled = false, variant = 'primary' }: ButtonProps) {
  return (
    <button onClick={onClick} disabled={disabled} className={variant}>
      {label}
    </button>
  );
}
```

**children の型**

```typescript
import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  title?: string;
}

function Card({ children, title }: CardProps) {
  return (
    <div className="card">
      {title && <h2>{title}</h2>}
      {children}
    </div>
  );
}
```

### 条件付きレンダリング

```typescript
// ✅ 良い例：シンプルな条件
{isLoading && <Spinner />}
{error && <ErrorMessage error={error} />}

// ✅ 良い例：二択
{isLoggedIn ? <Dashboard /> : <Login />}

// ✅ 良い例：複雑な条件は関数化
function renderContent() {
  if (isLoading) return <Spinner />;
  if (error) return <ErrorMessage error={error} />;
  if (data.length === 0) return <EmptyState />;
  return <DataList data={data} />;
}

return <div>{renderContent()}</div>;
```

### リストのレンダリング

```typescript
// ✅ 良い例
{questions.map((question) => (
  <QuestionCard
    key={question.id}  // ユニークな key
    question={question}
  />
))}

// ❌ 悪い例
{questions.map((question, index) => (
  <QuestionCard
    key={index}  // インデックスは避ける
    question={question}
  />
))}
```

---

## Hooks

### useState

```typescript
// ✅ 良い例：型推論
const [count, setCount] = useState(0);  // number と推論
const [name, setName] = useState('');   // string と推論

// ✅ 良い例：複雑な型は明示
const [user, setUser] = useState<User | null>(null);

// ✅ 良い例：関数型更新
setCount(prev => prev + 1);

// ❌ 悪い例：直接の値
setCount(count + 1);  // クロージャの問題
```

### useEffect

```typescript
// ✅ 良い例：依存配列を正確に
useEffect(() => {
  fetchData(userId);
}, [userId]);  // userId が変わったら実行

// ✅ 良い例：クリーンアップ
useEffect(() => {
  const interval = setInterval(() => {
    updateTime();
  }, 1000);
  
  return () => clearInterval(interval);  // クリーンアップ
}, []);

// ❌ 悪い例：依存配列の省略
useEffect(() => {
  fetchData(userId);
});  // 毎回実行される

// ❌ 悪い例：空の依存配列なのに外部変数を使用
useEffect(() => {
  console.log(count);  // count は依存配列に含めるべき
}, []);
```

### useMemo / useCallback

**パフォーマンス最適化が必要な時のみ使用**

```typescript
// ✅ 良い例：重い計算
const expensiveResult = useMemo(() => {
  return heavyCalculation(data);
}, [data]);

// ✅ 良い例：子コンポーネントの再レンダリング防止
const handleClick = useCallback(() => {
  doSomething(id);
}, [id]);

// ❌ 悪い例：不要な最適化
const sum = useMemo(() => a + b, [a, b]);  // 単純すぎる
```

### カスタムフック

**use で始める**

```typescript
// ✅ 良い例
function useLocalStorage(key: string, initialValue: string) {
  const [value, setValue] = useState(() => {
    return localStorage.getItem(key) || initialValue;
  });
  
  useEffect(() => {
    localStorage.setItem(key, value);
  }, [key, value]);
  
  return [value, setValue] as const;
}

// 使用
const [name, setName] = useLocalStorage('username', '');
```

---

## スタイリング

### TailwindCSS クラス

**順序（推奨）**

1. レイアウト（display, position）
2. サイズ（width, height）
3. スペーシング（margin, padding）
4. タイポグラフィ（font, text）
5. 背景・ボーダー
6. エフェクト（shadow, opacity）
7. トランジション・アニメーション

```tsx
// ✅ 良い例
<div className="
  flex items-center justify-between
  w-full h-16
  px-6 py-4
  text-lg font-semibold
  bg-white border border-gray-200 rounded-lg
  shadow-md hover:shadow-lg
  transition-all duration-300
">
  Content
</div>

// ❌ 悪い例：ランダムな順序
<div className="shadow-md bg-white text-lg flex px-6 rounded-lg w-full">
  Content
</div>
```

**長い className は改行**

```tsx
// ✅ 良い例
<button
  className="
    px-8 py-4
    text-white font-bold
    bg-gradient-to-r from-indigo-500 to-violet-600
    rounded-xl
    shadow-lg hover:shadow-xl
    transform hover:-translate-y-1
    transition-all duration-300
  "
>
  Click Me
</button>
```

### カスタム CSS

**BEM 記法は使わない（TailwindCSS を優先）**

カスタム CSS が必要な場合:

```css
/* ✅ 良い例：グローバルなユーティリティ */
.glass-light {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(16px);
}

.card-hover {
  transition: transform 0.3s ease;
}

.card-hover:hover {
  transform: translateY(-4px);
}

/* ❌ 悪い例：コンポーネント固有のスタイル */
.quiz-page-container {
  /* TailwindCSS で書くべき */
}
```

---

## コメント

### コードコメントの原則

**Why を書く、What は書かない**

```typescript
// ❌ 悪い例：コードを読めばわかる
// count を 1 増やす
setCount(count + 1);

// ✅ 良い例：理由を説明
// 最後の問題に到達したため、自動的に次へ進む
if (currentIndex === questions.length - 1) {
  nextQuestion();
}
```

### 関数のコメント

**JSDoc を使う**

```typescript
/**
 * クイズの結果を計算する
 * 
 * @param answers - ユーザーの回答配列
 * @param questions - 出題された問題配列
 * @returns スコア（1000点満点）と詳細な結果
 */
function calculateResult(
  answers: (number | null)[],
  questions: Question[]
): QuizResult {
  // 実装
}
```

### TODO コメント

```typescript
// TODO: API からデータを取得する実装
// FIXME: タイマーが正確でない問題を修正
// HACK: 一時的な回避策（将来的にリファクタリング必要）
// NOTE: この処理は仕様上必須
```

---

## ファイル構成

### ファイル名

```
✅ 良い例
Home.tsx          // コンポーネント（パスカルケース）
useQuiz.ts        // カスタムフック（キャメルケース）
index.ts          // 型定義
questions.json    // データ（小文字、ハイフン区切り）

❌ 悪い例
home.tsx          // コンポーネントは大文字
UseQuiz.ts        // フックは小文字始まり
Questions.json    // データは小文字
```

### インポートの順序

```typescript
// 1. React 関連
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

// 2. サードパーティライブラリ
import { Clock, CheckCircle } from '@phosphor-icons/react';

// 3. 内部モジュール（絶対パス）
import { Question, QuizState } from '@/types';

// 4. 相対パス（近い順）
import { useQuiz } from '../hooks/useQuiz';
import questionsData from '../data/questions.json';

// 5. CSS
import './Quiz.css';
```

### エクスポート

```typescript
// ✅ 良い例：デフォルトエクスポート（コンポーネント）
export default function Home() {
  return <div>Home</div>;
}

// ✅ 良い例：名前付きエクスポート（ユーティリティ）
export function formatTime(ms: number): string {
  // ...
}

export function calculateScore(correct: number, total: number): number {
  // ...
}

// ❌ 悪い例：混在
export default function Home() { }
export { Home };  // 冗長
```

---

## Git コミット

### コミットメッセージ

**フォーマット**:
```
<type>: <subject>

<body>（任意）
```

**Type の種類**:

- `feat`: 新機能
- `fix`: バグ修正
- `docs`: ドキュメント変更
- `style`: コードスタイル（空白、フォーマット）
- `refactor`: リファクタリング
- `test`: テスト追加・修正
- `chore`: ビルド・ツール変更

**例**:

```bash
# ✅ 良い例
git commit -m "feat: Add quiz result page with score breakdown"
git commit -m "fix: Resolve timer not stopping after quiz completion"
git commit -m "docs: Update README with installation steps"
git commit -m "refactor: Extract quiz logic to custom hook"

# ❌ 悪い例
git commit -m "update"  # 内容が不明
git commit -m "Fixed bug"  # どのバグ？
git commit -m "added new feature and fixed bugs"  # 複数の変更
```

### コミットのタイミング

**小さく、頻繁にコミット**

```bash
# ✅ 良い例
git commit -m "feat: Add Home page component"
git commit -m "feat: Add navigation between pages"
git commit -m "style: Apply glassmorphism to cards"

# ❌ 悪い例
git commit -m "Complete entire app"  # 大きすぎる
```

### ブランチ戦略

**機能ブランチを使う**

```bash
# main ブランチ
git checkout main

# 機能ブランチを作成
git checkout -b feature/quiz-timer
git checkout -b fix/result-calculation
git checkout -b docs/readme-update

# 作業してコミット
git add .
git commit -m "feat: Implement quiz timer"

# main にマージ
git checkout main
git merge feature/quiz-timer
```

---

## レビューチェックリスト

プルリクエスト前に確認:

- [ ] TypeScript のエラーがない（`npm run build`）
- [ ] 命名規則に従っている
- [ ] 不要な `console.log` を削除
- [ ] コメントが適切
- [ ] テストして動作確認
- [ ] コミットメッセージが明確

---

**最終更新**: 2026年1月28日
