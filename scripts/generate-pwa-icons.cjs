// PWAアイコン生成スクリプト
// Node.jsで実行してPNGアイコンを生成します

const fs = require('fs');
const path = require('path');

// シンプルなSVG to PNG変換（実際の運用ではImageMagickやsharpを使用推奨）
// このスクリプトは参考用です。実際のアイコンは以下の方法で作成してください：
// 1. https://realfavicongenerator.net/ などのオンラインツールを使用
// 2. Figma、Adobe Illustrator等のデザインツールで作成
// 3. ImageMagickで変換: convert icon.svg -resize 192x192 pwa-192x192.png

console.log('PWAアイコンの作成方法:');
console.log('');
console.log('方法1: オンラインツールを使用');
console.log('  1. https://realfavicongenerator.net/ にアクセス');
console.log('  2. public/icon.svg をアップロード');
console.log('  3. 生成されたアイコンをダウンロード');
console.log('  4. pwa-192x192.png と pwa-512x512.png にリネーム');
console.log('  5. public/ フォルダに配置');
console.log('');
console.log('方法2: ImageMagickを使用（要インストール）');
console.log('  convert public/icon.svg -resize 192x192 public/pwa-192x192.png');
console.log('  convert public/icon.svg -resize 512x512 public/pwa-512x512.png');
console.log('');
console.log('方法3: デザインツールで作成');
console.log('  - Figma、Canva、Adobe Illustrator等で512x512のアイコンを作成');
console.log('  - PNG形式でエクスポート');
console.log('');
console.log('暫定対応: 開発環境では icon.svg がそのまま使用されます');

// 開発用の仮ファイル作成（実際のPNG画像の代わり）
const sizes = [192, 512];
sizes.forEach(size => {
  const filename = path.join(__dirname, '..', 'public', `pwa-${size}x${size}.png`);
  if (!fs.existsSync(filename)) {
    console.log(`\n⚠️  ${filename} が見つかりません`);
    console.log('   上記の方法でアイコンを作成してください');
  }
});
