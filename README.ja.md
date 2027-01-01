<div align="center">

<a href="https://goemon-labs.github.io/pixel-grove/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="./assets/logo-light.svg">
    <img alt="PIXEL GROVE" src="./assets/logo-light.svg" width="560">
  </picture>
</a>

<h3>画像ファイル0枚。HTML/JSのコードだけで動くドット絵 50,000点（無料・商用利用OK）。</h3>

<p>
  <a href="./README.md">English</a> &nbsp;·&nbsp; <strong>日本語</strong>
</p>

<p>
  <a href="https://goemon-labs.github.io/pixel-grove/"><img src="https://img.shields.io/badge/Live%20Catalog-Browse%20Sprites-ffd859?style=for-the-badge&labelColor=1b1d2e" alt="Web図鑑を開く"></a>
  <a href="https://goemon-labs.github.io/pixel-grove/"><img src="https://img.shields.io/badge/Sprites-50,000-4fd6a0?style=for-the-badge&labelColor=1b1d2e" alt="50,000点"></a>
  <a href="https://goemon-labs.github.io/pixel-grove/"><img src="https://img.shields.io/badge/Subjects-10,000%20%C3%97%205%20Styles-6da8ff?style=for-the-badge&labelColor=1b1d2e" alt="10,000種 × 5画風"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-CC0%201.0-127554?style=for-the-badge&labelColor=1b1d2e" alt="CC0 1.0"></a>
  <a href="https://x.com/Goemon_Tokyo"><img src="https://img.shields.io/badge/X-@Goemon__Tokyo-000000?style=for-the-badge&logo=x&logoColor=white" alt="@Goemon_Tokyo"></a>
</p>

<p>
  <a href="https://goemon-labs.github.io/pixel-grove/">
    <img src="./assets/preview.png" alt="Pixel Grove 全5画風の動くドット絵プレビュー" width="840">
  </a>
</p>

<p>
  <a href="https://goemon-labs.github.io/pixel-grove/"><strong>🌐 Web図鑑を開く</strong></a> &nbsp;·&nbsp;
  <a href="#-クイックスタート"><strong>⚡ クイックスタート</strong></a> &nbsp;·&nbsp;
  <a href="#-全5画風ラインナップ"><strong>🎨 全5画風</strong></a> &nbsp;·&nbsp;
  <a href="./llms.txt"><strong>🤖 llms.txt</strong></a> &nbsp;·&nbsp;
  <a href="https://goemon-labs.github.io/pixel-grove/#showcase"><strong>🏆 使用作品ギャラリー</strong></a>
</p>

</div>

---

## ✨ 主な特徴

- **全 10,000種類 × 5画風 ＝ 50,000点コンプリート**  
  すべての題材を5画風それぞれ独立設計で描き下ろし。単なる拡大縮小や色変換ではありません。
- **画像ファイル0枚・依存ライブラリなし・12fpsアニメ対応**  
  純粋な JavaScript（HTML5 `<canvas>`）だけで描画・アニメーションするため、画像リンク切れやビルド設定の悩みゼロでそのまま使えます。
