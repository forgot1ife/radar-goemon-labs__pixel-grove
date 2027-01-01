<div align="center">

<a href="https://goemon-labs.github.io/pixel-grove/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="./assets/logo-light.svg">
    <img alt="PIXEL GROVE" src="./assets/logo-light.svg" width="560">
  </picture>
</a>

<h3>Zero images. 50,000 animated pixel art sprites in pure JavaScript.</h3>

<p>
  <strong>English</strong> &nbsp;·&nbsp; <a href="./README.ja.md">日本語</a>
</p>

<p>
  <a href="https://goemon-labs.github.io/pixel-grove/"><img src="https://img.shields.io/badge/Live%20Catalog-Browse%20Sprites-ffd859?style=for-the-badge&labelColor=1b1d2e" alt="Live Catalog"></a>
  <a href="https://goemon-labs.github.io/pixel-grove/"><img src="https://img.shields.io/badge/Sprites-50,000-4fd6a0?style=for-the-badge&labelColor=1b1d2e" alt="50,000 Sprites"></a>
  <a href="https://goemon-labs.github.io/pixel-grove/"><img src="https://img.shields.io/badge/Subjects-10,000%20%C3%97%205%20Styles-6da8ff?style=for-the-badge&labelColor=1b1d2e" alt="10,000 Subjects"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-CC0%201.0-127554?style=for-the-badge&labelColor=1b1d2e" alt="CC0 1.0 License"></a>
  <a href="https://x.com/Goemon_Tokyo"><img src="https://img.shields.io/badge/X-@Goemon__Tokyo-000000?style=for-the-badge&logo=x&logoColor=white" alt="Follow @Goemon_Tokyo on X"></a>
</p>

<p>
  <a href="https://goemon-labs.github.io/pixel-grove/">
    <img src="./assets/preview.png" alt="Pixel Grove 5-style animated pixel art preview" width="840">
  </a>
</p>

<p>
  <a href="https://goemon-labs.github.io/pixel-grove/"><strong>🌐 Open Live Catalog</strong></a> &nbsp;·&nbsp;
  <a href="#-quick-start"><strong>⚡ Quick Start</strong></a> &nbsp;·&nbsp;
  <a href="#-5-art-styles"><strong>🎨 5 Art Styles</strong></a> &nbsp;·&nbsp;
  <a href="./llms.txt"><strong>🤖 llms.txt</strong></a> &nbsp;·&nbsp;
  <a href="https://goemon-labs.github.io/pixel-grove/#showcase"><strong>🏆 Showcase</strong></a>
</p>

</div>

---

## ✨ Highlights

- **10,000 Subjects × 5 Art Styles = 50,000 Sprites (Complete)**  
  Every subject is independently hand-crafted in all 5 styles — never simple resizes, luminance filters, or automated reskins.
- **Zero External Images, Zero Dependencies**  
  100% pure JavaScript HTML5 `<canvas>` rendering with smooth 12fps loop animations. No broken asset URLs, no build tools, no CORS headaches.
- **One-Click Multi-Format Export**  
  From the [Live Catalog](https://goemon-labs.github.io/pixel-grove/), copy **JS** or **SVG**, or download **PNG (1x / 2x / 4x)**, **Sprite Sheet PNG**, **Animated GIF**, **HTML**, **JS**, or **Bulk ZIP**.
- **Built for AI & Vibe Coding**  
  Ships with [`llms.txt`](./llms.txt) indexing all 10,000 subjects so coding agents (Claude Code, Codex, Cursor, Antigravity, etc.) can drop animated sprites directly into your game or app.
- **Free & Commercial Use OK (CC0 1.0 Public Domain)**  
  No attribution, no license fee, no permission required.

---

## 🎨 5 Art Styles

| Style | Canvas Size | Look & Feel | Best For |
| :--- | :---: | :--- | :--- |
| **8-bit** | `20–24 px` | Crisp dark outlines, bold retro charm | Retro games, badges, compact UI icons |
| **16-bit** | `60–76 px` | Rich multi-tone shading & lively silhouette | RPGs, indie games, web illustrations |
| **1-bit (Mono)** | `148–164 px` | Pure black & white dithering and cross-hatching | Playdate-style games, zines, monochrome UI |
| **Hi-Bit** | `160–168 px` | High-density detail, textures & layered lighting | Hero art, cards, modern pixel-art apps |
| **Isometric** | `76–84 px` | True 2:1 oblique 3D projection from scratch | Tactics games, city builders, dioramas |

---

## ⚡ Quick Start

### 1. Drop into any HTML page (3 lines)

Every sprite is a self-contained JS function returning an HTML `<canvas>` for the given frame index (12fps loop):

```html
<script>
  // Paste any sprite function copied from Pixel Grove (e.g. fox_16bit)
  let frame = 0;
  document.body.append(fox_16bit(0));
  setInterval(() => fox_16bit(++frame), 1000 / 12);
</script>
```

### 2. Render directly inside your game loop

```js
ctx.drawImage(knight_16bit(frame), player.x, player.y);
```

### 3. Use with AI coding agents

Point your AI coding agent to [`llms.txt`](./llms.txt) — it lists every subject ID, key, category, and batch file so agents can search and embed animated sprites without generating or managing image assets.

---

## 📦 Export Formats (Web Catalog)

Browse by style, compare all 5 styles side-by-side, search in English or Japanese, and export directly from **https://goemon-labs.github.io/pixel-grove/**:

| Format | Options |
| :--- | :--- |
| **Code** | Copy JS snippet · Copy crisp SVG · Download standalone `.html` / `.js` |
| **Images** | PNG (`1x` / `2x` / `4x`) · Sprite Sheet PNG · Animated GIF (12fps) |
| **Bulk** | Select across styles & pages → Download as individual files or single `.zip` |

---

## 🏆 Made with Pixel Grove? Get Featured!

No contact or credit is ever required to use Pixel Grove.  
If you build a game, app, or website with it and let us know, **we'll feature your project with a link on our [Showcase page](https://goemon-labs.github.io/pixel-grove/#showcase) and share it on X!**

- **X (Twitter)**: Mention [`@Goemon_Tokyo`](https://x.com/Goemon_Tokyo) with your project URL
- **GitHub**: [Open a Showcase Issue](https://github.com/goemon-labs/pixel-grove/issues/new?title=%5BShowcase%5D%20)

---

## 📜 About & License

Pixel Grove started as an experiment using spare AI tokens to author self-contained, animated pixel art directly in code rather than image generators. New sprites are continuously added whenever spare tokens are available.

**Have a sprite request?** Reply or mention [`@Goemon_Tokyo`](https://x.com/Goemon_Tokyo) on X — popular requests are prioritized in upcoming batches!

- **Live Catalog**: https://goemon-labs.github.io/pixel-grove/
- **Creator**: [@Goemon_Tokyo](https://x.com/Goemon_Tokyo)
- **License**: [CC0 1.0 Universal (Public Domain Dedication)](./LICENSE)
