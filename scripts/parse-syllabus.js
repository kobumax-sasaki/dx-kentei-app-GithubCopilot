// CSVシラバスをJSONに変換するスクリプト
const fs = require('fs');
const path = require('path');

// CSVを読み込み
const csvPath = path.join(__dirname, '..', 'DXsyllabus_V5_all.csv');
const csvContent = fs.readFileSync(csvPath, 'utf-8');
const lines = csvContent.split('\n').slice(1); // ヘッダーをスキップ

const syllabusMap = new Map();
let keywordId = 1;

lines.forEach(line => {
  if (!line.trim()) return;
  
  const parts = line.split(',');
  if (parts.length < 5) return;
  
  const macro = parts[2] || '';
  const micro = parts[3] || '';
  const keyword = parts[4] || '';
  
  if (!keyword.trim()) return;
  
  // カテゴリの抽出と整理
  let category = 'その他';
  if (macro.includes('ビジネスイノベー') || macro.includes('ビジネスモデル')) {
    category = 'ビジネス';
  } else if (macro.includes('技術') || macro.includes('ロボット') || macro.includes('ＡＩ') || 
             macro.includes('ソフトウェア') || macro.includes('ＩｏＴ') || macro.includes('ハードウェア')) {
    category = 'テクノロジー';
  } else if (macro.includes('クラウド') || macro.includes('開発') || macro.includes('セキュリティ') || 
             macro.includes('ネットワーク')) {
    category = 'ITインフラ・セキュリティ';
  } else if (macro.includes('データ') || macro.includes('ビッグデータ')) {
    category = 'データ・AI';
  } else if (macro.includes('社会イノベーション') || macro.includes('トレンド')) {
    category = '社会・トレンド';
  }
  
  const key = `${category}-${macro}-${micro}`;
  
  if (!syllabusMap.has(key)) {
    syllabusMap.set(key, {
      category,
      macro: macro.trim(),
      micro: micro.trim(),
      keywords: []
    });
  }
  
  const section = syllabusMap.get(key);
  section.keywords.push({
    id: `kw-${String(keywordId++).padStart(3, '0')}`,
    keyword: keyword.trim(),
    description: {
      feature: `${keyword.trim()}に関する基本概念と特徴`,
      background: 'DX推進に必要な知識として位置づけられる',
      current: '企業のデジタル変革において重要な役割を果たしている',
      future: 'さらなる技術革新と活用が期待される'
    }
  });
});

const syllabus = Array.from(syllabusMap.values());

// JSONとして出力
const outputPath = path.join(__dirname, '..', 'src', 'data', 'syllabus-generated.json');
fs.writeFileSync(outputPath, JSON.stringify(syllabus, null, 2), 'utf-8');

console.log(`✓ シラバスを生成しました: ${syllabus.length}カテゴリ`);
console.log(`✓ キーワード総数: ${keywordId - 1}`);
