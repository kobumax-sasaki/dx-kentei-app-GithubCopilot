import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MagnifyingGlass, BookOpen, PencilSimple, Check, X, ArrowLeft } from '@phosphor-icons/react';
import syllabusData from '../data/syllabus.json';
import { useSyllabusCustomization } from '../hooks/useStorage';

interface KeywordData {
  id: string;
  keyword: string;
  category: string;
  macro: string;
  micro: string;
  description: {
    feature: string;
    background: string;
    current: string;
    future: string;
  };
}

export default function Syllabus() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedKeyword, setSelectedKeyword] = useState<KeywordData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedDescription, setEditedDescription] = useState('');
  const [customDescriptions, setCustomDescriptions] = useSyllabusCustomization();

  // Flatten syllabus data
  const allKeywords = useMemo(() => {
    const keywords: KeywordData[] = [];
    syllabusData.forEach((section: any) => {
      section.keywords.forEach((kw: any) => {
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

  // Filter keywords
  const filteredKeywords = useMemo(() => {
    if (!searchQuery) return allKeywords;
    const query = searchQuery.toLowerCase();
    return allKeywords.filter(kw =>
      kw.keyword.toLowerCase().includes(query) ||
      kw.category.toLowerCase().includes(query) ||
      kw.macro.toLowerCase().includes(query)
    );
  }, [allKeywords, searchQuery]);

  const handleSelectKeyword = (keyword: KeywordData) => {
    setSelectedKeyword(keyword);
    setIsEditing(false);
    setEditedDescription('');
  };

  const handleEdit = () => {
    if (selectedKeyword) {
      const custom = customDescriptions[selectedKeyword.id];
      setEditedDescription(custom || JSON.stringify(selectedKeyword.description, null, 2));
      setIsEditing(true);
    }
  };

  const handleSave = () => {
    if (selectedKeyword) {
      setCustomDescriptions(prev => ({
        ...prev,
        [selectedKeyword.id]: editedDescription,
      }));
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedDescription('');
  };

  const getDisplayDescription = (keyword: KeywordData) => {
    const custom = customDescriptions[keyword.id];
    if (custom) {
      try {
        return JSON.parse(custom);
      } catch {
        return keyword.description;
      }
    }
    return keyword.description;
  };

  return (
    <div className="min-h-screen px-4 py-8 pb-20">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 animate-fadeIn">
          <Link to="/" className="inline-flex items-center gap-2 text-slate-300 hover:text-white transition-colors mb-4">
            <ArrowLeft size={20} weight="bold" />
            ホームに戻る
          </Link>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent mb-2">
            シラバス学習
          </h1>
          <p className="text-slate-300">DX検定のキーワードを整理して学習</p>
        </div>

        {/* Search */}
        <div className="glass-light rounded-2xl p-4 mb-8 animate-slideUp">
          <div className="flex items-center gap-3">
            <MagnifyingGlass size={24} className="text-slate-400" weight="bold" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="キーワード、カテゴリで検索..."
              className="flex-1 bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 text-lg"
            />
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Keywords List */}
          <div className="space-y-3">
            <div className="glass rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen size={24} weight="fill" className="text-indigo-400" />
                <h2 className="text-xl font-bold text-white">
                  キーワード一覧
                  <span className="ml-2 text-sm font-normal text-slate-400">
                    ({filteredKeywords.length}件)
                  </span>
                </h2>
              </div>
              <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2">
                {filteredKeywords.map((kw) => (
                  <button
                    key={kw.id}
                    onClick={() => handleSelectKeyword(kw)}
                    className={`w-full text-left p-4 rounded-xl transition-all hover:scale-[1.02] ${
                      selectedKeyword?.id === kw.id
                        ? 'bg-indigo-500 text-white'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    <div className="font-bold mb-1">{kw.keyword}</div>
                    <div className="text-sm opacity-80">
                      {kw.category} → {kw.macro} → {kw.micro}
                    </div>
                    {customDescriptions[kw.id] && (
                      <div className="mt-2 inline-block px-2 py-1 bg-violet-500 rounded text-xs">
                        カスタマイズ済み
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Keyword Detail */}
          <div className="lg:sticky lg:top-6 h-fit">
            {selectedKeyword ? (
              <div className="glass-light rounded-2xl p-6 animate-slideUp">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="text-sm text-slate-600 mb-2">
                      {selectedKeyword.category} → {selectedKeyword.macro} → {selectedKeyword.micro}
                    </div>
                    <h2 className="text-3xl font-bold text-slate-800 mb-4">
                      {selectedKeyword.keyword}
                    </h2>
                  </div>
                  {!isEditing && (
                    <button
                      onClick={handleEdit}
                      className="p-2 hover:bg-indigo-100 rounded-lg transition-colors"
                      title="編集"
                    >
                      <PencilSimple size={24} className="text-indigo-600" weight="bold" />
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      カスタム解説（JSON形式）
                    </label>
                    <textarea
                      value={editedDescription}
                      onChange={(e) => setEditedDescription(e.target.value)}
                      rows={15}
                      className="w-full p-4 border-2 border-slate-300 rounded-xl font-mono text-sm focus:border-indigo-500 outline-none"
                    />
                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={handleSave}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-xl transition-colors"
                      >
                        <Check size={20} weight="bold" />
                        保存
                      </button>
                      <button
                        onClick={handleCancel}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-slate-300 hover:bg-slate-400 text-slate-700 font-bold rounded-xl transition-colors"
                      >
                        <X size={20} weight="bold" />
                        キャンセル
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {(() => {
                      const desc = getDisplayDescription(selectedKeyword);
                      return (
                        <>
                          <Section title="【特徴】" content={desc.feature} />
                          <Section title="【背景】" content={desc.background} />
                          <Section title="【現状】" content={desc.current} />
                          <Section title="【今後】" content={desc.future} />
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>
            ) : (
              <div className="glass rounded-2xl p-12 text-center">
                <BookOpen size={64} weight="fill" className="text-slate-500 mx-auto mb-4" />
                <p className="text-slate-400 text-lg">
                  キーワードを選択して詳細を表示
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, content }: { title: string; content: string }) {
  return (
    <div>
      <h3 className="font-bold text-indigo-600 mb-2">{title}</h3>
      <p className="text-slate-700 leading-relaxed">{content}</p>
    </div>
  );
}
