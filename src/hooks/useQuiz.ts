/**
 * クイズの状態管理とロジックを提供するカスタムフック
 * 
 * このフックはクイズのコア機能を実装しています:
 * - 問題のシャッフルと出題
 * - タイマー管理（本番モードのみ）
 * - 回答の記録と検証
 * - 結果の計算（スコア、カテゴリ別正答率など）
 * 
 * @param mode - 'practice'（学習モード5問）または 'exam'（本番モード120問）
 * @param savedState - 中断したクイズを再開する場合の保存状態
 * @returns クイズの状態と操作関数
 */
import { useState, useEffect, useCallback } from 'react';
import { Question, QuizState, QuizResult } from '../types';
import questionsData from '../data/questions.json';

export function useQuiz(mode: 'practice' | 'exam', savedState?: QuizState) {
  /**
   * クイズの状態を初期化
   * 
   * 再開時（savedState が存在する場合）:
   * - 保存された状態をそのまま復元
   * 
   * 新規開始時:
   * - 学習モード: ランダムに5問選択
   * - 本番モード: 全問題をシャッフル
   * - 回答配列を null で初期化
   * - 開始時刻を記録
   * - 本番モードは60分の制限時間を設定
   */
  const [state, setState] = useState<QuizState>(() => {
    if (savedState) return savedState;

    const questions = mode === 'practice' 
      ? getRandomQuestions(5) 
      : [...questionsData as Question[]].sort(() => Math.random() - 0.5);

    return {
      mode,
      questions,
      currentIndex: 0,
      answers: new Array(questions.length).fill(null),
      startTime: Date.now(),
      timeLimit: mode === 'exam' ? 60 * 60 * 1000 : undefined, // 本番モードは60分
      isCompleted: false,
    };
  });

  const [timeRemaining, setTimeRemaining] = useState<number | undefined>(
    state.timeLimit ? state.timeLimit - (Date.now() - state.startTime) : undefined
  );

  /**
   * 本番モードのタイマー管理
   * 
   * 1秒ごとに残り時間を計算し、0になったら自動的にクイズを終了します。
   * クリーンアップ関数でインターバルをクリアし、メモリリークを防ぎます。
   */
  useEffect(() => {
    if (state.mode === 'exam' && state.timeLimit && !state.isCompleted) {
      const interval = setInterval(() => {
        const remaining = state.timeLimit! - (Date.now() - state.startTime);
        if (remaining <= 0) {
          // 時間切れ: タイマーを0にしてクイズを強制終了
          setTimeRemaining(0);
          completeQuiz();
        } else {
          // 残り時間を更新
          setTimeRemaining(remaining);
        }
      }, 1000);

      // コンポーネントのアンマウント時にインターバルをクリア
      return () => clearInterval(interval);
    }
  }, [state.mode, state.timeLimit, state.isCompleted]);

  /**
   * 現在の問題に回答を記録
   * @param answerIndex - 選択された選択肢のインデックス（0-3）
   */
  const answerQuestion = useCallback((answerIndex: number) => {
    setState(prev => {
      const newAnswers = [...prev.answers];
      newAnswers[prev.currentIndex] = answerIndex;
      return { ...prev, answers: newAnswers };
    });
  }, []);

  /**
   * 次の問題に進む
   * 最後の問題の場合は何もしない
   */
  const nextQuestion = useCallback(() => {
    setState(prev => {
      if (prev.currentIndex < prev.questions.length - 1) {
        return { ...prev, currentIndex: prev.currentIndex + 1 };
      }
      return prev;
    });
  }, []);

  /**
   * 前の問題に戻る
   * 最初の問題の場合は何もしない
   */
  const previousQuestion = useCallback(() => {
    setState(prev => {
      if (prev.currentIndex > 0) {
        return { ...prev, currentIndex: prev.currentIndex - 1 };
      }
      return prev;
    });
  }, []);

  /**
   * 指定した問題番号にジャンプ
   * @param index - ジャンプ先の問題インデックス
   */
  const goToQuestion = useCallback((index: number) => {
    setState(prev => ({ ...prev, currentIndex: index }));
  }, []);

  /**
   * クイズを完了状態にする
   */
  const completeQuiz = useCallback(() => {
    setState(prev => ({ ...prev, isCompleted: true }));
  }, []);

  /**
   * クイズの結果を計算
   * 
   * 以下の情報を含む詳細な結果を生成:
   * - 総合スコア（1000点満点）
   * - 正解数と総問題数
   * - カテゴリ別の正答率（テクノロジー/ビジネス）
   * - 各問題の回答詳細（正解/不正解、ユーザーの回答）
   * 
   * @returns 計算された結果オブジェクト
   */
  const calculateResult = useCallback((): QuizResult => {
    let correctAnswers = 0;
    let techCorrect = 0, techTotal = 0;
    let bizCorrect = 0, bizTotal = 0;

    // 各問題を検証し、カテゴリ別に集計
    const answerDetails = state.questions.map((q, idx) => {
      const isCorrect = state.answers[idx] === q.correctAnswer;
      if (isCorrect) correctAnswers++;

      // カテゴリ別の集計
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

    // スコアを1000点満点で計算（四捨五入）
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

  return {
    state,
    timeRemaining,
    answerQuestion,
    nextQuestion,
    previousQuestion,
    goToQuestion,
    completeQuiz,
    calculateResult,
  };
}

/**
 * ランダムに指定数の問題を選択
 * 
 * @param count - 選択する問題数
 * @returns シャッフルされた問題の配列
 */
function getRandomQuestions(count: number): Question[] {
  const shuffled = [...questionsData as Question[]].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * ミリ秒を "分:秒" 形式にフォーマット
 * 
 * 例: 125000 → "2:05"
 * 
 * @param ms - ミリ秒
 * @returns フォーマットされた時間文字列
 */
export function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
