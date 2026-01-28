# コンポーネント設計書

各ページコンポーネントとカスタムフックの詳細設計を説明します。

## 📋 目次

- [ページコンポーネント](#ページコンポーネント)
- [カスタムフック](#カスタムフック)
- [共通型定義](#共通型定義)
- [再利用可能なパターン](#再利用可能なパターン)

---

## ページコンポーネント

### Home.tsx（ホーム画面）

**場所**: `src/pages/Home.tsx`

**役割**: アプリのダッシュボード。モード選択、統計表示、試験再開

#### Props
なし（ルートコンポーネント）

#### State

```typescript
const [currentQuiz] = useQuizSession();  // 進行中の試験
const [stats] = useUserStats();          // ユーザー統計
const [isVisible, setIsVisible] = useState(false);  // アニメーション用
```

#### 主要な機能

1. **モード選択カード**
   ```tsx
   <Link to="/quiz/practice">
     {/* 学習モードカード */}
   </Link>
   
   <Link to="/quiz/exam">
     {/* 本番モードカード */}
   </Link>
   ```

2. **再開ボタン**
   ```tsx
   {currentQuiz && (
     <Link to="/quiz/resume">
       {/* 中断した試験を再開 */}
     </Link>
   )}
   ```

3. **統計表示**
   ```tsx
   <StatCard
     label="前回のスコア"
     value={stats.lastScore}
     icon={<Target />}
   />
   ```

#### レンダリング条件

- `currentQuiz` が存在する場合のみ再開ボタン表示
- `stats.lastScore > 0` の場合のみスコア表示

#### アニメーション

```typescript
useEffect(() => {
  setIsVisible(true);  // マウント時にアニメーション開始
}, []);
```

CSSクラス: `animate-fadeIn`, `stagger-item`

---

### Quiz.tsx（クイズ画面）

**場所**: `src/pages/Quiz.tsx`

**役割**: 問題表示、回答処理、タイマー管理

#### Props

URLパラメータから取得:
```typescript
const { mode } = useParams<{ mode: 'practice' | 'exam' | 'resume' }>();
```

#### State

```typescript
const {
  state,              // QuizState
  timeRemaining,      // 残り時間（ms）
  answerQuestion,     // 回答関数
  nextQuestion,       // 次の問題へ
  calculateResult,    // 結果計算
} = useQuiz(actualMode, savedState);

const [showMap, setShowMap] = useState(false);  // 問題マップ表示
const [feedback, setFeedback] = useState<{
  show: boolean;
  isCorrect: boolean;
} | null>(null);  // フィードバック表示（学習モードのみ）
```

#### QuizState の構造

```typescript
interface QuizState {
  mode: 'practice' | 'exam';
  questions: Question[];       // 出題問題の配列
  currentIndex: number;        // 現在の問題番号
  answers: (number | null)[]; // 回答の配列
  startTime: number;           // 開始時刻（ms）
  timeLimit?: number;          // 制限時間（ms、本番モードのみ）
  isCompleted: boolean;        // 完了フラグ
}
```

#### 主要な機能

1. **問題表示**
   ```tsx
   const currentQuestion = state.questions[state.currentIndex];
   
   <h2>{currentQuestion.text}</h2>
   {currentQuestion.options.map((option, idx) => (
     <button onClick={() => handleAnswer(idx)}>
       {option}
     </button>
   ))}
   ```

2. **タイマー**（本番モードのみ）
   ```typescript
   useEffect(() => {
     if (state.mode === 'exam' && !state.isCompleted) {
       const interval = setInterval(() => {
         const remaining = state.timeLimit! - (Date.now() - state.startTime);
         if (remaining <= 0) {
           completeQuiz();  // 時間切れで強制終了
         } else {
           setTimeRemaining(remaining);
         }
       }, 1000);
       
       return () => clearInterval(interval);
     }
   }, [state.mode, state.isCompleted]);
   ```

3. **即時フィードバック**（学習モードのみ）
   ```typescript
   const handleAnswer = (answerIndex: number) => {
     answerQuestion(answerIndex);
     
     if (state.mode === 'practice') {
       const isCorrect = answerIndex === currentQuestion.correctAnswer;
       setFeedback({ show: true, isCorrect });
     }
   };
   ```

4. **進捗の自動保存**
   ```typescript
   useEffect(() => {
     if (!state.isCompleted) {
       setCurrentQuiz(state);  // LocalStorageに保存
     }
   }, [state]);
   ```

5. **問題マップ**
   ```tsx
   {showMap && (
     <div className="grid">
       {state.questions.map((_, idx) => (
         <button
           onClick={() => goToQuestion(idx)}
           className={
             idx === state.currentIndex ? 'active' :
             state.answers[idx] !== null ? 'answered' :
             'unanswered'
           }
         >
           {idx + 1}
         </button>
       ))}
     </div>
   )}
   ```

#### 画面遷移

```typescript
const handleFinish = () => {
  completeQuiz();
  const result = calculateResult();
  
  // 統計を更新
  setStats(prev => ({
    totalAttempts: prev.totalAttempts + 1,
    lastScore: result.score,
    ...
  }));
  
  // 履歴に保存
  setHistory(prev => [...prev, result]);
  
  // 現在の試験をクリア
  clearCurrentQuiz();
  
  // 結果画面へ
  navigate('/result', { state: { result } });
};
```

---

### Result.tsx（結果画面）

**場所**: `src/pages/Result.tsx`

**役割**: スコア表示、カテゴリ別分析、問題復習

#### Props

React Router の `location.state` から取得:
```typescript
const location = useLocation();
const result = location.state?.result as QuizResult | undefined;
```

#### State

```typescript
const [selectedQuestion, setSelectedQuestion] = useState<number | null>(null);
```

#### QuizResult の構造

```typescript
interface QuizResult {
  score: number;               // スコア（1000点満点）
  totalQuestions: number;      // 総問題数
  correctAnswers: number;      // 正解数
  categoryBreakdown: {
    technology: { correct: number; total: number };
    business: { correct: number; total: number };
  };
  answers: {
    questionId: number;
    userAnswer: number | null;
    isCorrect: boolean;
  }[];
  completedAt: number;         // 完了時刻（ms）
  mode: 'practice' | 'exam';
}
```

#### 主要な機能

1. **スコア表示**
   ```tsx
   const isPassed = result.score >= 600;
   
   <div className={isPassed ? 'passed' : 'failed'}>
     <Trophy />
     <h1>{isPassed ? '合格！' : '不合格'}</h1>
     <div className="score">{result.score}</div>
   </div>
   ```

2. **カテゴリ別正答率**
   ```typescript
   const techPercentage = Math.round(
     (result.categoryBreakdown.technology.correct /
      result.categoryBreakdown.technology.total) * 100
   );
   ```

3. **問題復習**
   ```tsx
   {result.answers.map((answer, idx) => (
     <button onClick={() => setSelectedQuestion(idx)}>
       <StatusIcon isCorrect={answer.isCorrect} />
       問題 {idx + 1}
     </button>
   ))}
   ```

4. **問題詳細モーダル**
   ```tsx
   {selectedQuestion !== null && (
     <Modal>
       {/* 問題文、選択肢、解説を表示 */}
       <button onClick={() => setSelectedQuestion(null)}>
         閉じる
       </button>
     </Modal>
   )}
   ```

---

### Syllabus.tsx（シラバス画面）

**場所**: `src/pages/Syllabus.tsx`

**役割**: キーワード学習、カスタム解説編集

#### State

```typescript
const [searchQuery, setSearchQuery] = useState('');
const [selectedKeyword, setSelectedKeyword] = useState<KeywordData | null>(null);
const [isEditing, setIsEditing] = useState(false);
const [editedDescription, setEditedDescription] = useState('');
const [customDescriptions, setCustomDescriptions] = useSyllabusCustomization();
```

#### データ処理

```typescript
// シラバスデータの平坦化
const allKeywords = useMemo(() => {
  const keywords: KeywordData[] = [];
  syllabusData.forEach((section) => {
    section.keywords.forEach((kw) => {
      keywords.push({
        id: kw.id,
        keyword: kw.keyword,
        category: section.category,
        macro: section.macro,
        micro: section.micro,
        description: kw.description,
      });
    });
  });
  return keywords;
}, []);

// 検索フィルタ
const filteredKeywords = useMemo(() => {
  if (!searchQuery) return allKeywords;
  const query = searchQuery.toLowerCase();
  return allKeywords.filter(kw =>
    kw.keyword.toLowerCase().includes(query) ||
    kw.category.toLowerCase().includes(query) ||
    kw.macro.toLowerCase().includes(query)
  );
}, [allKeywords, searchQuery]);
```

#### 主要な機能

1. **キーワード検索**
   ```tsx
   <input
     value={searchQuery}
     onChange={(e) => setSearchQuery(e.target.value)}
     placeholder="キーワード、カテゴリで検索..."
   />
   ```

2. **キーワード一覧**
   ```tsx
   {filteredKeywords.map((kw) => (
     <button
       onClick={() => handleSelectKeyword(kw)}
       className={selectedKeyword?.id === kw.id ? 'selected' : ''}
     >
       {kw.keyword}
       {customDescriptions[kw.id] && <Badge>カスタマイズ済み</Badge>}
     </button>
   ))}
   ```

3. **キーワード詳細表示**
   ```tsx
   {selectedKeyword && !isEditing && (
     <>
       <Section title="【特徴】" content={desc.feature} />
       <Section title="【背景】" content={desc.background} />
       <Section title="【現状】" content={desc.current} />
       <Section title="【今後】" content={desc.future} />
       <button onClick={handleEdit}>編集</button>
     </>
   )}
   ```

4. **カスタム解説編集**
   ```tsx
   {isEditing && (
     <>
       <textarea
         value={editedDescription}
         onChange={(e) => setEditedDescription(e.target.value)}
       />
       <button onClick={handleSave}>保存</button>
       <button onClick={handleCancel}>キャンセル</button>
     </>
   )}
   ```

5. **カスタム解説の保存**
   ```typescript
   const handleSave = () => {
     if (selectedKeyword) {
       setCustomDescriptions(prev => ({
         ...prev,
         [selectedKeyword.id]: editedDescription,
       }));
       setIsEditing(false);
     }
   };
   ```

---

## カスタムフック

### useStorage（汎用ストレージ）

**場所**: `src/hooks/useStorage.ts`

**役割**: LocalStorageとReact Stateの同期

#### シグネチャ

```typescript
function useStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void, () => void]
```

#### 実装

```typescript
export function useStorage<T>(key: string, initialValue: T) {
  const storageKey = `dx-cert-app-${key}`;

  // 初期値の読み込み
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(storageKey);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error loading ${key}:`, error);
      return initialValue;
    }
  });

  // 値の設定
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function 
        ? value(storedValue) 
        : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(storageKey, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error saving ${key}:`, error);
    }
  };

  // 値の削除
  const removeValue = () => {
    try {
      window.localStorage.removeItem(storageKey);
      setStoredValue(initialValue);
    } catch (error) {
      console.error(`Error removing ${key}:`, error);
    }
  };

  return [storedValue, setValue, removeValue] as const;
}
```

#### 特化フック

```typescript
// 現在の試験セッション
export function useQuizSession() {
  return useStorage('current-quiz', null);
}

// ユーザー統計
export function useUserStats() {
  return useStorage('user-stats', {
    totalAttempts: 0,
    lastScore: 0,
    averageScore: 0,
    bestScore: 0,
  });
}

// 試験履歴
export function useQuizHistory() {
  return useStorage('quiz-history', []);
}

// カスタム解説
export function useSyllabusCustomization() {
  return useStorage('syllabus-custom', {});
}
```

---

### useQuiz（クイズロジック）

**場所**: `src/hooks/useQuiz.ts`

**役割**: クイズの状態管理とロジック

#### シグネチャ

```typescript
function useQuiz(
  mode: 'practice' | 'exam',
  savedState?: QuizState
): {
  state: QuizState;
  timeRemaining?: number;
  answerQuestion: (answerIndex: number) => void;
  nextQuestion: () => void;
  previousQuestion: () => void;
  goToQuestion: (index: number) => void;
  completeQuiz: () => void;
  calculateResult: () => QuizResult;
}
```

#### 主要な機能

1. **初期化**
   ```typescript
   const [state, setState] = useState<QuizState>(() => {
     if (savedState) return savedState;  // 再開時
     
     const questions = mode === 'practice' 
       ? getRandomQuestions(5) 
       : [...questionsData].sort(() => Math.random() - 0.5);
     
     return {
       mode,
       questions,
       currentIndex: 0,
       answers: new Array(questions.length).fill(null),
       startTime: Date.now(),
       timeLimit: mode === 'exam' ? 60 * 60 * 1000 : undefined,
       isCompleted: false,
     };
   });
   ```

2. **タイマー管理**
   ```typescript
   useEffect(() => {
     if (state.mode === 'exam' && state.timeLimit && !state.isCompleted) {
       const interval = setInterval(() => {
         const remaining = state.timeLimit! - (Date.now() - state.startTime);
         if (remaining <= 0) {
           setTimeRemaining(0);
           completeQuiz();
         } else {
           setTimeRemaining(remaining);
         }
       }, 1000);
       
       return () => clearInterval(interval);
     }
   }, [state.mode, state.timeLimit, state.isCompleted]);
   ```

3. **回答処理**
   ```typescript
   const answerQuestion = useCallback((answerIndex: number) => {
     setState(prev => {
       const newAnswers = [...prev.answers];
       newAnswers[prev.currentIndex] = answerIndex;
       return { ...prev, answers: newAnswers };
     });
   }, []);
   ```

4. **結果計算**
   ```typescript
   const calculateResult = useCallback((): QuizResult => {
     let correctAnswers = 0;
     let techCorrect = 0, techTotal = 0;
     let bizCorrect = 0, bizTotal = 0;
     
     const answerDetails = state.questions.map((q, idx) => {
       const isCorrect = state.answers[idx] === q.correctAnswer;
       if (isCorrect) correctAnswers++;
       
       if (q.category === 'technology') {
         techTotal++;
         if (isCorrect) techCorrect++;
       } else {
         bizTotal++;
         if (isCorrect) bizCorrect++;
       }
       
       return {
         questionId: q.id,
         userAnswer: state.answers[idx],
         isCorrect,
       };
     });
     
     const score = Math.round((correctAnswers / state.questions.length) * 1000);
     
     return {
       score,
       totalQuestions: state.questions.length,
       correctAnswers,
       categoryBreakdown: {
         technology: { correct: techCorrect, total: techTotal },
         business: { correct: bizCorrect, total: bizTotal },
       },
       answers: answerDetails,
       completedAt: Date.now(),
       mode: state.mode,
     };
   }, [state]);
   ```

#### ヘルパー関数

```typescript
// ランダムに問題を選択
function getRandomQuestions(count: number): Question[] {
  const shuffled = [...questionsData as Question[]]
    .sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

// 時間フォーマット
export function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
```

---

## 共通型定義

**場所**: `src/types/index.ts`

### Question（問題）

```typescript
export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number;
  category: 'technology' | 'business';
  explanation: string;
  keywords: string[];
}
```

### QuizState（クイズ状態）

```typescript
export interface QuizState {
  mode: 'practice' | 'exam';
  questions: Question[];
  currentIndex: number;
  answers: (number | null)[];
  startTime: number;
  timeLimit?: number;
  isCompleted: boolean;
}
```

### QuizResult（結果）

```typescript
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
```

### SyllabusKeyword（シラバスキーワード）

```typescript
export interface SyllabusKeyword {
  id: string;
  category: string;
  macro: string;
  micro: string;
  keyword: string;
  description: string;
  customDescription?: string;
  coverage: number;
}
```

### UserStats（ユーザー統計）

```typescript
export interface UserStats {
  totalAttempts: number;
  lastScore: number;
  lastAttemptDate?: number;
  averageScore: number;
  bestScore: number;
}
```

---

## 再利用可能なパターン

### StatCard（統計カード）

```tsx
interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}

function StatCard({ icon, label, value, color }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className={`icon text-${color}-400`}>{icon}</div>
      <div className="value">{value}</div>
      <div className="label">{label}</div>
    </div>
  );
}
```

### Modal（モーダル）

```tsx
{isOpen && (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm">
    <div className="modal-content">
      {children}
      <button onClick={onClose}>
        <X size={24} />
      </button>
    </div>
  </div>
)}
```

### グラスモーフィズムカード

```tsx
<div className="glass-light rounded-2xl p-6 card-hover">
  {/* コンテンツ */}
</div>
```

CSSクラス定義（`src/index.css`）:
```css
.glass-light {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(16px);
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.15);
}

.card-hover {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.card-hover:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 40px -12px rgba(79, 70, 229, 0.3);
}
```

---

**最終更新**: 2026年1月28日
