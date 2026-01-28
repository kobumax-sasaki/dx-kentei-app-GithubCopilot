/**
 * ホーム画面（ダッシュボード）コンポーネント
 * 
 * アプリのメイン画面として以下の機能を提供:
 * - モード選択（学習モード/本番モード）
 * - 中断した試験の再開
 * - 学習統計の表示（受験回数、スコアなど）
 * - シラバスや履歴へのナビゲーション
 */
import { Link } from 'react-router-dom';
import { Play, ClipboardText, BookOpen, ChartBar, ArrowRight, Clock, Target } from '@phosphor-icons/react';
import { useQuizSession, useUserStats } from '../hooks/useStorage';
import { useEffect, useState } from 'react';

export default function Home() {
  // LocalStorageから進行中のクイズと統計を取得
  const [currentQuiz] = useQuizSession(); // 中断したクイズがあれば取得
  const [stats] = useUserStats();         // ユーザーの学習統計
  
  // ページ読み込み時のフェードインアニメーション用
  const [isVisible, setIsVisible] = useState(false);

  /**
   * コンポーネントのマウント時にアニメーションを開始
   */
  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="min-h-screen px-4 py-8 pb-20">
      <div className="max-w-4xl mx-auto">
        {/* Hero Section */}
        <div className={`text-center mb-12 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
            DX検定
          </h1>
          <p className="text-xl text-slate-300 mb-2">学習アプリ</p>
          <p className="text-sm text-slate-400">デジタルトランスフォーメーション検定の合格を目指そう</p>
        </div>

        {/* Resume Section */}
        {currentQuiz && (
          <div className="mb-8 stagger-item">
            <Link to="/quiz/resume">
              <div className="glass-light rounded-2xl p-6 card-hover cursor-pointer border-2 border-indigo-400">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-500 rounded-xl">
                      <Play size={28} weight="fill" className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-800 mb-1">中断した試験を再開</h3>
                      <p className="text-sm text-slate-600">
                        {currentQuiz.mode === 'exam' ? '本番モード' : '学習モード'} • 
                        問題 {currentQuiz.currentIndex + 1}/{currentQuiz.questions.length}
                      </p>
                    </div>
                  </div>
                  <ArrowRight size={24} className="text-indigo-500" weight="bold" />
                </div>
              </div>
            </Link>
          </div>
        )}

        {/* Mode Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {/* Practice Mode */}
          <Link to="/quiz/practice" className="stagger-item">
            <div className="glass-light rounded-2xl p-8 card-hover h-full">
              <div className="flex flex-col h-full">
                <div className="p-4 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl w-fit mb-6">
                  <Play size={32} weight="fill" className="text-white" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-3">学習モード</h2>
                <p className="text-slate-600 mb-6 flex-grow">
                  ランダムに5問出題。即時フィードバックで解説を確認しながら学習できます。
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
                    5問
                  </span>
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
                    即時フィードバック
                  </span>
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
                    時間制限なし
                  </span>
                </div>
              </div>
            </div>
          </Link>

          {/* Exam Mode */}
          <Link to="/quiz/exam" className="stagger-item">
            <div className="glass-light rounded-2xl p-8 card-hover h-full">
              <div className="flex flex-col h-full">
                <div className="p-4 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-2xl w-fit mb-6">
                  <ClipboardText size={32} weight="fill" className="text-white" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-3">本番モード</h2>
                <p className="text-slate-600 mb-6 flex-grow">
                  実際の試験を想定した環境。120問を60分で解答します。
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium">
                    120問
                  </span>
                  <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium">
                    60分
                  </span>
                  <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium">
                    本番形式
                  </span>
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Stats Section */}
        <div className="glass rounded-2xl p-6 mb-8 stagger-item">
          <div className="flex items-center gap-3 mb-6">
            <ChartBar size={28} weight="fill" className="text-indigo-400" />
            <h3 className="text-2xl font-bold text-white">学習状況</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              icon={<Target size={24} weight="fill" />}
              label="前回のスコア"
              value={stats.lastScore > 0 ? `${stats.lastScore}点` : '-'}
              color="indigo"
            />
            <StatCard
              icon={<ClipboardText size={24} weight="fill" />}
              label="受験回数"
              value={`${stats.totalAttempts}回`}
              color="violet"
            />
            <StatCard
              icon={<ChartBar size={24} weight="fill" />}
              label="平均スコア"
              value={stats.averageScore > 0 ? `${Math.round(stats.averageScore)}点` : '-'}
              color="purple"
            />
            <StatCard
              icon={<Target size={24} weight="fill" />}
              label="最高スコア"
              value={stats.bestScore > 0 ? `${stats.bestScore}点` : '-'}
              color="fuchsia"
            />
          </div>
        </div>

        {/* Study Tools */}
        <div className="grid md:grid-cols-2 gap-6 stagger-item">
          <Link to="/syllabus">
            <div className="glass rounded-2xl p-6 card-hover">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-violet-500/20 rounded-xl">
                  <BookOpen size={32} weight="fill" className="text-violet-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white mb-1">シラバス学習</h3>
                  <p className="text-sm text-slate-400">キーワードで知識を整理</p>
                </div>
              </div>
            </div>
          </Link>

          <Link to="/result">
            <div className="glass rounded-2xl p-6 card-hover">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-indigo-500/20 rounded-xl">
                  <Clock size={32} weight="fill" className="text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white mb-1">学習履歴</h3>
                  <p className="text-sm text-slate-400">過去の結果を確認</p>
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/*合格基準 */}
        <div className="mt-12 text-center stagger-item">
          <div className="inline-block glass rounded-xl px-6 py-3">
            <p className="text-slate-300 text-sm">
              合格基準: <span className="font-bold text-indigo-400">600点以上</span>（1000点満点）
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 統計情報を表示するカードコンポーネント
 * 
 * @param icon - 表示するアイコン
 * @param label - ラベル（例: "前回のスコア"）
 * @param value - 値（例: "720点"）
 * @param color - Tailwind CSSの色名（例: "indigo"）
 */
interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}

function StatCard({ icon, label, value, color }: StatCardProps) {
  return (
    <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
      <div className={`text-${color}-400 mb-2`}>{icon}</div>
      <div className="text-2xl font-bold text-white mb-1">{value}</div>
      <div className="text-xs text-slate-400">{label}</div>
    </div>
  );
}
