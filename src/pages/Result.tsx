import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Trophy, TrendUp, Check, X, ArrowLeft, BookOpen } from '@phosphor-icons/react';
import { QuizResult, Question } from '../types';
import { useState } from 'react';
import questionsData from '../data/questions.json';

export default function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result as QuizResult | undefined;
  const [selectedQuestion, setSelectedQuestion] = useState<number | null>(null);

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">結果が見つかりません</h1>
          <Link to="/" className="text-indigo-400 hover:underline">ホームに戻る</Link>
        </div>
      </div>
    );
  }

  const isPassed = result.score >= 600;
  const techPercentage = result.categoryBreakdown.technology.total > 0
    ? Math.round((result.categoryBreakdown.technology.correct / result.categoryBreakdown.technology.total) * 100)
    : 0;
  const bizPercentage = result.categoryBreakdown.business.total > 0
    ? Math.round((result.categoryBreakdown.business.correct / result.categoryBreakdown.business.total) * 100)
    : 0;

  const getQuestion = (id: number): Question | undefined => {
    return (questionsData as Question[]).find(q => q.id === id);
  };

  const selectedQuestionData = selectedQuestion !== null 
    ? getQuestion(result.answers[selectedQuestion].questionId)
    : null;

  return (
    <div className="min-h-screen px-4 py-8 pb-20">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 animate-fadeIn">
          <Link to="/" className="inline-flex items-center gap-2 text-slate-300 hover:text-white transition-colors mb-4">
            <ArrowLeft size={20} weight="bold" />
            ホームに戻る
          </Link>
        </div>

        {/* Score Card */}
        <div className="glass-light rounded-3xl p-8 md:p-12 mb-8 text-center animate-slideUp">
          <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-6 ${
            isPassed ? 'bg-gradient-to-br from-emerald-400 to-teal-500' : 'bg-gradient-to-br from-slate-400 to-slate-500'
          }`}>
            <Trophy size={48} weight="fill" className="text-white" />
          </div>
          
          <h1 className={`text-4xl md:text-5xl font-bold mb-4 ${
            isPassed ? 'text-emerald-600' : 'text-slate-600'
          }`}>
            {isPassed ? '合格！' : '不合格'}
          </h1>
          
          <div className="text-7xl md:text-8xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent mb-2">
            {result.score}
          </div>
          <p className="text-slate-600 text-lg mb-6">1000点満点中</p>
          
          <div className="flex items-center justify-center gap-8 text-slate-700">
            <div>
              <div className="text-3xl font-bold text-emerald-600">{result.correctAnswers}</div>
              <div className="text-sm">正解</div>
            </div>
            <div className="w-px h-12 bg-slate-300" />
            <div>
              <div className="text-3xl font-bold text-red-600">
                {result.totalQuestions - result.correctAnswers}
              </div>
              <div className="text-sm">不正解</div>
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="glass rounded-2xl p-6 stagger-item">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-indigo-500/20 rounded-lg">
                <TrendUp size={24} weight="fill" className="text-indigo-400" />
              </div>
              <h3 className="text-xl font-bold text-white">テクノロジー</h3>
            </div>
            <div className="mb-3">
              <div className="flex justify-between text-sm text-slate-300 mb-1">
                <span>正答率</span>
                <span className="font-bold">{techPercentage}%</span>
              </div>
              <div className="bg-slate-700/50 rounded-full h-3 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                  style={{ width: `${techPercentage}%` }}
                />
              </div>
            </div>
            <p className="text-slate-400 text-sm">
              {result.categoryBreakdown.technology.correct} / {result.categoryBreakdown.technology.total} 問正解
            </p>
          </div>

          <div className="glass rounded-2xl p-6 stagger-item">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-violet-500/20 rounded-lg">
                <BookOpen size={24} weight="fill" className="text-violet-400" />
              </div>
              <h3 className="text-xl font-bold text-white">ビジネス</h3>
            </div>
            <div className="mb-3">
              <div className="flex justify-between text-sm text-slate-300 mb-1">
                <span>正答率</span>
                <span className="font-bold">{bizPercentage}%</span>
              </div>
              <div className="bg-slate-700/50 rounded-full h-3 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-purple-500 transition-all duration-500"
                  style={{ width: `${bizPercentage}%` }}
                />
              </div>
            </div>
            <p className="text-slate-400 text-sm">
              {result.categoryBreakdown.business.correct} / {result.categoryBreakdown.business.total} 問正解
            </p>
          </div>
        </div>

        {/* Questions Review */}
        <div className="glass-light rounded-2xl p-6 md:p-8 mb-8 stagger-item">
          <h3 className="text-2xl font-bold text-slate-800 mb-6">問題別結果</h3>
          <div className="space-y-3">
            {result.answers.map((answer, idx) => {
              const question = getQuestion(answer.questionId);
              if (!question) return null;

              return (
                <button
                  key={idx}
                  onClick={() => setSelectedQuestion(idx)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all hover:scale-[1.02] ${
                    answer.isCorrect
                      ? 'bg-emerald-50 border-2 border-emerald-200'
                      : answer.userAnswer === null
                      ? 'bg-slate-50 border-2 border-slate-200'
                      : 'bg-red-50 border-2 border-red-200'
                  }`}
                >
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    answer.isCorrect
                      ? 'bg-emerald-500'
                      : answer.userAnswer === null
                      ? 'bg-slate-400'
                      : 'bg-red-500'
                  }`}>
                    {answer.isCorrect ? (
                      <Check size={20} weight="bold" className="text-white" />
                    ) : (
                      <X size={20} weight="bold" className="text-white" />
                    )}
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-medium text-slate-800 line-clamp-1">
                      問題 {idx + 1}: {question.text}
                    </div>
                    <div className="text-sm text-slate-600">
                      {question.category === 'technology' ? 'テクノロジー' : 'ビジネス'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Question Detail Modal */}
        {selectedQuestion !== null && selectedQuestionData && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium mb-2">
                    問題 {selectedQuestion + 1}
                  </span>
                  <h3 className="text-2xl font-bold text-slate-800">
                    {selectedQuestionData.text}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedQuestion(null)}
                  className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <X size={24} className="text-slate-600" weight="bold" />
                </button>
              </div>

              <div className="space-y-3 mb-6">
                {selectedQuestionData.options.map((option, idx) => {
                  const isCorrect = idx === selectedQuestionData.correctAnswer;
                  const isUserAnswer = idx === result.answers[selectedQuestion].userAnswer;

                  return (
                    <div
                      key={idx}
                      className={`p-4 rounded-xl border-2 ${
                        isCorrect
                          ? 'bg-emerald-50 border-emerald-500'
                          : isUserAnswer
                          ? 'bg-red-50 border-red-500'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-slate-800">{option}</span>
                        {isCorrect && (
                          <Check size={24} weight="bold" className="text-emerald-600" />
                        )}
                        {isUserAnswer && !isCorrect && (
                          <X size={24} weight="bold" className="text-red-600" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-indigo-50 border-2 border-indigo-200 rounded-xl p-6">
                <h4 className="font-bold text-indigo-900 mb-2">解説</h4>
                <p className="text-slate-700 leading-relaxed">
                  {selectedQuestionData.explanation}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid md:grid-cols-2 gap-4 stagger-item">
          <Link
            to="/quiz/practice"
            className="flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 rounded-xl text-white font-bold transition-all btn-hover"
          >
            もう一度挑戦
          </Link>
          <Link
            to="/syllabus"
            className="flex items-center justify-center gap-2 px-6 py-4 glass hover:bg-white/20 rounded-xl text-white font-bold transition-all"
          >
            <BookOpen size={24} weight="fill" />
            シラバスで復習
          </Link>
        </div>
      </div>
    </div>
  );
}