- **Web図鑑からあらゆる形式でワンクリック書き出し**  
  [Web図鑑](https://goemon-labs.github.io/pixel-grove/) から **JSコピー**・**SVGコピー**・**PNG（1倍 / 2倍 / 4倍）**・**スプライトシートPNG**・**アニメーションGIF**・**HTML / JSファイル**・**ZIP一括ダウンロード** がすぐに行えます。
- **AI開発・バイブコーディング対応**  
  全10,000種の索引ファイル [`llms.txt`](./llms.txt) を同梱。Claude Code / Codex / Cursor / Antigravity などのAIコーディングツールから直接検索・組み込みが可能です。
- **完全無料・商用利用OK（CC0 1.0 パブリックドメイン）**  
  クレジット表記・使用連絡は一切不要。ゲーム、Webサイト、アプリ、配信画面など用途を問わず自由に使えます。

---

## 🎨 全5画風ラインナップ

| 画風 | キャンバス目安 | テイスト・特徴 | おすすめ用途 |
| :--- | :---: | :--- | :--- |
| **8-bit** | `20〜24 px` | くっきり濃い輪郭のレトロ可愛いドット絵 | レトロゲーム、バッジ、ミニUIアイコン |
| **16-bit** | `60〜76 px` | 多段階の陰影と愛嬌ある立体造形 | RPG・インディーゲーム、Web挿絵 |
| **1-bit (Mono)** | `148〜164 px` | 黒白完全2色の繊細な網点・ハッチング表現 | モノクロ系ゲーム、ZINE、ミニマルUI |
| **Hi-Bit** | `160〜168 px` | 細部まで描き込んだ質感と豊かな陰影 | キービジュアル、カード演出、現代風ドットアプリ |
| **Isometric** | `76〜84 px` | 真の2:1斜め立体投影による3Dドット絵 | タクティクス系、箱庭ゲーム、ジオラマ表現 |

---

## ⚡ クイックスタート

### 1. HTMLに貼るだけ（3行）

すべての素材は「フレーム番号を渡すと `<canvas>` を返す」独立した関数（12fpsループ）になっています。

```html
<script>
  // Web図鑑からコピーした関数（例：fox_16bit）を貼り付け
  let frame = 0;
  document.body.append(fox_16bit(0));
  setInterval(() => fox_16bit(++frame), 1000 / 12);
</script>
```

### 2. ゲームループ内で直接描画する

```js
ctx.drawImage(knight_16bit(frame), player.x, player.y);
```

### 3. AIコーディングツールから使う

AIエージェントに [`llms.txt`](./llms.txt) を渡すと、全10,000種類のID・キー名・カテゴリ・収録ファイルを参照して、画像ファイルを用意せずに動くドット絵をそのままアプリやゲームへ組み込めます。

---

## 📦 書き出し対応形式（Web図鑑）

日本語・英語のキーワード検索、5画風の横並び比較、複数選択からの一括保存が **https://goemon-labs.github.io/pixel-grove/** でそのまま使えます。

| カテゴリ | 対応形式 |
| :--- | :--- |
| **コード** | JSコードコピー・くっきりSVGコピー・単体 `.html` / `.js` 保存 |
| **画像** | PNG（`1x` / `2x` / `4x`）・スプライトシートPNG・アニメーションGIF（12fps） |
| **一括保存** | 画風やページをまたいで複数選択 → 個別保存 または `.zip` 一括ダウンロード |

---

## 🏆 使用作品ギャラリー（Showcase）

連絡不要・クレジット不要で自由に使えますが、**「このゲーム／アプリ／サイトで使ったよ！」と教えていただければ、公式サイトの [Showcase（使用作品一覧）](https://goemon-labs.github.io/pixel-grove/#showcase) に無料で掲載＆Xでもご紹介します！**

- **X (Twitter)**：[`@Goemon_Tokyo`](https://x.com/Goemon_Tokyo) へ作品URLをメンション
- **GitHub**：[Showcase 応募 Issue を作成](https://github.com/goemon-labs/pixel-grove/issues/new?title=%5BShowcase%5D%20)

---

## 📜 制作について・ライセンス

Pixel Grove は「余ったAIトークンを使って、画像生成ではなくコードだけで動くドット絵素材をどこまで作れるか」という実験から始まりました。今後も余剰枠があるときに新しい素材を追加していきます。

**「こんな素材がほしい！」というリクエストも歓迎中！** X の [`@Goemon_Tokyo`](https://x.com/Goemon_Tokyo) までお気軽にリプライください。

- **Web図鑑**：https://goemon-labs.github.io/pixel-grove/
- **制作者**：[@Goemon_Tokyo](https://x.com/Goemon_Tokyo)
- **ライセンス**：[CC0 1.0 全世界（パブリックドメイン提供）](./LICENSE)
