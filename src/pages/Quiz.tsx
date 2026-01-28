/**
 * クイズ画面コンポーネント
 * 
 * 学習モードと本番モードの2つのモードで動作します。
 * - 学習モード: 5問、即時フィードバック、時間制限なし
 * - 本番モード: 120問、フィードバックなし、60分の時間制限
 * 
 * 進捗は自動的にLocalStorageに保存され、中断後も再開できます。
 */
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { X, Check, Clock, List, ArrowLeft, ArrowRight, Pause } from '@phosphor-icons/react';
import { useQuiz, formatTime } from '../hooks/useQuiz';
import { useQuizSession, useUserStats, useQuizHistory } from '../hooks/useStorage';
import { QuizResult } from '../types';

export default function Quiz() {
  // URLパラメータからモードを取得（practice/exam/resume）
  const { mode } = useParams<{ mode: 'practice' | 'exam' | 'resume' }>();
  const navigate = useNavigate();
  
  // LocalStorageからクイズセッション、統計、履歴を取得
  const [currentQuiz, setCurrentQuiz, clearCurrentQuiz] = useQuizSession();
  const [, setStats] = useUserStats();
  const [history, setHistory] = useQuizHistory();
  
  // UI状態管理
  const [showMap, setShowMap] = useState(false); // 問題マップの表示/非表示
  const [feedback, setFeedback] = useState<{ show: boolean; isCorrect: boolean } | null>(null); // フィードバック（学習モードのみ）

  // 'resume'の場合は保存されたモードを使用、それ以外は指定されたモード
  const actualMode = mode === 'resume' && currentQuiz ? currentQuiz.mode : (mode as 'practice' | 'exam');
  const savedState = mode === 'resume' ? currentQuiz : undefined;

  // useQuizフックでクイズの状態とロジックを管理
  const {
    state,              // 現在のクイズ状態（問題、回答、進捗など）
    timeRemaining,      // 残り時間（本番モードのみ）
    answerQuestion,     // 回答を記録する関数
    nextQuestion,       // 次の問題に進む関数
    previousQuestion,   // 前の問題に戻る関数
    goToQuestion,       // 指定した問題にジャンプする関数
    completeQuiz,       // クイズを完了する関数
    calculateResult,    // 結果を計算する関数
  } = useQuiz(actualMode, savedState);

  /**
   * クイズの進捗を自動保存
   * 
   * 問題を変更したり回答するたびに、現在の状態をLocalStorageに保存します。
   * これにより、ブラウザを閉じても続きから再開できます。
   */
  useEffect(() => {
    if (!state.isCompleted) {
      setCurrentQuiz(state);
    }
  }, [state, setCurrentQuiz]);

  /**
   * 選択肢がクリックされた時の処理
   * 
   * 学習モード: 即座に正解/不正解のフィードバックを表示
   * 本番モード: フィードバックなしで自動的に次の問題へ進む
   * 
   * @param answerIndex - 選択された選択肢のインデックス（0-3）
   */
  const handleAnswer = (answerIndex: number) => {
    // 回答を記録
    answerQuestion(answerIndex);

    if (state.mode === 'practice') {
      // 学習モード: 正解判定してフィードバックを表示
      const isCorrect = answerIndex === state.questions[state.currentIndex].correctAnswer;
      setFeedback({ show: true, isCorrect });
    } else {
      // 本番モード: 最後の問題でなければ自動的に次へ進む
      if (state.currentIndex < state.questions.length - 1) {
        setTimeout(() => nextQuestion(), 300); // 300msの遅延でUX向上
      }
    }
  };

  const handleNext = () => {
    setFeedback(null);
    nextQuestion();
  };

  /**
   * クイズを終了して結果画面に遷移
   * 
   * 以下の処理を順番に実行:
   * 1. クイズを完了状態にする
   * 2. スコアと詳細結果を計算
   * 3. ユーザー統計を更新（受験回数、平均スコアなど）
   * 4. 履歴に今回の結果を追加
   * 5. 進行中のクイズデータを削除
   * 6. 結果画面へ遷移
   */
  const handleFinish = () => {
    completeQuiz();
    const result = calculateResult();
    
    // ユーザー統計を更新
    setStats(prev => ({
      totalAttempts: prev.totalAttempts + 1,
      lastScore: result.score,
      averageScore: ((prev.averageScore * prev.totalAttempts) + result.score) / (prev.totalAttempts + 1),
      bestScore: Math.max(prev.bestScore, result.score),
      lastAttemptDate: Date.now(),
    }));

    // 履歴に保存
    setHistory(prev => [...prev, result]);

    // 進行中のクイズをクリア
    clearCurrentQuiz();

    // 結果画面へ遷移（結果データを渡す）
    navigate('/result', { state: { result } });
  };

  const handlePause = () => {
    if (confirm('試験を中断しますか？進捗は保存されます。')) {
      navigate('/');
    }
  };

  // 現在の問題と進捗状況を計算
  const currentQuestion = state.questions[state.currentIndex];
  const progress = ((state.currentIndex + 1) / state.questions.length) * 100; // 進捗バー用（0-100%）
  const answeredCount = state.answers.filter(a => a !== null).length; // 回答済み問題数

  return (
    <div className="min-h-screen px-4 py-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="glass rounded-2xl p-4 mb-6 animate-fadeIn">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={handlePause}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                title="一時停止"
              >
                <Pause size={24} className="text-white" weight="bold" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-indigo-400">
                    {state.mode === 'exam' ? '本番モード' : '学習モード'}
                  </span>
                  {state.mode === 'exam' && timeRemaining !== undefined && (
                    <div className="flex items-center gap-1 text-white">
                      <Clock size={16} weight="fill" />
                      <span className="font-mono font-bold">{formatTime(timeRemaining)}</span>
                    </div>
                  )}
                </div>
                <div className="text-white font-bold">
                  問題 {state.currentIndex + 1} / {state.questions.length}
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowMap(!showMap)}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
            >
              <List size={20} weight="bold" className="text-white" />
              <span className="text-white text-sm font-medium">問題一覧</span>
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 bg-slate-700/50 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2 text-center text-sm text-slate-300">
            回答済み: {answeredCount} / {state.questions.length}
          </div>
        </div>

        {/* Question Map Modal */}
        {showMap && (
          <div className="glass-light rounded-2xl p-6 mb-6 animate-slideUp">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800">問題一覧</h3>
              <button onClick={() => setShowMap(false)}>
                <X size={24} className="text-slate-600" weight="bold" />
              </button>
            </div>
            <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
              {state.questions.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    goToQuestion(idx);
                    setShowMap(false);
                    setFeedback(null);
                  }}
                  className={`aspect-square rounded-lg font-bold text-sm transition-all ${
                    idx === state.currentIndex
                      ? 'bg-indigo-500 text-white scale-110'
                      : state.answers[idx] !== null
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Question Card */}
        <div className="glass-light rounded-2xl p-8 mb-6 animate-slideUp">
          <div className="mb-2 inline-block px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium">
            {currentQuestion.category === 'technology' ? 'テクノロジー' : 'ビジネス'}
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-8 leading-relaxed">
            {currentQuestion.text}
          </h2>

          {/* Options */}
          <div className="space-y-4">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = state.answers[state.currentIndex] === idx;
              const isCorrect = idx === currentQuestion.correctAnswer;
              const showCorrectAnswer = feedback?.show && state.mode === 'practice';

              return (
                <button
                  key={idx}
                  onClick={() => !feedback?.show && handleAnswer(idx)}
                  disabled={feedback?.show}
                  className={`w-full text-left p-4 rounded-xl font-medium transition-all ${
                    showCorrectAnswer && isCorrect
                      ? 'bg-emerald-100 border-2 border-emerald-500 text-emerald-900'
                      : showCorrectAnswer && isSelected && !isCorrect
                      ? 'bg-red-100 border-2 border-red-500 text-red-900'
                      : isSelected
                      ? 'bg-indigo-100 border-2 border-indigo-500 text-indigo-900'
                      : 'bg-white border-2 border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50'
                  } ${feedback?.show ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <div className="flex items-center justify-between">
                    <span>{option}</span>
                    {showCorrectAnswer && isCorrect && (
                      <Check size={24} weight="bold" className="text-emerald-600" />
                    )}
                    {showCorrectAnswer && isSelected && !isCorrect && (
                      <X size={24} weight="bold" className="text-red-600" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Feedback (Practice Mode) */}
          {feedback?.show && state.mode === 'practice' && (
            <div className={`mt-6 p-6 rounded-xl ${
              feedback.isCorrect ? 'bg-emerald-50 border-2 border-emerald-200' : 'bg-red-50 border-2 border-red-200'
            }`}>
              <div className="flex items-center gap-2 mb-3">
                {feedback.isCorrect ? (
                  <Check size={24} weight="bold" className="text-emerald-600" />
                ) : (
                  <X size={24} weight="bold" className="text-red-600" />
                )}
                <span className={`font-bold text-lg ${
                  feedback.isCorrect ? 'text-emerald-900' : 'text-red-900'
                }`}>
                  {feedback.isCorrect ? '正解！' : '不正解'}
                </span>
              </div>
              <div className="text-slate-700 leading-relaxed">
                <strong>解説:</strong> {currentQuestion.explanation}
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={previousQuestion}
            disabled={state.currentIndex === 0}
            className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowLeft size={20} weight="bold" />
            前へ
          </button>

          {state.currentIndex === state.questions.length - 1 ? (
            <button
              onClick={handleFinish}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 rounded-xl text-white font-bold transition-all btn-hover"
            >
              終了して結果を見る
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 rounded-xl text-white font-bold transition-all btn-hover"
            >
              次へ
              <ArrowRight size={20} weight="bold" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
