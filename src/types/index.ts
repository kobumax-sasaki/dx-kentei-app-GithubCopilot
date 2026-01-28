export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number;
  category: 'technology' | 'business';
  explanation: string;
  keywords: string[];
}

export interface QuizState {
  mode: 'practice' | 'exam';
  questions: Question[];
  currentIndex: number;
  answers: (number | null)[];
  startTime: number;
  timeLimit?: number;
  isCompleted: boolean;
}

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

export interface UserStats {
  totalAttempts: number;
  lastScore: number;
  lastAttemptDate?: number;
  averageScore: number;
  bestScore: number;
}
