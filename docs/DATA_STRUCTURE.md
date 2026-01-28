# データ構造仕様書

JSON データファイルと LocalStorage の構造を詳細に説明します。

## 📋 目次

- [questions.json（問題データ）](#questionsjson問題データ)
- [syllabus.json（シラバスデータ）](#syllabusjson シラバスデータ)
- [LocalStorage（ブラウザストレージ）](#localstorageブラウザストレージ)
- [TypeScript 型定義](#typescript-型定義)

---

## questions.json（問題データ）

**場所**: `src/data/questions.json`

**用途**: クイズで出題される問題のマスターデータ

### データ構造

```json
[
  {
    "id": 1,
    "text": "デジタルトランスフォーメーション（DX）の主な目的として最も適切なものはどれですか？",
    "options": [
      "業務プロセスのデジタル化",
      "ITシステムの導入",
      "ビジネスモデルの変革と競争優位性の確立",
      "コスト削減"
    ],
    "correctAnswer": 2,
    "category": "business",
    "explanation": "DXの本質は単なるデジタル化ではなく、デジタル技術を活用してビジネスモデルや企業文化を根本的に変革し、競争優位性を確立することです。",
    "keywords": ["DX", "デジタルトランスフォーメーション", "ビジネスモデル変革"]
  }
]
```

### フィールド詳細

| フィールド | 型 | 必須 | 説明 |
|------------|-----|------|------|
| `id` | number | ✅ | 問題の一意なID（1から連番） |
| `text` | string | ✅ | 問題文 |
| `options` | string[] | ✅ | 選択肢の配列（4つ） |
| `correctAnswer` | number | ✅ | 正解のインデックス（0-3） |
| `category` | string | ✅ | カテゴリ（`technology` or `business`） |
| `explanation` | string | ✅ | 解説文 |
| `keywords` | string[] | ✅ | 関連キーワードの配列 |

### カテゴリ定義

#### `technology`（テクノロジー）
- クラウドコンピューティング
- AI・機械学習
- IoT
- ビッグデータ
- セキュリティ
- インフラ技術

#### `business`（ビジネス）
- DX戦略
- 経営戦略
- 組織変革
- ビジネスモデル
- プロジェクトマネジメント

### 問題追加ガイドライン

1. **IDの割り当て**
   - 既存の最大ID + 1 を使用
   - 連番を維持

2. **選択肢の数**
   - 必ず4つ
   - 1つだけが正解
   - 明確に区別可能

3. **正解インデックス**
   - 0始まりのインデックス
   - 0, 1, 2, 3のいずれか

4. **カテゴリのバランス**
   - technology と business をおおよそ半々に
   - 現在の比率を確認してから追加

5. **解説の書き方**
   - 正解の理由を明確に説明
   - 100〜200文字程度
   - 学習に役立つ補足情報を含める

### 問題追加例

```json
{
  "id": 31,
  "text": "アジャイル開発手法の利点として適切でないものはどれですか？",
  "options": [
    "変更への柔軟な対応",
    "頻繁な価値の提供",
    "詳細な事前計画による確実な進行",
    "顧客との継続的なコミュニケーション"
  ],
  "correctAnswer": 2,
  "category": "technology",
  "explanation": "アジャイル開発は変化に柔軟に対応するため、詳細な事前計画よりも反復的な開発とフィードバックを重視します。",
  "keywords": ["アジャイル", "ソフトウェア開発", "反復開発"]
}
```

---

## syllabus.json（シラバスデータ）

**場所**: `src/data/syllabus.json`

**用途**: 試験範囲のキーワードと解説

### データ構造

```json
[
  {
    "category": "ストラテジ",
    "macro": "企業活動",
    "micro": "経営戦略マネジメント",
    "keywords": [
      {
        "id": "keyword-001",
        "keyword": "SWOT分析",
        "description": {
          "feature": "企業の強み（Strengths）、弱み（Weaknesses）、機会（Opportunities）、脅威（Threats）を整理するフレームワーク",
          "background": "経営戦略立案において、内部環境と外部環境を体系的に分析するために開発された",
          "current": "DX推進において、自社のデジタル成熟度や外部の技術トレンドを評価する際に活用される",
          "future": "AI による自動分析やリアルタイムな環境変化の反映が進むと予想される"
        }
      }
    ]
  }
]
```

### トップレベル構造

| フィールド | 型 | 必須 | 説明 |
|------------|-----|------|------|
| `category` | string | ✅ | 大分類（区分） |
| `macro` | string | ✅ | 大項目（大分類） |
| `micro` | string | ✅ | 中項目（中分類） |
| `keywords` | array | ✅ | キーワードの配列 |

### Keyword オブジェクト

| フィールド | 型 | 必須 | 説明 |
|------------|-----|------|------|
| `id` | string | ✅ | キーワードのID（`keyword-XXX`形式） |
| `keyword` | string | ✅ | キーワード名 |
| `description` | object | ✅ | 4つの視点からの説明 |

### Description オブジェクト

| フィールド | 型 | 必須 | 説明 |
|------------|-----|------|------|
| `feature` | string | ✅ | 【特徴】基本的な定義や機能 |
| `background` | string | ✅ | 【背景】歴史的経緯や開発理由 |
| `current` | string | ✅ | 【現状】現在の活用状況 |
| `future` | string | ✅ | 【今後】将来の展望や発展方向 |

### CSV からの変換

元データ: `DXsyllabus_V5_all.csv`

| CSV列 | JSON フィールド |
|-------|----------------|
| 区分 | `category` |
| 大分類 | `macro` |
| 中分類 | `micro` |
| 小分類 | - |
| 知識項目 | `keyword` |

**変換スクリプト**: `scripts/parse-syllabus.js`

```javascript
// 使用方法
node scripts/parse-syllabus.js
```

### キーワード追加ガイドライン

1. **IDの命名規則**
   - `keyword-` + 3桁の数字
   - 例: `keyword-001`, `keyword-142`

2. **category の値**
   - 「ストラテジ」「テクノロジ」「マネジメント」のいずれか
   - CSV の「区分」列の値をそのまま使用

3. **階層構造**
   - 同じ category-macro-micro の組み合わせは1つのセクションにまとめる
   - keywords 配列に複数のキーワードを含める

4. **Description の書き方**
   - `feature`: 「〜とは」「〜を指す」など定義調
   - `background`: 「〜のために開発された」など歴史的文脈
   - `current`: 「〜に活用されている」など現状説明
   - `future`: 「〜が期待される」など将来展望

### キーワード追加例

```json
{
  "category": "テクノロジ",
  "macro": "技術要素",
  "micro": "セキュリティ",
  "keywords": [
    {
      "id": "keyword-050",
      "keyword": "ゼロトラストセキュリティ",
      "description": {
        "feature": "ネットワーク内外を問わず、すべてのアクセスを信頼しないことを前提としたセキュリティモデル",
        "background": "従来の境界防御型セキュリティの限界を克服するために提唱された",
        "current": "リモートワークの普及に伴い、クラウドサービスやSaaSの利用において標準的なアプローチとなっている",
        "future": "AI による動的なアクセス制御や行動分析との統合が進むと予想される"
      }
    }
  ]
}
```

---

## LocalStorage（ブラウザストレージ）

**場所**: ブラウザの LocalStorage API

**用途**: ユーザーの学習進捗、試験履歴、カスタマイズを保存

### キープレフィックス

すべてのキーに `dx-cert-app-` プレフィックスが付きます。

```typescript
const storageKey = `dx-cert-app-${key}`;
```

### 保存データ一覧

#### 1. `dx-cert-app-current-quiz`

進行中のクイズセッション

```typescript
interface StoredQuizState {
  mode: 'practice' | 'exam';
  questions: Question[];
  currentIndex: number;
  answers: (number | null)[];
  startTime: number;
  timeLimit?: number;
  isCompleted: boolean;
}
```

**保存タイミング**:
- 問題に回答したとき
- 次の問題に進んだとき

**削除タイミング**:
- クイズ完了時
- 結果画面に遷移時

**例**:
```json
{
  "mode": "exam",
  "questions": [...],
  "currentIndex": 10,
  "answers": [2, null, 1, 0, null, ...],
  "startTime": 1706404800000,
  "timeLimit": 3600000,
  "isCompleted": false
}
```

#### 2. `dx-cert-app-user-stats`

ユーザーの統計情報

```typescript
interface UserStats {
  totalAttempts: number;      // 総受験回数
  lastScore: number;          // 前回のスコア
  lastAttemptDate?: number;   // 前回の受験日時（ms）
  averageScore: number;       // 平均スコア
  bestScore: number;          // 最高スコア
}
```

**更新タイミング**:
- クイズ完了時

**例**:
```json
{
  "totalAttempts": 5,
  "lastScore": 720,
  "lastAttemptDate": 1706404800000,
  "averageScore": 650,
  "bestScore": 820
}
```

#### 3. `dx-cert-app-quiz-history`

過去の試験結果履歴

```typescript
interface QuizResult {
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  categoryBreakdown: {
    technology: { correct: number; total: number };
    business: { correct: number; total: number };
  };
  answers: {
    questionId: number;
    userAnswer: number | null;
    isCorrect: boolean;
  }[];
  completedAt: number;
  mode: 'practice' | 'exam';
}

type QuizHistory = QuizResult[];
```

**追加タイミング**:
- クイズ完了時

**保存上限**:
- 最大50件
- 古いものから自動削除

**例**:
```json
[
  {
    "score": 720,
    "totalQuestions": 30,
    "correctAnswers": 22,
    "categoryBreakdown": {
      "technology": { "correct": 12, "total": 15 },
      "business": { "correct": 10, "total": 15 }
    },
    "answers": [...],
    "completedAt": 1706404800000,
    "mode": "exam"
  }
]
```

#### 4. `dx-cert-app-syllabus-custom`

シラバスのカスタム解説

```typescript
interface SyllabusCustomization {
  [keywordId: string]: string;  // キーワードID → カスタム解説
}
```

**更新タイミング**:
- シラバス画面でキーワードの解説を編集したとき

**例**:
```json
{
  "keyword-001": "SWOT分析は自分の経験では〜のように活用しました。特に〜の点が重要だと感じました。",
  "keyword-015": "クラウドコンピューティングは〜"
}
```

### データ操作ユーティリティ

#### 保存

```typescript
window.localStorage.setItem(key, JSON.stringify(data));
```

#### 読み込み

```typescript
const data = JSON.parse(window.localStorage.getItem(key) || 'null');
```

#### 削除

```typescript
window.localStorage.removeItem(key);
```

#### すべてクリア

```typescript
Object.keys(window.localStorage)
  .filter(key => key.startsWith('dx-cert-app-'))
  .forEach(key => window.localStorage.removeItem(key));
```

### デバッグ方法

**Chrome DevTools**:
1. F12 を押す
2. Application タブ
3. Storage → Local Storage → `file://`
4. `dx-cert-app-` で始まるキーを確認

**手動編集**:
```javascript
// コンソールで実行
const stats = JSON.parse(localStorage.getItem('dx-cert-app-user-stats'));
stats.bestScore = 1000;
localStorage.setItem('dx-cert-app-user-stats', JSON.stringify(stats));
```

---

## TypeScript 型定義

**場所**: `src/types/index.ts`

### 完全な型定義一覧

```typescript
// 問題
export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number;
  category: 'technology' | 'business';
  explanation: string;
  keywords: string[];
}

// クイズ状態
export interface QuizState {
  mode: 'practice' | 'exam';
  questions: Question[];
  currentIndex: number;
  answers: (number | null)[];
  startTime: number;
  timeLimit?: number;
  isCompleted: boolean;
}

// 結果
export interface QuizResult {
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  categoryBreakdown: {
    technology: { correct: number; total: number };
    business: { correct: number; total: number };
  };
  answers: {
    questionId: number;
    userAnswer: number | null;
    isCorrect: boolean;
  }[];
  completedAt: number;
  mode: 'practice' | 'exam';
}

// シラバス
export interface SyllabusSection {
  category: string;
  macro: string;
  micro: string;
  keywords: SyllabusKeyword[];
}

export interface SyllabusKeyword {
  id: string;
  keyword: string;
  description: {
    feature: string;
    background: string;
    current: string;
    future: string;
  };
}

// ユーザー統計
export interface UserStats {
  totalAttempts: number;
  lastScore: number;
  lastAttemptDate?: number;
  averageScore: number;
  bestScore: number;
}

// カスタマイズ
export interface SyllabusCustomization {
  [keywordId: string]: string;
}

// ストレージの戻り値型
export type StorageHookReturn<T> = [
  T,
  (value: T | ((val: T) => T)) => void,
  () => void
];
```

### 型ガード

```typescript
// 問題かどうかチェック
export function isQuestion(obj: any): obj is Question {
  return (
    typeof obj === 'object' &&
    typeof obj.id === 'number' &&
    typeof obj.text === 'string' &&
    Array.isArray(obj.options) &&
    typeof obj.correctAnswer === 'number' &&
    ['technology', 'business'].includes(obj.category) &&
    typeof obj.explanation === 'string' &&
    Array.isArray(obj.keywords)
  );
}

// クイズ状態かどうかチェック
export function isQuizState(obj: any): obj is QuizState {
  return (
    typeof obj === 'object' &&
    ['practice', 'exam'].includes(obj.mode) &&
    Array.isArray(obj.questions) &&
    typeof obj.currentIndex === 'number' &&
    Array.isArray(obj.answers)
  );
}
```

### ユーティリティ型

```typescript
// 問題のプレビュー（選択肢なし）
export type QuestionPreview = Omit<Question, 'options' | 'correctAnswer'>;

// 読み取り専用の問題
export type ReadonlyQuestion = Readonly<Question>;

// 部分的なユーザー統計
export type PartialUserStats = Partial<UserStats>;
```

---

## データマイグレーション

### バージョン管理

将来的にデータ構造が変わった場合のマイグレーション例:

```typescript
const DATA_VERSION = 1;

function migrateData() {
  const version = parseInt(
    localStorage.getItem('dx-cert-app-data-version') || '0'
  );
  
  if (version < 1) {
    // v0 → v1: UserStats に lastAttemptDate を追加
    const stats = JSON.parse(
      localStorage.getItem('dx-cert-app-user-stats') || '{}'
    );
    
    if (stats && !stats.lastAttemptDate) {
      stats.lastAttemptDate = Date.now();
      localStorage.setItem(
        'dx-cert-app-user-stats',
        JSON.stringify(stats)
      );
    }
    
    localStorage.setItem('dx-cert-app-data-version', '1');
  }
}

// アプリ起動時に実行
migrateData();
```

---

**最終更新**: 2026年1月28日
