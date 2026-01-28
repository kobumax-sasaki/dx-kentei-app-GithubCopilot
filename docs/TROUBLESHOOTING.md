# トラブルシューティングガイド

よくあるエラーと解決方法をまとめています。

## 📋 目次

- [開発環境のトラブル](#開発環境のトラブル)
- [ビルドエラー](#ビルドエラー)
- [実行時エラー](#実行時エラー)
- [データ関連の問題](#データ関連の問題)
- [PWA関連の問題](#pwa関連の問題)
- [FAQ](#faq)

---

## 開発環境のトラブル

### npm コマンドが使えない

**症状**:
```bash
npm: コマンドが見つかりません
```

**原因**: Node.js がインストールされていない

**解決方法**:
1. [Node.js 公式サイト](https://nodejs.org/) から最新のLTS版をダウンロード
2. インストーラーを実行
3. ターミナルを再起動
4. `node -v` と `npm -v` で確認

---

### 依存関係のインストールエラー

**症状**:
```bash
npm ERR! code EACCES
npm ERR! syscall access
```

**原因**: 権限の問題

**解決方法**:

**Windows**:
```bash
# 管理者権限でターミナルを開く
npm install
```

**Mac/Linux**:
```bash
sudo npm install
```

または、権限を修正:
```bash
sudo chown -R $USER ~/.npm
```

---

### ポートがすでに使用されている

**症状**:
```bash
Port 5173 is in use
```

**原因**: 別のプロセスがポート 5173 を使用中

**解決方法**:

**Windows**:
```powershell
# ポートを使用しているプロセスを確認
netstat -ano | findstr :5173

# プロセスを終了（PIDを確認してから）
taskkill /PID <PID> /F
```

**Mac/Linux**:
```bash
# ポートを使用しているプロセスを確認
lsof -ti:5173

# プロセスを終了
kill -9 $(lsof -ti:5173)
```

または、別のポートを使用:
```bash
npm run dev -- --port 3000
```

---

## ビルドエラー

### TailwindCSS の設定エラー

**症状**:
```
Error: It looks like you're trying to use `tailwindcss` 
directly as a PostCSS plugin
```

**原因**: TailwindCSS v4 は専用の PostCSS プラグインが必要

**解決方法**:

1. `package.json` を確認:
```json
{
  "devDependencies": {
    "@tailwindcss/postcss": "^4.0.0",
    "tailwindcss": "^4.0.0"
  }
}
```

2. `postcss.config.js` を確認:
```javascript
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};
```

3. 再インストール:
```bash
rm -rf node_modules package-lock.json
npm install
```

---

### TypeScript コンパイルエラー

**症状**:
```
TS2322: Type 'string' is not assignable to type 'number'
```

**原因**: 型の不一致

**解決方法**:

1. エラーメッセージを確認してファイルと行番号を特定
2. 型定義を確認（`src/types/index.ts`）
3. 型アサーションまたは型変換を追加:

```typescript
// ❌ エラー
const id: number = "123";

// ✅ 修正
const id: number = parseInt("123", 10);

// または型アサーション
const id = "123" as unknown as number;  // 非推奨
```

---

### モジュールが見つからない

**症状**:
```
Cannot find module '@phosphor-icons/react'
```

**原因**: 依存関係がインストールされていない

**解決方法**:

```bash
npm install @phosphor-icons/react
```

または、すべての依存関係を再インストール:
```bash
npm install
```

---

## 実行時エラー

### ページ遷移後に真っ白な画面

**症状**: ページ遷移後、何も表示されない

**原因**: React Router のパスが間違っている

**解決方法**:

1. `src/App.tsx` のルート定義を確認:
```tsx
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/quiz/:mode" element={<Quiz />} />
  <Route path="/result" element={<Result />} />
  <Route path="/syllabus" element={<Syllabus />} />
</Routes>
```

2. コンソールエラーを確認（F12）
3. コンポーネントのインポートを確認:
```tsx
import Home from './pages/Home';
import Quiz from './pages/Quiz';
```

---

### LocalStorage のデータが消える

**症状**: リロード後、進捗が失われる

**原因**: 
- ブラウザのプライベートモード
- LocalStorage の容量超過
- 保存の失敗

**解決方法**:

1. **プライベートモードでないか確認**
   - 通常のブラウザウィンドウで開く

2. **LocalStorage を確認**（Chrome DevTools）:
   - F12 → Application タブ → Local Storage
   - `dx-cert-app-` で始まるキーを確認

3. **容量を確認**:
```javascript
// コンソールで実行
const total = Object.keys(localStorage)
  .map(key => localStorage.getItem(key).length)
  .reduce((a, b) => a + b, 0);
console.log(`LocalStorage size: ${total} bytes`);
```

4. **古いデータをクリア**:
```javascript
// コンソールで実行
Object.keys(localStorage)
  .filter(key => key.startsWith('dx-cert-app-quiz-history'))
  .forEach(key => localStorage.removeItem(key));
```

---

### タイマーが止まらない

**症状**: クイズ終了後もタイマーが動き続ける

**原因**: `useEffect` のクリーンアップが実行されていない

**解決方法**:

`src/hooks/useQuiz.ts` を確認:

```typescript
useEffect(() => {
  if (state.mode === 'exam' && !state.isCompleted) {
    const interval = setInterval(() => {
      // タイマー処理
    }, 1000);
    
    // ⚠️ クリーンアップを必ず return する
    return () => clearInterval(interval);
  }
}, [state.mode, state.isCompleted]);
```

---

### 問題の答えが記録されない

**症状**: 回答しても `answers` 配列が `null` のまま

**原因**: 
- `answerQuestion` 関数が呼ばれていない
- Stateの更新が反映されていない

**解決方法**:

1. **Quiz.tsx のイベントハンドラを確認**:
```tsx
const handleAnswer = (answerIndex: number) => {
  answerQuestion(answerIndex);  // ← この行が実行されているか
  // ...
};
```

2. **React DevTools で確認**:
   - Components タブ
   - Quiz コンポーネントの `state` を確認
   - `answers` 配列の内容を確認

3. **デバッグログを追加**:
```typescript
const handleAnswer = (answerIndex: number) => {
  console.log('Answer:', answerIndex);
  answerQuestion(answerIndex);
  console.log('State after:', state);
};
```

---

## データ関連の問題

### questions.json の読み込みエラー

**症状**:
```
SyntaxError: Unexpected token in JSON at position 123
```

**原因**: JSON の構文エラー

**解決方法**:

1. **JSON を検証**:
   - [JSONLint](https://jsonlint.com/) にコピペして検証
   - VSCode の問題パネルを確認

2. **よくあるエラー**:
   - 最後のカンマ:
     ```json
     {
       "id": 1,
       "text": "...",  ← ❌ 最後の要素にカンマ
     }
     ```
   
   - クォートの不一致:
     ```json
     "text": 'これは間違い'  ← ❌ シングルクォート
     "text": "これは正しい"  ← ✅ ダブルクォート
     ```
   
   - 改行のエスケープ漏れ:
     ```json
     "text": "1行目
     2行目"  ← ❌ 改行
     
     "text": "1行目\n2行目"  ← ✅ エスケープ
     ```

3. **自動フォーマット**（VSCode）:
   - ファイルを開く
   - `Shift + Alt + F` でフォーマット

---

### シラバスが表示されない

**症状**: シラバス画面でキーワードが0件

**原因**: 
- `syllabus.json` の構造エラー
- インポートパスの間違い

**解決方法**:

1. **データ構造を確認**:
```json
[
  {
    "category": "...",
    "macro": "...",
    "micro": "...",
    "keywords": [
      {
        "id": "keyword-001",
        "keyword": "...",
        "description": {
          "feature": "...",
          "background": "...",
          "current": "...",
          "future": "..."
        }
      }
    ]
  }
]
```

2. **インポートを確認**（`src/pages/Syllabus.tsx`）:
```typescript
import syllabusData from '../data/syllabus.json';
```

3. **コンソールで確認**:
```typescript
console.log('Syllabus data:', syllabusData);
```

---

### CSV から変換したデータが正しくない

**症状**: `parse-syllabus.js` 実行後、データが不完全

**原因**: 
- CSV のエンコーディング問題
- カンマやダブルクォートのエスケープ

**解決方法**:

1. **エンコーディングを確認**:
   - UTF-8 であることを確認
   - BOM なし UTF-8 を推奨

2. **CSV を修正**:
   - セル内のカンマは `"` で囲む
   - ダブルクォートは `""` にエスケープ

3. **スクリプトを修正**（`scripts/parse-syllabus.js`）:
```javascript
// エンコーディングを明示
const csvContent = fs.readFileSync('DXsyllabus_V5_all.csv', 'utf-8');
```

---

## PWA関連の問題

### PWA がインストールできない

**症状**: インストールボタンが表示されない

**原因**: 
- HTTPS でない（localhost は例外）
- Service Worker の登録失敗
- manifest.json のエラー

**解決方法**:

1. **開発サーバーで確認**:
```bash
npm run dev
```
   localhost では PWA が動作します

2. **本番ビルドで確認**:
```bash
npm run build
npm run preview
```

3. **Chrome DevTools で確認**:
   - F12 → Application タブ
   - Manifest セクション
   - Service Workers セクション

4. **manifest.json を確認**（`public/manifest.json`）:
```json
{
  "name": "DX Certification Exam Study App",
  "short_name": "DX Exam",
  "start_url": "/",
  "display": "standalone",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    }
  ]
}
```

---

### Service Worker が更新されない

**症状**: コードを変更しても古いバージョンが表示される

**原因**: Service Worker のキャッシュ

**解決方法**:

1. **開発中は無効化**（`vite.config.ts`）:
```typescript
VitePWA({
  devOptions: {
    enabled: false  // 開発中は無効
  }
})
```

2. **手動でクリア**（Chrome DevTools）:
   - F12 → Application タブ
   - Service Workers セクション
   - "Unregister" をクリック
   - Hard Reload（Ctrl + Shift + R）

3. **キャッシュをクリア**:
   - F12 → Application タブ
   - Clear storage
   - "Clear site data" をクリック

---

## FAQ

### Q: ブラウザの互換性は？

**A**: 以下のブラウザで動作確認済み:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**LocalStorage と Service Worker が必要です。**

---

### Q: データをバックアップしたい

**A**: LocalStorage のデータをエクスポート:

```javascript
// コンソールで実行
const backup = {};
Object.keys(localStorage)
  .filter(key => key.startsWith('dx-cert-app-'))
  .forEach(key => {
    backup[key] = localStorage.getItem(key);
  });

// JSON としてコピー
console.log(JSON.stringify(backup, null, 2));
```

**復元**:
```javascript
const backup = { /* 上記でコピーしたJSON */ };
Object.entries(backup).forEach(([key, value]) => {
  localStorage.setItem(key, value);
});
```

---

### Q: データをリセットしたい

**A**: LocalStorage をクリア:

```javascript
// コンソールで実行
Object.keys(localStorage)
  .filter(key => key.startsWith('dx-cert-app-'))
  .forEach(key => localStorage.removeItem(key));

// ページをリロード
location.reload();
```

---

### Q: 本番環境にデプロイするには？

**A**: 

1. **ビルド**:
```bash
npm run build
```

2. **dist/ フォルダの内容を確認**:
```
dist/
  index.html
  assets/
    index-xxx.js
    index-xxx.css
  manifest.json
  sw.js
```

3. **デプロイ先の例**:

**GitHub Pages**:
```bash
# vite.config.ts で base を設定
export default defineConfig({
  base: '/your-repo-name/',
  // ...
});

npm run build
# dist/ フォルダを gh-pages ブランチにプッシュ
```

**Netlify**:
- dist/ フォルダをドラッグ&ドロップ
- または Git リポジトリを連携

**Vercel**:
```bash
npm install -g vercel
vercel --prod
```

---

### Q: デバッグモードを有効にしたい

**A**: 開発時にログを追加:

```typescript
// src/main.tsx に追加
if (import.meta.env.DEV) {
  window.__APP_DEBUG__ = true;
}

// 任意の場所で使用
if (window.__APP_DEBUG__) {
  console.log('[DEBUG]', data);
}
```

---

### Q: パフォーマンスが遅い

**A**: 

1. **React DevTools Profiler で確認**:
   - 不要な再レンダリングを特定
   - `React.memo` や `useMemo` を検討

2. **大量のデータを扱う場合**:
   - 仮想スクロール（react-window など）を導入
   - ページネーションを実装

3. **ビルドサイズを削減**:
```bash
npm run build -- --mode production

# サイズを確認
ls -lh dist/assets/
```

---

### Q: カスタムドメインで動かない

**A**: 

1. **ベースパスを設定**（`vite.config.ts`）:
```typescript
export default defineConfig({
  base: '/',  // ルートの場合
  // または
  base: '/subdir/',  // サブディレクトリの場合
});
```

2. **ビルドし直す**:
```bash
npm run build
```

3. **ルーティングを確認**:
   - SPA なので、すべてのパスを `index.html` にリダイレクト
   - サーバー側の設定が必要な場合あり

---

### Q: エラーメッセージが日本語じゃない

**A**: ブラウザのエラーは英語です。このガイドを参照してください。

アプリ内のエラーメッセージは `try-catch` で日本語化可能:

```typescript
try {
  // 処理
} catch (error) {
  console.error(error);
  alert('エラーが発生しました。もう一度お試しください。');
}
```

---

## サポート

上記で解決しない場合:

1. **GitHub Issues** で質問する
2. コンソールのエラーメッセージをコピーする
3. 再現手順を明記する

---

**最終更新**: 2026年1月28日
